/* optimg.js — 原卷圖片與原卷表格(版本 v379)
 * 選項圖:題目若有 img 陣列(與 opts 一一對應),選項顯示原卷圖片,opts 文字當圖說與替代文字。
 *   觀光資源概要 4 題(導遊 106-52、107-27,領隊 106-49、107-50;img/gh/)、執業法規 1 題(導遊 106-13;img/pr2/)。
 * 題幹圖:題目若有 fig 陣列,題幹下方顯示原卷附圖(照片、地圖、氣候圖等),點圖可放大。
 *   觀光資源概要 35 題(img/gh/)、執業實務 10 題(img/pr/);檔名 <證照>-<年>-<題號>-q.jpg,由原卷 PDF 裁出。
 * OPTIMG.html(q, i) → 第 i 個選項的 <img>(無圖回傳空字串)
 * OPTIMG.fig(q)     → 題幹附圖區塊(無圖回傳空字串)
 * OPTIMG.stem(html) → 題幹是一行一行的表(訂位紀錄、可售機位表、航班資料,執業實務 12 題)時照原卷換行:題庫的題幹裡有換行字元,
 *   沒有中文的連續幾行變成一塊等寬字(.rec),長的行在手機上折行並往內縮;有對齊欄位(連續兩個以上空格)的加 .tb,太寬時左右滑(還有內容的那一邊有陰影)。
 *   傳入的是已經跳脫過的 HTML;沒有換行就原樣傳回。
 * 每張圖的寬高寫在 SIZE,先把位置留好:圖片捲到附近才載入,沒留位置的話,載入時下面的內容會往下跳(講義跳到某一節會偏掉)。加新圖時要補一筆。
 * 變更履歷:v379 圖片先留好位置;新增 stem(原本 14~27 行的訂位紀錄全部連成一段,看不出哪一行是什麼);v129 新增題幹圖與點圖放大;v121 初版(選項圖)
 */
