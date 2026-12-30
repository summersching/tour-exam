/* tzfig.js — 時差「三格圖」與算式(講義、詳解、實務工具箱共用)· v380
   ------------------------------------------------------------------
   全站的時差題都用同一個方法、同一組編號:
     上排寫臺灣時間、下排寫當地時間;直的走時差、橫的走飛行時間。
     ① 算時差:8 − 當地的 UTC 數字 = 比臺灣慢幾小時(負的就是快)
     ② 往上(當地 → 臺灣):加慢的時數
     ③ 橫的:加、減飛行時間;兩格相減就是飛行時間
     ④ 往下(臺灣 → 當地):減慢的時數;只問「當地現在幾點」就做 ① 和 ④
   TZF.leg(o)   → 三格圖 HTML      TZF.steps(o) → 算式(字串陣列)      TZF.calc(o) → 圖 + 算式
     o = { ask:'dur'|'arr'|'dep'|'now'|'tw', a:[出發地, UTC], b:[目的地, UTC], dep:'2/8 23:25', arr:'2/9 07:15', fly:'13:00' }
         時間寫「當地時間」;沒有日期時寫 '15:25',隔天寫 '+1 07:15'。ask 指的那一項不用給。
         now = 同一個瞬間的兩地時間:b 是要問的地方,dep 是臺灣時間。tw = 反過來:dep 是 b 的當地時間,問臺灣幾點(② 就算完)。
     o.legs = [ {…}, {…} ] 有停留時一段一張圖;o.stop 停留的說明;o.sum 最後合計那一行
   詳解裡用法:<div class='xtz' data-tz='{"ask":"dur",…}'></div>(ana.js 會呼叫 TZF.fill)
   變更履歷:v380 (2026-12-29) 初版 */
