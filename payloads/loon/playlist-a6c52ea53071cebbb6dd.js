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