(function () {
  var SIZE = {};
  ('gh/guide-105-35-q 692 517|gh/guide-105-44-q 731 461|gh/guide-105-45-q 824 462|gh/guide-105-50-q 190 187|gh/guide-105-54-q 586 461|gh/guide-105-61-q 900 219|' +
    'gh/guide-106-33-q 753 592|gh/guide-106-52-a 435 381|gh/guide-106-52-b 464 381|gh/guide-106-52-c 435 352|gh/guide-106-52-d 464 352|gh/guide-107-27-a 220 208|' +
    'gh/guide-107-27-b 236 222|gh/guide-107-27-c 213 212|gh/guide-107-27-d 218 217|gh/guide-108-22-q 360 477|gh/guide-108-31-q 520 420|gh/guide-108-34-q 520 352|' +
    'gh/guide-108-37-q 591 328|gh/guide-108-40-q 787 441|gh/guide-109-25-q 457 404|gh/guide-109-32-q 507 343|gh/guide-109-34-q 367 405|gh/guide-109-39-q 900 132|' +
    'gh/guide-110-39-q 718 519|gh/leader-105-35-q 351 528|gh/leader-105-68-q 519 388|gh/leader-106-49-a 454 308|gh/leader-106-49-b 435 295|gh/leader-106-49-c 451 297|' +
    'gh/leader-106-49-d 473 286|gh/leader-106-55-q 900 106|gh/leader-106-58-q 900 288|gh/leader-107-15-q 655 468|gh/leader-107-50-a 283 239|gh/leader-107-50-b 276 321|' +
    'gh/leader-107-50-c 314 199|gh/leader-107-50-d 328 237|gh/leader-108-34-q 495 402|gh/leader-109-33-q 446 351|gh/leader-109-44-q 478 418|gh/leader-110-26-q 373 241|' +
    'gh/leader-110-28-q 449 254|gh/leader-110-33-q 599 451|gh/leader-111-33-q 516 367|gh/leader-111-44-q 503 315|gh/leader-112-27-q 352 470|gh/leader-112-30-q 745 367|' +
    'gh/leader-112-43-q 440 383|gh/leader-112-44-q 493 390|gh/leader-113-41-q 316 217|pr/guide-104-64-q 224 78|pr/guide-105-57-q 473 214|pr/guide-105-65-q 442 185|' +
    'pr/leader-102-48-q 783 533|pr/leader-103-39-q 343 65|pr/leader-104-29-q 740 438|pr/leader-104-47-q 229 274|pr/leader-105-39-q 756 349|pr/leader-106-71-q 900 131|' +
    'pr/leader-114-50-q 410 306|pr2/guide-106-13-a 163 161|pr2/guide-106-13-b 152 151|pr2/guide-106-13-c 163 162|pr2/guide-106-13-d 189 161').split('|').forEach(function (x) { var a = x.split(' '); SIZE['img/' + a[0] + '.jpg'] = [+a[1], +a[2]]; });
  /* 顯示的寬 = 原圖寬,但高不超過 maxH;窄螢幕由 max-width:100% 縮小,高度照比例 */
  function box(src, maxH) { var z = SIZE[src]; return z ? ' style="width:' + Math.min(z[0], Math.round(maxH * z[0] / z[1])) + 'px;aspect-ratio:' + z[0] + '/' + z[1] + '"' : ''; }
  function attr(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function html(q, i) {
    if (!q || !q.img || !q.img[i]) return '';
    return '<img class="oimg" src="' + attr(q.img[i]) + '" alt="' + attr((q.opts || [])[i] || '') + '"' + box(q.img[i], 210) + ' loading="lazy" decoding="async">';
  }
  function fig(q) {
    if (!q || !q.fig || !q.fig.length) return '';
    return '<div class="qfig">' + q.fig.map(function (src) {
      return '<img src="' + attr(src) + '" alt="題目附圖(原卷)" title="點圖放大"' + box(src, 300) + ' loading="lazy" decoding="async">';
    }).join('') + '</div>';
  }
  function stem(h) {
    h = String(h == null ? '' : h); if (h.indexOf('\n') < 0) return h;
    var out = '', rec = [];
    function flush() {
      if (!rec.length) return;
      out += '<span class="rec' + (rec.some(function (l) { return / {2}/.test(l); }) ? ' tb' : '') + '">' + rec.map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</span>'; rec = [];
    }
    h.split('\n').forEach(function (l) { if (/[\u3400-\u9fff]/.test(l)) { flush(); out += l; } else if (l) rec.push(l); });
    flush(); return out;
  }
  /* 點題幹圖放大(地圖、氣候圖字小);再點一下或按 Esc 關閉 */
  function zoom(src) {
    var ov = document.createElement('div');
    ov.className = 'qfig-ov';
    ov.innerHTML = '<img src="' + attr(src) + '" alt="題目附圖(放大)">';
    ov.onclick = function () { ov.remove(); };
    document.body.appendChild(ov);
  }
  document.addEventListener('click', function (e) {
    var im = e.target.closest && e.target.closest('.qfig img');
    if (im) { e.preventDefault(); zoom(im.getAttribute('src')); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { var ov = document.querySelector('.qfig-ov'); if (ov) { ov.remove(); e.stopPropagation(); } }
  }, true);
  try {
    var s = document.createElement('style');
    s.textContent = '.oimg{display:block;max-width:100%;max-height:210px;width:auto;height:auto;object-fit:contain;border-radius:8px;margin:2px 0 6px;background:#fff}' +
      '.qfig{margin:4px 0 10px;text-align:center}.qfig img{display:inline-block;max-width:100%;max-height:300px;width:auto;height:auto;object-fit:contain;border-radius:10px;background:#fff;border:1px solid rgba(120,135,160,.25);cursor:zoom-in}' +
      '.qfig-ov{position:fixed;inset:0;z-index:300;background:rgba(8,12,20,.88);display:flex;align-items:center;justify-content:center;padding:12px;cursor:zoom-out}' +
      '.qfig-ov img{max-width:100%;max-height:100%;object-fit:contain;background:#fff;border-radius:8px}' +
      '.rec{display:block;margin:7px 0;padding:8px 10px;border-radius:10px;background:var(--bg,#f6f3ec);border:1px solid var(--line,#e2ddd0);font:400 .8em/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,"Roboto Mono",monospace;text-align:left}' +
      '.rec>span{display:block;padding-left:1.4em;text-indent:-1.4em;white-space:pre-wrap;overflow-wrap:anywhere}' +
      '.rec.tb{overflow-x:auto;-webkit-overflow-scrolling:touch;font-size:.72em;margin:7px -8px;padding:8px;' +
        'background:linear-gradient(to right,var(--bg,#f6f3ec) 40%,transparent) left/22px 100% no-repeat local,linear-gradient(to left,var(--bg,#f6f3ec) 40%,transparent) right/22px 100% no-repeat local,' +
        'linear-gradient(to right,rgba(0,0,0,.22),transparent) left/9px 100% no-repeat scroll,linear-gradient(to left,rgba(0,0,0,.22),transparent) right/9px 100% no-repeat scroll,var(--bg,#f6f3ec)}' +
      '.rec.tb>span{white-space:pre;overflow-wrap:normal;padding-left:0;text-indent:0;min-width:max-content}' +
      '@media print{.qfig img{max-height:220px;border:0}}';
    document.head.appendChild(s);
  } catch (e) {}
  window.OPTIMG = { html: html, fig: fig, stem: stem, size: SIZE };
})();
