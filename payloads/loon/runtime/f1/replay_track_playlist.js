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

// Loon request script for exact Chinese sidecar playlists. Synthetic VTT
// segments are mapped by playlist ordinal to each SHA-bound candidate.
const replayConfigs = {"australia":{"eventId":"P1337486392_A1881724926","programId":"1337486392","assetId":"1881724926","expectedSegments":210},"china":{"eventId":"P1337522687_A1881777941","programId":"1337522687","assetId":"1881777941","expectedSegments":226},"japan":{"eventId":"P1326620577_A1881763666","programId":"1326620577","assetId":"1881763666","expectedSegments":229},"miami":{"eventId":"P1364568578_A1881733891","programId":"1364568578","assetId":"1881733891","expectedSegments":224},"canada":{"eventId":"P1392837560_A1881753363","programId":"1392837560","assetId":"1881753363","expectedSegments":223},"monaco":{"eventId":"P1411825097_A1881742204","programId":"1411825097","assetId":"1881742204","expectedSegments":268},"barcelona-catalunya":{"eventId":"P1413846083_A1881690171","programId":"1413846083","assetId":"1881690171","expectedSegments":219},"austria":{"eventId":"P1429344944_A1882150267","programId":"1429344944","assetId":"1882150267","expectedSegments":213},"great-britain":{"eventId":"P1436852938_A1881739464","programId":"1436852938","assetId":"1881739464","expectedSegments":220},"belgium":{"eventId":"P1457248952_A1881786635","programId":"1457248952","assetId":"1881786635","expectedSegments":207},"hungary":{"eventId":"P1461869625_A1881700068","programId":"1461869625","assetId":"1881700068","expectedSegments":228},"netherlands":{"eventId":"P1478680801_A1882152939","programId":"1478680801","assetId":"1882152939","expectedSegments":254},"spain":{"eventId":"P1497835498_A1881721455","programId":"1497835498","assetId":"1881721455","expectedSegments":227},"azerbaijan":{"eventId":"P1509835184_A1882094604","programId":"1509835184","assetId":"1882094604","expectedSegments":225,"revision":"azr1-76f792623176"},"bahrain-malaysia":{"eventId":"P1526866852_A6819360836","programId":"1526866852","programIds":["1526866852","1529375473"],"assetId":"6819360836","subtitleTracks":{"1526866852":"en_subtitles_V2","1529375473":"en_subtitles_V1"},"expectedSegments":323,"revision":"bhm1-57ce7a36cff3"},"singapore":{"eventId":"P1525529454_A1881782888","programId":"1525529454","assetId":"1881782888","expectedSegments":229},"united-states":{"eventId":"P1536601273_A1881678292","programId":"1536601273","assetId":"1881678292","expectedSegments":230,"revision":"20261107r6"},"mexico":{"eventId":"P1543396071_A1882105309","programId":"1543396071","assetId":"1882105309","expectedSegments":290,"revision":"f1mx20261117r6"},"sao-paulo":{"eventId":"P1549722223_A1881773247","programId":"1549722223","assetId":"1881773247","revision":"f1sp20261123r1-74233bf75e98","expectedSegments":236,"subtitleTracks":{"1549722223":"en_subtitles_V[12]"}}};

const replaySlugPattern = Object.keys(replayConfigs).join("|");

function requestConfig(value) {
  try {
    const url = new URL(value);
    const match = url.pathname.match(new RegExp(`^/__f1_replay_zh/(${replaySlugPattern})/index\\.m3u8$`));
    if (!match) return null;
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
      url.searchParams.get("a") === config.assetId &&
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

function injectPlaylist(body, baseUrl, config) {
  if (typeof body !== "string" || !body.startsWith("#EXTM3U")) return null;
  const lines = body.replace(/\r/g, "").split("\n");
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
    const revisionQuery = config.slug === "bahrain-malaysia" ? `?rev=${config.revision}` : "";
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
  $done({ response: { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }, body } });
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
    $done({ response: { status: 200, headers: { "Content-Type": "application/vnd.apple.mpegurl", "Cache-Control": "no-store, max-age=0", "Pragma": "no-cache", "Expires": "0" }, body } });
  });
}
