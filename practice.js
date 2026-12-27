/* practice.js — 中文三科練習共用(單一來源)· v379
   ------------------------------------------------------------------
   是非快問、數字速記、兩岸與入出境、小測驗彈窗(miniquiz.js)共用:
     PRACTICE.SUBJ              三科資料(題庫檔 / 解析檔 / 複習頁 / 錯題本 key)
     PRACTICE.S(s)              取科目設定:中文三科 + 外語 en、jp(外語另列 XSUBJ,不混進 SUBJ)
     PRACTICE.load(s)           延遲載入該科題庫 + 解析 → Promise<{bank, all, ana, map}>(map: 'c-y-no' → 題目)
                                bank:執業法規(v372)、執業實務(v371)、觀光資源概要(v370)與外語英語、日語(v367)都是全部年份;all 與 map 含 101~105 年舊題
     PRACTICE.key(q)            'c-y-no'
     PRACTICE.href(s, q)        該科複習頁的這一題(?cert=&year=#q)
     PRACTICE.label(s, q)       「執業法規 · 領隊 110 年第 35 題」
     PRACTICE.short(q)          「領110-35」
     PRACTICE.wbAdd(s, q, p)    答錯收進該科錯題本;已在錯題本 → 依間隔複習規則回到第 1 關(srs.js)
     PRACTICE.addDaily(n)       首頁「今日已練」計數(localStorage practice_daily = {YYYY-MM-DD: 題數})
     PRACTICE.fold(links, n)    出處題號很多時先列前 n 題(預設 10),其他收在「+N」,點一下就全部展開(links = 已排好的連結 HTML 陣列)
   題庫檔是 top-level const(不在 window 上),以間接 eval 在全域範圍取值。
   變更履歷:
     v379 (2026-12-27) 加 fold:觀光圖鑑、兩岸與入出境、實務工具箱補上 101~105 年的題號後,一張卡最多 39 題,先列最新的 10 題
     v372 (2026-12-20) 執業法規 101~105 年也逐題核對、補完解析:bank 改用全部年份(FROM.pr2 = 101);中文三科與外語都用全部年份
     v371 (2026-12-17) 執業實務 101~105 年也逐題核對、補完解析:bank 改用全部年份(FROM.pr = 101);只剩執業法規只用 106 年起
     v370 (2026-12-16) 觀光資源概要 101~105 年也逐題核對、補完解析:bank 改用全部年份(FROM.gh = 101,講義、小測驗、出題趨勢都算進 101~105 年);執業兩科仍只用 106 年起
     v367 (2026-12-10) 外語英語、日語 101~105 年也有中譯與解析了:bank 改用全部年份(講義各章題目、章末測驗、單字出處次數都算進 101~105 年);中文三科仍只用 106 年起
     v356 (2026-12-02) 外語英語 101~105 年上線:同樣只進 all、map(bank 只用 106 年起)
     v355 (2026-12-01) 外語(日語 101~105 年上線)也只用 106 年起當 bank:講義單字出處次數、小測驗不受舊題影響;all、map 含全部年份
     v352 (2026-12-01) 中文三科 101~105 年舊題只放在歷屆試題、搜尋、錯題本、收藏:load() 的 bank 只取 106 年起(已逐題對照現行規定、有解析),
                       all 是全部年份,map 仍含全部年份(依題號找得到);PRACTICE.CHECKED_FROM = 106
     v279 (2026-11-14) 匯出 PRACTICE.enAna(把英語題目整理成 { a, s } 解析,講義併入閱讀題時用)
     v251 (2026-11-11) 外語兩科另列 XSUBJ(en、jp),PRACTICE.S(s) 取設定:講義與小測驗可讀英語、日語題庫;英語錯題本存整題(同英語詳解頁)
     v127 (2026-10-05) 初版
*/
(function () {
  'use strict';
  var SUBJ = {
    gh:  { k: 'gh',  name: '觀光資源概要', short: '觀光',     bank: 'gh.js',  ana: 'gh_ana.js',  B: 'GHBANK',  A: 'GHANA',  page: '觀光複習.html',     wb: 'wrongbook_gh' },
    pr:  { k: 'pr',  name: '執業實務',     short: '執業實務', bank: 'pr.js',  ana: 'pr_ana.js',  B: 'PRBANK',  A: 'PRANA',  page: '執業實務複習.html', wb: 'wrongbook_pr' },
    pr2: { k: 'pr2', name: '執業法規',     short: '執業法規', bank: 'pr2.js', ana: 'pr2_ana.js', B: 'PR2BANK', A: 'PR2ANA', page: '執業法規複習.html', wb: 'wrongbook_pr2' }
  };
  /* 外語兩科:題庫格式和中文三科不同(英語解析寫在題目裡、英語錯題本存整題),另外列;
     不放進 SUBJ,避免各頁依 SUBJ 迭代時混進外語。講義與小測驗用 S(s) 取設定 */
  var XSUBJ = {
    en: { k: 'en', name: '外語英語', short: '英語', bank: 'bank.js', ana: null,       B: 'BANK',   A: null,    page: '英語詳解.html', wb: 'wrongbook_en' },
    jp: { k: 'jp', name: '外語日語', short: '日語', bank: 'jp.js',   ana: 'jp_ana.js', B: 'JPBANK', A: 'JPANA', page: '日文詳解.html', wb: 'wrongbook_jp' }
  };
  function S(s) { return SUBJ[s] || XSUBJ[s]; }
  var CNAME = { guide: '導遊', leader: '領隊' };
  var DATA = {}, LOADING = {};
  /* v352 中文三科練習類功能(是非快問、數字速記、出題趨勢、兩岸與入出境、實務工具箱、觀光圖鑑的小測驗)只用 106 年起的題目;
     101~105 年舊題還沒逐題對照現行規定、沒有解析,只放在歷屆試題、搜尋、錯題本、收藏(v367 外語兩科已補完中譯與解析,改用全部年份;v370 觀光資源概要、v371 執業實務、v372 執業法規也逐題核對、補完解析,都改用全部年份;CHECKED_FROM 留給舊程式參考) */
  var CHECKED_FROM = 106;
  var FROM = { pr: 101, pr2: 101, gh: 101 };   // v372 各科練習題庫從哪一年起:觀光資源概要(v370)、執業實務(v371)、執業法規(v372)101~105 年都已逐題核對、有解析

  function gv(name) { try { return (0, eval)(name); } catch (e) { return undefined; } }
  function loadJs(src) {
    return new Promise(function (ok, no) {
      var t = document.createElement('script'); t.src = src; t.onload = ok; t.onerror = no; document.head.appendChild(t);
    });
  }
  function load(s) {
    if (DATA[s]) return Promise.resolve(DATA[s]);
    if (LOADING[s]) return LOADING[s];
    var C = S(s);
    var pre = gv(C.B) ? Promise.resolve() : loadJs(C.bank);
    LOADING[s] = pre.then(function () { return !C.A || gv(C.A) ? null : loadJs(C.ana); }).then(function () {
      var all = gv(C.B) || [], ana = C.A ? gv(C.A) || {} : enAna(all), map = {};
      var bank = FROM[s] > 101 ? all.filter(function (q) { return +q.y >= FROM[s]; }) : all;   // v372 中文三科與外語 101~105 年都有解析,FROM 都是 101 = 用全部年份;日後新增還沒核對的年份再調高
      all.forEach(function (q) { map[key(q)] = q; });
      DATA[s] = { bank: bank, all: all, ana: ana, map: map };
      return DATA[s];
    });
    return LOADING[s];
  }
  /* 英語的解析寫在題目裡(zh 中譯、ana 解析、skill 技巧),整理成和其他科一樣的 { a, s } 給小測驗顯示 */
  function enAna(bank) {
    var o = {};
    bank.forEach(function (q) {
      var A = window.SCORE ? SCORE.acc(q) : (q.ans >= 0 ? [q.ans] : []);
      var ac = A.map(function (i) { return 'ABCD'.charAt(i) + ' ' + q.opts[i]; }).join(' / ');
      o[key(q)] = { a: (ac ? "答 <b class='ac'>" + ac + '</b>' : '') + (q.ana ? '<br>' + q.ana : '') + (q.zh ? '<br>中譯:' + q.zh : ''),
        s: String(q.skill || '').replace(/^\s*💡\s*/, '') };
    });
    return o;
  }
  function key(q) { return q.c + '-' + q.y + '-' + q.no; }
  function href(s, q) { return S(s).page + '?cert=' + q.c + '&year=' + q.y + '#q' + q.no; }
  function label(s, q) { return S(s).short + ' · ' + CNAME[q.c] + ' ' + q.y + ' 年第 ' + q.no + ' 題'; }
  function short(q) { return (q.c === 'guide' ? '導' : '領') + q.y + '-' + q.no; }
  function LSget(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function dkey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function wbAdd(s, q, picked) {
    var C = S(s), o = LSget(C.wb, {}), id = key(q), now = Date.now();
    if (s === 'en') {   /* 英語錯題本存整題(錯題本.html 直接用這份資料顯示),格式同英語詳解頁 */
      var e = o[id] || {};
      o[id] = { cert: q.c, y: q.y, no: q.no, type: q.type, topic: q.topic, star: q.star, stem: q.stem, opts: q.opts, ans: q.ans, zh: q.zh, ana: q.ana, skill: q.skill || '', note: q.note || '', gram: q.gram || '', real: q.real || '', vocab: q.vocab || [], picked: picked, wrong: (e.wrong || 0) + 1, ts: now };
      LSset(C.wb, o);
      return;
    }
    if (o[id]) {
      if (window.SRS) SRS.answer(o[id], false, now); else o[id].wrong = (+o[id].wrong || 1) + 1;
      if (picked != null) o[id].picked = picked;
    } else {
      o[id] = { c: q.c, y: String(q.y), no: q.no, picked: picked == null ? null : picked, wrong: 1, ts: now };
    }
    LSset(C.wb, o);
  }
  function addDaily(n) {
    var pd = LSget('practice_daily', {}), k = dkey(new Date());
    pd[k] = (pd[k] || 0) + (n || 1);
    LSset('practice_daily', pd);
  }
  /* v379 出處題號:超過 n + 1 題就先列前 n 題,其他放進 <template>,按「+N」展開 */
  function fold(links, n) {
    n = n || 10;
    if (links.length <= n + 1) return links.join('');
    var m = links.length - n;
    return links.slice(0, n).join('') + '<button class="qmore nomask" type="button" title="列出其他 ' + m + ' 題">+' + m + '</button><template>' + links.slice(n).join('') + '</template>';
  }
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.qmore'), t = b && b.nextElementSibling;
    if (t && t.tagName === 'TEMPLATE') { t.insertAdjacentHTML('afterend', t.innerHTML); t.remove(); b.remove(); }
  });
  window.PRACTICE = { SUBJ: SUBJ, XSUBJ: XSUBJ, S: S, CNAME: CNAME, CHECKED_FROM: CHECKED_FROM, FROM: FROM, load: load, key: key, href: href, label: label, short: short,
    wbAdd: wbAdd, addDaily: addDaily, LSget: LSget, LSset: LSset, dkey: dkey, gv: gv, loadJs: loadJs, enAna: enAna, fold: fold };
})();