(function () {
  'use strict';
  const D = 1440, p2 = n => String(n).padStart(2, '0');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mod = (a, b) => ((a % b) + b) % b;
  const num = h => String(Math.round(h * 100) / 100);
  /* 時數 → 「7 小時」「2 小時半」「14 小時 50 分」 */
  function hrs(min) { const h = Math.floor(min / 60), m = Math.round(min % 60); return (h ? h + ' 小時' : '') + (m ? (h ? ' ' : '') + m + ' 分' : '') || '0 小時'; }
  const slow = u => (8 - u) * 60;                       // 比臺灣慢幾分鐘(負 = 快)
  const uTxt = u => (u < 0 ? '−' : '+') + (Number.isInteger(u) ? Math.abs(u) : Math.floor(Math.abs(u)) + ':' + p2(Math.round((Math.abs(u) % 1) * 60)));
  const diffTxt = u => { const s = slow(u); return s === 0 ? '和臺灣沒有時差' : '比臺灣' + (s > 0 ? '慢' : '快') + ' ' + hrs(Math.abs(s)); };
  const eq = u => Number.isInteger(u) ? (u < 0 ? `8 −(−${-u})= ${8 - u}` : `8 − ${u} = ${8 - u < 0 ? '−' + (u - 8) : 8 - u}`) : `8 − ${num(u)} = ${num(8 - u)}`;
  /* '2/8 23:25' | '15:25' | '+1 07:15' → { d:第幾天(或日期序), m:分 };有日期時用 2027 年的日曆換算 */
  function parse(s) {
    const x = String(s).trim().match(/^(?:(\d{1,2})\/(\d{1,2})\s+|([+-]\d)\s+)?(\d{1,2}):(\d{2})$/);
    if (!x) throw new Error('時間格式不對:' + s);
    const day = x[1] ? Math.round(Date.UTC(2027, +x[1] - 1, +x[2]) / 864e5) : x[3] ? +x[3] : 0;
    return { cal: !!x[1], t: day * D + (+x[4]) * 60 + (+x[5]) };
  }
  const flyMin = s => { const x = String(s).match(/^(\d+):(\d{2})$/); return +x[1] * 60 + +x[2]; };
  const clock = t => p2(Math.floor(mod(t, D) / 60)) + ':' + p2(mod(t, D) % 60);
  function day(t, cal, base) {
    const d = Math.floor(t / D);
    if (cal) { const x = new Date(d * 864e5); return (x.getUTCMonth() + 1) + '/' + x.getUTCDate(); }
    const k = d - base; return k === 0 ? '當天' : k === 1 ? '隔天' : k === -1 ? '前一天' : k > 0 ? k + ' 天後' : -k + ' 天前';
  }
  /* 把題目整理成:出發、抵達都用臺灣時間的分鐘 */
  function norm(o) {
    const [an, au] = o.a, [bn, bu] = o.b, L = { ask: o.ask, an, au, bn, bu };
    if (o.ask === 'now') { const p = parse(o.dep); L.cal = p.cal; L.ta = L.tb = p.t; }
    else if (o.ask === 'tw') { const p = parse(o.dep); L.cal = p.cal; L.ta = L.tb = p.t + slow(bu); }
    else {
      const dep = o.dep && parse(o.dep), arr = o.arr && parse(o.arr), f = o.fly && flyMin(o.fly);
      L.cal = !!((dep && dep.cal) || (arr && arr.cal));
      if (dep) L.ta = dep.t + slow(au);
      if (arr) L.tb = arr.t + slow(bu);
      if (o.ask === 'arr') L.tb = L.ta + f;
      if (o.ask === 'dep') L.ta = L.tb - f;
      L.fly = L.tb - L.ta;
    }
    const la = L.ta - slow(au), lb = L.tb - slow(bu);
    L.la = la; L.lb = lb;
    L.base = Math.floor((o.ask === 'dep' || o.ask === 'tw' ? lb : o.ask === 'now' ? L.ta : la) / D);
    L.f = t => day(t, L.cal, L.base) + ' ' + clock(t);
    return L;
  }
  const cell = (cls, cap, t, L, no) => `<span class="tzc ${cls}"><i>${cap}</i><b>${clock(t)}</b><em>${day(t, L.cal, L.base)}</em>${no ? `<u>${no}</u>` : ''}</span>`;
  const sgn = (s, up) => { const plus = up ? s > 0 : s < 0; return (plus ? '+' : '−') + ' ' + hrs(Math.abs(s)); };   // 往上:慢的加;往下:慢的減
  const vert = (s, up) => `<span class="tzv ${up ? 'up' : 'dn'}"><b>${up ? '②' : '④'}</b><span>${sgn(s, up)}</span></span>`;
  const T0 = '<div class="tzl">上排:臺灣時間</div>', T1 = '<div class="tzl lo">下排:當地時間</div>';
  function leg(o) {
    const L = norm(o), sa = slow(L.au), sb = slow(L.bu), A = L.ask;
    if (A === 'now') {
      return `<div class="tzf now" role="img" aria-label="${esc(`臺灣 ${L.f(L.ta)},${L.bn} ${L.f(L.lb)}`)}">${T0}${cell('g', '臺灣', L.ta, L)}${vert(sb, false)}${cell('ans', esc(L.bn), L.lb, L)}${T1}</div>`;
    }
    if (A === 'tw') {
      return `<div class="tzf now" role="img" aria-label="${esc(`${L.bn} ${L.f(L.lb)},臺灣 ${L.f(L.ta)}`)}">${T0}${cell('ans', '臺灣', L.ta, L)}${vert(sb, true)}${cell('g', esc(L.bn), L.lb, L)}${T1}</div>`;
    }
    const horiz = A === 'dep' ? `<span class="tzh lt"><b>③</b>− ${hrs(L.fly)}</span>` : A === 'arr' ? `<span class="tzh"><b>③</b>+ ${hrs(L.fly)}</span>` : `<span class="tzh q"><b>③</b>相減<br>${hrs(L.fly)}</span>`;
    // 一欄 = 上(臺灣時間)、直的箭頭、下(當地時間);本來就是臺灣時間的只有上面一格
    const col = (name, cap, s, ansHere, tw, loc) => s !== 0
      ? { top: cell('n', '臺灣時間', tw, L), v: vert(s, !ansHere), low: cell(ansHere ? 'ans' : 'g', cap + ' · ' + esc(name), loc, L) }
      : { top: cell(ansHere ? 'ans' : 'g', cap + ' · ' + esc(name), tw, L), v: '<span></span>', low: '<span></span>' };
    const a = col(L.an, '起飛', sa, A === 'dep', L.ta, L.la), b = col(L.bn, '抵達', sb, A === 'arr', L.tb, L.lb);
    const lab = `起飛${L.an} ${L.f(L.la)}(臺灣時間 ${L.f(L.ta)}),飛 ${hrs(L.fly)},抵達${L.bn} ${L.f(L.lb)}(臺灣時間 ${L.f(L.tb)})`;
    return `<div class="tzf" role="img" aria-label="${esc(lab)}">${T0}${a.top}${horiz}${b.top}${a.v}<span></span>${b.v}${a.low}<span></span>${b.low}${T1}</div>`;
  }
  /* 算式:每一行開頭是固定的編號 ①②③④(用不到的步驟就沒有那一行) */
  function steps(o) {
    const L = norm(o), A = L.ask, sa = slow(L.au), sb = slow(L.bu), S = [];
    const two = A !== 'now' && A !== 'tw' && sa !== 0 && sb !== 0, far = sb !== 0 ? [L.bn, L.bu] : [L.an, L.au];
    S.push('① ' + (two ? `算時差:${eq(L.au)} → ${esc(L.an)}<b>${diffTxt(L.au)}</b>;${eq(L.bu)} → ${esc(L.bn)}<b>${diffTxt(L.bu)}</b>` : `算時差:${eq(far[1])} → ${esc(far[0])}<b>${diffTxt(far[1])}</b>`));
    if (A === 'now') { S.push(`④ 換成當地時間:${L.f(L.ta)} ${sgn(sb, false)} = <b class="ta">${L.f(L.lb)}</b>`); return S; }
    if (A === 'tw') { S.push(`② 換成臺灣時間:${L.f(L.lb)} ${sgn(sb, true)} = <b class="ta">${L.f(L.ta)}</b>`); return S; }
    const up = (cap, s, loc, tw) => s === 0 ? `${cap} ${L.f(tw)} 已經是臺灣時間` : `${cap} ${L.f(loc)} ${sgn(s, true)} = <b>${L.f(tw)}</b>`;
    const ua = up('起飛', sa, L.la, L.ta), ub = up('抵達', sb, L.lb, L.tb);
    S.push('② 換成臺灣時間:' + (A === 'dur' ? ua + ';' + ub : A === 'arr' ? ua : ub));
    if (A === 'dur') S.push(`③ 相減:${L.f(L.tb)} − ${L.f(L.ta)} = <b class="ta">${hrs(L.fly)}</b>`);
    else if (A === 'arr') {
      S.push(`③ 加飛行時間:${L.f(L.ta)} + ${hrs(L.fly)} = <b${sb === 0 ? ' class="ta"' : ''}>${L.f(L.tb)}</b>`);
      if (sb !== 0) S.push(`④ 換回當地時間:${L.f(L.tb)} ${sgn(sb, false)} = <b class="ta">${L.f(L.lb)}</b>`);
    } else {
      S.push(`③ 減飛行時間:${L.f(L.tb)} − ${hrs(L.fly)} = <b${sa === 0 ? ' class="ta"' : ''}>${L.f(L.ta)}</b>`);
      if (sa !== 0) S.push(`④ 換回當地時間:${L.f(L.ta)} ${sgn(sa, false)} = <b class="ta">${L.f(L.la)}</b>`);
    }
    return S;
  }
  const list = S => `<ol class="tzs">${S.map(x => `<li><b class="no">${x[0]}</b><span>${x.slice(2)}</span></li>`).join('')}</ol>`;
  function calc(o) {
    css();
    if (o.legs) return o.legs.map((g, i) => `<div class="tzleg"><div class="tzn">第 ${i + 1} 段</div>${leg(g)}${list(steps(g))}</div>`).join(o.stop ? `<div class="tzstop">⏸ ${esc(o.stop)}</div>` : '') + (o.sum ? `<div class="tzsum">${o.sum}</div>` : '');
    return leg(o) + list(steps(o));
  }
  /* 自檢用:回傳算出來的數字(測試拿來和官方答案比) */
  function val(o) { const L = norm(o); return { dep: L.f(L.la), arr: L.f(L.lb), depTW: L.f(L.ta), arrTW: L.f(L.tb), fly: L.fly }; }
  const fmt = m => day(m, false, 0) + ' ' + clock(m);     // 從第 0 天 00:00 起算的分鐘 → 「隔天 04:25」
  let done = false;
  function css() {
    if (done || typeof document === 'undefined') return; done = true;
    const s = document.createElement('style'); s.id = 'tzfCss';
    s.textContent = `.tzf{display:grid;grid-template-columns:minmax(0,1fr) minmax(74px,auto) minmax(0,1fr);gap:4px 6px;align-items:center;margin:8px 0;padding:10px;border-radius:12px;background:var(--soft,#eef2f7)}
.tzf.now{grid-template-columns:minmax(0,156px);justify-content:center}
.tzf .tzl{grid-column:1/-1;font-size:.74rem;font-weight:800;color:var(--sub)}.tzf .tzl.lo{margin-top:2px}.tzf.now .tzl{text-align:center}
.tzf .tzc{display:flex;flex-direction:column;align-items:center;gap:1px;border:1.5px solid var(--line);border-radius:10px;background:var(--card);padding:6px 4px;text-align:center;min-width:0}
.tzf .tzc i{font-style:normal;font-size:.72rem;color:var(--sub);font-weight:700;line-height:1.3}.tzf .tzc b{font-size:1.16rem;color:var(--ink);line-height:1.25;font-variant-numeric:tabular-nums}.tzf .tzc em{font-style:normal;font-size:.74rem;color:var(--sub)}
.tzf .tzc.n{border-style:dashed}.tzf .tzc.ans{border-color:var(--ok);background:var(--okbg)}.tzf .tzc.ans b{color:var(--ok)}
.tzf .tzh,.tzf .tzv{display:flex;align-items:center;justify-content:center;font-size:.8rem;font-weight:800;color:var(--ink);text-align:center;line-height:1.35}
.tzf .tzh{flex-direction:column}.tzf .tzh::after{content:"";display:block;width:100%;height:9px;margin-top:3px;background:var(--sub);-webkit-clip-path:polygon(0 38%,calc(100% - 9px) 38%,calc(100% - 9px) 0,100% 50%,calc(100% - 9px) 100%,calc(100% - 9px) 62%,0 62%);clip-path:polygon(0 38%,calc(100% - 9px) 38%,calc(100% - 9px) 0,100% 50%,calc(100% - 9px) 100%,calc(100% - 9px) 62%,0 62%)}
.tzf .tzh.lt::after{transform:scaleX(-1)}.tzf .tzh.q{color:var(--ok)}
.tzf .tzh>b,.tzf .tzv>b{color:var(--accent,#2563eb);margin-right:3px}
.tzf .tzv{gap:3px;padding:3px 0}.tzf .tzv span{white-space:nowrap}.tzf .tzv::before{content:"";display:block;flex:none;width:9px;height:24px;background:var(--sub);-webkit-clip-path:polygon(38% 0,62% 0,62% calc(100% - 9px),100% calc(100% - 9px),50% 100%,0 calc(100% - 9px),38% calc(100% - 9px));clip-path:polygon(38% 0,62% 0,62% calc(100% - 9px),100% calc(100% - 9px),50% 100%,0 calc(100% - 9px),38% calc(100% - 9px))}
.tzf .tzv.up::before{transform:scaleY(-1)}
ol.tzs{list-style:none;margin:6px 0 4px;padding:0;font-size:.92rem;line-height:1.7}ol.tzs li{display:flex;gap:5px;margin:3px 0}ol.tzs li>span{min-width:0;flex:1}ol.tzs b.no{color:var(--accent,#2563eb)}ol.tzs b.ta{color:var(--ok)}
.tzleg .tzn{font-weight:800;font-size:.86rem;margin-top:10px}.tzstop{margin:8px 0;padding:7px 10px;border-radius:9px;background:var(--warnbg);color:var(--warn);font-size:.86rem;font-weight:700}.tzsum{margin:8px 0;padding:8px 10px;border-radius:9px;background:var(--okbg);color:var(--ok);font-weight:800;font-size:.94rem}
@media print{.tzf{border:1px solid #999}}`;
    document.head.appendChild(s);
  }
  function fill(root) { (root || document).querySelectorAll('.xtz[data-tz]:not([data-done])').forEach(el => { el.dataset.done = '1'; try { el.innerHTML = calc(JSON.parse(el.dataset.tz)); } catch (e) { el.textContent = ''; } }); }
  const API = { leg, steps, calc, val, fill, css, hrs, diffTxt, uTxt, slow, clock, fmt, ver: 380 };
  if (typeof window !== 'undefined') window.TZF = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})();
