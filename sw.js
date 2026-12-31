/* 外語英檢 考照中心 — Service Worker(離線快取)
   更新內容後把 CACHE 版本號 +1(例 v1 -> v2),重新整理即自動汰換舊快取
   程式網址帶 ?v=版本(例 twgeo.js?v=148):改版時頁面直接要新網址,不會在舊 Service Worker 交棒前配到快取裡的舊版程式;
   ASSETS 也寫同樣的網址(改程式時兩邊一起改);離線時找不到完全相同的網址,會改找不看 ?v= 的快取 */
const CACHE = 'ylenpass-v381';
const ASSETS = [
  './', 'index.html', '考照中心.html', 'manifest.json', 'pwa.js', 'lock_config.js', 'lock.js', 'examsel.js', 'ui.css', 'icons.js', 'examdates.js', '搜尋.html', '收藏.html', '歷屆試題.html', '英語詳解.html', '日文詳解.html',
  '學習中心.html', '日語學習中心.html', '考前衝刺.html', '法規速查.html', '法規異動.html', '條文反查.html', '學習計畫.html', '講義.html', '考點速記.html', '口試練習.html', '模擬測驗.html', '儀表板.html', '資料備份.html', '授權與出處.html', '更新紀錄.html', 'changelog.js?v=381', '錯題本.html', '日文錯題本.html', '觀光複習.html', '觀光錯題本.html', '執業實務複習.html', '執業實務錯題本.html', '執業法規複習.html', '執業法規錯題本.html', '是非快問.html', '數字速記.html', '兩岸入出境.html', '實務工具箱.html', '觀光圖鑑.html', '出題趨勢.html',
  'subjects.js', 'backup.js', 'prefs.js', 'fav.js', 'notes.js', 'srs.js', 'backlink.js', 'practice.js', 'newlaw.js', 'jy_pr2.js', 'jy_pr.js', 'jy_gh.js', 'jy_en.js', 'jy_jp.js', 'how_ref.js', 'miniquiz.js', 'mask.js', 'tf.js', 'cs_data.js', 'toolbox_data.js', 'atlas_data.js?v=380', 'atlaslink.js', 'must100.js', 'learn_en.js', 'gram_en.js', 'phrase_use.js', 'phrase_src.js', 'word_use.js', 'word_src.js', 'law_ref.js', 'artlaw.js', 'plan.js', 'why.js', 'learn_jp.js', 'strat.js', 'zh_strat.js', 'scoring.js', 'stale.js', 'enread.js', 'optimg.js', 'ana.js', 'tzfig.js?v=380', 'twmap.js', 'worldmap.js?v=166', 'twgeo.js?v=163', 'lfig.js?v=148', 'twgeo_data.js?v=152',
  'glossary.js', 'dict.json', 'bank.js', 'sprint.js', 'sprint_cn.js', 'oral.js', 'oral_jp.js', 'oral_mock.js', 'gh.js', 'gh_ana.js', 'en_review.js', 'en_clue.js', 'pr.js', 'pr_ana.js', 'pr2.js', 'pr2_ana.js', 'jp.js', 'jp_ana.js', 'jp_psg.js', 'jp_clue.js', 'jplook.js',
  'licenses/kuromoji-apache-2.0.txt', 'licenses/ipadic-notice.txt', 'licenses/mit.txt',   // 外來元件的授權聲明(授權與出處.html 點開時讀)
  'kuromoji/kuromoji.js',
  'dict/base.dat.gz', 'dict/cc.dat.gz', 'dict/check.dat.gz', 'dict/tid.dat.gz', 'dict/tid_map.dat.gz', 'dict/tid_pos.dat.gz',
  'dict/unk.dat.gz', 'dict/unk_char.dat.gz', 'dict/unk_compat.dat.gz', 'dict/unk_invoke.dat.gz', 'dict/unk_map.dat.gz', 'dict/unk_pos.dat.gz',
  'img/gh/guide-106-52-a.jpg', 'img/gh/guide-106-52-b.jpg', 'img/gh/guide-106-52-c.jpg', 'img/gh/guide-106-52-d.jpg', 'img/gh/guide-107-27-a.jpg', 'img/gh/guide-107-27-b.jpg', 'img/gh/guide-107-27-c.jpg', 'img/gh/guide-107-27-d.jpg', 'img/gh/leader-106-49-a.jpg', 'img/gh/leader-106-49-b.jpg', 'img/gh/leader-106-49-c.jpg', 'img/gh/leader-106-49-d.jpg', 'img/gh/leader-107-50-a.jpg', 'img/gh/leader-107-50-b.jpg', 'img/gh/leader-107-50-c.jpg', 'img/gh/leader-107-50-d.jpg',
  'img/pr2/guide-106-13-a.jpg', 'img/pr2/guide-106-13-b.jpg', 'img/pr2/guide-106-13-c.jpg', 'img/pr2/guide-106-13-d.jpg',
  'img/gh/guide-109-39-q.jpg', 'img/gh/leader-106-55-q.jpg', 'img/gh/leader-113-41-q.jpg', 'img/pr/leader-106-71-q.jpg', 'img/pr/leader-114-50-q.jpg',
  'img/gh/guide-106-33-q.jpg', 'img/gh/guide-108-22-q.jpg', 'img/gh/guide-108-31-q.jpg', 'img/gh/guide-108-34-q.jpg', 'img/gh/guide-108-37-q.jpg', 'img/gh/guide-108-40-q.jpg',
  'img/gh/guide-109-25-q.jpg', 'img/gh/guide-109-32-q.jpg', 'img/gh/guide-109-34-q.jpg', 'img/gh/guide-110-39-q.jpg', 'img/gh/leader-106-58-q.jpg', 'img/gh/leader-107-15-q.jpg',
  'img/gh/leader-108-34-q.jpg', 'img/gh/leader-109-33-q.jpg', 'img/gh/leader-109-44-q.jpg', 'img/gh/leader-110-26-q.jpg', 'img/gh/leader-110-28-q.jpg', 'img/gh/leader-110-33-q.jpg',
  'img/gh/leader-111-33-q.jpg', 'img/gh/leader-111-44-q.jpg', 'img/gh/leader-112-27-q.jpg', 'img/gh/leader-112-30-q.jpg', 'img/gh/leader-112-43-q.jpg', 'img/gh/leader-112-44-q.jpg',
  'img/gh/guide-105-35-q.jpg', 'img/gh/guide-105-44-q.jpg', 'img/gh/guide-105-45-q.jpg', 'img/gh/guide-105-50-q.jpg', 'img/gh/guide-105-54-q.jpg', 'img/gh/guide-105-61-q.jpg', 'img/gh/leader-105-35-q.jpg', 'img/gh/leader-105-68-q.jpg', 'img/pr/guide-104-64-q.jpg', 'img/pr/guide-105-57-q.jpg', 'img/pr/guide-105-65-q.jpg', 'img/pr/leader-102-48-q.jpg', 'img/pr/leader-103-39-q.jpg', 'img/pr/leader-104-29-q.jpg', 'img/pr/leader-104-47-q.jpg', 'img/pr/leader-105-39-q.jpg',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'
];

