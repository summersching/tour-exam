/* 全站顯示偏好(SSoT)· 字級 + 深/淺色主題
   ------------------------------------------------------------------
   B4 字級調整、B5 手動深/淺色 —— 一次設定,全站頁面共用、跨頁記住。
   作法:
     1) 載入時「立即」套用(在 <head> 非 defer 引入,盡量在畫面繪製前)
        - 主題:html[data-theme=light|dark];auto 則移除屬性,回到系統 @media
        - 字級:設 html 的 font-size(全站 rem 依此縮放)
     2) DOM 就緒後注入「Aa」鈕 + 設定小面板:放在頁首右上角(v352;沒有頁首的頁面才浮在右下角)
     3) 複習頁、錯題本的篩選列(body>.bar 裡有 .rowf)加「收起篩選」(v352;記在 pref_filter_fold;v357 起實務工具箱、考點速記、條文反查、歷屆試題也是;v359 起數字速記、兩岸與入出境、新制與法規異動、出題趨勢也是)
     4) 分段按鈕(.segc,手機上一排可左右滑):選中的那格自動捲進看得到的地方(v358 起全站的 .segc;v357 只有 .rowf>.hs)
     5) v380 錯題、成績、筆記都存在這台裝置;存不進去(空間滿了、私密瀏覽)時跳出一次提醒,以前沒有任何提示
   儲存:localStorage
     pref_theme      auto | light | dark
     pref_fontscale  15px | 16px | 18px | 20px(未設=瀏覽器預設16px)
     pref_filter_fold 1 = 篩選列收起(只剩一行)
     pref_quiz_zh    1 = 英語、日語作答時就顯示選項的中文(預設 0 = 答完才顯示;v381)
   相依:各頁 CSS 皆定義 --card/--ink/--line/--accent/--sub(面板沿用,自動跟主題)
   需搭配:各頁深色區塊已改寫為
     @media(...dark){:root:not([data-theme="light"]){…}}  +  :root[data-theme="dark"]{…}
   變更履歷:
     v381 (2026-12-30) 「Aa」多一項「英日語選項的中文」:答完才顯示(預設)/ 作答時就顯示;QUIZZH 給各頁按鈕共用
     v380 (2026-12-28) 紀錄存不進去時提醒(帶到資料備份)
     v359 (2026-12-08) 收起篩選後那一行:不列選項後面的題數(.n)、不列被頁面藏起來的列與搜尋框、不列「排列」這類不是篩選的列(.rowf[data-nosum]);數字速記、兩岸與入出境、新制與法規異動、出題趨勢也能收起篩選
     v358 (2026-12-07) 全站分段按鈕(.segc)選中的那格自動捲進畫面(取代 .rowf>.hs);「Aa」面板的字級、主題改成分段按鈕(每格同寬同高)
     v357 (2026-12-07) 篩選列一排左右滑的選項(.rowf>.hs)選中的自動捲進畫面;收起篩選也用在實務工具箱、考點速記、條文反查、歷屆試題
     v352 (2026-12-01) 「Aa」改放頁首右上角(跟著頁首捲走,不再浮在右下角蓋住內容);複習頁、錯題本的篩選列可以「收起篩選」,收起後只剩一行
     v325 (2026-11-24) 頁首下方的切換列、篩選列黏在頂端時加 is-stuck(ui.css 依此顯示細線與淡陰影)
     v1 (2026-09-29) 初版
*/
(function(){
  'use strict';
  var LS={ get:function(k){try{return localStorage.getItem(k);}catch(e){return null;}},
           set:function(k,v){try{localStorage.setItem(k,v);}catch(e){}} };
  var FONTS=[['15px','小'],['16px','標準'],['18px','大'],['20px','特大']];
  var THEMES=[['auto','🔄 自動'],['light','☀️ 淺色'],['dark','🌙 深色']];
  var QZHS=[['0','答完才顯示'],['1','作答時就顯示']];

  /* ---- 5) v380 紀錄存不進去時提醒一次(各頁自己的程式照樣接住錯誤、繼續運作)---- */
  try{
    var rawSet=Storage.prototype.setItem, told=false;
    var tell=function(){
      if(told||!document.body)return; told=true;
      var d=document.createElement('div'); d.id='lsWarn'; d.setAttribute('role','alert');
      d.style.cssText='position:fixed;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top));z-index:10002;max-width:560px;margin:0 auto;'+
        'background:var(--card,#fff);color:var(--ink,#1c2330);border:1px solid var(--no,#c0392b);border-radius:12px;padding:11px 14px;font-size:.9rem;line-height:1.6;box-shadow:0 8px 28px rgba(0,0,0,.25)';
      d.innerHTML='⚠️ 剛才的紀錄<b>沒有存進去</b>:這台裝置的瀏覽器空間滿了,或正在用私密瀏覽。請先到 <a href="資料備份.html" style="color:var(--accent,#2563eb)">資料備份</a> 下載備份,再清出空間。 '+
        '<button type="button" style="font:inherit;font-size:.84rem;font-weight:700;margin-left:4px;padding:3px 12px;border:1px solid var(--line,#e2e8f2);border-radius:999px;background:none;color:inherit;cursor:pointer">知道了</button>';
      d.querySelector('button').onclick=function(){ d.remove(); };
      document.body.appendChild(d);
    };
    Storage.prototype.setItem=function(){ try{ return rawSet.apply(this,arguments); }catch(e){ try{ if(this===window.localStorage)tell(); }catch(x){} throw e; } };
  }catch(e){}

  /* ---- 1) 立即套用(head 期間執行,document.documentElement 已存在)---- */
  function applyTheme(t){ var el=document.documentElement;
    if(t==='light'||t==='dark')el.setAttribute('data-theme',t); else el.removeAttribute('data-theme'); }
  function applyFont(fs){ document.documentElement.style.fontSize = fs||''; }
  var curTheme=LS.get('pref_theme')||'auto';
  var curFont =LS.get('pref_fontscale')||'';
  applyTheme(curTheme); applyFont(curFont);
  /* v381 英語、日語作答時要不要顯示選項的中文:真正考試沒有中文,預設答完才出現(ui.css 的 .ask .ozh);各頁的按鈕用 QUIZZH.set 切換 */
  function applyQuizZh(on){ var el=document.documentElement; if(on)el.setAttribute('data-quizzh','1'); else el.removeAttribute('data-quizzh'); }
  window.QUIZZH={ on:function(){ return LS.get('pref_quiz_zh')==='1'; },
    set:function(v){ LS.set('pref_quiz_zh',v?'1':'0'); applyQuizZh(!!v); try{ window.dispatchEvent(new Event('quizzh')); }catch(e){} } };
  applyQuizZh(window.QUIZZH.on());
  /* 主題設 auto 時,同步瀏覽器原生配色(捲軸/表單元件跟著深淺) */
  try{ document.documentElement.style.colorScheme = (curTheme==='auto')?'light dark':curTheme; }catch(e){}

  /* ---- 2) DOM 就緒後注入浮動設定 ---- */
  function inject(){
    if(document.getElementById('prefsFab'))return;
    var css=document.createElement('style');
    css.textContent=[
      '#prefsFab{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:9999;',
        'width:44px;height:44px;border-radius:50%;border:1px solid var(--line,#e2e8f2);',
        'background:var(--card,#fff);color:var(--ink,#1c2330);font-size:19px;cursor:pointer;',
        'box-shadow:0 3px 12px rgba(0,0,0,.18);display:flex;align-items:center;justify-content:center;',
        'font-family:inherit;padding:0;line-height:1}',
      '#prefsFab:active{transform:scale(.94)}',
      '#prefsPanel{position:fixed;right:14px;bottom:calc(66px + env(safe-area-inset-bottom));z-index:9999;',
        'background:var(--card,#fff);color:var(--ink,#1c2330);border:1px solid var(--line,#e2e8f2);',
        'border-radius:14px;box-shadow:0 6px 22px rgba(0,0,0,.22);padding:13px 14px;width:230px;',
        'font-family:inherit;display:none}',
      '#prefsPanel.on{display:block}',
      '#prefsPanel .pl{font-size:12px;font-weight:700;color:var(--sub,#5a6b82);margin:2px 0 6px}',
      '#prefsPanel .pl:not(:first-child){margin-top:12px}',
      /* v358 字級、主題是分段按鈕(.segc,樣式在 ui.css),每格一樣寬、一樣高(字級四格字大小不同,拉成同高,選中那格才填滿底軌) */
      '#prefsPanel .grp{display:flex;flex-wrap:nowrap;align-items:stretch}',
      '#prefsPanel .pbtn{flex:1 1 0;min-width:0;padding:6px 2px;font-size:13px;text-align:center}',
      '#prefsPanel .aa1{font-size:12px} #prefsPanel .aa2{font-size:15px} #prefsPanel .aa3{font-size:17px} #prefsPanel .aa4{font-size:19px}',
      /* v352 放在頁首右上角:跟著頁首捲走,不蓋內容(右邊、上面的位置由程式依頁首留白設定) */
      '#prefsFab.in-head{position:absolute;bottom:auto;width:34px;height:34px;font-size:15px;box-shadow:none;z-index:20}',
      '#prefsPanel.in-head{position:absolute;bottom:auto}',
      '@media print{#prefsFab,#prefsPanel,.fold-btn{display:none!important}}',
      /* v352 篩選列「收起篩選」:收起後只剩一行(選中的條件 + 題數 + 展開篩選) */
      '.fold-btn{float:right;margin:7px 0 0 8px;border:1px solid var(--line,#e2e8f2);background:var(--card,#fff);color:var(--sub,#5a6b82);',
        'border-radius:999px;padding:2px 10px;font-size:.74rem;font-weight:700;font-family:inherit;cursor:pointer;line-height:1.5}',
      '.has-fold::after{content:"";display:table;clear:both}',
      '.fold-sum{display:none;font-weight:700;color:var(--ink,#1c2330)}',
      '.bar.is-folded .rowf,.bar.is-folded #q{display:none!important}',
      '.bar.is-folded .fold-sum{display:inline}',
      '.bar.is-folded #cnt{display:inline}',
      '.bar.is-folded .fold-btn{margin-top:-2px}',
      /* A2 觸控裝置(手機 / 平板)放大點擊範圍;滑鼠操作的電腦版外觀不變 */
      '@media (pointer:coarse){',
        '.chip2,.schip,.cbtn,.vbtn,.sbtn,.mbtn,.tabbtn,button[data-f],button[data-si]{min-height:34px}',
        '.tchip,.fchip,.home{min-height:34px;display:inline-flex;align-items:center}',
        'a.hit{min-height:30px;display:inline-flex;align-items:center}',
        '.favbtn{min-width:36px;min-height:36px}',
      '}',
      '@media print{.home{display:none!important}}'
    ].join('');
    document.head.appendChild(css);

    var fab=document.createElement('button');
    fab.id='prefsFab'; fab.type='button'; fab.textContent='Aa';
    fab.setAttribute('aria-label','顯示設定:字級、深淺色、作答時的中文');
    fab.title='顯示設定(字級 / 深淺色 / 作答時的中文)';

    var panel=document.createElement('div');
    panel.id='prefsPanel';
    panel.innerHTML=
      '<div class="pl">字級</div><div class="grp segc" data-g="font">'+
        FONTS.map(function(f,i){return '<button type="button" class="pbtn aa'+(i+1)+'" data-v="'+f[0]+'">'+f[1]+'</button>';}).join('')+
      '</div>'+
      '<div class="pl">主題配色</div><div class="grp segc" data-g="theme">'+
        THEMES.map(function(t){return '<button type="button" class="pbtn" data-v="'+t[0]+'">'+t[1]+'</button>';}).join('')+
      '</div>'+
      '<div class="pl">作答時,英日語選項的中文</div><div class="grp segc" data-g="qzh">'+
        QZHS.map(function(t){return '<button type="button" class="pbtn" data-v="'+t[0]+'">'+t[1]+'</button>';}).join('')+
      '</div>';
    /* v352 放在頁首右上角(跟著頁首捲走,不會蓋住題目);沒有頁首的頁面才浮在右下角 */
    var host=document.querySelector('header .wrap')||document.querySelector('header')||document.querySelector('main.hub');
    if(host){
      var hs=getComputedStyle(host);
      if(hs.position==='static')host.style.position='relative';
      fab.classList.add('in-head'); panel.classList.add('in-head');
      fab.style.right=panel.style.right=hs.paddingRight;
      fab.style.top=hs.paddingTop;
      panel.style.top='calc('+hs.paddingTop+' + 42px)';
      host.appendChild(fab); host.appendChild(panel);
    }else{
      document.body.appendChild(fab);
      document.body.appendChild(panel);
    }

    function sync(){
      panel.querySelectorAll('[data-g="font"] .pbtn').forEach(function(b){
        b.classList.toggle('on', b.dataset.v===(LS.get('pref_fontscale')||'16px')); });
      panel.querySelectorAll('[data-g="theme"] .pbtn').forEach(function(b){
        b.classList.toggle('on', b.dataset.v===(LS.get('pref_theme')||'auto')); });
      panel.querySelectorAll('[data-g="qzh"] .pbtn').forEach(function(b){
        b.classList.toggle('on', b.dataset.v===(window.QUIZZH.on()?'1':'0')); });
    }
    sync();
    window.addEventListener('quizzh',sync);

    fab.addEventListener('click',function(e){ e.stopPropagation(); panel.classList.toggle('on'); sync(); });
    panel.addEventListener('click',function(e){
      e.stopPropagation();
      var b=e.target.closest('.pbtn'); if(!b)return;
      var g=b.parentElement.dataset.g, v=b.dataset.v;
      if(g==='font'){ LS.set('pref_fontscale',v); applyFont(v); }
      else if(g==='qzh')window.QUIZZH.set(v==='1');
      else{ LS.set('pref_theme',v); applyTheme(v);
        try{ document.documentElement.style.colorScheme=(v==='auto')?'light dark':v; }catch(e){} }
      sync();
    });
    document.addEventListener('click',function(){ panel.classList.remove('on'); });
  }
  /* v325 頁首下方的切換列、篩選列:黏在頂端、蓋住下方內容時才加 is-stuck(ui.css 依此顯示細線與淡陰影),平常和頁面融在一起。
     作法:在每個黏頂的列前面放一個 1px 的隱形探針,探針捲出黏頂位置以上就代表這一列已經黏住 */
  function markStuck(){
    if(!('IntersectionObserver' in window))return;
    var bands=document.querySelectorAll('body>.bar,body>.tabs,body>.certbar,body>.toolbar,body>.nav,.ktab>.toolbar,.ktab>.kbar,#quiz>.bar');
    Array.prototype.forEach.call(bands,function(el){
      var cs=getComputedStyle(el); if(cs.position!=='sticky')return;
      var top=parseFloat(cs.top)||0, p=document.createElement('div');
      p.className='stuck-probe'; p.setAttribute('aria-hidden','true');
      p.style.cssText='height:1px;margin-bottom:-1px;visibility:hidden;pointer-events:none';
      el.parentNode.insertBefore(p,el);
      new IntersectionObserver(function(es){ var e=es[es.length-1]; el.classList.toggle('is-stuck',!e.isIntersecting&&e.boundingClientRect.top<top+1); },
        {rootMargin:(-top-1)+'px 0px 0px 0px',threshold:0}).observe(p);
    });
  }
  /* v352 複習頁、錯題本的篩選列(body>.bar 裡有 .rowf 與 #cnt)可以暫時收起:收起後只剩一行
     (選中的條件、搜尋字 + 題數 + 「展開篩選」),記住選擇(pref_filter_fold);選中的條件跟著篩選變化自動更新 */
  function foldBars(){
    Array.prototype.forEach.call(document.querySelectorAll('body>.bar'),function(bar){
      var w=bar.querySelector('.wrap')||bar, cnt=w.querySelector('#cnt');
      if(!w.querySelector('.rowf')||!cnt||w.querySelector('.fold-btn'))return;
      var btn=document.createElement('button'), sum=document.createElement('span'), q=w.querySelector('#q');
      btn.type='button'; btn.className='fold-btn'; sum.className='fold-sum';
      cnt.parentNode.insertBefore(btn,cnt); cnt.parentNode.insertBefore(sum,cnt);
      w.classList.add('has-fold');
      function hid(el){ for(var e=el;e&&e!==w;e=e.parentNode){ if(e.style&&e.style.display==='none')return true; } return false; }   // v359 頁面藏起來的(含外層藏起來的,例如法規異動「新制必背」時的科目、類別)
      function txt(on){ var k=on.cloneNode(true); Array.prototype.forEach.call(k.querySelectorAll('.n'),function(x){ x.parentNode.removeChild(x); }); return k.textContent.trim(); }   // v359 選項後面的題數(.n)不列
      function update(){
        var c=(cnt.textContent||'').replace(/\s+/g,''), parts=[];
        Array.prototype.forEach.call(w.querySelectorAll('.rowf'),function(r){
          if(hid(r)||r.hasAttribute('data-nosum'))return;   // data-nosum:「排列」這類不是篩選的列(v359 數字速記)
          var on=r.querySelector('.on'), v=on?txt(on):'';
          if(v&&!/^全部/.test(v)&&c.indexOf(v.replace(/\s+/g,''))<0)parts.push(v);   // 題數那行已經寫了的(例如「領隊 · 全部年份」)不重複;「全部」「全部 (12)」不列
        });
        if(q&&q.value.trim()&&!hid(q))parts.push('搜尋:'+q.value.trim());
        var t=parts.length?parts.join(' · ')+' · ':'';
        if(sum.textContent!==t)sum.textContent=t;
      }
      function set(f){
        bar.classList.toggle('is-folded',f);
        var t=f?'展開篩選 ▼':'收起篩選 ▲';
        if(btn.textContent!==t)btn.textContent=t;
        btn.setAttribute('aria-expanded',f?'false':'true');
        update();
      }
      btn.addEventListener('click',function(e){
        e.stopPropagation();
        var f=!bar.classList.contains('is-folded');
        LS.set('pref_filter_fold',f?'1':'0'); set(f);
      });
      if('MutationObserver' in window)new MutationObserver(update).observe(w,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style']});
      if(q)q.addEventListener('input',update);
      set(LS.get('pref_filter_fold')==='1');
    });
  }
  /* v358 分段按鈕(.segc)在手機上一排、可左右滑:選中的那格捲進看得到的地方(v357 只看 .rowf>.hs)。
     內容換掉、選項改變、篩選列展開、分頁切換、視窗大小改變時都會檢查;只有「選中哪一格、有幾格、寬度」變了才捲,
     自己滑到別的位置不會被拉回來 */
  function segShow(){
    var wait=false;
    function one(el){
      var w=el.clientWidth;
      if(!w||el.scrollWidth<=w+1){ el._segSig=''; return; }
      var k=el.children, i=0, on=null;
      for(;i<k.length;i++){ if(k[i].classList.contains('on')){ on=k[i]; break; } }
      var sig=(on?i:-1)+'/'+k.length+'/'+w;
      if(el._segSig===sig)return;
      el._segSig=sig;
      if(!on)return;
      var br=el.getBoundingClientRect(), r=on.getBoundingClientRect();
      if(r.left<br.left+8)el.scrollLeft-=br.left+8-r.left;
      else if(r.right>br.right-8)el.scrollLeft+=r.right-br.right+8;
    }
    function all(){ wait=false; Array.prototype.forEach.call(document.querySelectorAll('.segc'),one); }
    function later(){ if(wait)return; wait=true; if(window.requestAnimationFrame)requestAnimationFrame(all); else setTimeout(all,16); }
    all();
    if('MutationObserver' in window)new MutationObserver(later).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden','open']});
    window.addEventListener('resize',later);
    window.addEventListener('load',later);
  }
  function ready(){ inject(); markStuck(); foldBars(); segShow(); }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);
  else ready();
})();
