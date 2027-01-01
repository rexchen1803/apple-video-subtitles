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
const replayConfigs = [{"station":"21-las-vegas","referenceId":"umc.cmr.f1live.sp.kc2u2tlvwg373tboxy54uvwk","revision":"lv20261123a","aliases":[],"masterPath":"/__f1_lv_live_preview/master.m3u8"}];
const f1pvLibrary = (function previewLibrary() {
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
      && url.params.referenceId === config.referenceId && (!config.serviceId || url.params.serviceId === config.serviceId) ? url : null;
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
function pvFinishWithPreview(value) {
  if (value && typeof value.body === 'string') {
    try {
      const obj = JSON.parse(value.body); let changed = false;
      function visit(node) {
        if (!node || typeof node !== 'object') return;
        for (const key of Object.keys(node)) {
          if (key === 'hlsUrl' && typeof node[key] === 'string') {
            const original = node[key];
            const config = replayConfigs.find(c => f1pvLibrary.sourceUrl(original, c));
            if (config) { node[key] = 'https://hls-amt.itunes.apple.com' + config.masterPath + '?rev=' + encodeURIComponent(config.revision) + '&src=' + encodeURIComponent(original); changed = true; }
          } else visit(node[key]);
        }
      }
      visit(obj); if (changed) value = Object.assign({}, value, {body: JSON.stringify(obj)});
    } catch (_) {}
  }
  $done(value);
}
const shelfRevisions = {"6822052354":"nov1103-af0ce1150f0c","6822101531":"nov1103-74a882e2b88d","6820740030":"nov1103-7376a389d1f6","6822052746":"movie1202-c0fd8fccb443","6828242395":"movie1202-c43d76d6bfee","6841149796":"movie0101e-4fd9183fb1f00b74","6842180466":"movie0101e-f9b7c2bd602187e2","6837035662":"movie0101e-24d4c9fd5b0e1677","6834541000":"movie0101e-60ee89c5cf9422d1","6835606269":"movie0101e-542ed9a52ab3188c","6842183969":"movie0101e-8b9f5114d8d1ad2f","6836968478":"movie0101e-dfc8012bec622769","6844703377":"movie0101e-524eb4a9feb720c0","6842184857":"movie0101e-c75fe43b5d068436","6835606390":"movie0101e-6c1d5dc0c30537c5","6842144132":"movie0101e-5be03405ae3577d8","6845194045":"movie0101e-f1fb36189ffa2bdc","6844695869":"movie0101e-77cf87985b3bfb2a","6842184901":"movie0101e-da995d667896fe51","6835604599":"movie0101e-29b8efd50b2a0db1","6804779236":"movie0101e-8d37d2d444e33374"};
const targets = {"6822052354":"1995-12-monkeys","6822101531":"1989-dead-poets-society","6820740030":"1988-big","6822052746":"2004-the-notebook","6828242395":"2012-the-five-year-engagement","6841149796":"1984-ghostbusters","6842180466":"2013-lone-survivor","6837035662":"2019-ad-astra","6834541000":"2002-gangs-of-new-york","6835606269":"2010-due-date","6842183969":"2010-the-book-of-eli","6836968478":"1993-sleepless-in-seattle","6844703377":"2018-the-equalizer-2","6842184857":"1980-the-shining","6835606390":"2007-michael-clayton","6842144132":"2000-meet-the-parents","6845194045":"1983-risky-business","6844695869":"2010-the-other-guys","6842184901":"2012-magic-mike","6835604599":"2004-dodgeball-a-true-underdog-story","6804779236":"2008-step-brothers"};
const seriesTargets = {};
const seriesBridgeBase = "https://hls-amt.itunes.apple.com/__apple_series_master/";
const bridgeBase = "https://hls-amt.itunes.apple.com/__apple_movie_master/";
const f1Replays = [{"slug":"australia","programId":"1337486392","assetId":"1881724926","revision":"f1aur22m1"},{"slug":"china","programId":"1337522687","assetId":"1881777941","revision":"f1cnr21m2"},{"slug":"japan","programId":"1326620577","assetId":"1881763666","revision":"f1jpr20m1"},{"slug":"miami","programId":"1364568578","assetId":"1881733891","revision":"f1mir20m1"},{"slug":"canada","programId":"1392837560","assetId":"1881753363","revision":"f1car20m1"},{"slug":"monaco","programId":"1411825097","assetId":"1881742204","revision":"f1mcr25m1"},{"slug":"barcelona-catalunya","programId":"1413846083","assetId":"1881690171","revision":"f1bar17m1"},{"slug":"austria","programId":"1429344944","assetId":"1882150267","revision":"f1atr22m1"},{"slug":"great-britain","programId":"1436852938","assetId":"1881739464","revision":"f1gbr26m1"},{"slug":"belgium","programId":"1457248952","assetId":"1881786635","revision":"f1ber12m1"},{"slug":"hungary","programId":"1461869625","assetId":"1881700068","revision":"f1hur32m1"},{"slug":"netherlands","programId":"1478680801","assetId":"1882152939","revision":"f1ntr23m1"},{"slug":"spain","programId":"1497835498","assetId":"1881721455","revision":"f1spr22m1"},{"slug":"italy-monza","programId":"1498372256","assetId":"1881758693","revision":"italy-r7-b1d0b3c2f4d9"},{"slug":"azerbaijan","programId":"1509835184","assetId":"1882094604","revision":"azr1-76f792623176"},{"slug":"bahrain-malaysia","programId":"1526866852","assetId":"6819360836","revision":"bhm1-57ce7a36cff3"},{"slug":"bahrain-malaysia","programId":"1529375473","assetId":"6819360836","revision":"bhm1-57ce7a36cff3"},{"slug":"singapore","programId":"1525529454","assetId":"1881782888","revision":"20261024r7"},{"slug":"united-states","programId":"1536601273","assetId":"1881678292","revision":"20261107r6"},{"slug":"mexico","programId":"1543396071","assetId":"1882105309","revision":"f1mx20261117r6"},{"slug":"sao-paulo","programId":"1549722223","assetId":"1881773247","revision":"f1sp20261123r1-74233bf75e98"},{"slug":"las-vegas","programId":"1566068311","assetId":"1881713891","revision":"lv-41f700d8e325"},{"slug":"qatar","programId":"1572286726","assetId":"1881705361","revision":"f1qatar-6679bb251dec1b24"},{"slug":"abu-dhabi","programId":"1580653276","assetId":"1882152232","revision":"f1abu-e47fc02c9a977ce6"}];
function nativePlaybackUrl(value) {
  return String(value || "").replace(/^https:\/\/play-edge-cdn\.itunes\.apple\.com/i, "https://play-edge.itunes.apple.com").replace(/^https:\/\/play-cdn\.itunes\.apple\.com/i, "https://play.itunes.apple.com");
}
const storeTargets = {"270736157:864622971":"2004-spider-man-2","211845306:564944781":"2003-the-italian-job","209960866:542491817":"2006-the-prestige","1288813671:667988349":"2017-blade-runner-2049","1748285955:1196987666":"2023-godzilla-minus-one"};
const storeRevisions = {"270736157:864622971":"v261230a-33cb01e6","211845306:564944781":"v261224a-ae82b8e4","209960866:542491817":"v261225a-f08ad87d","1288813671:667988349":"v261224a-7063e35a","1748285955:1196987666":"v261224a-978d9ecc"};
function storeBridgeUrl(value) {
  if (typeof value !== "string" || /[\u0000-\u0020\u007f\\]/.test(value)) return null;
  const match = /^https:\/\/play(?:-edge)?\.itunes\.apple\.com\/WebObjects\/MZPlayLocal\.woa\/hls\/playlist\.m3u8\?([^#]+)$/.exec(value);
  if (!match) return null;

  let asset, program;
  for (const part of match[1].split("&")) {
    if (!part) return null;
    const separator = part.indexOf("=");
    if (separator < 1) return null;
    let key, item;
    try {
      key = decodeURIComponent(part.slice(0, separator));
      item = decodeURIComponent(part.slice(separator + 1));
    } catch (_) {
      return null;
    }
    if (key === "a" || key === "mainAssetAdamId") {
      if (asset !== undefined || !/^\d+$/.test(item)) return null;
      asset = item;
    } else if (key === "id") {
      if (program !== undefined || !/^\d+$/.test(item)) return null;
      program = item;
    }
  }

  if (asset === undefined || program === undefined) return null;
  const identity = asset + ":" + program;
  if (!Object.prototype.hasOwnProperty.call(storeTargets, identity)) return null;
  return "https://hls-amt.itunes.apple.com/__apple_movie_master/" + storeTargets[identity] +
    "/index.m3u8?rev=" + storeRevisions[identity] + "&src=" + encodeURIComponent(value);
}

function bridgeHlsUrl(value) {
  const store = storeBridgeUrl(value);
  if (store !== null) return store;
  try {
    const nativeAddress = nativePlaybackUrl(value), url = localUrl(nativeAddress);
    if (/^play(?:-edge)?\.itunes\.apple\.com$/.test(url.hostname) &&
        url.pathname === '/WebObjects/MZPlayLocal.woa/hls/subscription/playlist.m3u8' &&
        url.searchParams.getAll('id').length === 1 && url.searchParams.getAll('a').length === 1) {
      const entry = [{"kind":"race-in-30","asset":"6840741662","program":"1568600425","revision":"62f18af1cc830012","station":"22-qatar","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6837919154","program":"1560312730","revision":"14a3fdb21ee0f8be","station":"21-las-vegas","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6832361633","program":"1545552493","revision":"90fd1300b1a60a10","station":"20-sao-paulo","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6829581066","program":"1539061371","revision":"7f08d9bf40e7adba","station":"19-mexico","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6826957571","program":"1535022492","revision":"3855026e0dd7679a","station":"18-united-states","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6821666850","program":"1520556359","revision":"6abca1bdbf1e1705","station":"17-singapore","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6819025966","program":"1512699727","revision":"5bd179867540538f","station":"16-bahrain-malaysia","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6816444841","program":"1507828780","revision":"1710526218b157c8","station":"15-azerbaijan","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6811639928","program":"1495716584","revision":"384c283c3b9fc147","station":"14-spain-madrid","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6809211999","program":"1506625603","revision":"2e6f55269c97610e","station":"13-italy-monza","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6804464275","program":"1476545004","revision":"aef77da0aadab58e","station":"12-netherlands","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6794899891","program":"1466482980","revision":"fbc7762ef6d9af3b","station":"11-hungary","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6792535351","program":"1512671542","revision":"79a15cf81bb28425","station":"10-belgium","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6787748069","program":"1512669621","revision":"3240d117a1c4c6ac","station":"09-great-britain","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6785276085","program":"1425561741","revision":"05e6593cde6eb813","station":"08-austria","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6780246769","program":"1495758634","revision":"e724616411ecfe32","station":"07-barcelona-catalunya","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"6777769194","program":"1495788679","revision":"9fd4efc240ba5ab9","station":"06-monaco","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"1896808709","program":"1387048919","revision":"3d9ed01ded041592","station":"05-canada","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"1896202744","program":"1389278436","revision":"7e2e78814aa51f54","station":"04-miami","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"1888918091","program":"1389231842","revision":"28f13219aee4565a","station":"03-japan","prefix":"__f1_race_in_30"},{"kind":"highlights-8","asset":"1883458309","program":"1295812738","revision":"b0339064d5cd633b","station":"01-australia","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"1885314432","program":"1389347814","revision":"384a92b6207a3dae","station":"02-china","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"1888903834","program":"1389587301","revision":"57afe433ea7bd6dc","station":"03-japan","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"1896200408","program":"1388274885","revision":"748402da35dd5468","station":"04-miami","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"1896807852","program":"1387054259","revision":"02f4e0df0b4adf0b","station":"05-canada","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6777753962","program":"1400254859","revision":"db33fa8f09d467f9","station":"06-monaco","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6780230676","program":"1408123471","revision":"03e90009922b40da","station":"07-barcelona-catalunya","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6785260398","program":"1501933967","revision":"7338a466f582041a","station":"08-austria","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6787735619","program":"1432701578","revision":"18519fb6f7c11ec8","station":"09-great-britain","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6792517118","program":"1455419762","revision":"200cc69617928c66","station":"10-belgium","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6794890133","program":"1459839116","revision":"b74e3674396c2b75","station":"11-hungary","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6804453599","program":"1512533783","revision":"82be817ffebf3be6","station":"12-netherlands","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6809208396","program":"1488297299","revision":"258bd8aaf6a7da12","station":"13-italy-monza","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6811629530","program":"1506074346","revision":"51cde636a04486eb","station":"14-spain-madrid","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6816426874","program":"1508086128","revision":"cdd58fa9d81fd606","station":"15-azerbaijan","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6819005869","program":"1512668069","revision":"1f5595a8d62b1f19","station":"16-bahrain-malaysia","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6821642346","program":"1520276942","revision":"b9de46cc7e8e984a","station":"17-singapore","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6826944278","program":"1532495450","revision":"24ae188ebb5eb64c","station":"18-united-states","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6829562086","program":"1538969470","revision":"bbb43b6de0e4ec39","station":"19-mexico","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6832346872","program":"1545460172","revision":"723cebf37ccbecc7","station":"20-sao-paulo","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6837910846","program":"1560138240","revision":"e4b223d9eea3e510","station":"21-las-vegas","prefix":"__f1_highlights_8"},{"kind":"highlights-8","asset":"6840717596","program":"1568440161","revision":"c2aacec22481bf75","station":"22-qatar","prefix":"__f1_highlights_8"},{"kind":"race-in-30","asset":"6843730884","program":"1576258979","revision":"8f9d37914fbfcf0b","station":"23-abu-dhabi","prefix":"__f1_race_in_30"},{"kind":"highlights-8","asset":"6843698195","program":"1576136331","revision":"65f70df56f668cf9","station":"23-abu-dhabi","prefix":"__f1_highlights_8"},{"kind":"race-in-30","asset":"6843739603","program":"1576313768","revision":"8f9d37914fbfcf0b","station":"23-abu-dhabi","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"1883461270","program":"1348201192","revision":"942b3237e63d1889","station":"01-australia","prefix":"__f1_race_in_30"},{"kind":"race-in-30","asset":"1885321389","program":"1390149803","revision":"4cb8dd192e0712e1","station":"02-china","prefix":"__f1_race_in_30"}].find(row => row.asset === url.searchParams.get('a') && row.program === url.searchParams.get('id'));
      if (entry) return 'https://hls-amt.itunes.apple.com/' + entry.prefix + '_master/' + entry.station +
        '/index.m3u8?rev=' + encodeURIComponent(entry.revision) + '&src=' + encodeURIComponent(nativeAddress);
    }
  } catch (_) {}

  if (typeof value !== "string" || !/^https:\/\/play(?:-edge)?(?:-cdn)?\.itunes\.apple\.com\//i.test(value)) return value;
  for (const assetId of Object.keys(seriesTargets)) {
    if (!value.includes(assetId)) continue;
    const source = nativePlaybackUrl(value);
    return seriesBridgeBase + seriesTargets[assetId] + "/index.m3u8?rev=dts8-20260920d&src=" + encodeURIComponent(source);
  }
  try {
    const url = new URL(nativePlaybackUrl(value));
    const replay = f1Replays.find((item) =>
      /^play(?:-edge)?.itunes.apple.com$/i.test(url.hostname) &&
      url.pathname === "/WebObjects/MZPlayLocal.woa/hls/subscription/playlist.m3u8" &&
      url.searchParams.get("id") === item.programId &&
      url.searchParams.get("a") === item.assetId
    );
    if (replay) return "https://hls-amt.itunes.apple.com/__f1_replay_master/" + replay.slug + "/index.m3u8?rev=" + replay.revision + "&src=" + encodeURIComponent(url.toString());
  } catch (_) {}
  for (const assetId of Object.keys(targets)) {
    if (!value.includes(assetId)) continue;
    const source = nativePlaybackUrl(value);
    return bridgeBase + targets[assetId] + "/index.m3u8?rev=" + (shelfRevisions[assetId] || (assetId === "6796433608" ? "v260925a" : "v260904a")) + "&src=" + encodeURIComponent(source);
  }
  return value;
}
function rewrite(value) {
  if (Array.isArray(value)) return value.map(rewrite);
  if (!value || typeof value !== "object") return value;
  const output = {};
  for (const key of Object.keys(value)) output[key] = key === "hlsUrl" ? bridgeHlsUrl(value[key]) : rewrite(value[key]);
  return output;
}
try {
  const body = typeof $response.body === "string" ? JSON.parse($response.body) : null;
  if (!body) pvFinishWithPreview({});
  else pvFinishWithPreview({ body: JSON.stringify(rewrite(body)) });
} catch (_) { pvFinishWithPreview({}); }
