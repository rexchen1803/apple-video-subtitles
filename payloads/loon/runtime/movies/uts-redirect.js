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

const targets = {"6793021118":"1982-et-the-extra-terrestrial","6793332306":"1997-titanic","6793615720":"1999-the-sixth-sense","6793717567":"2000-charlies-angels","6793692948":"2001-zoolander","6800163537":"2002-the-bourne-identity","6793717467":"2002-the-rookie","6793304264":"2004-i-robot","6793733076":"2004-the-aviator","6793692535":"2007-zodiac","6793695228":"2008-forgetting-sarah-marshall","6793346155":"2009-the-proposal","6793326577":"2011-mission-impossible-ghost-protocol","6792903247":"2012-21-jump-street","6793683930":"2012-looper","6792938265":"2014-gone-girl","6799243858":"2015-the-martian","6793693246":"2016-arrival","6804782509":"2013-the-wolf-of-wall-street","6804788858":"2013-her","6804781135":"2010-the-social-network","6804923769":"2003-master-and-commander","6802779390":"2012-zero-dark-thirty","6804557496":"2003-school-of-rock","6804925972":"1986-ferris-buellers-day-off","6802449163":"2007-superbad","6803646799":"1992-a-league-of-their-own","6804791114":"2004-troy","6794488214":"2005-war-of-the-worlds","6806102086":"2008-mamma-mia","6803647112":"2010-easy-a","6803646767":"2008-definitely-maybe","6804789316":"2009-the-informant"};
const bridgeBase = "https://hls-amt.itunes.apple.com/__apple_movie_master/";
const f1Replays = [{"slug":"australia","programId":"1337486392","assetId":"1881724926","revision":"f1aur22m1"},{"slug":"china","programId":"1337522687","assetId":"1881777941","revision":"f1cnr21m2"},{"slug":"japan","programId":"1326620577","assetId":"1881763666","revision":"f1jpr20m1"},{"slug":"miami","programId":"1364568578","assetId":"1881733891","revision":"f1mir20m1"},{"slug":"canada","programId":"1392837560","assetId":"1881753363","revision":"f1car20m1"},{"slug":"monaco","programId":"1411825097","assetId":"1881742204","revision":"f1mcr25m1"},{"slug":"barcelona-catalunya","programId":"1413846083","assetId":"1881690171","revision":"f1bar17m1"},{"slug":"austria","programId":"1429344944","assetId":"1882150267","revision":"f1atr22m1"},{"slug":"great-britain","programId":"1436852938","assetId":"1881739464","revision":"f1gbr26m1"},{"slug":"belgium","programId":"1457248952","assetId":"1881786635","revision":"f1ber12m1"},{"slug":"hungary","programId":"1461869625","assetId":"1881700068","revision":"f1hur32m1"},{"slug":"netherlands","programId":"1478680801","assetId":"1882152939","revision":"f1ntr23m1"}];
function nativePlaybackUrl(value) {
  return String(value || "").replace(/^https:\/\/play-edge-cdn\.itunes\.apple\.com/i, "https://play-edge.itunes.apple.com").replace(/^https:\/\/play-cdn\.itunes\.apple\.com/i, "https://play.itunes.apple.com");
}
function bridgeHlsUrl(value) {
  if (typeof value !== "string" || !/^https:\/\/play(?:-edge)?(?:-cdn)?\.itunes\.apple\.com\//i.test(value)) return value;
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
    return bridgeBase + targets[assetId] + "/index.m3u8?rev=v260904a&src=" + encodeURIComponent(source);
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
  if (!body) $done({});
  else $done({ body: JSON.stringify(rewrite(body)) });
} catch (_) { $done({}); }
