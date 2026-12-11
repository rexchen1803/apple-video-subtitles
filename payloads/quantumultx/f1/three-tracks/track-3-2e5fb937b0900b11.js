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
const sources = {"23-abu-dhabi":{"program":"1576136331","asset":"6843698195","parentProgram":"1508052348","parentAsset":"1883837880","revision":"65f70df56f668cf9","playlist":"#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:63\n#EXT-X-PLAYLIST-TYPE:VOD\n#EXTINF:5.15500,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/slate.webvtt?rev=65f70df56f668cf9\n#EXT-X-DISCONTINUITY\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-001.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-002.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-003.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-004.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-005.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-006.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-007.webvtt?rev=65f70df56f668cf9\n#EXTINF:63.00100,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-008.webvtt?rev=65f70df56f668cf9\n#EXT-X-ENDLIST\n","segments":{"slate.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\n","seg-001.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0001\n00:00:00.680 --> 00:00:04.220 align:middle line:75%,start position:50%,middle\nGitHub：rexchen1803\n阿布扎比站现在起跑！\n\nH8-0002\n00:00:04.560 --> 00:00:09.380 align:middle line:75%,start position:50%,middle\nKimi抢到领先 第一个到弯心！\n\nH8-0003\n00:00:09.620 --> 00:00:11.072 align:middle line:75%,start position:50%,middle\n哈贾尔起步不顺\n\nH8-0004\n00:00:11.072 --> 00:00:13.769 align:middle line:75%,start position:50%,middle\nKimi1号弯走宽了 好险！\n\nH8-0005\n00:00:13.769 --> 00:00:15.636 align:middle line:75%,start position:50%,middle\n哈贾尔已经丢了领先\n\nH8-0006\n00:00:15.720 --> 00:00:18.440 align:middle line:75%,start position:50%,middle\n但还有机会 Kimi 哈贾尔 潘子\n\nH8-0007\n00:00:18.740 --> 00:00:20.766 align:middle line:75%,start position:50%,middle\n皇帝起步掉了一位\n\nH8-0008\n00:00:20.766 --> 00:00:22.116 align:middle line:75%,start position:50%,middle\n世界冠军领跑\n\nH8-0009\n00:00:22.200 --> 00:00:26.140 align:middle line:75%,start position:50%,middle\n看皮亚和汉密尔顿贴得多近\n\nH8-0010\n00:00:26.360 --> 00:00:28.400 align:middle line:75%,start position:50%,middle\n维斯塔潘能借势杀上来吗？\n\nH8-0011\n00:00:28.500 --> 00:00:31.916 align:middle line:75%,start position:50%,middle\n他想从第3抢到第2\n\nH8-0012\n00:00:32.000 --> 00:00:34.027 align:middle line:75%,start position:50%,middle\nKimi在拉开差距\n\nH8-0013\n00:00:34.027 --> 00:00:37.180 align:middle line:75%,start position:50%,middle\n收官战首圈 他要切断对手的尾流\n\nH8-0014\n00:00:37.300 --> 00:00:39.720 align:middle line:75%,start position:50%,middle\n哈贾尔又追了回来\n\nH8-0015\n00:00:39.840 --> 00:00:43.120 align:middle line:75%,start position:50%,middle\n他切内线 哈贾尔要争回领先\n\nH8-0016\n00:00:43.320 --> 00:00:45.240 align:middle line:75%,start position:50%,middle\nKimi不肯让\n\nH8-0017\n00:00:45.560 --> 00:00:46.634 align:middle line:75%,start position:50%,middle\nKimi守住了\n\nH8-0018\n00:00:46.634 --> 00:00:48.476 align:middle line:75%,start position:50%,middle\n后面的潘子可能有机会\n\nH8-0019\n00:00:48.560 --> 00:00:50.420 align:middle line:75%,start position:50%,middle\n皮亚冲出赛道\n\nH8-0020\n00:00:50.420 --> 00:00:52.280 align:middle line:75%,start position:50%,middle\n汉密尔顿就在他旁边\n\nH8-0021\n00:00:52.520 --> 00:00:53.680 align:middle line:75%,start position:50%,middle\n真是寸土必争\n\nH8-0022\n00:00:53.880 --> 00:00:56.780 align:middle line:75%,start position:50%,middle\n这场争斗真精彩 还没分出胜负\n\nH8-0023\n00:00:56.920 --> 00:01:00.000 align:middle line:75%,start position:50%,middle\n来到9号弯 就看谁胆子大了\n\n","seg-002.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0023\n00:01:00.000 --> 00:01:00.780 align:middle line:75%,start position:50%,middle\n来到9号弯 就看谁胆子大了\n\nH8-0024\n00:01:01.140 --> 00:01:04.300 align:middle line:75%,start position:50%,middle\n哈贾尔试着走外线\n\nH8-0025\n00:01:04.580 --> 00:01:06.364 align:middle line:75%,start position:50%,middle\n还在并排争抢\n\nH8-0026\n00:01:06.364 --> 00:01:09.040 align:middle line:75%,start position:50%,middle\n领跑的仍是安东内利\n\nH8-0027\n00:01:09.260 --> 00:01:10.636 align:middle line:75%,start position:50%,middle\n太精彩了！\n\nH8-0028\n00:01:10.720 --> 00:01:12.616 align:middle line:75%,start position:50%,middle\n维斯塔潘从内线钻了进来\n\nH8-0029\n00:01:12.616 --> 00:01:14.340 align:middle line:75%,start position:50%,middle\n他刚才一直在耐心等待\n\nH8-0030\n00:01:14.620 --> 00:01:16.818 align:middle line:75%,start position:50%,middle\n队友刚才拼得漂亮\n\nH8-0031\n00:01:16.818 --> 00:01:19.016 align:middle line:75%,start position:50%,middle\n现在轮到他有机会\n\nH8-0032\n00:01:19.100 --> 00:01:23.080 align:middle line:75%,start position:50%,middle\n他要追上世界冠军 看能不能超过去\n\nH8-0033\n00:01:24.820 --> 00:01:26.704 align:middle line:75%,start position:50%,middle\n林德布拉德又退赛了\n\nH8-0034\n00:01:26.704 --> 00:01:27.960 align:middle line:75%,start position:50%,middle\n「后轴弯了」\n\nH8-0035\n00:01:29.420 --> 00:01:30.880 align:middle line:75%,start position:50%,middle\n加大师冲出赛道很远\n\nH8-0036\n00:01:31.680 --> 00:01:35.220 align:middle line:75%,start position:50%,middle\n对 他碰到了刹车点标牌 然后...\n\nH8-0037\n00:01:35.400 --> 00:01:36.400 align:middle line:75%,start position:50%,middle\n这下太冒失了\n\nH8-0038\n00:01:37.140 --> 00:01:38.406 align:middle line:75%,start position:50%,middle\n加大师被罚5秒\n\nH8-0039\n00:01:38.406 --> 00:01:41.300 align:middle line:75%,start position:50%,middle\n这是这位法国车手第200场大奖赛\n\nH8-0040\n00:01:43.400 --> 00:01:46.000 align:middle line:75%,start position:50%,middle\n潘子进站 跟他的车载看\n\nH8-0041\n00:01:46.000 --> 00:01:47.300 align:middle line:75%,start position:50%,middle\n红牛开始换胎\n\nH8-0042\n00:01:47.580 --> 00:01:49.720 align:middle line:75%,start position:50%,middle\n换上中性胎\n\nH8-0043\n00:01:49.860 --> 00:01:53.760 align:middle line:75%,start position:50%,middle\n其他车队会跟进吗？用时2.5秒\n\nH8-0044\n00:01:54.760 --> 00:01:57.600 align:middle line:75%,start position:50%,middle\n「维斯塔潘进站偏早 专心跑」\n\nH8-0045\n00:01:59.620 --> 00:02:00.000 align:middle line:75%,start position:50%,middle\nKimi进站了 哈贾尔紧跟着\n\n","seg-003.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0045\n00:02:00.000 --> 00:02:02.000 align:middle line:75%,start position:50%,middle\nKimi进站了 哈贾尔紧跟着\n\nH8-0046\n00:02:02.380 --> 00:02:04.091 align:middle line:75%,start position:50%,middle\n哦 这下要耽误他了\n\nH8-0047\n00:02:04.091 --> 00:02:06.016 align:middle line:75%,start position:50%,middle\n可能会改变整个局面\n\nH8-0048\n00:02:06.100 --> 00:02:09.060 align:middle line:75%,start position:50%,middle\n两队维修位的位置让他不得不等\n\nH8-0049\n00:02:09.160 --> 00:02:11.238 align:middle line:75%,start position:50%,middle\n红牛是不是算准了他得等\n\nH8-0050\n00:02:11.238 --> 00:02:13.316 align:middle line:75%,start position:50%,middle\n才做了这么漂亮的策略？\n\nH8-0051\n00:02:13.400 --> 00:02:16.156 align:middle line:75%,start position:50%,middle\n他们会说Kimi进站你也进吗？\n\nH8-0052\n00:02:16.156 --> 00:02:17.156 align:middle line:75%,start position:50%,middle\n往窗外看\n\nH8-0053\n00:02:17.240 --> 00:02:18.760 align:middle line:75%,start position:50%,middle\n维斯塔潘在哪儿？\n\nH8-0054\n00:02:18.920 --> 00:02:22.560 align:middle line:75%,start position:50%,middle\n到1号弯弯心就见分晓\n\nH8-0055\n00:02:22.780 --> 00:02:25.016 align:middle line:75%,start position:50%,middle\nKimi出来了 马上就知道了\n\nH8-0056\n00:02:25.016 --> 00:02:26.016 align:middle line:75%,start position:50%,middle\n果然！\n\nH8-0057\n00:02:26.100 --> 00:02:28.600 align:middle line:75%,start position:50%,middle\n维斯塔潘抢到实际领先\n\nH8-0058\n00:02:30.400 --> 00:02:33.500 align:middle line:75%,start position:50%,middle\n他在追近！只差0.4秒\n\nH8-0059\n00:02:33.860 --> 00:02:36.270 align:middle line:75%,start position:50%,middle\n皇帝极晚刹车扎进内线\n\nH8-0060\n00:02:36.270 --> 00:02:38.460 align:middle line:75%,start position:50%,middle\n车轮锁死 还是拐过去了\n\nH8-0061\n00:02:38.780 --> 00:02:40.324 align:middle line:75%,start position:50%,middle\n他能保住位置吗？\n\nH8-0062\n00:02:40.324 --> 00:02:42.060 align:middle line:75%,start position:50%,middle\n哇 哈贾尔冲出了赛道\n\nH8-0063\n00:02:42.260 --> 00:02:43.968 align:middle line:75%,start position:50%,middle\n哈贾尔回到赛道\n\nH8-0064\n00:02:43.968 --> 00:02:45.676 align:middle line:75%,start position:50%,middle\n皇帝还要再攻\n\nH8-0065\n00:02:45.760 --> 00:02:47.920 align:middle line:75%,start position:50%,middle\n皇帝把刹车拖到极限\n\nH8-0066\n00:02:47.920 --> 00:02:49.216 align:middle line:75%,start position:50%,middle\n才有这个机会\n\nH8-0067\n00:02:49.300 --> 00:02:52.580 align:middle line:75%,start position:50%,middle\n他还要抢内线 哈贾尔肯定不肯让\n\nH8-0068\n00:02:52.980 --> 00:02:55.000 align:middle line:75%,start position:50%,middle\n这算持续获益\n\nH8-0069\n00:02:55.560 --> 00:02:58.040 align:middle line:75%,start position:50%,middle\n看这次能不能把位置抢回来\n\n","seg-004.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0070\n00:03:00.620 --> 00:03:03.740 align:middle line:75%,start position:50%,middle\n皇帝走内线 哈贾尔再次防守\n\nH8-0071\n00:03:03.880 --> 00:03:07.340 align:middle line:75%,start position:50%,middle\n这次留了空间 皇帝先到弯心\n\nH8-0072\n00:03:07.740 --> 00:03:12.160 align:middle line:75%,start position:50%,middle\n拉塞尔超过哈贾尔 升到第5！\n\nH8-0073\n00:03:14.180 --> 00:03:18.076 align:middle line:75%,start position:50%,middle\n迈凯伦看起来很有机会出其不意\n\nH8-0074\n00:03:18.160 --> 00:03:21.400 align:middle line:75%,start position:50%,middle\n他们包揽前两名 软胎的速度还不错\n\nH8-0075\n00:03:21.560 --> 00:03:23.120 align:middle line:75%,start position:50%,middle\n潘子 哈贾尔和梅赛德斯\n\nH8-0076\n00:03:23.320 --> 00:03:26.540 align:middle line:75%,start position:50%,middle\n他们的中性胎能撑到最后吗？\n\nH8-0077\n00:03:26.660 --> 00:03:28.233 align:middle line:75%,start position:50%,middle\n如果他们还得进站\n\nH8-0078\n00:03:28.233 --> 00:03:30.200 align:middle line:75%,start position:50%,middle\n迈凯伦就还有机会争胜\n\nH8-0079\n00:03:32.140 --> 00:03:34.690 align:middle line:75%,start position:50%,middle\nKimi看到了反超机会\n\nH8-0080\n00:03:34.690 --> 00:03:37.240 align:middle line:75%,start position:50%,middle\n后面老汉在追哈贾尔\n\nH8-0081\n00:03:37.380 --> 00:03:40.020 align:middle line:75%,start position:50%,middle\n老汉昨天还夸过他\n\nH8-0082\n00:03:40.240 --> 00:03:42.120 align:middle line:75%,start position:50%,middle\n但现在争的是名次\n\nH8-0083\n00:03:42.120 --> 00:03:44.000 align:middle line:75%,start position:50%,middle\n老汉切到内线\n\nH8-0084\n00:03:44.160 --> 00:03:46.960 align:middle line:75%,start position:50%,middle\n杆位得主迎战汉密尔顿\n\nH8-0085\n00:03:47.180 --> 00:03:48.516 align:middle line:75%,start position:50%,middle\n他在这条赛道赢过5次\n\nH8-0086\n00:03:48.600 --> 00:03:51.400 align:middle line:75%,start position:50%,middle\n这次轻松超过去 升到第6\n\nH8-0087\n00:03:53.340 --> 00:03:55.500 align:middle line:75%,start position:50%,middle\n世界冠军的机会来了\n\nH8-0088\n00:03:55.760 --> 00:03:57.900 align:middle line:75%,start position:50%,middle\n进6号弯时\n\nH8-0089\n00:03:58.080 --> 00:04:00.000 align:middle line:75%,start position:50%,middle\n安东内利逼维斯塔潘走防守线\n\n","seg-005.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0089\n00:04:00.000 --> 00:04:01.020 align:middle line:75%,start position:50%,middle\n安东内利逼维斯塔潘走防守线\n\nH8-0090\n00:04:01.120 --> 00:04:03.460 align:middle line:75%,start position:50%,middle\n潘子在7号弯尽可能封住路线\n\nH8-0091\n00:04:03.580 --> 00:04:06.140 align:middle line:75%,start position:50%,middle\nKimi在找更好的抓地力和牵引力\n\nH8-0092\n00:04:06.380 --> 00:04:10.260 align:middle line:75%,start position:50%,middle\n他要抢场上第3 还有机会争胜\n\nH8-0093\n00:04:10.400 --> 00:04:12.220 align:middle line:75%,start position:50%,middle\n梅赛德斯上来了！\n\nH8-0094\n00:04:12.400 --> 00:04:16.500 align:middle line:75%,start position:50%,middle\n安东内利超过了维斯塔潘！\n\nH8-0095\n00:04:16.779 --> 00:04:19.517 align:middle line:75%,start position:50%,middle\n他追回了2.8秒\n\nH8-0096\n00:04:19.517 --> 00:04:22.940 align:middle line:75%,start position:50%,middle\n把进站的损失补了回来\n\nH8-0097\n00:04:24.740 --> 00:04:27.334 align:middle line:75%,start position:50%,middle\n比赛58圈 第32圈诺里斯进站\n\nH8-0098\n00:04:27.334 --> 00:04:28.816 align:middle line:75%,start position:50%,middle\n胎已经完全磨光了\n\nH8-0099\n00:04:28.900 --> 00:04:32.220 align:middle line:75%,start position:50%,middle\n看 Kimi也跟着进了\n\nH8-0100\n00:04:32.580 --> 00:04:33.580 align:middle line:75%,start position:50%,middle\n那这样一来\n\nH8-0101\n00:04:33.580 --> 00:04:36.336 align:middle line:75%,start position:50%,middle\n迈凯伦的兰多实际领跑了吗？\n\nH8-0102\n00:04:36.420 --> 00:04:37.796 align:middle line:75%,start position:50%,middle\n但别忘了皮亚斯特里还在前面\n\nH8-0103\n00:04:37.880 --> 00:04:39.324 align:middle line:75%,start position:50%,middle\n如果跑两停\n\nH8-0104\n00:04:39.324 --> 00:04:42.500 align:middle line:75%,start position:50%,middle\n迈凯伦的首段可太出色了\n\nH8-0105\n00:04:44.640 --> 00:04:47.560 align:middle line:75%,start position:50%,middle\n皮亚斯特里这次进站至关重要\n\nH8-0106\n00:04:47.760 --> 00:04:48.980 align:middle line:75%,start position:50%,middle\n红牛也进站了\n\nH8-0107\n00:04:48.980 --> 00:04:51.420 align:middle line:75%,start position:50%,middle\n正是需要快的时候 2.2秒\n\nH8-0108\n00:04:51.540 --> 00:04:53.059 align:middle line:75%,start position:50%,middle\n迈凯伦做得漂亮\n\nH8-0109\n00:04:53.059 --> 00:04:55.880 align:middle line:75%,start position:50%,middle\n后面维斯塔潘准确停进维修位\n\nH8-0110\n00:04:57.320 --> 00:05:00.000 align:middle line:75%,start position:50%,middle\n诺里斯现在跑在皮亚前面\n\n","seg-006.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0110\n00:05:00.000 --> 00:05:00.100 align:middle line:75%,start position:50%,middle\n诺里斯现在跑在皮亚前面\n\nH8-0111\n00:05:00.320 --> 00:05:04.920 align:middle line:75%,start position:50%,middle\n两人差距很小 但兰多抢到了位置\n\nH8-0112\n00:05:07.020 --> 00:05:08.260 align:middle line:75%,start position:50%,middle\n他要试着绕外线\n\nH8-0113\n00:05:08.420 --> 00:05:09.420 align:middle line:75%,start position:50%,middle\n来到9号弯\n\nH8-0114\n00:05:09.420 --> 00:05:12.020 align:middle line:75%,start position:50%,middle\n今天潘子已经在12号弯超到过车\n\nH8-0115\n00:05:12.140 --> 00:05:13.140 align:middle line:75%,start position:50%,middle\n他能用动力扳回来吗？\n\nH8-0116\n00:05:13.380 --> 00:05:15.180 align:middle line:75%,start position:50%,middle\n可以！走内线！\n\nH8-0117\n00:05:15.340 --> 00:05:17.660 align:middle line:75%,start position:50%,middle\n又是在12号弯！\n\nH8-0118\n00:05:17.880 --> 00:05:20.060 align:middle line:75%,start position:50%,middle\n维斯塔潘升到第4！\n\nH8-0119\n00:05:21.960 --> 00:05:24.030 align:middle line:75%,start position:50%,middle\n这次他1号弯过得很好\n\nH8-0120\n00:05:24.030 --> 00:05:26.100 align:middle line:75%,start position:50%,middle\n5号弯出来加速也很快\n\nH8-0121\n00:05:26.260 --> 00:05:29.540 align:middle line:75%,start position:50%,middle\n维斯塔潘切到安东内利内线！\n\nH8-0122\n00:05:29.740 --> 00:05:32.720 align:middle line:75%,start position:50%,middle\n维斯塔潘抢到第3！\n\nH8-0123\n00:05:32.860 --> 00:05:37.500 align:middle line:75%,start position:50%,middle\n迈凯伦本来就担心 现在更坐不住了\n\nH8-0124\n00:05:37.680 --> 00:05:40.100 align:middle line:75%,start position:50%,middle\nKimi立刻想反超\n\nH8-0125\n00:05:40.340 --> 00:05:43.140 align:middle line:75%,start position:50%,middle\n这里快极了 时速200英里\n\nH8-0126\n00:05:43.140 --> 00:05:45.240 align:middle line:75%,start position:50%,middle\nKimi又到了前面\n\nH8-0127\n00:05:45.600 --> 00:05:48.480 align:middle line:75%,start position:50%,middle\n这一进一出都至关重要\n\nH8-0128\n00:05:48.740 --> 00:05:50.824 align:middle line:75%,start position:50%,middle\nKimi暂时抢回第3\n\nH8-0129\n00:05:50.824 --> 00:05:52.700 align:middle line:75%,start position:50%,middle\n潘子能反击吗？\n\nH8-0130\n00:05:52.800 --> 00:05:55.120 align:middle line:75%,start position:50%,middle\n来了 出其不意 走内线！\n\nH8-0131\n00:05:55.120 --> 00:05:56.120 align:middle line:75%,start position:50%,middle\n超过去了\n\nH8-0132\n00:05:56.340 --> 00:05:59.262 align:middle line:75%,start position:50%,middle\n12号弯属于维斯塔潘\n\nH8-0133\n00:05:59.262 --> 00:06:00.000 align:middle line:75%,start position:50%,middle\n末段他要全力猛攻\n\n","seg-007.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0133\n00:06:00.000 --> 00:06:01.600 align:middle line:75%,start position:50%,middle\n末段他要全力猛攻\n\nH8-0134\n00:06:03.100 --> 00:06:04.560 align:middle line:75%,start position:50%,middle\n队友这回把位置还了回来\n\nH8-0135\n00:06:04.880 --> 00:06:09.880 align:middle line:75%,start position:50%,middle\n全场58圈 皮亚斯特里第52圈领跑\n\nH8-0136\n00:06:11.960 --> 00:06:14.205 align:middle line:75%,start position:50%,middle\n诺里斯在努力守住第2\n\nH8-0137\n00:06:14.205 --> 00:06:16.899 align:middle line:75%,start position:50%,middle\n皇帝回到车手积分榜第3\n\nH8-0138\n00:06:16.899 --> 00:06:18.920 align:middle line:75%,start position:50%,middle\n我看兰多很难守住\n\nH8-0139\n00:06:19.100 --> 00:06:22.658 align:middle line:75%,start position:50%,middle\n没守住！维斯塔潘超了过去\n\nH8-0140\n00:06:22.658 --> 00:06:24.140 align:middle line:75%,start position:50%,middle\n升到第2！\n\nH8-0141\n00:06:24.460 --> 00:06:25.620 align:middle line:75%,start position:50%,middle\n兰多得抢回来\n\nH8-0142\n00:06:25.780 --> 00:06:28.020 align:middle line:75%,start position:50%,middle\n就在前往9号弯的路上\n\nH8-0143\n00:06:28.360 --> 00:06:30.060 align:middle line:75%,start position:50%,middle\n他能立刻反超吗？\n\nH8-0144\n00:06:30.400 --> 00:06:31.761 align:middle line:75%,start position:50%,middle\n对手是他的宿敌\n\nH8-0145\n00:06:31.761 --> 00:06:33.900 align:middle line:75%,start position:50%,middle\n时速已经到了200英里\n\nH8-0146\n00:06:34.160 --> 00:06:37.940 align:middle line:75%,start position:50%,middle\n从外线进9号弯 刹车非常晚\n\nH8-0147\n00:06:38.180 --> 00:06:40.240 align:middle line:75%,start position:50%,middle\n兰多能反超吗？不能！\n\nH8-0148\n00:06:40.460 --> 00:06:42.480 align:middle line:75%,start position:50%,middle\n潘子怎么能刹得住？\n\nH8-0149\n00:06:42.600 --> 00:06:44.540 align:middle line:75%,start position:50%,middle\n速度太快了\n\nH8-0150\n00:06:46.420 --> 00:06:48.704 align:middle line:75%,start position:50%,middle\nKimi也要过去\n\nH8-0151\n00:06:48.704 --> 00:06:51.560 align:middle line:75%,start position:50%,middle\n位置本来在迈凯伦手上\n\nH8-0152\n00:06:51.820 --> 00:06:53.800 align:middle line:75%,start position:50%,middle\n兰多没法那么晚刹车\n\nH8-0153\n00:06:54.080 --> 00:06:56.131 align:middle line:75%,start position:50%,middle\nKimi做到了\n\nH8-0154\n00:06:56.131 --> 00:06:59.060 align:middle line:75%,start position:50%,middle\n收官站的尾声太精彩了\n\n","seg-008.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0155\n00:07:01.180 --> 00:07:02.640 align:middle line:75%,start position:50%,middle\n潘子能得手吗？\n\nH8-0156\n00:07:03.000 --> 00:07:04.540 align:middle line:75%,start position:50%,middle\n这场争夺要打到最后一刻\n\nH8-0157\n00:07:04.660 --> 00:07:06.588 align:middle line:75%,start position:50%,middle\n维斯塔潘钻进内线\n\nH8-0158\n00:07:06.588 --> 00:07:09.480 align:middle line:75%,start position:50%,middle\n硬是把皮亚挤到一边\n\nH8-0159\n00:07:09.680 --> 00:07:15.980 align:middle line:75%,start position:50%,middle\n维斯塔潘在倒数第2圈抢到领先！\n\nH8-0160\n00:07:16.140 --> 00:07:18.640 align:middle line:75%,start position:50%,middle\n迈凯伦现在一定心凉了\n\nH8-0161\n00:07:20.360 --> 00:07:23.440 align:middle line:75%,start position:50%,middle\n这是潘子的F1第76胜\n\nH8-0162\n00:07:23.640 --> 00:07:25.398 align:middle line:75%,start position:50%,middle\n他就是不肯输\n\nH8-0163\n00:07:25.398 --> 00:07:28.620 align:middle line:75%,start position:50%,middle\n又是一场不可思议的比赛\n\nH8-0164\n00:07:28.780 --> 00:07:34.420 align:middle line:75%,start position:50%,middle\nGP和维斯塔潘最后一次携手夺冠\n\nH8-0165\n00:07:34.720 --> 00:07:38.480 align:middle line:75%,start position:50%,middle\n维斯塔潘以1.6秒优势赢得阿布扎比站\n\nH8-0166\n00:07:38.640 --> 00:07:42.896 align:middle line:75%,start position:50%,middle\nKimi登上领奖台\n\nH8-0167\n00:07:42.980 --> 00:07:44.360 align:middle line:75%,start position:50%,middle\n诺里斯领先拉塞尔0.7秒\n\nH8-0168\n00:07:44.940 --> 00:07:49.280 align:middle line:75%,start position:50%,middle\n多人加入争胜 迈凯伦半路杀了回来\n\nH8-0169\n00:07:49.660 --> 00:07:53.360 align:middle line:75%,start position:50%,middle\n梅赛德斯靠Kimi在开局抢到领先\n\nH8-0170\n00:07:53.580 --> 00:07:57.900 align:middle line:75%,start position:50%,middle\n但维斯塔潘硬是不肯让胜利溜走\n\nH8-0171\n00:07:58.100 --> 00:08:01.680 align:middle line:75%,start position:50%,middle\n他带着感情和必胜的决心拼到了终点\n\n"},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"],"acceptedMasterRevisions":[]}};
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
},
tw:function($request,$done){
const sources = {"23-abu-dhabi":{"program":"1576136331","asset":"6843698195","parentProgram":"1508052348","parentAsset":"1883837880","revision":"65f70df56f668cf9","playlist":"#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:63\n#EXT-X-PLAYLIST-TYPE:VOD\n#EXTINF:5.15500,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/slate.webvtt?rev=65f70df56f668cf9\n#EXT-X-DISCONTINUITY\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-001.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-002.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-003.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-004.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-005.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-006.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-007.webvtt?rev=65f70df56f668cf9\n#EXTINF:63.00100,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-008.webvtt?rev=65f70df56f668cf9\n#EXT-X-ENDLIST\n","segments":{"slate.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\n","seg-001.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0001\n00:00:00.680 --> 00:00:04.220 align:middle line:75%,start position:50%,middle\nGitHub：rexchen1803\n阿布達比站現在起跑！\n\nH8-0002\n00:00:04.560 --> 00:00:09.380 align:middle line:75%,start position:50%,middle\n安東內利搶到領先 第一個到彎心！\n\nH8-0003\n00:00:09.620 --> 00:00:11.072 align:middle line:75%,start position:50%,middle\n哈賈爾起步不順\n\nH8-0004\n00:00:11.072 --> 00:00:13.769 align:middle line:75%,start position:50%,middle\n安東內利1號彎走寬了 好險！\n\nH8-0005\n00:00:13.769 --> 00:00:15.636 align:middle line:75%,start position:50%,middle\n哈賈爾已經丟了領先\n\nH8-0006\n00:00:15.720 --> 00:00:18.440 align:middle line:75%,start position:50%,middle\n但還有機會 安東內利 哈賈爾 維斯塔潘\n\nH8-0007\n00:00:18.740 --> 00:00:20.766 align:middle line:75%,start position:50%,middle\n羅素起步掉了一位\n\nH8-0008\n00:00:20.766 --> 00:00:22.116 align:middle line:75%,start position:50%,middle\n世界冠軍領先\n\nH8-0009\n00:00:22.200 --> 00:00:26.140 align:middle line:75%,start position:50%,middle\n看皮亞斯特里和漢米爾頓貼得多近\n\nH8-0010\n00:00:26.360 --> 00:00:28.400 align:middle line:75%,start position:50%,middle\n維斯塔潘能借勢殺上來嗎？\n\nH8-0011\n00:00:28.500 --> 00:00:31.916 align:middle line:75%,start position:50%,middle\n他想從第3搶到第2\n\nH8-0012\n00:00:32.000 --> 00:00:34.027 align:middle line:75%,start position:50%,middle\n安東內利在拉開差距\n\nH8-0013\n00:00:34.027 --> 00:00:37.180 align:middle line:75%,start position:50%,middle\n收官戰首圈 他要切斷對手的尾流\n\nH8-0014\n00:00:37.300 --> 00:00:39.720 align:middle line:75%,start position:50%,middle\n哈賈爾又追了回來\n\nH8-0015\n00:00:39.840 --> 00:00:43.120 align:middle line:75%,start position:50%,middle\n他切內線 哈賈爾要爭回領先\n\nH8-0016\n00:00:43.320 --> 00:00:45.240 align:middle line:75%,start position:50%,middle\n安東內利不肯讓\n\nH8-0017\n00:00:45.560 --> 00:00:46.634 align:middle line:75%,start position:50%,middle\n安東內利守住了\n\nH8-0018\n00:00:46.634 --> 00:00:48.476 align:middle line:75%,start position:50%,middle\n後面的維斯塔潘可能有機會\n\nH8-0019\n00:00:48.560 --> 00:00:50.420 align:middle line:75%,start position:50%,middle\n皮亞斯特里衝出賽道\n\nH8-0020\n00:00:50.420 --> 00:00:52.280 align:middle line:75%,start position:50%,middle\n漢米爾頓就在他旁邊\n\nH8-0021\n00:00:52.520 --> 00:00:53.680 align:middle line:75%,start position:50%,middle\n真是寸土必爭\n\nH8-0022\n00:00:53.880 --> 00:00:56.780 align:middle line:75%,start position:50%,middle\n這場爭鬥真精彩 還沒分出勝負\n\nH8-0023\n00:00:56.920 --> 00:01:00.000 align:middle line:75%,start position:50%,middle\n來到9號彎 就看誰膽子大了\n","seg-002.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0023\n00:01:00.000 --> 00:01:00.780 align:middle line:75%,start position:50%,middle\n來到9號彎 就看誰膽子大了\n\nH8-0024\n00:01:01.140 --> 00:01:04.300 align:middle line:75%,start position:50%,middle\n哈賈爾試著走外線\n\nH8-0025\n00:01:04.580 --> 00:01:06.364 align:middle line:75%,start position:50%,middle\n還在並排爭搶\n\nH8-0026\n00:01:06.364 --> 00:01:09.040 align:middle line:75%,start position:50%,middle\n領先的仍是安東內利\n\nH8-0027\n00:01:09.260 --> 00:01:10.636 align:middle line:75%,start position:50%,middle\n太精彩了！\n\nH8-0028\n00:01:10.720 --> 00:01:12.616 align:middle line:75%,start position:50%,middle\n維斯塔潘從內線鑽了進來\n\nH8-0029\n00:01:12.616 --> 00:01:14.340 align:middle line:75%,start position:50%,middle\n他剛才一直在耐心等待\n\nH8-0030\n00:01:14.620 --> 00:01:16.818 align:middle line:75%,start position:50%,middle\n隊友剛才拼得漂亮\n\nH8-0031\n00:01:16.818 --> 00:01:19.016 align:middle line:75%,start position:50%,middle\n現在輪到他有機會\n\nH8-0032\n00:01:19.100 --> 00:01:23.080 align:middle line:75%,start position:50%,middle\n他要追上世界冠軍 看能不能超過去\n\nH8-0033\n00:01:24.820 --> 00:01:26.704 align:middle line:75%,start position:50%,middle\n林德布拉德又退賽了\n\nH8-0034\n00:01:26.704 --> 00:01:27.960 align:middle line:75%,start position:50%,middle\n「後軸彎了」\n\nH8-0035\n00:01:29.420 --> 00:01:30.880 align:middle line:75%,start position:50%,middle\n蓋斯利衝出賽道很遠\n\nH8-0036\n00:01:31.680 --> 00:01:35.220 align:middle line:75%,start position:50%,middle\n對 他碰到了煞車點標牌 然後...\n\nH8-0037\n00:01:35.400 --> 00:01:36.400 align:middle line:75%,start position:50%,middle\n這下太冒失了\n\nH8-0038\n00:01:37.140 --> 00:01:38.406 align:middle line:75%,start position:50%,middle\n蓋斯利被罰5秒\n\nH8-0039\n00:01:38.406 --> 00:01:41.300 align:middle line:75%,start position:50%,middle\n這是這位法國車手第200場大獎賽\n\nH8-0040\n00:01:43.400 --> 00:01:46.000 align:middle line:75%,start position:50%,middle\n維斯塔潘進站 跟他的車載看\n\nH8-0041\n00:01:46.000 --> 00:01:47.300 align:middle line:75%,start position:50%,middle\n紅牛開始換胎\n\nH8-0042\n00:01:47.580 --> 00:01:49.720 align:middle line:75%,start position:50%,middle\n換上中性胎\n\nH8-0043\n00:01:49.860 --> 00:01:53.760 align:middle line:75%,start position:50%,middle\n其他車隊會跟進嗎？用時2.5秒\n\nH8-0044\n00:01:54.760 --> 00:01:57.600 align:middle line:75%,start position:50%,middle\n「維斯塔潘進站偏早 專心跑」\n\nH8-0045\n00:01:59.620 --> 00:02:00.000 align:middle line:75%,start position:50%,middle\n安東內利進站了 哈賈爾緊跟著\n","seg-003.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0045\n00:02:00.000 --> 00:02:02.000 align:middle line:75%,start position:50%,middle\n安東內利進站了 哈賈爾緊跟著\n\nH8-0046\n00:02:02.380 --> 00:02:04.091 align:middle line:75%,start position:50%,middle\n喔 這下要耽誤他了\n\nH8-0047\n00:02:04.091 --> 00:02:06.016 align:middle line:75%,start position:50%,middle\n可能會改變整個局面\n\nH8-0048\n00:02:06.100 --> 00:02:09.060 align:middle line:75%,start position:50%,middle\n兩隊維修位的位置讓他不得不等\n\nH8-0049\n00:02:09.160 --> 00:02:11.238 align:middle line:75%,start position:50%,middle\n紅牛是不是算準了他得等\n\nH8-0050\n00:02:11.238 --> 00:02:13.316 align:middle line:75%,start position:50%,middle\n才做了這麼漂亮的策略？\n\nH8-0051\n00:02:13.400 --> 00:02:16.156 align:middle line:75%,start position:50%,middle\n他們會說安東內利進站你也進嗎？\n\nH8-0052\n00:02:16.156 --> 00:02:17.156 align:middle line:75%,start position:50%,middle\n往窗外看\n\nH8-0053\n00:02:17.240 --> 00:02:18.760 align:middle line:75%,start position:50%,middle\n維斯塔潘在哪兒？\n\nH8-0054\n00:02:18.920 --> 00:02:22.560 align:middle line:75%,start position:50%,middle\n到1號彎彎心就見分曉\n\nH8-0055\n00:02:22.780 --> 00:02:25.016 align:middle line:75%,start position:50%,middle\n安東內利出來了 馬上就知道了\n\nH8-0056\n00:02:25.016 --> 00:02:26.016 align:middle line:75%,start position:50%,middle\n果然！\n\nH8-0057\n00:02:26.100 --> 00:02:28.600 align:middle line:75%,start position:50%,middle\n維斯塔潘搶到實際領先\n\nH8-0058\n00:02:30.400 --> 00:02:33.500 align:middle line:75%,start position:50%,middle\n他在追近！只差0.4秒\n\nH8-0059\n00:02:33.860 --> 00:02:36.270 align:middle line:75%,start position:50%,middle\n羅素極晚煞車扎進內線\n\nH8-0060\n00:02:36.270 --> 00:02:38.460 align:middle line:75%,start position:50%,middle\n車輪鎖死 還是拐過去了\n\nH8-0061\n00:02:38.780 --> 00:02:40.324 align:middle line:75%,start position:50%,middle\n他能保住位置嗎？\n\nH8-0062\n00:02:40.324 --> 00:02:42.060 align:middle line:75%,start position:50%,middle\n哇 哈賈爾衝出了賽道\n\nH8-0063\n00:02:42.260 --> 00:02:43.968 align:middle line:75%,start position:50%,middle\n哈賈爾回到賽道\n\nH8-0064\n00:02:43.968 --> 00:02:45.676 align:middle line:75%,start position:50%,middle\n羅素還要再攻\n\nH8-0065\n00:02:45.760 --> 00:02:47.920 align:middle line:75%,start position:50%,middle\n羅素把煞車拖到極限\n\nH8-0066\n00:02:47.920 --> 00:02:49.216 align:middle line:75%,start position:50%,middle\n才有這個機會\n\nH8-0067\n00:02:49.300 --> 00:02:52.580 align:middle line:75%,start position:50%,middle\n他還要搶內線 哈賈爾肯定不肯讓\n\nH8-0068\n00:02:52.980 --> 00:02:55.000 align:middle line:75%,start position:50%,middle\n這算持續獲益\n\nH8-0069\n00:02:55.560 --> 00:02:58.040 align:middle line:75%,start position:50%,middle\n看這次能不能把位置搶回來\n","seg-004.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0070\n00:03:00.620 --> 00:03:03.740 align:middle line:75%,start position:50%,middle\n羅素走內線 哈賈爾再次防守\n\nH8-0071\n00:03:03.880 --> 00:03:07.340 align:middle line:75%,start position:50%,middle\n這次留了空間 羅素先到彎心\n\nH8-0072\n00:03:07.740 --> 00:03:12.160 align:middle line:75%,start position:50%,middle\n羅素超過哈賈爾 升到第5！\n\nH8-0073\n00:03:14.180 --> 00:03:18.076 align:middle line:75%,start position:50%,middle\n麥拉倫看起來很有機會出其不意\n\nH8-0074\n00:03:18.160 --> 00:03:21.400 align:middle line:75%,start position:50%,middle\n他們包攬前兩名 軟胎的速度還不錯\n\nH8-0075\n00:03:21.560 --> 00:03:23.120 align:middle line:75%,start position:50%,middle\n維斯塔潘 哈賈爾和賓士\n\nH8-0076\n00:03:23.320 --> 00:03:26.540 align:middle line:75%,start position:50%,middle\n他們的中性胎能撐到最後嗎？\n\nH8-0077\n00:03:26.660 --> 00:03:28.233 align:middle line:75%,start position:50%,middle\n如果他們還得進站\n\nH8-0078\n00:03:28.233 --> 00:03:30.200 align:middle line:75%,start position:50%,middle\n麥拉倫就還有機會爭勝\n\nH8-0079\n00:03:32.140 --> 00:03:34.690 align:middle line:75%,start position:50%,middle\n安東內利看到了反超機會\n\nH8-0080\n00:03:34.690 --> 00:03:37.240 align:middle line:75%,start position:50%,middle\n後面漢米爾頓在追哈賈爾\n\nH8-0081\n00:03:37.380 --> 00:03:40.020 align:middle line:75%,start position:50%,middle\n漢米爾頓昨天還誇過他\n\nH8-0082\n00:03:40.240 --> 00:03:42.120 align:middle line:75%,start position:50%,middle\n但現在爭的是名次\n\nH8-0083\n00:03:42.120 --> 00:03:44.000 align:middle line:75%,start position:50%,middle\n漢米爾頓切到內線\n\nH8-0084\n00:03:44.160 --> 00:03:46.960 align:middle line:75%,start position:50%,middle\n桿位得主迎戰漢米爾頓\n\nH8-0085\n00:03:47.180 --> 00:03:48.516 align:middle line:75%,start position:50%,middle\n他在這條賽道贏過5次\n\nH8-0086\n00:03:48.600 --> 00:03:51.400 align:middle line:75%,start position:50%,middle\n這次輕鬆超過去 升到第6\n\nH8-0087\n00:03:53.340 --> 00:03:55.500 align:middle line:75%,start position:50%,middle\n世界冠軍的機會來了\n\nH8-0088\n00:03:55.760 --> 00:03:57.900 align:middle line:75%,start position:50%,middle\n進6號彎時\n\nH8-0089\n00:03:58.080 --> 00:04:00.000 align:middle line:75%,start position:50%,middle\n安東內利逼維斯塔潘走防守線\n","seg-005.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0089\n00:04:00.000 --> 00:04:01.020 align:middle line:75%,start position:50%,middle\n安東內利逼維斯塔潘走防守線\n\nH8-0090\n00:04:01.120 --> 00:04:03.460 align:middle line:75%,start position:50%,middle\n維斯塔潘在7號彎儘可能封住路線\n\nH8-0091\n00:04:03.580 --> 00:04:06.140 align:middle line:75%,start position:50%,middle\n安東內利在找更好的抓地力和牽引力\n\nH8-0092\n00:04:06.380 --> 00:04:10.260 align:middle line:75%,start position:50%,middle\n他要搶場上第3 還有機會爭勝\n\nH8-0093\n00:04:10.400 --> 00:04:12.220 align:middle line:75%,start position:50%,middle\n賓士上來了！\n\nH8-0094\n00:04:12.400 --> 00:04:16.500 align:middle line:75%,start position:50%,middle\n安東內利超過了維斯塔潘！\n\nH8-0095\n00:04:16.779 --> 00:04:19.517 align:middle line:75%,start position:50%,middle\n他追回了2.8秒\n\nH8-0096\n00:04:19.517 --> 00:04:22.940 align:middle line:75%,start position:50%,middle\n把進站的損失補了回來\n\nH8-0097\n00:04:24.740 --> 00:04:27.334 align:middle line:75%,start position:50%,middle\n比賽58圈 第32圈諾里斯進站\n\nH8-0098\n00:04:27.334 --> 00:04:28.816 align:middle line:75%,start position:50%,middle\n胎已經完全磨光了\n\nH8-0099\n00:04:28.900 --> 00:04:32.220 align:middle line:75%,start position:50%,middle\n看 安東內利也跟著進了\n\nH8-0100\n00:04:32.580 --> 00:04:33.580 align:middle line:75%,start position:50%,middle\n那這樣一來\n\nH8-0101\n00:04:33.580 --> 00:04:36.336 align:middle line:75%,start position:50%,middle\n麥拉倫的諾里斯實際領先了嗎？\n\nH8-0102\n00:04:36.420 --> 00:04:37.796 align:middle line:75%,start position:50%,middle\n但別忘了皮亞斯特里還在前面\n\nH8-0103\n00:04:37.880 --> 00:04:39.324 align:middle line:75%,start position:50%,middle\n如果跑兩停\n\nH8-0104\n00:04:39.324 --> 00:04:42.500 align:middle line:75%,start position:50%,middle\n麥拉倫的首段可太出色了\n\nH8-0105\n00:04:44.640 --> 00:04:47.560 align:middle line:75%,start position:50%,middle\n皮亞斯特里這次進站至關重要\n\nH8-0106\n00:04:47.760 --> 00:04:48.980 align:middle line:75%,start position:50%,middle\n紅牛也進站了\n\nH8-0107\n00:04:48.980 --> 00:04:51.420 align:middle line:75%,start position:50%,middle\n正是需要快的時候 2.2秒\n\nH8-0108\n00:04:51.540 --> 00:04:53.059 align:middle line:75%,start position:50%,middle\n麥拉倫做得漂亮\n\nH8-0109\n00:04:53.059 --> 00:04:55.880 align:middle line:75%,start position:50%,middle\n後面維斯塔潘準確停進維修位\n\nH8-0110\n00:04:57.320 --> 00:05:00.000 align:middle line:75%,start position:50%,middle\n諾里斯現在跑在皮亞斯特里前面\n","seg-006.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0110\n00:05:00.000 --> 00:05:00.100 align:middle line:75%,start position:50%,middle\n諾里斯現在跑在皮亞斯特里前面\n\nH8-0111\n00:05:00.320 --> 00:05:04.920 align:middle line:75%,start position:50%,middle\n兩人差距很小 但諾里斯搶到了位置\n\nH8-0112\n00:05:07.020 --> 00:05:08.260 align:middle line:75%,start position:50%,middle\n他要試著繞外線\n\nH8-0113\n00:05:08.420 --> 00:05:09.420 align:middle line:75%,start position:50%,middle\n來到9號彎\n\nH8-0114\n00:05:09.420 --> 00:05:12.020 align:middle line:75%,start position:50%,middle\n今天維斯塔潘已經在12號彎超到過車\n\nH8-0115\n00:05:12.140 --> 00:05:13.140 align:middle line:75%,start position:50%,middle\n他能用動力扳回來嗎？\n\nH8-0116\n00:05:13.380 --> 00:05:15.180 align:middle line:75%,start position:50%,middle\n可以！走內線！\n\nH8-0117\n00:05:15.340 --> 00:05:17.660 align:middle line:75%,start position:50%,middle\n又是在12號彎！\n\nH8-0118\n00:05:17.880 --> 00:05:20.060 align:middle line:75%,start position:50%,middle\n維斯塔潘升到第4！\n\nH8-0119\n00:05:21.960 --> 00:05:24.030 align:middle line:75%,start position:50%,middle\n這次他1號彎過得很好\n\nH8-0120\n00:05:24.030 --> 00:05:26.100 align:middle line:75%,start position:50%,middle\n5號彎出來加速也很快\n\nH8-0121\n00:05:26.260 --> 00:05:29.540 align:middle line:75%,start position:50%,middle\n維斯塔潘切到安東內利內線！\n\nH8-0122\n00:05:29.740 --> 00:05:32.720 align:middle line:75%,start position:50%,middle\n維斯塔潘搶到第3！\n\nH8-0123\n00:05:32.860 --> 00:05:37.500 align:middle line:75%,start position:50%,middle\n麥拉倫本來就擔心 現在更坐不住了\n\nH8-0124\n00:05:37.680 --> 00:05:40.100 align:middle line:75%,start position:50%,middle\n安東內利立刻想反超\n\nH8-0125\n00:05:40.340 --> 00:05:43.140 align:middle line:75%,start position:50%,middle\n這裡快極了 時速200英里\n\nH8-0126\n00:05:43.140 --> 00:05:45.240 align:middle line:75%,start position:50%,middle\n安東內利又到了前面\n\nH8-0127\n00:05:45.600 --> 00:05:48.480 align:middle line:75%,start position:50%,middle\n這一進一齣都至關重要\n\nH8-0128\n00:05:48.740 --> 00:05:50.824 align:middle line:75%,start position:50%,middle\n安東內利暫時搶回第3\n\nH8-0129\n00:05:50.824 --> 00:05:52.700 align:middle line:75%,start position:50%,middle\n維斯塔潘能反擊嗎？\n\nH8-0130\n00:05:52.800 --> 00:05:55.120 align:middle line:75%,start position:50%,middle\n來了 出其不意 走內線！\n\nH8-0131\n00:05:55.120 --> 00:05:56.120 align:middle line:75%,start position:50%,middle\n超過去了\n\nH8-0132\n00:05:56.340 --> 00:05:59.262 align:middle line:75%,start position:50%,middle\n12號彎屬於維斯塔潘\n\nH8-0133\n00:05:59.262 --> 00:06:00.000 align:middle line:75%,start position:50%,middle\n末段他要全力猛攻\n","seg-007.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0133\n00:06:00.000 --> 00:06:01.600 align:middle line:75%,start position:50%,middle\n末段他要全力猛攻\n\nH8-0134\n00:06:03.100 --> 00:06:04.560 align:middle line:75%,start position:50%,middle\n隊友這回把位置還了回來\n\nH8-0135\n00:06:04.880 --> 00:06:09.880 align:middle line:75%,start position:50%,middle\n全場58圈 皮亞斯特里第52圈領先\n\nH8-0136\n00:06:11.960 --> 00:06:14.205 align:middle line:75%,start position:50%,middle\n諾里斯在努力守住第2\n\nH8-0137\n00:06:14.205 --> 00:06:16.899 align:middle line:75%,start position:50%,middle\n羅素回到車手積分榜第3\n\nH8-0138\n00:06:16.899 --> 00:06:18.920 align:middle line:75%,start position:50%,middle\n我看諾里斯很難守住\n\nH8-0139\n00:06:19.100 --> 00:06:22.658 align:middle line:75%,start position:50%,middle\n沒守住！維斯塔潘超了過去\n\nH8-0140\n00:06:22.658 --> 00:06:24.140 align:middle line:75%,start position:50%,middle\n升到第2！\n\nH8-0141\n00:06:24.460 --> 00:06:25.620 align:middle line:75%,start position:50%,middle\n諾里斯得搶回來\n\nH8-0142\n00:06:25.780 --> 00:06:28.020 align:middle line:75%,start position:50%,middle\n就在前往9號彎的路上\n\nH8-0143\n00:06:28.360 --> 00:06:30.060 align:middle line:75%,start position:50%,middle\n他能立刻反超嗎？\n\nH8-0144\n00:06:30.400 --> 00:06:31.761 align:middle line:75%,start position:50%,middle\n對手是他的宿敵\n\nH8-0145\n00:06:31.761 --> 00:06:33.900 align:middle line:75%,start position:50%,middle\n時速已經到了200英里\n\nH8-0146\n00:06:34.160 --> 00:06:37.940 align:middle line:75%,start position:50%,middle\n從外線進9號彎 煞車非常晚\n\nH8-0147\n00:06:38.180 --> 00:06:40.240 align:middle line:75%,start position:50%,middle\n諾里斯能反超嗎？不能！\n\nH8-0148\n00:06:40.460 --> 00:06:42.480 align:middle line:75%,start position:50%,middle\n維斯塔潘怎麼能剎得住？\n\nH8-0149\n00:06:42.600 --> 00:06:44.540 align:middle line:75%,start position:50%,middle\n速度太快了\n\nH8-0150\n00:06:46.420 --> 00:06:48.704 align:middle line:75%,start position:50%,middle\n安東內利也要過去\n\nH8-0151\n00:06:48.704 --> 00:06:51.560 align:middle line:75%,start position:50%,middle\n位置本來在麥拉倫手上\n\nH8-0152\n00:06:51.820 --> 00:06:53.800 align:middle line:75%,start position:50%,middle\n諾里斯沒法那麼晚煞車\n\nH8-0153\n00:06:54.080 --> 00:06:56.131 align:middle line:75%,start position:50%,middle\n安東內利做到了\n\nH8-0154\n00:06:56.131 --> 00:06:59.060 align:middle line:75%,start position:50%,middle\n收官站的尾聲太精彩了\n","seg-008.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0155\n00:07:01.180 --> 00:07:02.640 align:middle line:75%,start position:50%,middle\n維斯塔潘能得手嗎？\n\nH8-0156\n00:07:03.000 --> 00:07:04.540 align:middle line:75%,start position:50%,middle\n這場爭奪要打到最後一刻\n\nH8-0157\n00:07:04.660 --> 00:07:06.588 align:middle line:75%,start position:50%,middle\n維斯塔潘鑽進內線\n\nH8-0158\n00:07:06.588 --> 00:07:09.480 align:middle line:75%,start position:50%,middle\n硬是把皮亞斯特里擠到一邊\n\nH8-0159\n00:07:09.680 --> 00:07:15.980 align:middle line:75%,start position:50%,middle\n維斯塔潘在倒數第2圈搶下領先！\n\nH8-0160\n00:07:16.140 --> 00:07:18.640 align:middle line:75%,start position:50%,middle\n麥拉倫現在一定心涼了\n\nH8-0161\n00:07:20.360 --> 00:07:23.440 align:middle line:75%,start position:50%,middle\n這是維斯塔潘的F1第76勝\n\nH8-0162\n00:07:23.640 --> 00:07:25.398 align:middle line:75%,start position:50%,middle\n他就是不肯輸\n\nH8-0163\n00:07:25.398 --> 00:07:28.620 align:middle line:75%,start position:50%,middle\n又是一場不可思議的比賽\n\nH8-0164\n00:07:28.780 --> 00:07:34.420 align:middle line:75%,start position:50%,middle\nGP和維斯塔潘最後一次攜手奪冠\n\nH8-0165\n00:07:34.720 --> 00:07:38.480 align:middle line:75%,start position:50%,middle\n維斯塔潘以1.6秒優勢贏得阿布達比站\n\nH8-0166\n00:07:38.640 --> 00:07:42.896 align:middle line:75%,start position:50%,middle\n安東內利登上頒獎台\n\nH8-0167\n00:07:42.980 --> 00:07:44.360 align:middle line:75%,start position:50%,middle\n諾里斯領先羅素0.7秒\n\nH8-0168\n00:07:44.940 --> 00:07:49.280 align:middle line:75%,start position:50%,middle\n多人加入爭勝 麥拉倫半路殺了回來\n\nH8-0169\n00:07:49.660 --> 00:07:53.360 align:middle line:75%,start position:50%,middle\n賓士靠安東內利在開局搶到領先\n\nH8-0170\n00:07:53.580 --> 00:07:57.900 align:middle line:75%,start position:50%,middle\n但維斯塔潘硬是不肯讓勝利溜走\n\nH8-0171\n00:07:58.100 --> 00:08:01.680 align:middle line:75%,start position:50%,middle\n他帶著感情和必勝的決心拼到了終點\n"},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"],"acceptedMasterRevisions":[]}};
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
      + ',NAME="繁體中文（台灣）（預覽）",DEFAULT=NO,AUTOSELECT=YES,FORCED=NO,LANGUAGE="zh-Hant-TW",PATHWAY-ID=' + JSON.stringify(pathway)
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
      LANGUAGE: '"zh-Hant-TW"', NAME: '"繁體中文（台灣）"', DEFAULT: "NO", AUTOSELECT: "YES", FORCED: "NO",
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
},
hk:function($request,$done){
const sources = {"23-abu-dhabi":{"program":"1576136331","asset":"6843698195","parentProgram":"1508052348","parentAsset":"1883837880","revision":"65f70df56f668cf9","playlist":"#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:63\n#EXT-X-PLAYLIST-TYPE:VOD\n#EXTINF:5.15500,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/slate.webvtt?rev=65f70df56f668cf9\n#EXT-X-DISCONTINUITY\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-001.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-002.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-003.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-004.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-005.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-006.webvtt?rev=65f70df56f668cf9\n#EXTINF:60.00000,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-007.webvtt?rev=65f70df56f668cf9\n#EXTINF:63.00100,\nhttps://hls-amt.itunes.apple.com/__f1_highlights_8_zh/23-abu-dhabi/seg-008.webvtt?rev=65f70df56f668cf9\n#EXT-X-ENDLIST\n","segments":{"slate.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\n","seg-001.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0001\n00:00:00.680 --> 00:00:04.220 align:middle line:75%,start position:50%,middle\nGitHub：rexchen1803\n阿布扎比站而家起步！\n\nH8-0002\n00:00:04.560 --> 00:00:09.380 align:middle line:75%,start position:50%,middle\n安東尼利搶到領先 第一個到彎心！\n\nH8-0003\n00:00:09.620 --> 00:00:11.072 align:middle line:75%,start position:50%,middle\n夏查起步不順\n\nH8-0004\n00:00:11.072 --> 00:00:13.769 align:middle line:75%,start position:50%,middle\n安東尼利1號彎走寬了 好險！\n\nH8-0005\n00:00:13.769 --> 00:00:15.636 align:middle line:75%,start position:50%,middle\n夏查已經丟了領先\n\nH8-0006\n00:00:15.720 --> 00:00:18.440 align:middle line:75%,start position:50%,middle\n但仲有機會 安東尼利 夏查 韋斯塔本\n\nH8-0007\n00:00:18.740 --> 00:00:20.766 align:middle line:75%,start position:50%,middle\n羅素起步掉了一位\n\nH8-0008\n00:00:20.766 --> 00:00:22.116 align:middle line:75%,start position:50%,middle\n世界冠軍領跑\n\nH8-0009\n00:00:22.200 --> 00:00:26.140 align:middle line:75%,start position:50%,middle\n看皮亞斯利和咸美頓貼得多近\n\nH8-0010\n00:00:26.360 --> 00:00:28.400 align:middle line:75%,start position:50%,middle\n韋斯塔本能借勢殺上來嗎？\n\nH8-0011\n00:00:28.500 --> 00:00:31.916 align:middle line:75%,start position:50%,middle\n佢想從第3搶到第2\n\nH8-0012\n00:00:32.000 --> 00:00:34.027 align:middle line:75%,start position:50%,middle\n安東尼利在拉開差距\n\nH8-0013\n00:00:34.027 --> 00:00:37.180 align:middle line:75%,start position:50%,middle\n收官戰首圈 佢要切斷對手的尾流\n\nH8-0014\n00:00:37.300 --> 00:00:39.720 align:middle line:75%,start position:50%,middle\n夏查又追了回來\n\nH8-0015\n00:00:39.840 --> 00:00:43.120 align:middle line:75%,start position:50%,middle\n佢切內線 夏查要爭回領先\n\nH8-0016\n00:00:43.320 --> 00:00:45.240 align:middle line:75%,start position:50%,middle\n安東尼利不肯讓\n\nH8-0017\n00:00:45.560 --> 00:00:46.634 align:middle line:75%,start position:50%,middle\n安東尼利守住咗\n\nH8-0018\n00:00:46.634 --> 00:00:48.476 align:middle line:75%,start position:50%,middle\n後面的韋斯塔本可能有機會\n\nH8-0019\n00:00:48.560 --> 00:00:50.420 align:middle line:75%,start position:50%,middle\n皮亞斯利衝出賽道\n\nH8-0020\n00:00:50.420 --> 00:00:52.280 align:middle line:75%,start position:50%,middle\n咸美頓就在佢旁邊\n\nH8-0021\n00:00:52.520 --> 00:00:53.680 align:middle line:75%,start position:50%,middle\n真是寸土必爭\n\nH8-0022\n00:00:53.880 --> 00:00:56.780 align:middle line:75%,start position:50%,middle\n這場爭鬥真精彩 仲未分出勝負\n\nH8-0023\n00:00:56.920 --> 00:01:00.000 align:middle line:75%,start position:50%,middle\n來到9號彎 就看誰膽子大了\n","seg-002.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0023\n00:01:00.000 --> 00:01:00.780 align:middle line:75%,start position:50%,middle\n來到9號彎 就看誰膽子大了\n\nH8-0024\n00:01:01.140 --> 00:01:04.300 align:middle line:75%,start position:50%,middle\n夏查試着走外線\n\nH8-0025\n00:01:04.580 --> 00:01:06.364 align:middle line:75%,start position:50%,middle\n還在並排爭搶\n\nH8-0026\n00:01:06.364 --> 00:01:09.040 align:middle line:75%,start position:50%,middle\n領跑的仍是安東尼利\n\nH8-0027\n00:01:09.260 --> 00:01:10.636 align:middle line:75%,start position:50%,middle\n太精彩了！\n\nH8-0028\n00:01:10.720 --> 00:01:12.616 align:middle line:75%,start position:50%,middle\n韋斯塔本從內線鑽了進來\n\nH8-0029\n00:01:12.616 --> 00:01:14.340 align:middle line:75%,start position:50%,middle\n佢頭先一直在耐心等待\n\nH8-0030\n00:01:14.620 --> 00:01:16.818 align:middle line:75%,start position:50%,middle\n隊友頭先拼得漂亮\n\nH8-0031\n00:01:16.818 --> 00:01:19.016 align:middle line:75%,start position:50%,middle\n而家輪到佢有機會\n\nH8-0032\n00:01:19.100 --> 00:01:23.080 align:middle line:75%,start position:50%,middle\n佢要追上世界冠軍 看可唔可以超過去\n\nH8-0033\n00:01:24.820 --> 00:01:26.704 align:middle line:75%,start position:50%,middle\n連布拿又退賽了\n\nH8-0034\n00:01:26.704 --> 00:01:27.960 align:middle line:75%,start position:50%,middle\n「後軸彎了」\n\nH8-0035\n00:01:29.420 --> 00:01:30.880 align:middle line:75%,start position:50%,middle\n加斯利出咗賽道好遠\n\nH8-0036\n00:01:31.680 --> 00:01:35.220 align:middle line:75%,start position:50%,middle\n對 佢碰到了煞車點標牌 然後...\n\nH8-0037\n00:01:35.400 --> 00:01:36.400 align:middle line:75%,start position:50%,middle\n這下太冒失了\n\nH8-0038\n00:01:37.140 --> 00:01:38.406 align:middle line:75%,start position:50%,middle\n加斯利被罰5秒\n\nH8-0039\n00:01:38.406 --> 00:01:41.300 align:middle line:75%,start position:50%,middle\n這是這位法國車手第200場大獎賽\n\nH8-0040\n00:01:43.400 --> 00:01:46.000 align:middle line:75%,start position:50%,middle\n韋斯塔本入站 跟佢嘅車載看\n\nH8-0041\n00:01:46.000 --> 00:01:47.300 align:middle line:75%,start position:50%,middle\n紅牛開始換呔\n\nH8-0042\n00:01:47.580 --> 00:01:49.720 align:middle line:75%,start position:50%,middle\n換上中呔\n\nH8-0043\n00:01:49.860 --> 00:01:53.760 align:middle line:75%,start position:50%,middle\n其他車隊會跟進嗎？用時2.5秒\n\nH8-0044\n00:01:54.760 --> 00:01:57.600 align:middle line:75%,start position:50%,middle\n「韋斯塔本入站偏早 專心跑」\n\nH8-0045\n00:01:59.620 --> 00:02:00.000 align:middle line:75%,start position:50%,middle\n安東尼利入站喇 夏查緊跟着\n","seg-003.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0045\n00:02:00.000 --> 00:02:02.000 align:middle line:75%,start position:50%,middle\n安東尼利入站喇 夏查緊跟着\n\nH8-0046\n00:02:02.380 --> 00:02:04.091 align:middle line:75%,start position:50%,middle\n哦 這下要耽誤佢了\n\nH8-0047\n00:02:04.091 --> 00:02:06.016 align:middle line:75%,start position:50%,middle\n可能會改變整個局面\n\nH8-0048\n00:02:06.100 --> 00:02:09.060 align:middle line:75%,start position:50%,middle\n兩隊維修位的位置讓佢逼住要等\n\nH8-0049\n00:02:09.160 --> 00:02:11.238 align:middle line:75%,start position:50%,middle\n紅牛係唔係算準了佢得等\n\nH8-0050\n00:02:11.238 --> 00:02:13.316 align:middle line:75%,start position:50%,middle\n才做了這麼漂亮的策略？\n\nH8-0051\n00:02:13.400 --> 00:02:16.156 align:middle line:75%,start position:50%,middle\n佢哋會説安東尼利入站你也進嗎？\n\nH8-0052\n00:02:16.156 --> 00:02:17.156 align:middle line:75%,start position:50%,middle\n往窗外看\n\nH8-0053\n00:02:17.240 --> 00:02:18.760 align:middle line:75%,start position:50%,middle\n韋斯塔本在哪兒？\n\nH8-0054\n00:02:18.920 --> 00:02:22.560 align:middle line:75%,start position:50%,middle\n到1號彎彎心就見分曉\n\nH8-0055\n00:02:22.780 --> 00:02:25.016 align:middle line:75%,start position:50%,middle\n安東尼利出來了 馬上就知道了\n\nH8-0056\n00:02:25.016 --> 00:02:26.016 align:middle line:75%,start position:50%,middle\n果然！\n\nH8-0057\n00:02:26.100 --> 00:02:28.600 align:middle line:75%,start position:50%,middle\n韋斯塔本搶到實際領先\n\nH8-0058\n00:02:30.400 --> 00:02:33.500 align:middle line:75%,start position:50%,middle\n佢在追近！只差0.4秒\n\nH8-0059\n00:02:33.860 --> 00:02:36.270 align:middle line:75%,start position:50%,middle\n羅素極晚煞車扎進內線\n\nH8-0060\n00:02:36.270 --> 00:02:38.460 align:middle line:75%,start position:50%,middle\n車輪鎖死 還是拐過去了\n\nH8-0061\n00:02:38.780 --> 00:02:40.324 align:middle line:75%,start position:50%,middle\n佢能保住位置嗎？\n\nH8-0062\n00:02:40.324 --> 00:02:42.060 align:middle line:75%,start position:50%,middle\n哇 夏查衝出咗賽道\n\nH8-0063\n00:02:42.260 --> 00:02:43.968 align:middle line:75%,start position:50%,middle\n夏查回到賽道\n\nH8-0064\n00:02:43.968 --> 00:02:45.676 align:middle line:75%,start position:50%,middle\n羅素還要再攻\n\nH8-0065\n00:02:45.760 --> 00:02:47.920 align:middle line:75%,start position:50%,middle\n羅素把煞車拖到極限\n\nH8-0066\n00:02:47.920 --> 00:02:49.216 align:middle line:75%,start position:50%,middle\n才有這個機會\n\nH8-0067\n00:02:49.300 --> 00:02:52.580 align:middle line:75%,start position:50%,middle\n佢仲要搶內線 夏查肯定不肯讓\n\nH8-0068\n00:02:52.980 --> 00:02:55.000 align:middle line:75%,start position:50%,middle\n這算持續獲益\n\nH8-0069\n00:02:55.560 --> 00:02:58.040 align:middle line:75%,start position:50%,middle\n看今次可唔可以把位置搶回來\n","seg-004.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0070\n00:03:00.620 --> 00:03:03.740 align:middle line:75%,start position:50%,middle\n羅素走內線 夏查再次防守\n\nH8-0071\n00:03:03.880 --> 00:03:07.340 align:middle line:75%,start position:50%,middle\n今次留了空間 羅素先到彎心\n\nH8-0072\n00:03:07.740 --> 00:03:12.160 align:middle line:75%,start position:50%,middle\n羅素超過夏查 升到第5！\n\nH8-0073\n00:03:14.180 --> 00:03:18.076 align:middle line:75%,start position:50%,middle\n麥拿侖睇落很有機會出其不意\n\nH8-0074\n00:03:18.160 --> 00:03:21.400 align:middle line:75%,start position:50%,middle\n佢哋包攬前兩名 軟呔的速度還不錯\n\nH8-0075\n00:03:21.560 --> 00:03:23.120 align:middle line:75%,start position:50%,middle\n韋斯塔本 夏查和平治\n\nH8-0076\n00:03:23.320 --> 00:03:26.540 align:middle line:75%,start position:50%,middle\n佢哋嘅中呔能撐到最後嗎？\n\nH8-0077\n00:03:26.660 --> 00:03:28.233 align:middle line:75%,start position:50%,middle\n如果佢哋還得入站\n\nH8-0078\n00:03:28.233 --> 00:03:30.200 align:middle line:75%,start position:50%,middle\n麥拿侖就仲有機會爭勝\n\nH8-0079\n00:03:32.140 --> 00:03:34.690 align:middle line:75%,start position:50%,middle\n安東尼利見到喇反超機會\n\nH8-0080\n00:03:34.690 --> 00:03:37.240 align:middle line:75%,start position:50%,middle\n後面咸美頓在追夏查\n\nH8-0081\n00:03:37.380 --> 00:03:40.020 align:middle line:75%,start position:50%,middle\n咸美頓噚日還誇過佢\n\nH8-0082\n00:03:40.240 --> 00:03:42.120 align:middle line:75%,start position:50%,middle\n但而家爭的是名次\n\nH8-0083\n00:03:42.120 --> 00:03:44.000 align:middle line:75%,start position:50%,middle\n咸美頓切到內線\n\nH8-0084\n00:03:44.160 --> 00:03:46.960 align:middle line:75%,start position:50%,middle\n頭位得主迎戰咸美頓\n\nH8-0085\n00:03:47.180 --> 00:03:48.516 align:middle line:75%,start position:50%,middle\n佢喺呢條賽道贏過5次\n\nH8-0086\n00:03:48.600 --> 00:03:51.400 align:middle line:75%,start position:50%,middle\n今次輕鬆超過去 升到第6\n\nH8-0087\n00:03:53.340 --> 00:03:55.500 align:middle line:75%,start position:50%,middle\n世界冠軍的機會來了\n\nH8-0088\n00:03:55.760 --> 00:03:57.900 align:middle line:75%,start position:50%,middle\n進6號彎時\n\nH8-0089\n00:03:58.080 --> 00:04:00.000 align:middle line:75%,start position:50%,middle\n安東尼利逼韋斯塔本走防守線\n","seg-005.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0089\n00:04:00.000 --> 00:04:01.020 align:middle line:75%,start position:50%,middle\n安東尼利逼韋斯塔本走防守線\n\nH8-0090\n00:04:01.120 --> 00:04:03.460 align:middle line:75%,start position:50%,middle\n韋斯塔本在7號彎儘可能封住路線\n\nH8-0091\n00:04:03.580 --> 00:04:06.140 align:middle line:75%,start position:50%,middle\n安東尼利在找更好的抓地力和牽引力\n\nH8-0092\n00:04:06.380 --> 00:04:10.260 align:middle line:75%,start position:50%,middle\n佢要搶場上第3 仲有機會爭勝\n\nH8-0093\n00:04:10.400 --> 00:04:12.220 align:middle line:75%,start position:50%,middle\n平治上來了！\n\nH8-0094\n00:04:12.400 --> 00:04:16.500 align:middle line:75%,start position:50%,middle\n安東尼利超過咗韋斯塔本！\n\nH8-0095\n00:04:16.779 --> 00:04:19.517 align:middle line:75%,start position:50%,middle\n佢追回了2.8秒\n\nH8-0096\n00:04:19.517 --> 00:04:22.940 align:middle line:75%,start position:50%,middle\n把入站的損失補了回來\n\nH8-0097\n00:04:24.740 --> 00:04:27.334 align:middle line:75%,start position:50%,middle\n比賽58圈 第32圈諾里斯入站\n\nH8-0098\n00:04:27.334 --> 00:04:28.816 align:middle line:75%,start position:50%,middle\n胎已經完全磨光了\n\nH8-0099\n00:04:28.900 --> 00:04:32.220 align:middle line:75%,start position:50%,middle\n看 安東尼利也跟着進了\n\nH8-0100\n00:04:32.580 --> 00:04:33.580 align:middle line:75%,start position:50%,middle\n那這樣一來\n\nH8-0101\n00:04:33.580 --> 00:04:36.336 align:middle line:75%,start position:50%,middle\n麥拿侖的諾里斯實際領跑了嗎？\n\nH8-0102\n00:04:36.420 --> 00:04:37.796 align:middle line:75%,start position:50%,middle\n但唔好唔記得皮亞斯利還喺前面\n\nH8-0103\n00:04:37.880 --> 00:04:39.324 align:middle line:75%,start position:50%,middle\n如果跑兩停\n\nH8-0104\n00:04:39.324 --> 00:04:42.500 align:middle line:75%,start position:50%,middle\n麥拿侖的首段可太出色了\n\nH8-0105\n00:04:44.640 --> 00:04:47.560 align:middle line:75%,start position:50%,middle\n皮亞斯利今次入站至關重要\n\nH8-0106\n00:04:47.760 --> 00:04:48.980 align:middle line:75%,start position:50%,middle\n紅牛也入站喇\n\nH8-0107\n00:04:48.980 --> 00:04:51.420 align:middle line:75%,start position:50%,middle\n正是需要快的時候 2.2秒\n\nH8-0108\n00:04:51.540 --> 00:04:53.059 align:middle line:75%,start position:50%,middle\n麥拿侖做得漂亮\n\nH8-0109\n00:04:53.059 --> 00:04:55.880 align:middle line:75%,start position:50%,middle\n後面韋斯塔本準確停進維修位\n\nH8-0110\n00:04:57.320 --> 00:05:00.000 align:middle line:75%,start position:50%,middle\n諾里斯而家跑在皮亞斯利前面\n","seg-006.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0110\n00:05:00.000 --> 00:05:00.100 align:middle line:75%,start position:50%,middle\n諾里斯而家跑在皮亞斯利前面\n\nH8-0111\n00:05:00.320 --> 00:05:04.920 align:middle line:75%,start position:50%,middle\n兩人差距很小 但諾里斯搶到了位置\n\nH8-0112\n00:05:07.020 --> 00:05:08.260 align:middle line:75%,start position:50%,middle\n佢要試着繞外線\n\nH8-0113\n00:05:08.420 --> 00:05:09.420 align:middle line:75%,start position:50%,middle\n來到9號彎\n\nH8-0114\n00:05:09.420 --> 00:05:12.020 align:middle line:75%,start position:50%,middle\n今日韋斯塔本已經在12號彎超到過車\n\nH8-0115\n00:05:12.140 --> 00:05:13.140 align:middle line:75%,start position:50%,middle\n佢能用動力扳回來嗎？\n\nH8-0116\n00:05:13.380 --> 00:05:15.180 align:middle line:75%,start position:50%,middle\n可以！走內線！\n\nH8-0117\n00:05:15.340 --> 00:05:17.660 align:middle line:75%,start position:50%,middle\n又是在12號彎！\n\nH8-0118\n00:05:17.880 --> 00:05:20.060 align:middle line:75%,start position:50%,middle\n韋斯塔本升到第4！\n\nH8-0119\n00:05:21.960 --> 00:05:24.030 align:middle line:75%,start position:50%,middle\n今次佢1號彎過得很好\n\nH8-0120\n00:05:24.030 --> 00:05:26.100 align:middle line:75%,start position:50%,middle\n5號彎出來加速也很快\n\nH8-0121\n00:05:26.260 --> 00:05:29.540 align:middle line:75%,start position:50%,middle\n韋斯塔本切到安東尼利內線！\n\nH8-0122\n00:05:29.740 --> 00:05:32.720 align:middle line:75%,start position:50%,middle\n韋斯塔本搶到第3！\n\nH8-0123\n00:05:32.860 --> 00:05:37.500 align:middle line:75%,start position:50%,middle\n麥拿侖本來就擔心 而家更坐不住了\n\nH8-0124\n00:05:37.680 --> 00:05:40.100 align:middle line:75%,start position:50%,middle\n安東尼利立刻想反超\n\nH8-0125\n00:05:40.340 --> 00:05:43.140 align:middle line:75%,start position:50%,middle\n呢度快極了 時速200英里\n\nH8-0126\n00:05:43.140 --> 00:05:45.240 align:middle line:75%,start position:50%,middle\n安東尼利又到了前面\n\nH8-0127\n00:05:45.600 --> 00:05:48.480 align:middle line:75%,start position:50%,middle\n這一進一齣都至關重要\n\nH8-0128\n00:05:48.740 --> 00:05:50.824 align:middle line:75%,start position:50%,middle\n安東尼利暫時搶回第3\n\nH8-0129\n00:05:50.824 --> 00:05:52.700 align:middle line:75%,start position:50%,middle\n韋斯塔本能反擊嗎？\n\nH8-0130\n00:05:52.800 --> 00:05:55.120 align:middle line:75%,start position:50%,middle\n來了 出其不意 走內線！\n\nH8-0131\n00:05:55.120 --> 00:05:56.120 align:middle line:75%,start position:50%,middle\n超過去了\n\nH8-0132\n00:05:56.340 --> 00:05:59.262 align:middle line:75%,start position:50%,middle\n12號彎屬於韋斯塔本\n\nH8-0133\n00:05:59.262 --> 00:06:00.000 align:middle line:75%,start position:50%,middle\n末段佢要全力猛攻\n","seg-007.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0133\n00:06:00.000 --> 00:06:01.600 align:middle line:75%,start position:50%,middle\n末段佢要全力猛攻\n\nH8-0134\n00:06:03.100 --> 00:06:04.560 align:middle line:75%,start position:50%,middle\n隊友這回把位置還了回來\n\nH8-0135\n00:06:04.880 --> 00:06:09.880 align:middle line:75%,start position:50%,middle\n全場58圈 皮亞斯利第52圈領跑\n\nH8-0136\n00:06:11.960 --> 00:06:14.205 align:middle line:75%,start position:50%,middle\n諾里斯在努力守住第2\n\nH8-0137\n00:06:14.205 --> 00:06:16.899 align:middle line:75%,start position:50%,middle\n羅素回到車手積分榜第3\n\nH8-0138\n00:06:16.899 --> 00:06:18.920 align:middle line:75%,start position:50%,middle\n我看諾里斯很難守住\n\nH8-0139\n00:06:19.100 --> 00:06:22.658 align:middle line:75%,start position:50%,middle\n沒守住！韋斯塔本超了過去\n\nH8-0140\n00:06:22.658 --> 00:06:24.140 align:middle line:75%,start position:50%,middle\n升到第2！\n\nH8-0141\n00:06:24.460 --> 00:06:25.620 align:middle line:75%,start position:50%,middle\n諾里斯得搶回來\n\nH8-0142\n00:06:25.780 --> 00:06:28.020 align:middle line:75%,start position:50%,middle\n就在前往9號彎的路上\n\nH8-0143\n00:06:28.360 --> 00:06:30.060 align:middle line:75%,start position:50%,middle\n佢能立刻反超嗎？\n\nH8-0144\n00:06:30.400 --> 00:06:31.761 align:middle line:75%,start position:50%,middle\n對手是佢嘅宿敵\n\nH8-0145\n00:06:31.761 --> 00:06:33.900 align:middle line:75%,start position:50%,middle\n時速已經到咗200英里\n\nH8-0146\n00:06:34.160 --> 00:06:37.940 align:middle line:75%,start position:50%,middle\n從外線進9號彎 煞車非常晚\n\nH8-0147\n00:06:38.180 --> 00:06:40.240 align:middle line:75%,start position:50%,middle\n諾里斯能反超嗎？不能！\n\nH8-0148\n00:06:40.460 --> 00:06:42.480 align:middle line:75%,start position:50%,middle\n韋斯塔本怎麼能剎得住？\n\nH8-0149\n00:06:42.600 --> 00:06:44.540 align:middle line:75%,start position:50%,middle\n速度太快喇\n\nH8-0150\n00:06:46.420 --> 00:06:48.704 align:middle line:75%,start position:50%,middle\n安東尼利也要過去\n\nH8-0151\n00:06:48.704 --> 00:06:51.560 align:middle line:75%,start position:50%,middle\n位置本來在麥拿侖手上\n\nH8-0152\n00:06:51.820 --> 00:06:53.800 align:middle line:75%,start position:50%,middle\n諾里斯沒法那麼晚煞車\n\nH8-0153\n00:06:54.080 --> 00:06:56.131 align:middle line:75%,start position:50%,middle\n安東尼利做到喇\n\nH8-0154\n00:06:56.131 --> 00:06:59.060 align:middle line:75%,start position:50%,middle\n收官站的尾聲太精彩了\n","seg-008.webvtt":"WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000\n\nH8-0155\n00:07:01.180 --> 00:07:02.640 align:middle line:75%,start position:50%,middle\n韋斯塔本能得手嗎？\n\nH8-0156\n00:07:03.000 --> 00:07:04.540 align:middle line:75%,start position:50%,middle\n這場爭奪要打到最後一刻\n\nH8-0157\n00:07:04.660 --> 00:07:06.588 align:middle line:75%,start position:50%,middle\n韋斯塔本鑽進內線\n\nH8-0158\n00:07:06.588 --> 00:07:09.480 align:middle line:75%,start position:50%,middle\n硬是把皮亞斯利擠到一邊\n\nH8-0159\n00:07:09.680 --> 00:07:15.980 align:middle line:75%,start position:50%,middle\n倒數第2圈 韋斯塔本搶到領先！\n\nH8-0160\n00:07:16.140 --> 00:07:18.640 align:middle line:75%,start position:50%,middle\n麥拿侖而家一定心涼了\n\nH8-0161\n00:07:20.360 --> 00:07:23.440 align:middle line:75%,start position:50%,middle\n這是韋斯塔本的F1第76勝\n\nH8-0162\n00:07:23.640 --> 00:07:25.398 align:middle line:75%,start position:50%,middle\n佢就是不肯輸\n\nH8-0163\n00:07:25.398 --> 00:07:28.620 align:middle line:75%,start position:50%,middle\n又是一場不可思議的比賽\n\nH8-0164\n00:07:28.780 --> 00:07:34.420 align:middle line:75%,start position:50%,middle\nGP和韋斯塔本最後一次攜手奪冠\n\nH8-0165\n00:07:34.720 --> 00:07:38.480 align:middle line:75%,start position:50%,middle\n韋斯塔本領先1.6秒贏阿布扎比站\n\nH8-0166\n00:07:38.640 --> 00:07:42.896 align:middle line:75%,start position:50%,middle\n安東尼利登上頒獎台\n\nH8-0167\n00:07:42.980 --> 00:07:44.360 align:middle line:75%,start position:50%,middle\n諾里斯領先羅素0.7秒\n\nH8-0168\n00:07:44.940 --> 00:07:49.280 align:middle line:75%,start position:50%,middle\n唔止一個有得爭 麥拿侖突然追返上嚟\n\nH8-0169\n00:07:49.660 --> 00:07:53.360 align:middle line:75%,start position:50%,middle\n平治靠安東尼利在開局搶到領先\n\nH8-0170\n00:07:53.580 --> 00:07:57.900 align:middle line:75%,start position:50%,middle\n但韋斯塔本硬是不肯讓勝利溜走\n\nH8-0171\n00:07:58.100 --> 00:08:01.680 align:middle line:75%,start position:50%,middle\n佢帶着感情和必勝的決心拼到了終點\n"},"groups":["subtitles_vod-ap-aoc.tv.apple.com","subtitles_vod-fa-aoc.tv.apple.com","subtitles_vod-ak-aoc.tv.apple.com"],"acceptedMasterRevisions":[]}};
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
      + ',NAME="繁體粵語（香港）（預覽）",DEFAULT=NO,AUTOSELECT=YES,FORCED=NO,LANGUAGE="yue-Hant-HK",PATHWAY-ID=' + JSON.stringify(pathway)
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
      LANGUAGE: '"yue-Hant-HK"', NAME: '"繁體粵語（香港）"', DEFAULT: "NO", AUTOSELECT: "YES", FORCED: "NO",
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
