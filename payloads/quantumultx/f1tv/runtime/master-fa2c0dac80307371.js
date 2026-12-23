(() => {
  const $httpClient = {get(options, callback) {
    const timeout = Math.ceil(options.timeout / 1000);
    $task.fetch({url:options.url,headers:options.headers,method:"GET",opts:{timeout,redirection:false}})
      .then(response => callback(null,response,response.body), error => callback(error,null,null));
  }};
  const $persistentStore = {
    read(key) { return typeof $prefs === "undefined" ? null : $prefs.valueForKey(key); },
    write(value,key) { return typeof $prefs !== "undefined" && $prefs.setValueForKey(value,key); }
  };
// 2021 Abu Dhabi F1 TV replay (1000004712).
// Adds three optional subtitle renditions for the verified replay.
(() => {
  try {
    const EVENT_ID = "1000004712";
    const CDN_HOST = "ott-video-fer-cf.formula1.com";
    const TRACKS = [{"language": "zh-Hans", "name": "简体中文", "uri": "https://ott-video-fer-cf.formula1.com/__f1tv_zh__/1000004712/ab5faf815475-v9/index.m3u8"}, {"language": "zh-Hant-TW", "name": "繁體中文（台灣）", "uri": "https://ott-video-fer-cf.formula1.com/__f1tv_zh__/1000004712/zh-Hant-TW-1ba780d5d70e/index.m3u8"}, {"language": "yue-Hant-HK", "name": "繁體粵語（香港）", "uri": "https://ott-video-fer-cf.formula1.com/__f1tv_zh__/1000004712/yue-Hant-HK-732d2a8e8c21/index.m3u8"}];
    const CACHE_PREFIX = "f1tv_zh_" + EVENT_ID + "_" + TRACKS.map(track => track.uri.split("/").slice(-2)[0]).join("_") + ":";
    const EXPECTED_SEGMENT_COUNT = 1443;

    function fingerprint(text) {
      let first = 2166136261;
      let second = 2246822519;
      for (let i = 0; i < text.length; i += 1) {
        const ch = text.charCodeAt(i);
        first = Math.imul(first ^ ch, 16777619);
        second = Math.imul(second ^ ch, 1597334677);
      }
      return (first >>> 0).toString(16).padStart(8, "0") +
        (second >>> 0).toString(16).padStart(8, "0");
    }

    function mediaPath(value) {
      const noQuery = String(value || "").split(/[?#]/, 1)[0];
      const parts = noQuery.replace(/^https?:\/\/[^/]+/i, "").split("/");
      return parts
        .filter((part, index) => !(index <= 3 && part.length >= 240 && /^[A-Za-z0-9_%.=~-]+$/.test(part)))
        .join("/");
    }

    function parseAttr(line, key) {
      const re = new RegExp("(?:[:,])" + key + '="([^"]*)"');
      const m = line.match(re);
      return m ? m[1] : "";
    }

    function normalizePath(p) {
      const isAbs = p.charAt(0) === "/";
      const trailingSlash = p.length > 1 && p.charAt(p.length - 1) === "/";
      const rawSegs = p.split("/");
      const out = [];
      for (let i = 0; i < rawSegs.length; i += 1) {
        const seg = rawSegs[i];
        if (!seg || seg === ".") continue;
        if (seg === "..") {
          if (out.length > 0 && out[out.length - 1] !== "..") out.pop();
          else if (!isAbs) out.push("..");
          continue;
        }
        out.push(seg);
      }
      let result = (isAbs ? "/" : "") + out.join("/");
      if (trailingSlash && result.charAt(result.length - 1) !== "/") result += "/";
      return result || (isAbs ? "/" : "");
    }

    function splitUrl(urlStr) {
      const s = String(urlStr || "");
      const hashIdx = s.indexOf("#");
      const noHash = hashIdx >= 0 ? s.slice(0, hashIdx) : s;
      const qIdx = noHash.indexOf("?");
      const query = qIdx >= 0 ? noHash.slice(qIdx + 1) : "";
      const beforeQ = qIdx >= 0 ? noHash.slice(0, qIdx) : noHash;
      const m = beforeQ.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):\/\/([^/]+)(\/.*)?$/);
      if (!m) return null;
      return {
        scheme: m[1].toLowerCase(),
        host: m[2],
        path: m[3] || "/",
        query,
      };
    }

    function resolveUrl(rel, base) {
      const r = String(rel || "");
      const b = splitUrl(base);
      if (!r || !b) return "";
      if (/^https?:\/\//i.test(r)) return r.split("#", 1)[0];
      if (r.slice(0, 2) === "//") return b.scheme + ":" + r.split("#", 1)[0];
      const noHash = r.split("#", 1)[0];
      const qIdx = noHash.indexOf("?");
      const rQuery = qIdx >= 0 ? noHash.slice(qIdx + 1) : "";
      const rPath = qIdx >= 0 ? noHash.slice(0, qIdx) : noHash;
      let finalPath;
      if (rPath.charAt(0) === "/") {
        finalPath = normalizePath(rPath);
      } else if (rPath === "") {
        finalPath = b.path;
      } else {
        const lastSlash = b.path.lastIndexOf("/");
        const baseDir = lastSlash >= 0 ? b.path.slice(0, lastSlash + 1) : "/";
        finalPath = normalizePath(baseDir + rPath);
      }
      return b.scheme + "://" + b.host + finalPath + (rQuery ? "?" + rQuery : "");
    }

    function is2021AbuDhabiPlaylist(data) {
      if (typeof data !== "string") return false;
      const lines = data.replace(/^\uFEFF/, "").trimEnd().split(/\r?\n/);
      if (lines[0] !== "#EXTM3U" || lines[lines.length - 1] !== "#EXT-X-ENDLIST") return false;

      const firstSegment = lines.findIndex(line => line.indexOf("#EXTINF:") === 0);
      if (firstSegment < 0) return false;
      const timeline = lines.slice(0, firstSegment);
      const dates = timeline.filter(line => line.indexOf("#EXT-X-PROGRAM-DATE-TIME:") === 0);
      if (dates.length !== 1 ||
          Date.parse(dates[0].slice("#EXT-X-PROGRAM-DATE-TIME:".length)) !== Date.parse("2021-12-12T12:53:20.939Z")) return false;
      if (lines.some(line => /^#EXT-X-(?:DISCONTINUITY|SKIP)(?::|$)/.test(line))) return false;

      const segmentDurations = lines.filter(line => line.indexOf("#EXTINF:") === 0);
      if (segmentDurations.length !== EXPECTED_SEGMENT_COUNT) return false;
      return segmentDurations.every((line, index) => {
        const duration = line.match(/^#EXTINF:(\d+(?:\.\d+)?),/);
        const ms = index === segmentDurations.length - 1 ? 1920 : 5760;
        return duration !== null && Math.round(Number(duration[1]) * 1000) === ms;
      });
    }

    function buildForwardedHeaders(rawHeaders) {
      const allowed = {
        "user-agent": true,
        cookie: true,
        accept: true,
        "accept-language": true,
        referer: true,
        origin: true,
      };
      const out = {};
      if (rawHeaders && typeof rawHeaders === "object") {
        const keys = Object.keys(rawHeaders);
        for (let i = 0; i < keys.length; i += 1) {
          const k = keys[i];
          if (allowed[k.toLowerCase()]) out[k] = rawHeaders[k];
        }
      }
      return out;
    }

    function injectRows(rawBody, lines, anchors) {
      const next = lines.slice();
      const sorted = anchors.slice().sort((a, b) => b.lineIndex - a.lineIndex);
      for (let i = 0; i < sorted.length; i += 1) {
        const anchor = sorted[i];
        const rows = TRACKS.filter(track => !subRows.some(row =>
          row.group === anchor.group && row.pathway === anchor.pathway &&
          row.lang.toLowerCase() === track.language.toLowerCase()
        )).map(track =>
          '#EXT-X-MEDIA:TYPE=SUBTITLES,GROUP-ID="' + anchor.group + '",' +
          'NAME="' + track.name + '",DEFAULT=NO,AUTOSELECT=NO,FORCED=NO,LANGUAGE="' + track.language + '",' +
          (anchor.pathway ? 'PATHWAY-ID="' + anchor.pathway + '",' : "") +
          'URI="' + track.uri + '"'
        );
        next.splice(anchor.lineIndex + 1, 0, ...rows);
      }
      if (next.length === lines.length) return $done({});
      const sep = rawBody.indexOf("\r\n") >= 0 ? "\r\n" : "\n";
      $done({ body: next.join(sep) });
    }

    function readCache(key) {
      try {
        if (typeof $persistentStore !== "undefined" && $persistentStore && typeof $persistentStore.read === "function") {
          return $persistentStore.read(key);
        }
      } catch (_) {}
      return null;
    }

    function writeCache(val, key) {
      try {
        if (typeof $persistentStore !== "undefined" && $persistentStore && typeof $persistentStore.write === "function") {
          $persistentStore.write(val, key);
        }
      } catch (_) {}
    }

    const body = typeof $response !== "undefined" && $response && typeof $response.body === "string"
      ? $response.body
      : "";
    if (!/^\ufeff?#EXTM3U/.test(body) || body.indexOf("#EXT-X-STREAM-INF:") < 0) {
      $done({});
      return;
    }

    const lines = body.split(/\r?\n/);
    const activeGroups = {};
    let hasActiveGroup = false;
    const subRows = [];

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      if (line.indexOf("#EXT-X-STREAM-INF:") === 0) {
        const g = parseAttr(line, "SUBTITLES");
        if (g) {
          activeGroups[g] = true;
          hasActiveGroup = true;
        }
      } else if (line.indexOf("#EXT-X-MEDIA:") === 0 && /(?:[:,])TYPE=SUBTITLES(?:,|$)/i.test(line)) {
        const lang = parseAttr(line, "LANGUAGE");
        subRows.push({ lineIndex: i, line, lang, group: parseAttr(line, "GROUP-ID"), pathway: parseAttr(line, "PATHWAY-ID"), uri: parseAttr(line, "URI") });
      }
    }

    if (subRows.length === 0) {
      $done({});
      return;
    }

    const englishRows = subRows.filter((row) =>
      /^(?:en|eng|en-[-A-Za-z0-9]+)$/i.test(row.lang) && row.group && row.uri
    );
    if (englishRows.length === 0) {
      $done({});
      return;
    }

    const candidateRows = hasActiveGroup
      ? englishRows.filter((row) => !!activeGroups[row.group])
      : englishRows;
    const pool = candidateRows.length > 0 ? candidateRows : englishRows;

    const seenPairs = {};
    const anchors = [];
    for (let i = 0; i < pool.length; i += 1) {
      const row = pool[i];
      const pairKey = row.group + "\0" + (row.pathway || "");
      if (seenPairs[pairKey]) continue;
      seenPairs[pairKey] = true;
      anchors.push(row);
    }

    if (anchors.length === 0) {
      $done({});
      return;
    }

    const reqUrl = typeof $request !== "undefined" && $request ? String($request.url || "") : "";
    const firstEng = anchors[0];
    const engUrl = resolveUrl(firstEng.uri, reqUrl);
    if (!engUrl || engUrl.indexOf("https://" + CDN_HOST + "/") !== 0) {
      $done({});
      return;
    }
    const cacheKey = CACHE_PREFIX + fingerprint(mediaPath(reqUrl)) + ":" + fingerprint(mediaPath(firstEng.uri));
    const cached = readCache(cacheKey);
    if (cached === "match") {
      injectRows(body, lines, anchors);
      return;
    }
    if (cached === "miss") {
      $done({});
      return;
    }

    if (typeof $httpClient === "undefined" || !$httpClient || typeof $httpClient.get !== "function") {
      $done({});
      return;
    }

    const fwdHeaders = buildForwardedHeaders(typeof $request !== "undefined" && $request ? $request.headers : null);
    const parsedMaster = splitUrl(reqUrl);
    const canRetryWithMasterQuery =
      firstEng.uri.indexOf("?") < 0 && !!parsedMaster && !!parsedMaster.query;

    function handlePlaylistResponse(err, resp, data, allowRetry) {
      const status = Number(resp && (resp.statusCode || resp.status)) || 0;
      if ((status === 401 || status === 403) && allowRetry && canRetryWithMasterQuery) {
        const retryUrl = engUrl + "?" + parsedMaster.query;
        $httpClient.get({ url: retryUrl, headers: fwdHeaders, timeout: 8000 }, (e2, r2, d2) => {
          handlePlaylistResponse(e2, r2, d2, false);
        });
        return;
      }
      if (err || status < 200 || status >= 300 || typeof data !== "string") {
        $done({});
        return;
      }
      const matched = is2021AbuDhabiPlaylist(data);
      writeCache(matched ? "match" : "miss", cacheKey);
      if (matched) {
        injectRows(body, lines, anchors);
      } else {
        $done({});
      }
    }

    $httpClient.get({ url: engUrl, headers: fwdHeaders, timeout: 8000 }, (err, resp, data) => {
      handlePlaylistResponse(err, resp, data, true);
    });
  } catch (_) {
    $done({});
  }
})();

})();
