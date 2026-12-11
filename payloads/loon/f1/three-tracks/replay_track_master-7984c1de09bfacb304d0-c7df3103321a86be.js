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

// Surge request script for exact F1 replay synthetic masters. Native
// video/audio/subtitle resources remain on their original Apple hosts.
const replayConfigs = {"australia":{"programId":"1337486392","assetId":"1881724926","revision":"f1aur22m1","stableRenditionId":"australia-2026-r22-zh-hans-m1"},"china":{"programId":"1337522687","assetId":"1881777941","revision":"f1cnr21m2","stableRenditionId":"china-2026-r21-zh-hans-m2"},"japan":{"programId":"1326620577","assetId":"1881763666","revision":"f1jpr20m1","stableRenditionId":"japan-2026-r20-zh-hans-m1"},"miami":{"programId":"1364568578","assetId":"1881733891","revision":"f1mir20m1","stableRenditionId":"miami-2026-r20-zh-hans-m1"},"canada":{"programId":"1392837560","assetId":"1881753363","revision":"f1car20m1","stableRenditionId":"canada-2026-r20-zh-hans-m1"},"monaco":{"programId":"1411825097","assetId":"1881742204","revision":"f1mcr25m1","stableRenditionId":"monaco-2026-r25-zh-hans-m1"},"barcelona-catalunya":{"programId":"1413846083","assetId":"1881690171","revision":"f1bar17m1","stableRenditionId":"barcelona-catalunya-2026-r17-zh-hans-m1"},"austria":{"programId":"1429344944","assetId":"1882150267","revision":"f1atr22m1","stableRenditionId":"austria-2026-r22-zh-hans-m1"},"great-britain":{"programId":"1436852938","assetId":"1881739464","revision":"f1gbr26m1","stableRenditionId":"great-britain-2026-r26-zh-hans-m1"},"belgium":{"programId":"1457248952","assetId":"1881786635","revision":"f1ber12m1","stableRenditionId":"belgium-2026-r12-zh-hans-m1"},"hungary":{"programId":"1461869625","assetId":"1881700068","revision":"f1hur32m1","stableRenditionId":"hungary-2026-r32-zh-hans-m1"},"netherlands":{"programId":"1478680801","assetId":"1882152939","revision":"f1ntr23m1","stableRenditionId":"netherlands-2026-r23-zh-hans-m1"},"spain":{"programId":"1497835498","assetId":"1881721455","revision":"f1spr22m1","stableRenditionId":"spain-2026-r22-zh-hans-m1"},"azerbaijan":{"programId":"1509835184","assetId":"1882094604","revision":"azr1-76f792623176","stableRenditionId":"azerbaijan-2026-r1-76f792623176"},"bahrain-malaysia":{"programId":"1526866852","programIds":["1526866852","1529375473"],"assetId":"6819360836","revision":"bhm1-57ce7a36cff3","stableRenditionId":"bahrain-malaysia-2026-r1-zh-hans-57ce7a36cff3"},"singapore":{"programId":"1525529454","assetId":"1881782888","revision":"20261024r7","stableRenditionId":"sg-zh-Hans-20261024r7"},"united-states":{"programId":"1536601273","assetId":"1881678292","revision":"20261107r6","stableRenditionId":"us-2026-zh-standard-r6"},"mexico":{"programId":"1543396071","assetId":"1882105309","revision":"f1mx20261117r6","stableRenditionId":"mx-2026-standard-r6-zh-Hans"},"sao-paulo":{"programId":"1549722223","assetId":"1881773247","revision":"f1sp20261123r1-74233bf75e98","stableRenditionId":"sao-paulo-2026-standard-r1-zh-Hans"}};

const replaySlugPattern = Object.keys(replayConfigs).join("|");

function requestConfig(value) {
  try {
    const url = new URL(value);
    const match = url.pathname.match(new RegExp(`^/__f1_replay_master/(${replaySlugPattern})/index\\.m3u8$`));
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
    if (
      url.protocol !== "https:" ||
      !/^play(?:-edge)?\.itunes\.apple\.com$/i.test(url.hostname) ||
      url.pathname !== "/WebObjects/MZPlayLocal.woa/hls/subscription/playlist.m3u8" ||
      !(config.programIds || [config.programId]).includes(url.searchParams.get("id")) ||
      url.searchParams.get("a") !== config.assetId
    ) return null;
    return url.toString();
  } catch (_) {
    return null;
  }
}

function absoluteUrl(value, baseUrl) {
  try { return new URL(value, baseUrl).toString(); } catch (_) { return value; }
}

