/* 點讀即查 — 點英文字看中文小框(離線,字典 dict.json;字義和音標都是自己寫的,由 開發工具/build_dict.js 產生)
   開啟「點讀」後,點任一英文字跳出:單字 + 音標 + 中文 + 🔊;會攔截點擊,測驗中不會誤選答案。
   頁面先設 window.GLOSS_MANUAL = true(講義)時不另外產生右下角按鈕,改由頁面用 GLOSS.setOn(true/false) 控制。
   變更履歷:v376 (2026-12-25) 換成自己寫的字典;變化形(took)顯示原形(take);check-in 這種字整個查;café 查得到;
              名詞、動詞唸法不同的字兩種都列;點到音標不跳框;字典還在載入時會說明
        v378  音標補齊(只剩中文拼音的地名人名、縮寫等 150 個不標);音標欄剛好拼成別的字時也不跳框
            v274 (2026-11-14) 加 GLOSS_MANUAL 與 GLOSS.setOn / isOn(講義點讀用) */
(function () {
  var DICT = null, on = false, loading = false, pop = null;

  // ---- 樣式 ----
  /* 深色:跟系統(未指定主題時)或 App 內「深色」設定 */
  function dark(p) {
    return p + '#glossPop{background:#1b2029;color:#e8edf5;border-color:#333d4d}' + p + '#glossPop .gw{color:#5b8cff}' + p + '#glossPop .gz{color:#e8edf5}' +
      p + '#glossPop .gp{color:#57cdd8}' + p + '#glossPop .gb,' + p + '#glossPop .gt{color:#9aa7ba}' + p + '#glossPop .gsay{border-color:#333d4d}' + p + '#glossBtn{background:#3a4658}' + p + '#glossBtn.on{background:#2563eb}';
  }
  var css = document.createElement('style');
  css.textContent =
    '#glossBtn{position:fixed;right:14px;bottom:calc(70px + env(safe-area-inset-bottom));z-index:9999;border:0;border-radius:22px;' +
    'padding:10px 15px;font-size:.9rem;font-weight:700;font-family:inherit;cursor:pointer;' +
    'background:#5a6b82;color:#fff;box-shadow:0 3px 12px rgba(0,0,0,.28)}' +
    '#glossBtn.on{background:#2563eb}' +
    'body.gloss-on{cursor:help}' +
    '#glossPop{position:fixed;z-index:10000;max-width:280px;background:#fff;color:#1c2330;' +
    'border:1px solid #d5deea;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.22);' +
    'padding:11px 13px;font-size:.92rem;line-height:1.55;font-family:inherit}' +
    '#glossPop .gw{font-weight:800;color:#2563eb;font-size:1.05rem}' +
    '#glossPop .gp{color:#0e7c86;font-style:italic;font-size:.85rem;margin-left:6px}' +
    '#glossPop .gt{font-style:normal;color:#5b6b82;margin-right:3px}' +
    '#glossPop .gb{margin-top:3px;font-size:.85rem;color:#5b6b82}' +
    '#glossPop .gb .gp:first-child{margin-left:0}' +
    '#glossPop .gz{margin-top:4px;color:#1c2330}' +
    '#glossPop .gsay{cursor:pointer;border:1px solid #d5deea;border-radius:6px;padding:0 6px;margin-left:6px;user-select:none;font-size:.85rem}' +
    '#glossPop .gx{float:right;color:#93a0b4;cursor:pointer;margin:-2px -3px 0 8px;font-size:1rem}' +
    '#glossPop .gna{color:#93a0b4}' +
    '@media (prefers-color-scheme:dark){' + dark(':root:not([data-theme="light"]) ') + '}' + dark(':root[data-theme="dark"] ') +
    '@media print{#glossBtn,#glossPop{display:none!important}}';
  document.head.appendChild(css);

  var btn = null;
  if (!window.GLOSS_MANUAL) {
    btn = document.createElement('button');
    btn.id = 'glossBtn'; btn.type = 'button'; btn.textContent = '📖 點讀';
    document.body.appendChild(btn);
    btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
  }
  function label(t) { if (btn) btn.textContent = t; }

  function toggle(v) {
    on = v === undefined ? !on : !!v;
    if (btn) btn.classList.toggle('on', on);
    document.body.classList.toggle('gloss-on', on);
    label(on ? '📖 點讀:開' : '📖 點讀');
    hidePop();
    if (on && !DICT && !loading) {
      loading = true; label('📖 載入字典…');
      fetch('dict.json').then(function (r) { return r.json(); })
        .then(function (d) { DICT = d; loading = false; label(on ? '📖 點讀:開' : '📖 點讀'); })
        .catch(function () { loading = false; label(on ? '📖 點讀:開' : '📖 點讀'); });
    }
  }

  // 英文字母(含 é、ç 這類有附加符號的)、撇號;音標符號
  var L = /[A-Za-zÀ-ÅÇ-ÏÑ-ÖÙ-Ýà-åç-ïñ-öù-ýÿ'’]/, IPA = /[ˈˌəɪʊɔæʌɛɑŋʃʒθðɝɚ]/;
  function has(w) { return Object.prototype.hasOwnProperty.call(DICT, w); }
  function norm(w) { return w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'").toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, ''); }
  /* 查字:回傳 { d: {z 字義, p 音標}, base: 原形(查的就是原形時為空字串) }。
     字典已收 App 內所有的變化形("took":"take");後面拆字尾的幾條是保險,給之後新增的題目用 */
  function lookup(w) {
    if (!DICT) return null;
    w = norm(w); if (!w) return null;
    var t = [w, w.replace(/'.*$/, ''), w.replace(/ies$/, 'y'), w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/ied$/, 'y'), w.replace(/ed$/, ''), w.replace(/ed$/, 'e'), w.replace(/ing$/, ''), w.replace(/ing$/, 'e')];
    for (var i = 0; i < t.length; i++) {
      if (!t[i] || (i > 1 && t[i].length < 3) || !has(t[i])) continue;
      var d = DICT[t[i]], base = t[i] === w ? '' : t[i];
      if (typeof d === 'string') { base = d; d = DICT[d]; }
      if (d) return { d: d, base: base };
    }
    return null;
  }

  /* 點到的字:{ w: 單字, full: 連字號連起來的整個字(沒有就是空字串), ph: 前後都是斜線(可能是音標) } */
  function wordAt(x, y) {
    var node, off;
    if (document.caretRangeFromPoint) { var r = document.caretRangeFromPoint(x, y); if (!r) return null; node = r.startContainer; off = r.startOffset; }
    else if (document.caretPositionFromPoint) { var p = document.caretPositionFromPoint(x, y); if (!p) return null; node = p.offsetNode; off = p.offset; }
    else return null;
    if (!node || node.nodeType !== 3) return null;
    var t = node.textContent, s = off, e = off;
    if (/^\s*\/[^\/]+\/\s*$/.test(t)) return null;   // 整格就是「/bust/」的是音標欄(boost 的音標剛好拼成 bust),不查
    while (s > 0 && L.test(t[s - 1])) s--;
    while (e < t.length && L.test(t[e])) e++;
    if (e <= s) return null;
    if ((s > 0 && IPA.test(t[s - 1])) || (e < t.length && IPA.test(t[e]))) return null;   // 音標 /ˈvɪzɪt/ 不是單字
    var a = s, b = e;
    while (a > 1 && t[a - 1] === '-' && L.test(t[a - 2])) { a -= 2; while (a > 0 && L.test(t[a - 1])) a--; }
    while (b < t.length - 1 && t[b] === '-' && L.test(t[b + 1])) { b += 2; while (b < t.length && L.test(t[b])) b++; }
    return { w: t.slice(s, e), full: b - a > e - s ? t.slice(a, b) : '', ph: t[s - 1] === '/' && t[e] === '/' };
  }

  function speak(t) { try { var u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* 音標:一般是「ˈpæspɔrt」;兩種唸法寫成「名 ˈrɛkɚd;動 rɪˈkɔrd」 */
  function phon(p) {
    if (!p) return '';
    return p.split(';').map(function (x) { var m = /^([\u4e00-\u9fff、()]+) (.+)$/.exec(x); return '<span class="gp">' + (m ? '<span class="gt">' + m[1] + '</span>/' + m[2] + '/' : '/' + x + '/') + '</span>'; }).join(' ');
  }
  function showPop(x, y, word, h, msg) {
    hidePop();
    pop = document.createElement('div'); pop.id = 'glossPop';
    var clean = word.replace(/^['’]+|['’]+$/g, ''), d = h && h.d;
    var html = '<span class="gx" data-x>✕</span><span class="gw">' + esc(clean) + '</span>';
    var two = !!d && /;/.test(d.p || '');   // 兩種唸法另起一行,喇叭留在單字旁邊
    if (d && !h.base && !two) html += phon(d.p);
    html += '<span class="gsay" data-say>🔊</span>';
    if (d && (h.base || two)) html += '<div class="gb">' + (h.base ? '原形 ' + esc(h.base) : '') + phon(d.p) + '</div>';
    html += d ? '<div class="gz">' + esc(d.z) + '</div>' : '<div class="gz gna">' + (msg || '字典沒有這個字,多半是人名、地名或字首字尾') + '</div>';
    pop.innerHTML = html;
    document.body.appendChild(pop);
    var pw = pop.offsetWidth, ph = pop.offsetHeight, vw = innerWidth, vh = innerHeight;
    var left = Math.min(Math.max(8, x - pw / 2), vw - pw - 8);
    var top = y + 18; if (top + ph > vh - 8) top = y - ph - 14; if (top < 8) top = 8;
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
    pop.querySelector('[data-say]').addEventListener('click', function (ev) { ev.stopPropagation(); speak(clean); });
    pop.querySelector('[data-x]').addEventListener('click', function (ev) { ev.stopPropagation(); hidePop(); });
  }
  function hidePop() { if (pop) { pop.remove(); pop = null; } }

  document.addEventListener('click', function (e) {
    if (!on) return;
    if (e.target === btn) return;
    if (pop && pop.contains(e.target)) return;
    var r = wordAt(e.clientX, e.clientY); if (!r) { hidePop(); return; }
    var w = r.full || r.w, h = r.full ? lookup(r.full) : null; if (!h) { w = r.w; h = lookup(r.w); }
    if (!h && r.ph) { hidePop(); return; }
    // 點讀模式:攔截點擊(測驗中不會誤選答案)
    e.preventDefault(); e.stopPropagation();
    showPop(e.clientX, e.clientY, w, h, DICT ? '' : loading ? '字典載入中,請稍後再點一次' : '字典還沒載入:第一次使用要連網,請關掉「點讀」再開一次');
  }, true);
  window.addEventListener('scroll', hidePop, true);
  window.addEventListener('resize', hidePop);
  window.GLOSS = { setOn: function (v) { toggle(!!v); }, isOn: function () { return on; }, ready: function () { return !!DICT; } };
})();
