(function(){
function avsF1Tracks(request, done, handlers) {
  const languages = {
    tw: { code: "zh-Hant-TW", name: "繁體中文（台灣）" },
    hk: { code: "yue-Hant-HK", name: "繁體粵語（香港）" },
  };
  const sidecar = /^https:\/\/hls-amt\.itunes\.apple\.com\/(?:__f1_(?:replay|race_in_30|highlights_8)_zh\/|__f1_qatar_live_preview\/zh\/)/;
  const url = String(request.url || "");
  const isSidecar = sidecar.test(url);
  const selector = isSidecar && /(?:[?&])avsLang=([^&?#]*)$/.exec(url);
  const locale = selector && Object.hasOwn(languages, selector[1]) ? selector[1] : null;
  const selectorCount = isSidecar ? (url.match(/[?&]avsLang=/g) || []).length : 0;
  if (selectorCount && (!locale || selectorCount !== 1)) return done({});
  const upstream = locale ? Object.assign({}, request, {url:url.slice(0, selector.index)}) : request;
  const isMaster = /^https:\/\/hls-amt\.itunes\.apple\.com\/(?:__f1_(?:replay|race_in_30|highlights_8)_master\/|__f1_qatar_live_preview\/master\.m3u8)/.test(url);
  const isPlaylist = locale && /\/index\.m3u8(?:\?|$)/.test(url);
  const uriFor = (uri, lang) => uri+(uri.includes("?") ? "&" : "?")+"avsLang="+lang;
  const withLanguages = function (body) {
    const output = [];
    for (const line of body.split("\n")) {
      output.push(line);
      if (!line.startsWith("#EXT-X-MEDIA:TYPE=SUBTITLES,") || !line.includes('LANGUAGE="zh-Hans"')) continue;
      const original = /\bURI="([^"]+)"/.exec(line);
      if (!original || !sidecar.test(original[1])) continue;
      for (const lang of Object.keys(languages)) {
        const track=languages[lang];
        let localized=line.replace('LANGUAGE="zh-Hans"', 'LANGUAGE="'+track.code+'"')
          .replace(/\bNAME="简体中文([^"]*)"/, (_, suffix)=>'NAME="'+track.name+suffix.replaceAll("预览","預覽")+'"')
          .replace(/\bSTABLE-RENDITION-ID="([^"]+)"/, (_, id)=>'STABLE-RENDITION-ID="'+id+'-'+lang+'"')
          .replace(original[0], 'URI="'+uriFor(original[1],lang)+'"');
        output.push(localized);
      }
    }
    return output.join("\n");
  };
  const withSegments = function (body) {
    return body.split("\n").map(line=>{
      const trimmed=line.trim();
      if (!sidecar.test(trimmed) || !/\/seg-\d+\.(?:webvtt|vtt)(?:\?|$)|\/slate\.webvtt(?:\?|$)/.test(trimmed)) return line;
      return line.replace(trimmed,uriFor(trimmed,locale));
    }).join("\n");
  };
  const result = function (value) {
    if (!isMaster && !isPlaylist) return done(value);
    const response=value && (value.response || value);
    if (!response || typeof response.body!=="string" || !response.body.startsWith("#EXTM3U")) return done(value);
    const payload=Object.assign({},response,{body:isMaster ? withLanguages(response.body) : withSegments(response.body)});
    return done(value.response ? Object.assign({},value,{response:payload}) : payload);
  };
  return (locale && handlers[locale] ? handlers[locale] : handlers.hans)(upstream,result);
}

