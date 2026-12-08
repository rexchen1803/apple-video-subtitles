// Loon JavaScriptCore compatibility: provide URL/URLSearchParams when absent.
if (typeof URL !== "function") {
  var URL = function URL(raw, base) {
    var input = String(raw == null ? "" : raw);
    var baseHref = base == null ? "" : (typeof base === "string" ? base : String(base.href || base));
    var resolved = input;
    if (baseHref) {
      var bm = /^(https?):\/\/([^\/?#]+)([^?#]*)(?:\?([^#]*))?(?:#.*)?$/i.exec(baseHref);
      if (bm) {
        if (/^\/\//.test(input)) {
          resolved = bm[1] + ":" + input;
        } else if (input.charAt(0) === "?") {
          resolved = bm[1] + "://" + bm[2] + bm[3] + input;
        } else if (input.charAt(0) === "#") {
          resolved = baseHref.split("#")[0] + input;
        } else if (input.charAt(0) !== "/") {
          var dir = (bm[3] || "/").replace(/[^/]*$/, "");
          resolved = bm[1] + "://" + bm[2] + dir + input;
        }
      }
    }
    var m = /^(https?):\/\/([^\/?#]+)([^?#]*)(?:\?([^#]*))?(?:#(.*))?$/i.exec(resolved);
    if (!m) throw new TypeError("Invalid URL");
    var protocol = m[1].toLowerCase() + ":";
    var authority = m[2];
    var at = authority.lastIndexOf("@");
    var userinfo = at >= 0 ? authority.slice(0, at) : "";
    var hostport = at >= 0 ? authority.slice(at + 1) : authority;
    var colon = hostport.lastIndexOf(":");
    var hostname = colon >= 0 ? hostport.slice(0, colon) : hostport;
    var port = colon >= 0 ? hostport.slice(colon + 1) : "";
    var pathname = m[3] || "/";
    var normalized = [];
    var segments = pathname.split("/");
    for (var i = 0; i < segments.length; i += 1) {
      var part = segments[i];
      if (!part || part === ".") continue;
      if (part === "..") { normalized.pop(); continue; }
      normalized.push(part);
    }
    pathname = "/" + normalized.join("/");
    var query = m[4] == null ? "" : m[4];
    var hasHash = m[5] != null;
    var hash = hasHash ? m[5] : "";
    function decode(value) {
      try { return decodeURIComponent(value.replace(/\+/g, " ")); } catch (_) { return value; }
    }
    var pairs = query ? query.split("&").filter(Boolean) : [];
    var decoded = pairs.map(function (pair) {
      var eq = pair.indexOf("=");
      return [decode(eq < 0 ? pair : pair.slice(0, eq)), decode(eq < 0 ? "" : pair.slice(eq + 1))];
    });
    var searchParams = {
      size: decoded.length,
      get: function (key) {
        for (var j = 0; j < decoded.length; j += 1) if (decoded[j][0] === key) return decoded[j][1];
        return null;
      },
      getAll: function (key) {
        return decoded.filter(function (item) { return item[0] === key; }).map(function (item) { return item[1]; });
      },
      has: function (key) {
        return decoded.some(function (item) { return item[0] === key; });
      },
      keys: function () { return decoded.map(function (item) { return item[0]; }); },
      values: function () { return decoded.map(function (item) { return item[1]; }); },
      entries: function () { return decoded.map(function (item) { return [item[0], item[1]]; }); },
      forEach: function (callback, thisArg) {
        decoded.forEach(function (item) { callback.call(thisArg, item[1], item[0], searchParams); });
      },
      toString: function () { return query; }
    };
    var normalizedAuthority = (at >= 0 ? authority.slice(0, at + 1) : "") +
      (colon >= 0 ? hostname.toLowerCase() + ":" + port : hostname.toLowerCase());
    var href = protocol + "//" + normalizedAuthority + pathname + (query ? "?" + query : "") + (hasHash ? "#" + hash : "");
    return {
      href: href,
      protocol: protocol,
      username: decode(userinfo.split(":")[0] || ""),
      password: decode(userinfo.indexOf(":") >= 0 ? userinfo.slice(userinfo.indexOf(":") + 1) : ""),
      hostname: hostname.toLowerCase(),
      host: hostport.toLowerCase(),
      port: port,
      pathname: pathname,
      search: query ? "?" + query : "",
      hash: hasHash ? "#" + hash : "",
      origin: protocol + "//" + normalizedAuthority,
      searchParams: searchParams,
      toString: function () { return href; }
    };
  };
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

function isAllowedNativeDonorUrl(value) {
  try {
    const url = new URL(String(value || ""));
    if (url.protocol !== "https:" || url.username || url.password || url.port || ["vod-ak-aoc.tv.apple.com","vod-ap-aoc.tv.apple.com","vod-fa-aoc.tv.apple.com"].indexOf(url.hostname.toLowerCase()) < 0) return false;
    const filename = decodeURIComponent(url.pathname.split("/").pop() || "");
    return ["P1541536845_A6826000926_es-419_subtitles_V1-.webvtt","P1541536845_A6826000926_es-419_subtitles_V2-.webvtt"].indexOf(filename) >= 0;
  } catch (_) {
    return false;
  }
}
function upstreamHeaders() {
  const output = {};
  const headers = $request.headers || {};
  for (const key of Object.keys(headers)) {
    if (/^(?:host|content-length|accept-encoding|range)$/i.test(key)) continue;
    output[key] = headers[key];
  }
  return output;
}

function fail(status, message) {
  $done({ response: { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }, body: message } });
}

const movieAssetId = "6826000926";
const movieSlug = "1997-austin-powers-international-man-of-mystery";
const vttBridgeBase = "https://hls-amt.itunes.apple.com/__apple_movie_zh/" + movieSlug + "/full.webvtt?rev=movie1202-e5795e08f661&src=";
const sourceUrl = nativePlaybackUrl(queryValue($request.url, "src"));
if (queryValue($request.url, "rev") !== "movie1202-e5795e08f661" || !/^https:\/\/play(?:-edge)?\.itunes\.apple\.com\//i.test(sourceUrl) || !sourceUrl.split('?')[0].endsWith("/WebObjects/MZPlayLocal.woa/hls/subscription/stream/playlist.m3u8") || (queryValue(sourceUrl, "mainAssetAdamId") || queryValue(sourceUrl, "a")) !== movieAssetId) {
  fail(400, "Invalid subtitle playlist source");
} else {
  $httpClient.get({ url: sourceUrl, headers: upstreamHeaders(), timeout: 10000 }, (error, response, data) => {
    if (error || !response || Number(response.status) !== 200 || typeof data !== "string" || !data.startsWith("#EXTM3U")) {
      fail(response ? Number(response.status) || 502 : 502, error || "Subtitle playlist fetch failed");
      return;
    }
    const sourceLines = data.replace(/\r/g, "").split("\n");
    if (!sourceLines.includes("#EXT-X-ENDLIST") || sourceLines.some(line => line.startsWith("#EXT-X-MAP:"))) { fail(502, "Unsupported subtitle transport"); return; }
    const candidates = sourceLines
      .filter((line) => line && !line.startsWith("#"))
      .map((line) => absoluteUrl(line, sourceUrl))
      .filter((line) => isAllowedNativeDonorUrl(line));
    if (candidates.length !== 1) {
      fail(502, "Unexpected subtitle playlist shape");
      return;
    }
    const featureRangeBytesByFilename = {"P1541536845_A6826000926_es-419_subtitles_V1-.webvtt":132674,"P1541536845_A6826000926_es-419_subtitles_V2-.webvtt":133744};
    const featureUrl = candidates[0];
    const featureFilename = decodeURIComponent(new URL(featureUrl).pathname.split("/").pop() || "");
    const expectedFeatureRangeBytes = featureRangeBytesByFilename[featureFilename];
    if (!Object.prototype.hasOwnProperty.call(featureRangeBytesByFilename, featureFilename)) { fail(502, "Unverified feature filename"); return; }
    const ranges = sourceLines.filter(line => line.startsWith("#EXT-X-BYTERANGE:"));
    const rangeMatch = ranges.length === 1 ? /^#EXT-X-BYTERANGE:(\d+)@0$/.exec(ranges[0]) : null;
    if (ranges.length && (ranges.length !== 1 || !rangeMatch || Number(rangeMatch[1]) !== expectedFeatureRangeBytes || absoluteUrl(sourceLines[sourceLines.indexOf(ranges[0]) + 1], sourceUrl) !== featureUrl)) { fail(502, "Unverified subtitle byte range"); return; }
    const output = [];
    let replaced = 0;
    for (const line of sourceLines) {
      if (!line) { output.push(line); continue; }
      if (!line.startsWith("#")) {
        const absolute = absoluteUrl(line, sourceUrl);
        if (absolute === featureUrl) {
          replaced += 1;
          if (output.length && output[output.length - 1].startsWith("#EXT-X-BYTERANGE:")) output.pop();
          output.push(vttBridgeBase + encodeURIComponent(featureUrl));
        } else {
          output.push(absolute);
        }
        continue;
      }
      output.push(line.replace(/([A-Z0-9-]*URI)="([^"]+)"/g, (_, name, value) => name + '="' + absoluteUrl(value, sourceUrl) + '"'));
    }
    if (replaced !== 1) { fail(502, "Feature subtitle replacement failed"); return; }
    $done({ response: {
      status: 200,
      headers: { "Content-Type": "application/vnd.apple.mpegurl", "Cache-Control": "no-store, max-age=0", "Pragma": "no-cache", "Expires": "0" },
      body: output.join("\n"),
    } });
  });
}
