function httpsParts(value) {
  return /^https:\/\/([a-z0-9.-]+)(\/[^\s?#]*)(?:\?([^\s#]*))?$/i.exec(String(value || ""));
}
function forwardPlayerFlags(source, outer) {
  const names = ["supportsInterstitials", "useInterstitialForFirstPlaySequenceItem"];
  const nativeQuery = httpsParts(source)?.[3] || "";
  const outerQuery = httpsParts(outer)?.[3] || "";
  const existing = nativeQuery.split("&").map(part => part.split("=", 1)[0]);
  const extra = [];
  for (const name of names) {
    if (existing.includes(name)) continue;
    const values = outerQuery.split("&").filter(part => part.startsWith(name + "="));
    if (values.length === 1 && /=(?:true|false)$/.test(values[0].slice(name.length))) {
      extra.push(values[0]);
    }
  }
  if (!extra.length) return source;
  return source + (source.includes("?") ? "&" : "?") + extra.join("&");
}
function fallback(location) {
  $done({ response: { status: 302, headers: { Location: location, "Cache-Control": "no-store" }, body: "" } });
}
function queryValue(url, key) {
  const query = String(url || "").split("?")[1] || "";
  for (const part of query.split("&")) {
    const index = part.indexOf("=");
    const name = index < 0 ? part : part.slice(0, index);
    if (name === key) return decodeURIComponent(index < 0 ? "" : part.slice(index + 1));
  }
  return "";
}

function nativePlaybackUrl(value) {
  return String(value || "")
    .replace(/^https:\/\/play-edge-cdn\.itunes\.apple\.com/i, "https://play-edge.itunes.apple.com")
    .replace(/^https:\/\/play-cdn\.itunes\.apple\.com/i, "https://play.itunes.apple.com");
}

function absoluteUrl(value, baseUrl) {
  value = nativePlaybackUrl(value);
  baseUrl = nativePlaybackUrl(baseUrl);
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return value;
  const originMatch = baseUrl.match(/^(https?:\/\/[^/]+)/i);
  if (!originMatch) return value;
  if (value.startsWith("/")) return originMatch[1] + value;
  const sourcePath = baseUrl.replace(/^https?:\/\/[^/]+/i, "").split("?")[0];
  const directory = sourcePath.slice(0, sourcePath.lastIndexOf("/") + 1);
  const parts = (directory + value).split("/");
  const normalized = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") normalized.pop();
    else normalized.push(part);
  }
  return originMatch[1] + "/" + normalized.join("/");
}

function quotedAttribute(line, name) {
  return line.match(new RegExp(name + '="([^"]+)"'))?.[1] || null;
}

function setAttribute(line, name, value, quoted = false) {
  const pattern = new RegExp(name + '=(?:"[^"]*"|[^,]*)');
  const rendered = name + "=" + (quoted ? '"' + value + '"' : value);
  return pattern.test(line) ? line.replace(pattern, rendered) : line + "," + rendered;
}

function upstreamHeaders() {
  const output = {};
  const headers = $request.headers || {};
  for (const key of Object.keys(headers)) {
    if (/^(?:host|content-length|accept-encoding|range|connection)$/i.test(key)) continue;
    output[key] = headers[key];
  }
  return output;
}

function fail(status, message) {
  $done({ response: { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }, body: message } });
}

const movieAssetId = "6828244914";
const movieSlug = "2016-passengers";
const preferredBaseLanguage = "en";
const stableRenditionId = movieSlug + "-zh-hans-movie1202-d9ac0feb47cc";
const playlistBridgeBase = "https://hls-amt.itunes.apple.com/__apple_movie_zh/" + movieSlug + "/index.m3u8?rev=movie1202-d9ac0feb47cc&src=";

function injectTrack(body, sourceUrl) {
  if (typeof body !== "string" || !body.includes("#EXT-X-STREAM-INF:") || !body.includes('DATA-ID="com.apple.hls.feature.adam-id",VALUE="' + movieAssetId + '"')) return null;
  if (body.includes('STABLE-RENDITION-ID="' + stableRenditionId + '"')) return body;
  const lines = body.replace(/\r/g, "").split("\n");
  const subtitleRows = lines.filter((line) => line.startsWith("#EXT-X-MEDIA:") && line.includes("TYPE=SUBTITLES") && line.includes("FORCED=NO"));
  const languages = preferredBaseLanguage === "en" ? ["en", "es-419", "es-ES"] : [preferredBaseLanguage, "es-419", "es-ES", "en"];
  let baseRows = [];
  for (const language of languages) {
    const rows = subtitleRows.filter((line) => quotedAttribute(line, "LANGUAGE") === language && ["ap", "fa", "ak"].includes(quotedAttribute(line, "PATHWAY-ID")));
    if (rows.length === 3) { baseRows = rows; break; }
  }
  if (baseRows.length !== 3) return null;
  const chineseRows = baseRows.map((line) => {
    const sourcePlaylist = absoluteUrl(quotedAttribute(line, "URI"), sourceUrl);
    if (!sourcePlaylist) return null;
    let output = setAttribute(line.replace(/,CHARACTERISTICS=(?:"[^"]*"|[^,]*)/g, ""), "LANGUAGE", "zh-Hans", true);
    output = setAttribute(output, "NAME", "简体中文", true);
    output = setAttribute(output, "DEFAULT", "NO");
    output = setAttribute(output, "AUTOSELECT", "YES");
    output = setAttribute(output, "ASSOC-LANGUAGE", "zh", true);
    output = setAttribute(output, "STABLE-RENDITION-ID", stableRenditionId, true);
    output = setAttribute(output, "URI", playlistBridgeBase + encodeURIComponent(sourcePlaylist), true);
    return output;
  });
  lines.splice(lines.findIndex((line) => line.startsWith("#EXT-X-MEDIA:") && line.includes("TYPE=SUBTITLES")), 0, ...chineseRows);
  return lines.map((line) => {
    if (!line) return line;
    if (!line.startsWith("#")) return absoluteUrl(line, sourceUrl);
    if (line.startsWith("#EXT-X-MEDIA:") && line.includes('STABLE-RENDITION-ID="' + stableRenditionId + '"')) return line;
    return line.replace(/([A-Z0-9-]*URI)="([^"]+)"/g, (_, name, value) => name + '="' + absoluteUrl(value, sourceUrl) + '"');
  }).join("\n");
}

const sourceUrl = forwardPlayerFlags(nativePlaybackUrl(queryValue($request.url, "src")), $request.url);
if (queryValue($request.url, "rev") !== "movie1202-d9ac0feb47cc" || !/^https:\/\/play(?:-edge)?\.itunes\.apple\.com\//i.test(sourceUrl) || !sourceUrl.split('?')[0].endsWith("/WebObjects/MZPlayLocal.woa/hls/subscription/playlist.m3u8") || (queryValue(sourceUrl, "a") || queryValue(sourceUrl, "mainAssetAdamId")) !== movieAssetId) {
  fail(400, "Invalid movie master source");
} else {
  $httpClient.get({ url: sourceUrl, headers: upstreamHeaders(), timeout: 10000 }, (error, response, data) => {
    if (error || !response || Number(response.status) !== 200 || typeof data !== "string") {
      fallback(sourceUrl);
      return;
    }
    const body = injectTrack(data, sourceUrl);
    if (!body) { fallback(sourceUrl); return; }
    $done({ response: { status: 200, headers: { "Content-Type": "application/vnd.apple.mpegurl", "Cache-Control": "no-store" }, body } });
  });
}