avsF1Tracks($request,$done,{hans:function($request,$done){
// Surge request script for exact Chinese sidecar playlists. Synthetic VTT
// segments are mapped by playlist ordinal to each SHA-bound candidate.
const __qxNativeDone = $done;
function __qxReason(code) { return ({ 200: "OK", 400: "Bad Request", 404: "Not Found", 500: "Internal Server Error", 502: "Bad Gateway" })[code] || "OK"; }
function __qxDone(value) { if (value && typeof value === "object" && value.response) { const response = value.response; const code = Number(response.status) || 200; __qxNativeDone({ status: "HTTP/1.1 " + code + " " + __qxReason(code), headers: response.headers || {}, body: typeof response.body === "string" ? response.body : "" }); return; } __qxNativeDone(value); }

const $httpClient = { get(options, callback) { const request = typeof options === "string" ? { url: options } : { ...options }; const timeout = Math.max(1000, Number(request.timeout) || 10000); delete request.timeout; request.method = "GET"; let settled = false; const timer = setTimeout(() => { if (settled) return; settled = true; callback("Quantumult X upstream timeout", null, null); }, timeout); $task.fetch(request).then((response) => { if (settled) return; settled = true; clearTimeout(timer); callback(null, { status: response.statusCode ?? response.status, headers: response.headers || {} }, response.body); }, (error) => { if (settled) return; settled = true; clearTimeout(timer); callback(String(error), null, null); }); } };

const URL = class {
  constructor(value, base) {
    let resolved = String(value || "");
    if (base && !/^https?:\/\//i.test(resolved)) {
      const baseMatch = String(base).match(/^(https?):\/\/([^/?#]+)([^?#]*)(?:\?[^#]*)?$/i);
      if (!baseMatch) throw new Error("Invalid base URL");
      if (resolved.startsWith("/")) resolved = baseMatch[1] + "://" + baseMatch[2] + resolved;
      else {
        const directory = (baseMatch[3] || "/").replace(/[^/]*$/, "");
        const parts = (directory + resolved).split("/");
        const normalized = [];
        for (const part of parts) {
          if (!part || part === ".") continue;
          if (part === "..") normalized.pop();
          else normalized.push(part);
        }
        resolved = baseMatch[1] + "://" + baseMatch[2] + "/" + normalized.join("/");
      }
    }
    const match = resolved.match(/^(https?):\/\/([^/?#]+)([^?#]*)(?:\?([^#]*))?(?:#.*)?$/i);
    if (!match) throw new Error("Invalid URL");
    this.protocol = match[1].toLowerCase() + ":";
    this.hostname = match[2].replace(/:\d+$/, "");
    this.pathname = match[3] || "/";
    const query = match[4] || "";
    this.searchParams = { getAll(name) {
      return query.split("&").filter(Boolean).flatMap(part => {
        const index = part.indexOf("=");
        const key = decodeURIComponent((index < 0 ? part : part.slice(0, index)).replace(/\+/g, " "));
        return key === name ? [decodeURIComponent((index < 0 ? "" : part.slice(index + 1)).replace(/\+/g, " "))] : [];
      });
    }, get(name) {
      for (const part of query.split("&")) {
        if (!part) continue;
        const index = part.indexOf("=");
        const key = decodeURIComponent(index < 0 ? part : part.slice(0, index));
        if (key === name) return decodeURIComponent(index < 0 ? "" : part.slice(index + 1));
      }
      return null;
    } };
    this.href = match[1].toLowerCase() + "://" + match[2] + this.pathname + (query ? "?" + query : "");
  }
  toString() { return this.href; }
};
const replayConfigs = {"abu-dhabi":{"eventId":"P1580653276_A1882152232","programId":"1580653276","assetId":"1882152232","revision":"f1abu-e47fc02c9a977ce6","expectedSegments":237,"subtitleTracks":{"1580653276":"en_subtitles_V[12]"}}};

const replaySlugPattern = Object.keys(replayConfigs).join("|");

function requestConfig(value) {
  try {
    const url = new URL(value);
    const match = url.pathname.match(new RegExp(`^/__f1_replay_zh/(${replaySlugPattern})/index\\.m3u8$`));
    if (!match || url.protocol !== "https:" || url.hostname !== "hls-amt.itunes.apple.com" || url.username || url.password || url.port || url.hash || url.searchParams.getAll("rev").length !== 1 || url.searchParams.get("rev") !== "f1abu-e47fc02c9a977ce6" || url.searchParams.getAll("src").length !== 1) return null;
    const config = replayConfigs[match[1]];
    if (match[1] === "azerbaijan" && (url.hostname.toLowerCase() !== "hls-amt.itunes.apple.com" || url.searchParams.get("rev") !== config.revision)) return null;
    if (match[1] === "bahrain-malaysia" && (url.hostname.toLowerCase() !== "hls-amt.itunes.apple.com" || url.searchParams.get("rev") !== config.revision)) return null;
    return { slug: match[1], ...config };
  } catch (_) { return null; }
}

function queryValue(url, key) {
  try { return new URL(url).searchParams.get(key) || ""; } catch (_) { return ""; }
}

function sourceUrl(value, config) {
  try {
    const url = new URL(value);
    const exactSubscriptionStream =
      /^play(?:-edge)?\.itunes\.apple\.com$/i.test(url.hostname) &&
      url.pathname === "/WebObjects/MZPlayLocal.woa/hls/subscription/stream/playlist.m3u8";
    const exactBinding =
      !url.username && !url.password && !url.port && !url.hash && ["a","mainAssetAdamId","p","cdn"].every(key => url.searchParams.getAll(key).length === 1) && url.searchParams.get("a") === config.assetId &&
      url.searchParams.get("mainAssetAdamId") === config.assetId &&
      (config.programIds || [config.programId]).includes(url.searchParams.get("p")) &&
      /^(?:vod-ap-aoc|vod-fa-aoc|vod-ak-aoc)\.tv\.apple\.com$/i.test(url.searchParams.get("cdn") || "");
    return url.protocol === "https:" && exactSubscriptionStream && exactBinding ? url.toString() : null;
  } catch (_) { return null; }
}

function absoluteUrl(value, baseUrl) {
  try { return new URL(value, baseUrl).toString(); } catch (_) { return value; }
}

function eventSegmentIndex(value, config, baseUrl) {
  try {
    const pathname = new URL(value).pathname;
    let eventId = config.eventId;
    let trackStem;
    if (config.subtitleTracks) {
      const programId = new URL(baseUrl).searchParams.get("p");
      trackStem = config.subtitleTracks[programId];
      if (!trackStem) return null;
      eventId = `P${programId}_A${config.assetId}`;
    }
    const trackPattern = config.subtitleTracks ? trackStem : "en_subtitles_V\\d+";
    const match = pathname.match(new RegExp(`/${eventId}_${trackPattern}-(\\d+)\\.webvtt$`));
    return match ? Number(match[1]) : null;
  } catch (_) { return null; }
}

function absoluteizeTagUris(line, baseUrl) {
  return line.replace(/([A-Z0-9-]*URI)="([^"]+)"/g, (_, name, value) =>
    `${name}="${absoluteUrl(value, baseUrl)}"`,
  );
}

function selectTimelineEquivalentTrack(lines, baseUrl, config) {
  const programId = queryValue(baseUrl, "p");
  if (config.slug === "abu-dhabi" && programId === "1580653276") {
    const rows = lines.filter(line => line && !line.startsWith("#"));
    const firstMatch = /(?:^|\/)P1580653276_A1882152232_(en_subtitles_V\d+)-0\.webvtt(?:\?|$)/.exec(rows[0] || "");
    if (!firstMatch || !firstMatch[1]) return null;
    const matchedTrack = firstMatch[1];
    const sequenceTags = lines.filter(line => line.startsWith("#EXT-X-MEDIA-SEQUENCE:"));
    const sequence = sequenceTags.length === 0 ? null : /^#EXT-X-MEDIA-SEQUENCE:(\d+)$/.exec(sequenceTags[0]);
    if (sequenceTags.length > 1 || (sequenceTags.length === 1 && (!sequence || lines.indexOf(sequenceTags[0]) > lines.indexOf(rows[0])))
      || ![null,0].includes(sequence === null ? null : Number(sequence[1]))) return null;
    const endlistCount = lines.filter(line => line === "#EXT-X-ENDLIST").length;
    if (rows.length !== 237 || endlistCount > 1 || (true && endlistCount !== 1)
      || lines.some(line => /^#EXT-X-(?:BYTERANGE|DISCONTINUITY|DISCONTINUITY-SEQUENCE|MAP|SKIP|GAP)(?:$|:)/.test(line))) return null;
    let duration = null;
    let index = 0;
    for (const line of lines) {
      if (line.startsWith("#EXTINF:")) {
        const match = /^#EXTINF:(\d+(?:\.\d+)?),/.exec(line);
        if (duration !== null || !match) return null;
        duration = Number(match[1]);
      } else if (line && !line.startsWith("#")) {
        if (duration !== (index === 174 ? 120 : index === 236 ? 41.882 : 60)) return null;
        duration = null;
        index += 1;
      }
    }
    if (duration !== null || index !== 237) return null;
    return { ...config, subtitleTracks: { ...(config.subtitleTracks || {}), ["1580653276"]: matchedTrack } };
  }
  return config;
}

function injectPlaylist(body, baseUrl, config) {
  if (typeof body !== "string" || !body.startsWith("#EXTM3U")) return null;
  const lines = body.replace(/\r/g, "").split("\n");
  config = selectTimelineEquivalentTrack(lines, baseUrl, config);
  if (!config) return null;
  const targetRows = lines.flatMap((line) => {
    if (!line || line.startsWith("#")) return [];
    const absolute = absoluteUrl(line, baseUrl);
    const segmentIndex = eventSegmentIndex(absolute, config, baseUrl);
    return segmentIndex === null ? [] : [{ absolute, segmentIndex }];
  });
  if (
    targetRows.length !== config.expectedSegments ||
    targetRows.some((row, position) => row.segmentIndex !== position)
  ) return null;
  let ordinal = 0;
  const output = [];
  for (const line of lines) {
    if (!line) { output.push(line); continue; }
    if (line.startsWith("#")) { output.push(absoluteizeTagUris(line, baseUrl)); continue; }
    const absolute = absoluteUrl(line, baseUrl);
    if (eventSegmentIndex(absolute, config, baseUrl) === null) { output.push(absolute); continue; }
    ordinal += 1;
    if (output.at(-1)?.startsWith("#EXT-X-BYTERANGE:")) output.pop();
    const revisionQuery = config.slug === "abu-dhabi" ? `?rev=${config.revision}` : "";
    output.push(`https://hls-amt.itunes.apple.com/__f1_replay_zh/${config.slug}/seg-${String(ordinal).padStart(3, "0")}.webvtt${revisionQuery}`);
  }
  return ordinal === config.expectedSegments ? output.join("\n") : null;
}

function upstreamHeaders() {
  const output = {};
  for (const [key, value] of Object.entries($request.headers || {})) {
    if (!/^(?:host|content-length|accept-encoding|range)$/i.test(key)) output[key] = value;
  }
  return output;
}

function fail(status, body) {
  __qxDone({ response: { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }, body } });
}

const config = requestConfig($request.url);
const upstream = config && sourceUrl(queryValue($request.url, "src"), config);
if (!config || !upstream) {
  fail(400, "Invalid F1 replay subtitle source");
} else {
  $httpClient.get({ url: upstream, headers: upstreamHeaders(), timeout: 10000 }, (error, response, data) => {
    if (error || !response || Number(response.status) !== 200 || typeof data !== "string") {
      fail(response ? Number(response.status) || 502 : 502, error || "F1 replay subtitle playlist fetch failed");
      return;
    }
    const body = injectPlaylist(data, upstream, config);
    if (!body) { fail(502, "Unexpected F1 replay subtitle playlist shape"); return; }
    __qxDone({ response: { status: 200, headers: { "Content-Type": "application/vnd.apple.mpegurl", "Cache-Control": "no-store, max-age=0", "Pragma": "no-cache", "Expires": "0" }, body } });
  });
}
}});
})();
