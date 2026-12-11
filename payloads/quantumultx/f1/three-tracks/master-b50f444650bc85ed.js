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
const sources = {"01-australia":{"program":"1295812738","asset":"1883458309","parentProgram":"1508052348","parentAsset":"1883837880","revision":"b0339064d5cd633b","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"02-china":{"program":"1389347814","asset":"1885314432","parentProgram":"1508052348","parentAsset":"1883837880","revision":"384a92b6207a3dae","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com"]},"03-japan":{"program":"1389587301","asset":"1888903834","parentProgram":"1508052348","parentAsset":"1883837880","revision":"57afe433ea7bd6dc","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"04-miami":{"program":"1388274885","asset":"1896200408","parentProgram":"1508052348","parentAsset":"1883837880","revision":"748402da35dd5468","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com"]},"05-canada":{"program":"1387054259","asset":"1896807852","parentProgram":"1508052348","parentAsset":"1883837880","revision":"02f4e0df0b4adf0b","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"06-monaco":{"program":"1400254859","asset":"6777753962","parentProgram":"1508052348","parentAsset":"1883837880","revision":"db33fa8f09d467f9","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"07-barcelona-catalunya":{"program":"1408123471","asset":"6780230676","parentProgram":"1508052348","parentAsset":"1883837880","revision":"03e90009922b40da","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"08-austria":{"program":"1501933967","asset":"6785260398","parentProgram":"1508052348","parentAsset":"1883837880","revision":"7338a466f582041a","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"09-great-britain":{"program":"1432701578","asset":"6787735619","parentProgram":"1508052348","parentAsset":"1883837880","revision":"18519fb6f7c11ec8","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com"]},"10-belgium":{"program":"1455419762","asset":"6792517118","parentProgram":"1508052348","parentAsset":"1883837880","revision":"200cc69617928c66","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"11-hungary":{"program":"1459839116","asset":"6794890133","parentProgram":"1508052348","parentAsset":"1883837880","revision":"b74e3674396c2b75","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"12-netherlands":{"program":"1512533783","asset":"6804453599","parentProgram":"1508052348","parentAsset":"1883837880","revision":"82be817ffebf3be6","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"13-italy-monza":{"program":"1488297299","asset":"6809208396","parentProgram":"1508052348","parentAsset":"1883837880","revision":"258bd8aaf6a7da12","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com"]},"14-spain-madrid":{"program":"1506074346","asset":"6811629530","parentProgram":"1508052348","parentAsset":"1883837880","revision":"51cde636a04486eb","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"15-azerbaijan":{"program":"1508086128","asset":"6816426874","parentProgram":"1508052348","parentAsset":"1883837880","revision":"cdd58fa9d81fd606","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"16-bahrain-malaysia":{"program":"1512668069","asset":"6819005869","parentProgram":"1508052348","parentAsset":"1883837880","revision":"1f5595a8d62b1f19","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"17-singapore":{"program":"1520276942","asset":"6821642346","parentProgram":"1508052348","parentAsset":"1883837880","revision":"b9de46cc7e8e984a","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"18-united-states":{"program":"1532495450","asset":"6826944278","parentProgram":"1508052348","parentAsset":"1883837880","revision":"24ae188ebb5eb64c","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"19-mexico":{"program":"1538969470","asset":"6829562086","parentProgram":"1508052348","parentAsset":"1883837880","revision":"bbb43b6de0e4ec39","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"20-sao-paulo":{"program":"1545460172","asset":"6832346872","parentProgram":"1508052348","parentAsset":"1883837880","revision":"723cebf37ccbecc7","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com"]},"21-las-vegas":{"program":"1560138240","asset":"6837910846","parentProgram":"1508052348","parentAsset":"1883837880","revision":"e4b223d9eea3e510","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"22-qatar":{"program":"1568440161","asset":"6840717596","parentProgram":"1508052348","parentAsset":"1883837880","revision":"c2aacec22481bf75","acceptedMasterRevisions":[],"playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"]},"23-abu-dhabi":{"program":"1576136331","asset":"6843698195","parentProgram":"1508052348","parentAsset":"1883837880","revision":"65f70df56f668cf9","playlist":"","segments":{},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"],"acceptedMasterRevisions":[]}};
const legacyJapanRevision = "";
const hlsParser = (function previewLibrary() {
  function parseUrl(raw) {
    if (typeof raw !== 'string' || /[\s\u0000-\u001f#]/.test(raw)) return null;
    const m = /^https:\/\/([A-Za-z0-9.-]+)(\/[^?]*)?(?:\?(.*))?$/.exec(raw);
    if (!m || !m[1] || m[1].indexOf('..') >= 0) return null;
    const params = Object.create(null), keys = [];
    try {
      if (m[3]) for (const part of m[3].split('&')) {
        if (!part) return null;
        const at = part.indexOf('='), decode = value => decodeURIComponent(value.replace(/\+/g, ' '));
        const key = decode(at < 0 ? part : part.slice(0, at));
        const value = decode(at < 0 ? '' : part.slice(at + 1));
        if (!key || /[\u0000-\u001f\u007f]/.test(key + value) || Object.prototype.hasOwnProperty.call(params, key)) return null;
        params[key] = value; keys.push(key);
      }
    } catch (_) { return null; }
    return {raw: raw, host: m[1].toLowerCase(), pathname: m[2] || '/', params: params, keys: keys};
  }
  function exactKeys(url, keys) {
    return !!url && url.keys.length === keys.length && keys.every(key => Object.prototype.hasOwnProperty.call(url.params, key));
  }
  function sourceUrl(raw, config) {
    const url = parseUrl(raw);
    return url && url.host === 'linear.tv.apple.com' && url.pathname === '/v1/hls/playlist.m3u8'
      && url.params.referenceId === config.referenceId ? url : null;
  }
  function absolute(value, base) {
    if (!value || /^[A-Za-z][A-Za-z0-9+.-]*:/.test(value)) return value;
    const b = parseUrl(base); if (!b) return null;
    if (value.indexOf('//') === 0) return 'https:' + value;
    let resource = value.charAt(0) === '/' ? value : b.pathname.slice(0, b.pathname.lastIndexOf('/') + 1) + value;
    const queryAt = resource.indexOf('?'), query = queryAt < 0 ? '' : resource.slice(queryAt);
    resource = queryAt < 0 ? resource : resource.slice(0, queryAt);
    const parts = [];
    for (const part of resource.split('/')) {
      if (part === '..') { if (!parts.length) return null; parts.pop(); }
      else if (part && part !== '.') parts.push(part);
    }
    return 'https://' + b.host + '/' + parts.join('/') + query;
  }
  function hostPath(value, base) {
    const u = parseUrl(absolute(value, base));
    return u ? u.host + u.pathname : null;
  }
  function attrs(line) {
    const text = line.slice(line.indexOf(':') + 1), pieces = [];
    let quoted = false, start = 0;
    for (let i = 0; i <= text.length; i++) {
      const char = text.charAt(i);
      if (char === '"') quoted = !quoted;
      if ((char === ',' && !quoted) || i === text.length) { pieces.push(text.slice(start, i)); start = i + 1; }
    }
    if (quoted) return null;
    const out = {};
    for (const part of pieces) {
      const at = part.indexOf('='); if (at < 1) return null;
      const key = part.slice(0, at).trim();
      if (Object.prototype.hasOwnProperty.call(out, key) || key === '__proto__') return null;
      let value = part.slice(at + 1).trim();
      if (value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') value = value.slice(1, -1);
      out[key] = value;
    }
    return out;
  }
  function sorted(rows) { return rows.map(row => JSON.stringify(row)).sort(); }
  function identity(body, base) {
    if (typeof body !== 'string' || !/^#EXTM3U\r?\n/.test(body)) return null;
    const lines = body.replace(/\r\n?/g, '\n').split('\n'), variants = [], audio = [], iframe = [], cc = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.indexOf('#EXT-X-STREAM-INF:') === 0) {
        const a = attrs(line); if (!a || !a['PATHWAY-ID'] || a.SUBTITLES != null) return null;
        let value = null;
        for (let j = i + 1; j < lines.length; j++) {
          if (!lines[j]) continue; if (lines[j].charAt(0) === '#') break; value = lines[j]; break;
        }
        const uri = hostPath(value, base); if (!uri) return null;
        variants.push({attrs: a, uri: uri});
      } else if (line.indexOf('#EXT-X-MEDIA:') === 0) {
        const a = attrs(line); if (!a || a.TYPE === 'SUBTITLES') return null;
        if (a.TYPE === 'AUDIO') { const uri = hostPath(a.URI, base); if (!uri) return null; delete a.URI; audio.push({attrs: a, uri: uri}); }
        else if (a.TYPE === 'CLOSED-CAPTIONS') cc.push(a);
      } else if (line.indexOf('#EXT-X-I-FRAME-STREAM-INF:') === 0) {
        const a = attrs(line); if (!a) return null;
        const uri = hostPath(a.URI, base); if (!uri) return null; delete a.URI; iframe.push({attrs: a, uri: uri});
      }
    }
    const pathways = Array.from(new Set(variants.map(row => row.attrs['PATHWAY-ID']))).sort();
    const otherTags = lines.filter(line => line.charAt(0) === '#'
      && !/^#EXT-X-(?:STREAM-INF|I-FRAME-STREAM-INF|MEDIA|CONTENT-STEERING|SESSION-DATA):/.test(line));
    return {variantCount: variants.length, audioCount: audio.length, closedCaptionCount: cc.length,
      variants: sorted(variants), audio: sorted(audio), iframe: sorted(iframe), closedCaptions: sorted(cc), pathways: pathways,
      otherTags: otherTags.sort()};
  }
  function canonicalIdentity(value, config) {
    if (!value) return null;
    if (!config.normalizePathwayRanks) return value;
    const copy = JSON.parse(JSON.stringify(value)), ranks = {};
    for (const raw of copy.variants) {
      const a = JSON.parse(raw).attrs;
      if (!a || !/^\d+$/.test(a['AVERAGE-BANDWIDTH'] || '') || a['AVERAGE-BANDWIDTH'] !== a['_AVG-BANDWIDTH']) return null;
      const number = Number(a['AVERAGE-BANDWIDTH']), rank = number % 10, pathway = a['PATHWAY-ID'];
      if (!Number.isSafeInteger(number) || rank > 2 || (ranks[pathway] !== undefined && ranks[pathway] !== rank)) return null;
      ranks[pathway] = rank;
    }
    if (Object.keys(ranks).sort().join(',') !== config.pathways.slice().sort().join(',') || Object.values(ranks).sort().join(',') !== '0,1,2') return null;
    for (const key of ['variants', 'iframe']) {
      const result = [];
      for (const raw of copy[key]) {
        const row = JSON.parse(raw), a = row.attrs, pathway = a && a['PATHWAY-ID'];
        if (!a || !/^\d+$/.test(a['AVERAGE-BANDWIDTH'] || '') || a['AVERAGE-BANDWIDTH'] !== a['_AVG-BANDWIDTH'] || ranks[pathway] === undefined) return null;
        const number = Number(a['AVERAGE-BANDWIDTH']);
        if (!Number.isSafeInteger(number) || number - ranks[pathway] <= 0) return null;
        a['AVERAGE-BANDWIDTH'] = a['_AVG-BANDWIDTH'] = String(number - ranks[pathway]); result.push(JSON.stringify(row));
      }
      copy[key] = result.sort();
    }
    return copy;
  }
  function sameIdentity(body, source, config) {
    const actual = canonicalIdentity(identity(body, source), config), expected = canonicalIdentity(config.expectedIdentity, config);
    return !!actual && !!expected && JSON.stringify(actual) === JSON.stringify(expected);
  }
  function subtitleUrl(config, file, pathway) {
    return 'https://hls-amt.itunes.apple.com' + config.sidePath + '/' + file + '?rev=' + encodeURIComponent(config.revision)
      + '&ref=' + encodeURIComponent(config.referenceId) + '&pathway=' + encodeURIComponent(pathway);
  }
  function inject(body, source, config) {
    if (!sameIdentity(body, source, config)) return null;
    const lines = body.replace(/\r\n?/g, '\n').split('\n');
    const out = lines.map(line => {
      if (!line) return line;
      if (line.charAt(0) !== '#') return absolute(line, source);
      return line.replace(/([A-Z0-9-]*URI)="([^"]+)"/g, (_, key, value) => key + '=' + JSON.stringify(absolute(value, source)));
    });
    const first = out.findIndex(line => line.indexOf('#EXT-X-STREAM-INF:') === 0); if (first < 0) return null;
    const group = pathway => 'f1-preview-' + config.station + '-' + pathway;
    const tracks = config.pathways.map(pathway => '#EXT-X-MEDIA:TYPE=SUBTITLES,GROUP-ID=' + JSON.stringify(group(pathway))
      + ',NAME="简体中文（预览）",DEFAULT=NO,AUTOSELECT=YES,FORCED=NO,LANGUAGE="zh-Hans",PATHWAY-ID=' + JSON.stringify(pathway)
      + ',URI=' + JSON.stringify(subtitleUrl(config, 'index.m3u8', pathway)));
    out.splice(first, 0, ...tracks);
    for (let i = 0; i < out.length; i++) {
      if (out[i].indexOf('#EXT-X-STREAM-INF:') !== 0) continue;
      const a = attrs(out[i]); if (!a || config.pathways.indexOf(a['PATHWAY-ID']) < 0 || !a.CODECS) return null;
      const codecs = a.CODECS.split(','); if (codecs.indexOf('wvtt') < 0) codecs.push('wvtt');
      out[i] = out[i].replace(/CODECS="[^"]*"/, 'CODECS=' + JSON.stringify(codecs.join(','))) + ',SUBTITLES=' + JSON.stringify(group(a['PATHWAY-ID']));
    }
    return out.join('\n');
  }
  function playlist(config, pathway) {
    let body = '#EXTM3U\n#EXT-X-VERSION:6\n#EXT-X-TARGETDURATION:60\n#EXT-X-MEDIA-SEQUENCE:0\n#EXT-X-PLAYLIST-TYPE:VOD\n';
    for (let i = 0; i < config.segmentCount; i++) {
      const duration = Math.min(60000, config.durationMs - i * 60000);
      if (duration <= 0) return null;
      body += '#EXTINF:' + (duration / 1000).toFixed(3) + ',\n' + subtitleUrl(config, 'seg-' + String(i).padStart(3, '0') + '.vtt', pathway) + '\n';
    }
    return body + '#EXT-X-ENDLIST\n';
  }
  return {parseUrl, exactKeys, sourceUrl, absolute, attrs, identity, canonicalIdentity, sameIdentity, inject, playlist, subtitleUrl};
})();
function absoluteHls(value, base) {
  const path = (typeof base === 'string' ? base : base.href).split('?')[0];
  return value.startsWith('?') ? path + value : hlsParser.absolute(value, path);
}
function localUrl(raw, base) {
  const href = base ? absoluteHls(raw, base) : raw;
  if (typeof href !== 'string' || /[\s\u0000-\u001f#]/.test(href)) throw new Error('Invalid target URL');
  const question = href.indexOf('?');
  const url = hlsParser.parseUrl(question < 0 ? href : href.slice(0, question));
  if (!url) throw new Error('Invalid HTTPS host');
  const multi = new Map();
  const pairs = question < 0 ? [] : href.slice(question + 1).split('&').filter(Boolean);
  const decode = value => decodeURIComponent(value.replace(/\+/g, ' '));
  for (const pair of pairs) {
    const equals = pair.indexOf('=');
    const key = decode(equals < 0 ? pair : pair.slice(0, equals));
    const value = decode(equals < 0 ? '' : pair.slice(equals + 1));
    multi.set(key, [...(multi.get(key) ?? []), value]);
  }
  return {
    href, protocol: 'https:', hostname: url.host, pathname: url.pathname,
    searchParams: {
      size: pairs.length,
      get(key) { return multi.get(key)?.[0] ?? null; },
      getAll(key) { return multi.get(key) ?? []; },
    },
  };
}

function responseReason(status) {
  switch (Number(status)) {
    case 200: return "OK";
    case 201: return "Created";
    case 204: return "No Content";
    case 206: return "Partial Content";
    case 301: return "Moved Permanently";
    case 302: return "Found";
    case 304: return "Not Modified";
    case 400: return "Bad Request";
    case 401: return "Unauthorized";
    case 403: return "Forbidden";
    case 404: return "Not Found";
    case 405: return "Method Not Allowed";
    case 408: return "Request Timeout";
    case 410: return "Gone";
    case 416: return "Range Not Satisfiable";
    case 418: return "I'm a teapot";
    case 422: return "Unprocessable Entity";
    case 429: return "Too Many Requests";
    case 500: return "Internal Server Error";
    case 502: return "Bad Gateway";
    case 503: return "Service Unavailable";
    case 504: return "Gateway Timeout";
    default: return "Unknown";
  }
}

function deliver(status, headers, body) {
  var code = Number(status);
  $done({ status: "HTTP/1.1 " + code + " " + responseReason(code), headers: headers, body: body });
}

function fetchManifest(url, headers, callback) {
  $task.fetch({ url: url, method: "GET", headers: headers }).then(
    function (response) {
      var status = response && response.statusCode != null
        ? response.statusCode
        : response && response.status != null ? response.status : 0;
      var responseHeaders = response && response.headers != null ? response.headers : {};
      var body = response && typeof response.body === "string" ? response.body : "";
      callback(null, status, responseHeaders, body);
    },
    function (error) {
      callback(error, 0, {}, "");
    }
  );
}

"use strict";

const hlsHost = "hls-amt.itunes.apple.com";
const basePath = "/WebObjects/MZPlayLocal.woa/hls/subscription/";
const appleHost = /^play(?:-edge)?\.itunes\.apple\.com$/;
const masterPrefix = "__f1_highlights_8_master";
const trackPrefix = "__f1_highlights_8_zh";

function reply(status, body, type = "text/plain; charset=utf-8", other = {}) {
  deliver(status, { "Content-Type": type, "Cache-Control": "no-store", ...other }, body);
}

function exactQuery(url, key, value) {
  const list = url.searchParams.getAll(key);
  return list.length === 1 && list[0] === value;
}

function isNativeSource(url, path) {
  return url.protocol === "https:" && appleHost.test(url.hostname) &&
    !url.username && !url.password && !url.port && !url.hash && url.pathname === basePath + path;
}

function exactMaster(url, source) {
  return isNativeSource(url, "playlist.m3u8") &&
    exactQuery(url, "id", source.program) && exactQuery(url, "a", source.asset);
}

function exactDonor(url, source, group) {
  const cdn = url.searchParams.get("cdn") || "";
  const ids = (key, parent, leaf) => exactQuery(url, key, leaf) || exactQuery(url, key, parent + " " + leaf) ||
    exactQuery(url, key, parent + "+" + leaf);
  return isNativeSource(url, "stream/playlist.m3u8") && source.groups.includes(group) &&
    exactQuery(url, "mainAssetAdamId", source.asset) && ids("a", source.parentAsset, source.asset) &&
    ids("p", source.parentProgram, source.program) && /^vod-(?:ap|fa|ak)-aoc\.tv\.apple\.com$/.test(cdn) &&
    group === "subtitles_" + cdn;
}

function readAttributes(line) {
  return Object.fromEntries([...line.matchAll(/(?:^|[:,])([A-Z0-9-]+)=("[^"]*"|[^,]*)/g)]
    .map(([, key, value]) => [key, value]));
}

function resolveNative(line, base) {
  const absolute = (uri) => { const value = absoluteHls(uri, base); if (!value) throw new Error("Invalid native URI"); return value; };
  if (!line.trim()) return line;
  if (!line.startsWith("#")) return absolute(line);
  return line.replace(/([A-Z0-9-]*URI)="([^"]+)"/g, (_, key, uri) => key + '="' + absolute(uri) + '"');
}

function augmentMaster(body, native, source, station) {
  if (!body.startsWith("#EXTM3U") || !body.includes("#EXT-X-STREAM-INF:")) return null;
  const rows = body.replace(/\r/g, "").split("\n");
  const variants = new Set(rows.filter((line) => line.startsWith("#EXT-X-STREAM-INF:"))
    .map((line) => readAttributes(line).SUBTITLES));
  const additions = new Map();
  const firstIndex = rows.findIndex((line) => line.startsWith("#EXT-X-MEDIA:TYPE=SUBTITLES,"));
  if (firstIndex < 0) return null;
  for (const row of rows) {
    if (!row.startsWith("#EXT-X-MEDIA:")) continue;
    const attrs = readAttributes(row);
    const group = attrs["GROUP-ID"]?.slice(1, -1);
    if (attrs.TYPE !== "SUBTITLES" || attrs.LANGUAGE !== '"en"' || attrs.FORCED !== "NO" ||
        !attrs.CHARACTERISTICS?.includes("public.accessibility.transcribes-spoken-dialog") ||
        !variants.has(attrs["GROUP-ID"]) || !attrs.URI) continue;
    if (!exactDonor(localUrl(attrs.URI.slice(1, -1), native), source, group)) continue;
    delete attrs.CHARACTERISTICS;
    Object.assign(attrs, {
      LANGUAGE: '"zh-Hans"', NAME: '"简体中文"', DEFAULT: "NO", AUTOSELECT: "YES", FORCED: "NO",
      "ASSOC-LANGUAGE": '"zh"', "STABLE-RENDITION-ID": '"highlights-8-' + station + '-' + source.revision + '"',
      URI: '"https://' + hlsHost + '/' + trackPrefix + '/' + station + '/index.m3u8?rev=' + source.revision + '"',
    });
    const pathway = attrs["PATHWAY-ID"] ?? "";
    additions.set(group + pathway, "#EXT-X-MEDIA:" + Object.entries(attrs).map(([key, val]) => key + "=" + val).join(","));
  }
  if (!source.groups.every((group) => [...additions.keys()].some((key) => key.startsWith(group)))) return null;
  const absolute = rows.map((line) => resolveNative(line, native));
  absolute.splice(firstIndex, 0, ...additions.values());
  return absolute.join("\n");
}

function serve() {
  const url = localUrl($request.url);
  if (url.protocol !== "https:" || url.hostname !== hlsHost || url.port || url.username || url.password || url.hash) return reply(404, "");
  const [empty, namespace, token, name, ...rest] = url.pathname.split("/");
  const legacyMaster = legacyJapanRevision && namespace === masterPrefix && token === "japan";
  const station = legacyMaster ? "03-japan" : token;
  const source = Object.hasOwn(sources, station) && sources[station];
  if (!source || empty || rest.length) return reply(404, "");
  const master = namespace === masterPrefix;
  const current = exactQuery(url, "rev", legacyMaster ? legacyJapanRevision : source.revision);
  const migrated = master && !legacyMaster && source.acceptedMasterRevisions.some((revision)=>exactQuery(url,"rev",revision));
  if (!current && !migrated) return reply(404, "");
  if (namespace === trackPrefix && url.searchParams.size === 1) {
    if (name === "index.m3u8") return reply(200, source.playlist, "application/vnd.apple.mpegurl");
    if (Object.hasOwn(source.segments, name)) return reply(200, source.segments[name], "text/vtt; charset=utf-8");
  }
  if (namespace !== masterPrefix || name !== "index.m3u8" || url.searchParams.size !== 2 ||
      url.searchParams.getAll("src").length !== 1) return reply(404, "");
  const native = localUrl(url.searchParams.get("src"));
  if (!exactMaster(native, source)) return reply(404, "");
  const headers = Object.fromEntries(Object.entries($request.headers || {})
    .filter(([key]) => !/^(?:host|content-length|accept-encoding|range)$/i.test(key)));
  fetchManifest(native.href, headers, (error, status, _headers, body) => {
    if (error || Number(status) !== 200 || typeof body !== "string") {
      return reply(302, "", "text/plain", { Location: native.href });
    }
    let result;
    try { result = augmentMaster(body, native, source, station); }
    catch (_) { result = null; }
    if (!result) return reply(302, "", "text/plain", { Location: native.href });
    return reply(200, result, "application/vnd.apple.mpegurl");
  });
}

try { serve(); } catch (_) { reply(404, ""); }
}});
})();
