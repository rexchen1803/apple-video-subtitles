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
// Loon JavaScriptCore does not need to supply browser URL globals.
// The release scripts use only HTTP(S) resolution and read-only query access.
const URL = class {
  constructor(input, base) {
    let value = String(input);
    if (/[^\S ]|[\\\u0000-\u001f\u007f]/.test(value)) throw new Error('Invalid URL');
    if (!/^[A-Za-z][A-Za-z\d+.-]*:/.test(value)) {
      if (!base) throw new Error('URL base required');
      const parent = new URL(String(base));
      if (value.startsWith('//')) value = parent.protocol + value;
      else if (value.startsWith('/')) value = parent.origin + value;
      else if (value.startsWith('?')) value = parent.origin + parent.pathname + value;
      else if (value.startsWith('#')) value = parent.origin + parent.pathname + parent.search + value;
      else if (!value) value = parent.origin + parent.pathname + parent.search;
      else value = parent.origin + parent.pathname.slice(0, parent.pathname.lastIndexOf('/') + 1) + value;
    }
    const match = /^(https?:)\/\/([^\/?#]+)(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i.exec(value);
    if (!match) throw new Error('Invalid HTTP URL');
    const [, protocol, authority, pathname = '/', search = '', hash = ''] = match;
    const host = /^([A-Za-z\d.-]+)(?::(\d{1,5}))?$/.exec(authority);
    if (!host || host[1].includes('..') || Number(host[2]) > 65535 || /^\./.test(host[1])) {
      throw new Error('Invalid HTTP host');
    }
    this.protocol = protocol.toLowerCase();
    this.hostname = host[1].toLowerCase();
    const port = host[2] === undefined ? '' : String(Number(host[2]));
    this.port = (this.protocol === 'https:' && port === '443') || (this.protocol === 'http:' && port === '80') ? '' : port;
    this.host = this.hostname + (this.port ? ':' + this.port : '');
    this.origin = this.protocol + '//' + this.host;
    this.username = '';
    this.password = '';
    const parts = pathname.split('/'), canonical = [];
    for (let i = 1; i < parts.length; i++) {
      const component = parts[i], dot = component.replace(/%2e/gi, '.');
      if (dot === '..') canonical.pop();
      if (dot !== '.' && dot !== '..') canonical.push(component);
      else if (i === parts.length - 1) canonical.push('');
    }
    this.pathname = '/' + canonical.join('/').replace(/ /g, '%20');
    this.search = search === '?' ? '' : search.replace(/ /g, '%20');
    this.hash = hash === '#' ? '' : hash.replace(/ /g, '%20');
    this.href = this.origin + this.pathname + this.search + this.hash;
    const decode = part => decodeURIComponent(part.replace(/\+/g, ' '));
    const pairs = this.search.slice(1).split('&').filter(Boolean).map(term => {
      const offset = term.indexOf('=');
      return offset < 0 ? [decode(term), ''] : [decode(term.slice(0, offset)), decode(term.slice(offset + 1))];
    });
    const getAll = name => pairs.filter(([key]) => key === name).map(([, val]) => val);
    this.searchParams = { getAll, get: name => getAll(name)[0] ?? null, size: pairs.length };
  }
  toString() { return this.href; }
};

// Surge request script for exact Chinese sidecar playlists. Synthetic VTT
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

function selectTimelineEquivalentTrack(lines, baseUrl, config) {
  const programId = queryValue(baseUrl, "p");
  if (config.slug === "bahrain-malaysia" && programId === "1526866852") {
    const rows = lines.filter(line => line && !line.startsWith("#"));
    const firstMatch = /(?:^|\/)P1526866852_A6819360836_(en_subtitles_V\d+)-0\.webvtt(?:\?|$)/.exec(rows[0] || "");
    if (!firstMatch || !firstMatch[1]) return null;
    const matchedTrack = firstMatch[1];
    const sequenceTags = lines.filter(line => line.startsWith("#EXT-X-MEDIA-SEQUENCE:"));
    const sequence = sequenceTags.length === 0 ? null : /^#EXT-X-MEDIA-SEQUENCE:(\d+)$/.exec(sequenceTags[0]);
    if (sequenceTags.length > 1 || (sequenceTags.length === 1 && (!sequence || lines.indexOf(sequenceTags[0]) > lines.indexOf(rows[0])))
      || ![null,0].includes(sequence === null ? null : Number(sequence[1]))) return null;
    const endlistCount = lines.filter(line => line === "#EXT-X-ENDLIST").length;
    if (rows.length !== 323 || endlistCount > 1 || (true && endlistCount !== 1)
      || lines.some(line => /^#EXT-X-(?:BYTERANGE|DISCONTINUITY|DISCONTINUITY-SEQUENCE|MAP|SKIP|GAP)(?:$|:)/.test(line))) return null;
    let duration = null;
    let index = 0;
    for (const line of lines) {
      if (line.startsWith("#EXTINF:")) {
        const match = /^#EXTINF:(\d+(?:\.\d+)?),/.exec(line);
        if (duration !== null || !match) return null;
        duration = Number(match[1]);
      } else if (line && !line.startsWith("#")) {
        if (duration !== (index === 49 || index === 280 ? 120 : index === 322 ? 4.065 : 60)) return null;
        duration = null;
        index += 1;
      }
    }
    if (duration !== null || index !== 323) return null;
    return { ...config, subtitleTracks: { ...(config.subtitleTracks || {}), ["1526866852"]: matchedTrack } };
  }
  if (config.slug === "bahrain-malaysia" && programId === "1529375473") {
    const rows = lines.filter(line => line && !line.startsWith("#"));
    const firstMatch = /(?:^|\/)P1529375473_A6819360836_(en_subtitles_V\d+)-0\.webvtt(?:\?|$)/.exec(rows[0] || "");
    if (!firstMatch || !firstMatch[1]) return null;
    const matchedTrack = firstMatch[1];
    const sequenceTags = lines.filter(line => line.startsWith("#EXT-X-MEDIA-SEQUENCE:"));
    const sequence = sequenceTags.length === 0 ? null : /^#EXT-X-MEDIA-SEQUENCE:(\d+)$/.exec(sequenceTags[0]);
    if (sequenceTags.length > 1 || (sequenceTags.length === 1 && (!sequence || lines.indexOf(sequenceTags[0]) > lines.indexOf(rows[0])))
      || ![null,0].includes(sequence === null ? null : Number(sequence[1]))) return null;
    const endlistCount = lines.filter(line => line === "#EXT-X-ENDLIST").length;
    if (rows.length !== 323 || endlistCount > 1 || (true && endlistCount !== 1)
      || lines.some(line => /^#EXT-X-(?:BYTERANGE|DISCONTINUITY|DISCONTINUITY-SEQUENCE|MAP|SKIP|GAP)(?:$|:)/.test(line))) return null;
    let duration = null;
    let index = 0;
    for (const line of lines) {
      if (line.startsWith("#EXTINF:")) {
        const match = /^#EXTINF:(\d+(?:\.\d+)?),/.exec(line);
        if (duration !== null || !match) return null;
        duration = Number(match[1]);
      } else if (line && !line.startsWith("#")) {
        if (duration !== (index === 49 || index === 280 ? 120 : index === 322 ? 4.065 : 60)) return null;
        duration = null;
        index += 1;
      }
    }
    if (duration !== null || index !== 323) return null;
    return { ...config, subtitleTracks: { ...(config.subtitleTracks || {}), ["1529375473"]: matchedTrack } };
  }
  return config;
}

function selectEquivalentBahrainTrack(lines, baseUrl, config) {
  if (config.slug !== "bahrain-malaysia" || queryValue(baseUrl, "p") !== "1529375473") return config;
  const rows = lines.filter(line => line && !line.startsWith("#"));
  if (!/(?:^|\/)P1529375473_A6819360836_en_subtitles_V2-0\.webvtt(?:\?|$)/.test(rows[0] || "")) return config;

  // This alternate Apple track uses the accepted 323-segment Bahrain timeline.
  const sequenceTags = lines.filter(line => line.startsWith("#EXT-X-MEDIA-SEQUENCE:"));
  const sequence = sequenceTags.length === 0 ? null : /^#EXT-X-MEDIA-SEQUENCE:(\d+)$/.exec(sequenceTags[0]);
  if (sequenceTags.length > 1 || (sequenceTags.length === 1 && (!sequence || lines.indexOf(sequenceTags[0]) > lines.indexOf(rows[0])))
    || ![null,0].includes(sequence === null ? null : Number(sequence[1]))) return null;
  const endlistCount = lines.filter(line => line === "#EXT-X-ENDLIST").length;
  if (rows.length !== 323 || endlistCount > 1 || (true && endlistCount !== 1)
    || lines.some(line => /^#EXT-X-(?:BYTERANGE|DISCONTINUITY|DISCONTINUITY-SEQUENCE|MAP|SKIP|GAP)(?:$|:)/.test(line))) return null;
  let duration = null;
  let index = 0;
  for (const line of lines) {
    if (line.startsWith("#EXTINF:")) {
      const match = /^#EXTINF:(\d+(?:\.\d+)?),/.exec(line);
      if (duration !== null || !match) return null;
      duration = Number(match[1]);
    } else if (line && !line.startsWith("#")) {
      if (duration !== (index === 49 || index === 280 ? 120 : index === 322 ? 4.065 : 60)) return null;
      duration = null;
      index += 1;
    }
  }
  if (duration !== null || index !== 323) return null;
  return { ...config, subtitleTracks: { ...config.subtitleTracks, ["1529375473"]: "en_subtitles_V2" } };
}

function injectPlaylist(body, baseUrl, config) {
  if (typeof body !== "string" || !body.startsWith("#EXTM3U")) return null;
  const lines = body.replace(/\r/g, "").split("\n");
  config = selectEquivalentBahrainTrack(lines, baseUrl, config);
  if (!config) return null;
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
}});
})();