function quotedAttribute(line, name) {
  return line.match(new RegExp(`${name}="([^"]+)"`))?.[1] || null;
}

function setAttribute(line, name, value, quoted = false) {
  const pattern = new RegExp(`${name}=(?:"[^"]*"|[^,]*)`);
  const rendered = `${name}=${quoted ? `"${value}"` : value}`;
  return pattern.test(line) ? line.replace(pattern, rendered) : `${line},${rendered}`;
}

function removeAttribute(line, name) {
  const pattern = new RegExp(`,${name}=(?:"[^"]*"|[^,]*)`);
  return line.replace(pattern, "");
}

function absoluteizeMaster(lines, baseUrl) {
  return lines.map((line) => {
    if (!line) return line;
    if (!line.startsWith("#")) return absoluteUrl(line, baseUrl);
    return line.replace(/([A-Z0-9-]*URI)="([^"]+)"/g, (_, name, value) =>
      `${name}="${absoluteUrl(value, baseUrl)}"`,
    );
  });
}

function chineseRowsForGroup(lines, group, baseUrl, config) {
  const rows = lines.filter((line) =>
    line.startsWith("#EXT-X-MEDIA:") &&
    line.includes("TYPE=SUBTITLES") &&
    quotedAttribute(line, "GROUP-ID") === group &&
    quotedAttribute(line, "FORCED") !== "YES" &&
    /^en(?:-|$)/i.test(quotedAttribute(line, "LANGUAGE") || ""),
  );
  const byPathway = new Map();
  for (const row of rows) {
    const pathway = quotedAttribute(row, "PATHWAY-ID") || "__default__";
    if (!byPathway.has(pathway)) byPathway.set(pathway, row);
  }
  if (!byPathway.size) return null;
  return [...byPathway.values()].map((row) => {
    const donor = absoluteUrl(quotedAttribute(row, "URI") || "", baseUrl);
    if (!/^https:\/\//i.test(donor)) return null;
    let output = setAttribute(row, "LANGUAGE", "zh-Hans", true);
    output = setAttribute(output, "NAME", "简体中文", true);
    output = removeAttribute(output, "CHARACTERISTICS");
    output = setAttribute(output, "DEFAULT", "NO");
    output = setAttribute(output, "AUTOSELECT", "YES");
    output = setAttribute(output, "FORCED", "NO");
    output = setAttribute(output, "ASSOC-LANGUAGE", "zh", true);
    output = setAttribute(output, "STABLE-RENDITION-ID", config.stableRenditionId, true);
    const playlist = `https://hls-amt.itunes.apple.com/__f1_replay_zh/${config.slug}/index.m3u8?rev=${config.revision}&src=${encodeURIComponent(donor)}`;
    return setAttribute(output, "URI", playlist, true);
  });
}

function injectTrack(body, baseUrl, config) {
  if (
    typeof body !== "string" ||
    !body.startsWith("#EXTM3U") ||
    !body.includes("#EXT-X-STREAM-INF:")
  ) return null;
  const lines = body.replace(/\r/g, "").split("\n");
  if (lines.some((line) => line.includes(`STABLE-RENDITION-ID="${config.stableRenditionId}"`))) {
    return absoluteizeMaster(lines, baseUrl).join("\n");
  }
  const groups = [...new Set(lines
    .filter((line) => line.startsWith("#EXT-X-STREAM-INF:"))
    .map((line) => quotedAttribute(line, "SUBTITLES"))
    .filter(Boolean))];
  if (!groups.length) return null;
  const chineseRows = groups.flatMap((group) => chineseRowsForGroup(lines, group, baseUrl, config) || []);
  if (!chineseRows.length) return null;
  const firstSubtitle = lines.findIndex((line) =>
    line.startsWith("#EXT-X-MEDIA:") && line.includes("TYPE=SUBTITLES"),
  );
  if (firstSubtitle < 0) return null;
  lines.splice(firstSubtitle, 0, ...chineseRows);
  return absoluteizeMaster(lines, baseUrl).join("\n");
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
  fail(400, "Invalid F1 replay master source");
} else {
  $httpClient.get({ url: upstream, headers: upstreamHeaders(), timeout: 10000 }, (error, response, data) => {
    if (error || !response || Number(response.status) !== 200 || typeof data !== "string") {
      fail(response ? Number(response.status) || 502 : 502, error || "F1 replay master fetch failed");
      return;
    }
    const body = injectTrack(data, upstream, config);
    if (!body) { fail(502, "F1 replay master injection failed"); return; }
    $done({ response: { status: 200, headers: { "Content-Type": "application/vnd.apple.mpegurl", "Cache-Control": "no-store" }, body } });
  });
}
}});
})();
