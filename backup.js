/* backup.js — 備份、合併、備份提醒的共用規則(單一來源)· v381
   ------------------------------------------------------------------
   資料備份頁(匯出、合併、覆蓋還原)與考照中心(很久沒備份時提醒)共用。
     BACKUP.skip(k)          這個鍵不進備份、也不從備份帶回來(密碼解鎖狀態、語言學習 lang_、法律學習 law_、備份提醒自己的紀錄)
     BACKUP.snapshot()       這台裝置要備份的資料 {鍵: 字串}
     BACKUP.counts(get)      內容摘要 {history, exam, wb:{鍵:題數}, fav, note}
     BACKUP.plan(data)       和備份檔合併的結果(先算、還不寫):{set:{要改的鍵:新字串}, add:{history,exam,wb,fav,note,other}}
     BACKUP.apply(set)       寫進這台裝置;中途空間不夠就全部退回原樣
     BACKUP.mark()           記下「剛剛備份過」
     BACKUP.due(now)         該提醒了嗎:null 或 {never, days, n}(滿 14 天、期間有新紀錄;從沒備份過的是用了 7 天以上)
     BACKUP.snooze(now)      7 天後再提醒
   合併規則(同一個檔案合併兩次,結果不變):
     只在一邊有的都留下來(所以在另一台已經移出的錯題會再出現)
     測驗紀錄、整場模擬   依時間合在一起
     錯題本(五科)       同一題留最後一次作答比較晚的那份;答錯次數取多的
     每天練習題數          同一天取多的
     筆記                  同一題兩邊寫得不一樣:新的在上、舊的接在下面
     講義進度              有一邊讀過就算讀過;章末測驗最高分取高的
     設定、考試日期、計畫   這台已經有的不動,沒有的才補
     做到一半的測驗        不帶(整場模擬例外:這台沒有進行中、也還沒考完的才帶)
*/
(function () {
  'use strict';
  var DAY = 86400000, NEXT = [1, 3, 7, 14];   // 複習間隔,同 srs.js
  var WB = (window.SUBJECTS || []).map(function (s) { return s.wb; });   // 科目清單取自 subjects.js(SSoT);沒載入時用這五個
  if (!WB.length) WB = ['wrongbook_en', 'wrongbook_jp', 'wrongbook_gh', 'wrongbook_pr', 'wrongbook_pr2'];
  function skip(k) { return /^(app_unlock|app_lock_fail|lang_|law_|backup_)/.test(k); }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function J(v, d) { if (v == null) return d; try { var x = JSON.parse(v); return x == null ? d : x; } catch (e) { return d; } }
  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function snapshot() { var d = {}, i, k; for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (!skip(k)) d[k] = localStorage.getItem(k); } return d; }
  function len(v) { var o = J(v, {}); return isObj(o) ? Object.keys(o).length : 0; }
  function counts(g) {
    var c = { history: 0, exam: 0, wb: {}, fav: len(g('favorites')), note: len(g('qnotes')) }, h = J(g('quiz_history'), []), x = J(g('mock_exams'), []);
    c.history = Array.isArray(h) ? h.length : 0; c.exam = Array.isArray(x) ? x.length : 0;
    WB.forEach(function (k) { c.wb[k] = len(g(k)); });
    return c;
  }

  /* 錯題最後一次作答的時間:ts 是收錄時間,之後在錯題本複習只會改 box、due → 用 due 倒推那一天 */
  function lastAct(e) { var b = Math.min(3, Math.max(0, +e.box || 0)); return Math.max(+e.ts || 0, e.due ? +e.due - NEXT[b] * DAY : 0); }
  function pickWb(x, y) {
    var tx = lastAct(x), ty = lastAct(y), bx = +x.box || 0, by = +y.box || 0;
    var p = tx !== ty ? (tx > ty ? x : y) : (bx <= by ? x : y);   // 同一天都複習過 → 留還需要多練的那份
    var w = Math.max(+x.wrong || 1, +y.wrong || 1);
    return (+p.wrong || 1) === w ? p : Object.assign({}, p, { wrong: w });
  }
  function pickNote(x, y) {
    var a = String(x.t || ''), b = String(y.t || '');
    if (a === b || a.indexOf(b) >= 0) return x;
    if (b.indexOf(a) >= 0) return y;
    var n = (+x.ts || 0) >= (+y.ts || 0) ? x : y, o = n === x ? y : x;
    return Object.assign({}, n, { t: n.t + '\n― ' + '另一台寫的 ―\n' + o.t });
  }
  function union(a, b, pick) {   // a = 這台、b = 備份檔;順序照這台的,新的接在後面
    var o = {}, k, n = 0;
    for (k in a) o[k] = a[k];
    for (k in b) { if (k === '__proto__') continue; if (!Object.prototype.hasOwnProperty.call(o, k)) { o[k] = b[k]; n++; } else if (pick) o[k] = pick(o[k], b[k]); }
    return { v: o, n: n };
  }
  function byTs(a, b, id, max) {
    var seen = {}, out = [], n = 0;
    a.forEach(function (x) { seen[id(x)] = 1; out.push(x); });
    b.forEach(function (x) { if (!isObj(x) || seen[id(x)]) return; seen[id(x)] = 1; out.push(x); n++; });
    if (!n) return { v: a, n: 0 };
    out.sort(function (x, y) { return (+x.ts || 0) - (+y.ts || 0); });
    return { v: out.slice(-max), n: n };
  }
  var maxN = function (x, y) { return +y > +x ? y : x; };
  var RULE = {
    quiz_history: function (a, b) { return byTs(a, b, function (h) { return h.ts + '|' + h.subj + '|' + h.correct + '|' + h.total; }, 300); },
    mock_exams: function (a, b) { return byTs(a, b, function (h) { return String(h.ts); }, 50); },
    practice_daily: function (a, b) { return union(a, b, maxN); },
    favorites: function (a, b) { return union(a, b); },
    qnotes: function (a, b) { return union(a, b, pickNote); },
    wrong_why: function (a, b) { return union(a, b); },
    plan_done: function (a, b) { return union(a, b); },
    pref_must100: function (a, b) { return union(a, b); },
    newlaw_wrong: function (a, b) { return union(a, b, maxN); },
    tf_wrong: function (a, b) { return union(a, b, function (x, y) { var p = (+y.ts || 0) > (+x.ts || 0) ? y : x, n = Math.max(+x.n || 0, +y.n || 0); return p.n === n || !n ? p : Object.assign({}, p, { n: n }); }); },
    tf_stats: function (a, b) { return { v: (+b.total || 0) > (+a.total || 0) ? b : a, n: 0 }; },
    jy_prog: function (a, b) {
      return union(a, b, function (x, y) {
        var o = Object.assign({}, x);
        if (!o.read && y.read) o.read = y.read;
        if (y.best != null && (o.best == null || +y.best > +o.best)) o.best = y.best;
        if (o.last == null && y.last != null) o.last = y.last;
        return JSON.stringify(o) === JSON.stringify(x) ? x : o;
      });
    }
  };
  WB.forEach(function (k) { RULE[k] = function (a, b) { return union(a, b, pickWb); }; });
  var NEVER = { quiz_draft: 1, plan_today: 1 };

  function plan(data) {
    var set = {}, add = { history: 0, exam: 0, wb: 0, fav: 0, note: 0, other: 0 }, merged = null;
    Object.keys(data || {}).forEach(function (k) {
      if (skip(k) || NEVER[k] || k === 'exam_draft' || typeof data[k] !== 'string') return;
      var cur = get(k);
      if (cur === data[k]) return;
      if (!RULE[k]) { if (cur == null) { set[k] = data[k]; add.other++; } return; }
      var arr = k === 'quiz_history' || k === 'mock_exams', b = J(data[k], null), a = J(cur, arr ? [] : {});
      if (arr ? !Array.isArray(b) : !isObj(b)) return;                        // 備份檔這一項壞掉 → 不動
      if (arr ? !Array.isArray(a) : !isObj(a)) a = arr ? [] : {};
      var r = RULE[k](a, b), s = JSON.stringify(r.v);
      if (k === 'mock_exams') merged = r.v;
      if (s === JSON.stringify(a)) return;
      set[k] = s;
      if (k === 'quiz_history') add.history += r.n; else if (k === 'mock_exams') add.exam += r.n;
      else if (k === 'favorites') add.fav += r.n; else if (k === 'qnotes') add.note += r.n;
      else if (WB.indexOf(k) >= 0) add.wb += r.n; else add.other++;
    });
    /* 沒考完的整場模擬:這台沒有進行中、而且那一場還沒考完,才帶過來接著考 */
    var x = J(data && data.exam_draft, null);
    if (x && x.id && !get('exam_draft') && !(merged || J(get('mock_exams'), [])).some(function (r) { return r.ts === x.id; })) { set.exam_draft = data.exam_draft; add.other++; }
    return { set: set, add: add };
  }
  function apply(set) {
    var old = {}, k;
    try { for (k in set) { old[k] = get(k); localStorage.setItem(k, set[k]); } return true; }
    catch (e) { for (k in old) { try { if (old[k] == null) localStorage.removeItem(k); else localStorage.setItem(k, old[k]); } catch (x) {} } return false; }
  }

  /* ---- 備份提醒 ---- */
  function newer(t) {   // t 之後新增的紀錄筆數
    var n = 0, f = function (e) { if (isObj(e) && +e.ts > t) n++; };
    var h = J(get('quiz_history'), []); if (Array.isArray(h)) h.forEach(f);
    WB.concat(['favorites', 'qnotes']).forEach(function (k) { var o = J(get(k), {}); if (isObj(o)) for (var i in o) f(o[i]); });
    return n;
  }
  function first() {   // 最早的一筆紀錄
    var m = Infinity, f = function (e) { if (isObj(e) && +e.ts && +e.ts < m) m = +e.ts; };
    var h = J(get('quiz_history'), []); if (Array.isArray(h)) h.forEach(f);
    WB.concat(['favorites', 'qnotes']).forEach(function (k) { var o = J(get(k), {}); if (isObj(o)) for (var i in o) f(o[i]); });
    return m;
  }
  function due(now) {
    now = now || Date.now();
    if (now < (+get('backup_snooze') || 0)) return null;
    var last = +get('backup_last') || 0, n = newer(last);
    if (n < 10) return null;                                                 // 紀錄還很少,不用吵
    if (!last) return now - first() >= 7 * DAY ? { never: true, days: 0, n: n } : null;
    var d = Math.floor((now - last) / DAY);
    return d >= 14 ? { never: false, days: d, n: n } : null;
  }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function mark(now) { put('backup_last', String(now || Date.now())); try { localStorage.removeItem('backup_snooze'); } catch (e) {} }
  function snooze(now) { put('backup_snooze', String((now || Date.now()) + 7 * DAY)); }

  window.BACKUP = { APP: 'tour-exam', WB: WB, skip: skip, snapshot: snapshot, counts: counts, plan: plan, apply: apply, mark: mark, due: due, snooze: snooze };
})();