self.addEventListener('install', e => {
  self.skipWaiting();
  // 逐一 add,單一檔失敗不影響其他(檔名含中文時特別保險)
  // cache:'no-cache' 每個檔都先跟伺服器確認是不是最新(沒變就沿用不重下載),避免新版快取存到瀏覽器裡上一版的 JS
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(ASSETS.map(u => c.add(new Request(u, { cache: 'no-cache' }))))));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      // v374:只清自己的舊快取(ylenpass- 開頭);同網域的語言學習(langstudy-)也把離線檔存在這裡,不能一起刪
      .then(keys => Promise.all(keys.filter(k => k.startsWith('ylenpass-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* v380 訊號弱(連得上、但一直等不到回應)時不空等:頁面和密碼設定還是先問網路,
   等超過 2.5 秒就先開這台裝置上的離線副本,網路那份繼續下載、存起來下次用;剛遇過逾時的一分鐘內只等 0.4 秒。沒有離線副本才一直等網路。
   頁面只存「不帶 ? 參數」的一份(講義.html?ch=某章 的內容是程式依網址參數畫的),同一頁不會存很多份 */
const WAIT = 2500, WAIT_WEAK = 400;
let weakUntil = 0;
function pageKey(url) { const u = new URL(url); return u.origin + u.pathname + (u.pathname.endsWith('/') ? 'index.html' : ''); }
function netFirst(e, key, ask, last) {
  const t0 = Date.now(), wait = t0 < weakUntil ? WAIT_WEAK : WAIT;
  let done = false;
  const net = ask().then(res => {
    done = true; if (Date.now() - t0 < WAIT) weakUntil = 0;
    if (res && res.ok) { const copy = res.clone(); return caches.open(CACHE).then(c => c.put(key, copy)).then(() => res, () => res); }
    return res;
  });
  e.waitUntil(net.catch(() => {}));   // 先開了離線副本,網路那份也要下載完、存好
  const local = caches.match(key, { ignoreSearch: true });
  const late = new Promise(ok => setTimeout(ok, wait)).then(() => local).then(hit => { if (!hit) return net; if (!done) weakUntil = Date.now() + 60000; return hit; });
  return Promise.race([net, late]).catch(() => local.then(hit => hit || last()));
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (/\.ics$/.test(new URL(req.url).pathname)) return;   // v381 行事曆檔直接向網站拿最新的;沒網路時頁面自己產生(examdates.js)
  const isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isHTML) {
    // HTML 網路優先:有網一律拿最新頁面(避免改版後「慢一版」);離線或等太久用同一頁的離線副本,這一頁沒存過才回首頁
    e.respondWith(netFirst(e, pageKey(req.url), () => fetch(req), () => caches.match('index.html')));
    return;
  }
  // 進入密碼設定:網路優先,且每次都跟伺服器確認最新版(cache:'no-cache'),更換或移除密碼後有網路就立刻生效;離線或等太久用快取
  if (/\/lock_config\.js$/.test(new URL(req.url).pathname)) {
    e.respondWith(netFirst(e, pageKey(req.url), () => fetch(req.url, { cache: 'no-cache' }), () => Response.error()));
    return;
  }
  // 其他(JS/CSS/資料/字典)快取優先:先找完全相同網址的快取,沒有再連網並存快取;
  // 離線時改找不看 ?v= 的快取(同一支程式的其他版本網址),都沒有才回首頁
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(h => h || caches.match('index.html'))))
  );
});
