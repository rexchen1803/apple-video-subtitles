const config = {"id":"2023-godzilla-minus-one","role":"manifest","revision":"v261224a-978d9ecc","segmented":true,"asset":"1748285955","program":"1196987666","language":"en","playlistPaths":["/itunes-assets/HLSVideo211/v4/a7/a1/c4/a7a1c4ec-95d6-52ab-a703-a154726fff94/P1196987666_A1748285955_en_subtitles_V2.m3u8","/itunes-assets/HLSVideo211/v4/b6/df/63/b6df6343-8952-1605-5c15-0b43a91de2f4/P1196987666_A1748285955_en_subtitles_V1.m3u8"]};
function serveStoreMovie(cfg, request, get, done) {
  const mediaType = 'application/vnd.apple.mpegurl';
  const textType = 'text/plain; charset=utf-8';
  const base = 'https://hls-amt.itunes.apple.com';
  const bridge = '/__apple_movie_zh/' + cfg.id;
  const assetDir = '/__apple_movie_master/' + cfg.id;
  function parse(raw) {
    if (typeof raw !== 'string' || /[\s\\#\u0000-\u001f\u007f]/.test(raw)) return null;
    const match = /^https:\/\/([a-z0-9.-]+)(\/[^?]*)?(?:\?(.*))?$/i.exec(raw);
    if (!match) return null;
    const params = Object.create(null);
    for (const pair of match[3] ? match[3].split('&') : []) {
      const at = pair.indexOf('=');
      if (at <= 0) return null;
      const name = decodeURIComponent(pair.slice(0, at));
      const value = decodeURIComponent(pair.slice(at + 1));
      if (!name || /[\u0000-\u001f\u007f]/.test(name + value)) return null;
      (params[name] ||= []).push(value);
    }
    const host = match[1].toLowerCase();
    return { origin: 'https://' + host, host, path: match[2] || '/', params };
  }
  function single(url, key) {
    return url.params[key]?.length === 1 ? url.params[key][0] : undefined;
  }
  function absolute(value, url) {
    if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(value)) return value;
    if (value.startsWith('//')) return 'https:' + value;
    const baseUrl = parse(url);
    if (value.startsWith('/')) return baseUrl.origin + value;
    if (value.startsWith('?')) return baseUrl.origin + baseUrl.path + value;
    const at = value.indexOf('?');
    const relativePath = at < 0 ? value : value.slice(0, at);
    const segments = baseUrl.path.slice(0, baseUrl.path.lastIndexOf('/') + 1).split('/');
    segments.pop();
    for (const piece of relativePath.split('/')) {
      if (piece === '..') {
        if (segments.length > 1) segments.pop();
      } else if (piece !== '.') segments.push(piece);
    }
    return baseUrl.origin + segments.join('/') + (at < 0 ? '' : value.slice(at));
  }
  function attr(line, key) {
    return new RegExp('(?:^|[:,])' + key + '="([^"]*)"').exec(line)?.[1];
  }
  function setAttr(line, key, value) {
    const expression = new RegExp(',' + key + '=(?:"[^"]*"|[^,]*)');
    return line.replace(expression, '') + ',' + key + '=' + value;
  }
  function safeGet(url, use) {
    const headers = {};
    for (const [key, value] of Object.entries(request.headers || {})) {
      if (!/^(?:host|content-length|accept-encoding|range)$/i.test(key)) headers[key] = value;
    }
    get({ url, headers }, (error, status, body) => {
      try {
        if (error || Number(status) !== 200 || typeof body !== 'string') throw new Error();
        done(200, use(body), mediaType);
      } catch (_) {
        done(502, 'Unverified movie response', textType);
      }
    });
  }
  function target(role, src) {
    const file = role === 'subtitle' ? '/full.webvtt' : '/index.m3u8';
    return base + bridge + file + '?rev=' + cfg.revision + (src ? '&src=' + encodeURIComponent(src) : '');
  }
  function pathway(url) {
    return /^vod-(ap|fa|ak)-amt\.tv\.apple\.com$/.exec(url?.host)?.[1];
  }
  function injectMaster(body, url) {
    const lines = body.replace(/\r/g, '').split('\n');
    const featureIds = lines.filter(line => line.startsWith('#EXT-X-SESSION-DATA:')
      && attr(line, 'DATA-ID') === 'com.apple.hls.feature.adam-id');
    if (lines[0] !== '#EXTM3U' || featureIds.length !== 1 || attr(featureIds[0], 'VALUE') !== cfg.asset) throw new Error();
    const output = lines.map(line => !line ? line : line.startsWith('#')
      ? line.replace(/([A-Z0-9-]*URI)="([^"]*)"/g, (_, key, value) => key + '="' + absolute(value, url) + '"')
      : absolute(line, url));
    const streams = output.filter((line, index) => {
      if (!line.startsWith('#EXT-X-STREAM-INF:')) return false;
      if (!output[index + 1] || output[index + 1].startsWith('#')) throw new Error();
      return true;
    });
    const subtitles = output.filter(line => line.startsWith('#EXT-X-MEDIA:TYPE=SUBTITLES,'));
    if (subtitles.some(line => attr(line, 'LANGUAGE') === 'zh-Hans')) throw new Error();
    const groups = Object.create(null);
    for (const stream of streams) {
      const key = attr(stream, 'PATHWAY-ID');
      const group = attr(stream, 'SUBTITLES') || 'subtitles_vod-' + key + '-amt.tv.apple.com';
      if (!['ap', 'fa', 'ak'].includes(key) || (groups[key] && groups[key] !== group)) throw new Error();
      groups[key] = group;
    }
    if (Object.keys(groups).length !== 3) throw new Error();
    const added = [];
    for (const [key, group] of Object.entries(groups)) {
      const rend = 'STABLE-RENDITION-ID="' + cfg.id + '-zh-hans-' + cfg.revision + '"';
      if (cfg.playlistPaths) {
        const donors = subtitles.filter(line => attr(line, 'PATHWAY-ID') === key
          && attr(line, 'GROUP-ID') === group && attr(line, 'LANGUAGE') === cfg.language
          && /,FORCED=NO(?:,|$)/.test(line) && !attr(line, 'CHARACTERISTICS')
          && pathway(parse(attr(line, 'URI'))) === key && cfg.playlistPaths.includes(parse(attr(line, 'URI')).path));
        if (donors.length !== 1) throw new Error();
        const donor = donors[0];
        let row = donor;
        const attributes = {
          LANGUAGE: '"zh-Hans"', NAME: '"简体中文"', 'ASSOC-LANGUAGE': '"zh"',
          DEFAULT: 'NO', AUTOSELECT: 'YES', FORCED: 'NO',
          'STABLE-RENDITION-ID': rend.slice(rend.indexOf('=') + 1),
          URI: '"' + target('playlist', attr(donor, 'URI')) + '"',
        };
        for (const [name, value] of Object.entries(attributes)) row = setAttr(row, name, value);
        added.push(row);
      } else {
        added.push('#EXT-X-MEDIA:TYPE=SUBTITLES,GROUP-ID="' + group + '",LANGUAGE="zh-Hans",NAME="简体中文",'
          + 'AUTOSELECT=YES,DEFAULT=NO,FORCED=NO,ASSOC-LANGUAGE="zh",' + rend
          + ',PATHWAY-ID="' + key + '",URI="' + target('playlist') + '"');
      }
    }
    const anchor = output.findIndex(line => line.startsWith('#EXT-X-MEDIA:TYPE=SUBTITLES,') || line.startsWith('#EXT-X-STREAM-INF:'));
    output.splice(anchor, 0, ...added);
    return output.map(line => line.startsWith('#EXT-X-STREAM-INF:') && !attr(line, 'SUBTITLES')
      ? line + ',SUBTITLES="' + groups[attr(line, 'PATHWAY-ID')] + '"' : line).join('\n');
  }
  function rewritePlaylist(body, nativeUrl, nativeSource) {
    // Compare the full tag stream and exact ordered segment paths. Drop only URI queries from the comparison.
    const normalized = body.replace(/\r/g, '').trimEnd().split('\n');
    const uris = [];
    const geometry = normalized.map(line => {
      if (!line || line.startsWith('#')) return line;
      const uri = absolute(line, nativeUrl);
      const parsed = parse(uri);
      if (parsed?.host !== nativeSource.host) throw new Error();
      uris.push(uri);
      return parsed.path;
    }).join('\n');
    if (geometry !== cfg.playlists[nativeSource.path]) throw new Error();
    let i = 0;
    return normalized.map(line => !line || line.startsWith('#') ? line : target('subtitle', uris[i++])).join('\n') + '\n';
  }
  try {
    const url = parse(request?.url);
    const route = cfg.role === 'manifest' ? assetDir + '/index.m3u8'
      : bridge + (cfg.role === 'playlist' ? '/index.m3u8' : '/full.webvtt');
    const needsSource = cfg.role === 'manifest' || cfg.segmented;
    if (!url || url.origin !== base || url.path !== route || single(url, 'rev') !== cfg.revision
      || Object.hasOwn(url.params, 'src') !== needsSource) throw new Error();
    const sourceUrl = single(url, 'src');
    const source = parse(sourceUrl);
    if (cfg.role === 'manifest') {
      if (!source || !['play.itunes.apple.com', 'play-edge.itunes.apple.com'].includes(source.host)
        || source.path !== '/WebObjects/MZPlayLocal.woa/hls/playlist.m3u8'
        || single(source, 'id') !== cfg.program
        || !((single(source, 'a') === cfg.asset && !Object.hasOwn(source.params, 'mainAssetAdamId'))
          || (single(source, 'mainAssetAdamId') === cfg.asset && !Object.hasOwn(source.params, 'a')))) throw new Error();
      let fetchUrl = sourceUrl;
      for (const name of ['supportsInterstitials', 'useInterstitialForFirstPlaySequenceItem']) {
        const value = single(url, name);
        if (value !== undefined && !Object.hasOwn(source.params, name)) fetchUrl += '&' + name + '=' + encodeURIComponent(value);
      }
      safeGet(fetchUrl, body => injectMaster(body, fetchUrl));
    } else if (cfg.role === 'playlist') {
      if (!cfg.segmented) return done(200, cfg.body, mediaType);
      if (!pathway(source) || !Object.hasOwn(cfg.playlists, source.path)) throw new Error();
      safeGet(sourceUrl, body => rewritePlaylist(body, sourceUrl, source));
    } else {
      if (cfg.segmented && (!pathway(source) || !Object.hasOwn(cfg.index, source.path))) throw new Error();
      const body = cfg.segmented ? cfg.bodies[cfg.index[source.path]] : cfg.body;
      done(200, body, 'text/vtt; charset=utf-8');
    }
  } catch (_) {
    done(400, 'Invalid movie request', textType);
  }
}
serveStoreMovie(config, $request,
  (params, reply) => $task.fetch({ ...params, method: 'GET' }).then(
    result => reply(null, result.statusCode, result.body), error => reply(error)),
  (status, body, type) => {
    const phrase = { 200: 'OK', 400: 'Bad Request', 502: 'Bad Gateway' }[status];
    $done({ status: 'HTTP/1.1 ' + status + ' ' + phrase, headers: { 'Content-Type': type, 'Cache-Control': 'no-store' }, body });
  });
