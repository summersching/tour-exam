/* atlaslink.js — 觀光資源講義的章 → 觀光圖鑑(地圖、年表)對照(單一來源)· v379
   ------------------------------------------------------------------
   考點速記、考前衝刺(必背 100 條)的「觀光資源概要」:每個大類(= 講義的章)列出相關的圖鑑區塊,
   點一下直接看那一區的地圖、年表與一表整理(觀光圖鑑.html#區代號)。
   ATLASLINK.SECS        圖鑑各區 [代號, 圖示, 名稱](順序、圖示、名稱同 atlas_data.js;自動測試會核對)
   ATLASLINK.forCh(ch)   章代號(gh-01…gh-25)→ 區代號陣列(沒有對應時回傳 [];最多 5 區)
   ATLASLINK.chips(ch)   章代號 → 「🗺️ 看圖整理」連結列 HTML(沒有對應時回傳 '')
   ATLASLINK.strip()     全部區塊的捷徑列 HTML(放在觀光科頁首)
   樣式由各頁自訂:.alk(大類裡的連結列)、.atl(頁首捷徑列)
   變更履歷:
     v379 (2026-12-27) 考點速記的大類改成講義的章,對照表跟著改成「章 → 圖鑑區」(原本是解析細類)
     v146 (2026-10-13) 加入「臺灣地名由來」;人文地名、政權分期細類連到新區
     v143 (2026-10-12) 加入「宗教信仰與廟宇」;宗教信仰、節慶活動、文教古蹟細類連到新區
     v142 (2026-10-12) 加入臺灣地理總圖、主要河川、四極與臺灣之最、海岸、岩石 5 區;地形、水文、離島、人文地名等細類改連到新區
     v141 (2026-10-12) 初版
*/
(function (root) {
  'use strict';
  var SECS = [
    ['geo', '🧭', '臺灣地理總圖'], ['river', '🌊', '主要河川'], ['poles', '📍', '四極與臺灣之最'],
    ['np', '🏞️', '國家公園'], ['nsa', '🌄', '國家風景區'], ['ind', '🪶', '原住民族 17 族'], ['fest', '🎉', '節慶'], ['rel', '🏮', '宗教信仰與廟宇'], ['name', '🏷️', '臺灣地名由來'],
    ['land', '🪨', '地形景觀'], ['coast', '🏖️', '海岸類型與海岸地形'], ['rock', '🧱', '岩石與地質'], ['mt', '⛰️', '山脈與高山'],
    ['wh', '🌏', '世界遺產'], ['hist', '🕰️', '臺灣史年表'], ['heri', '🏯', '臺灣古蹟'], ['whist', '🌍', '世界史年表'],
    ['wgeo', '🗺️', '世界地理之最'], ['clim', '🌦️', '氣候與季風']
  ];
  /* 觀光資源概要的講義章 → 最相關的圖鑑區(前面的優先) */
  var CH = {
    'gh-01': ['np', 'poles'], 'gh-02': ['ind', 'fest'], 'gh-03': ['hist', 'name', 'heri'], 'gh-04': ['hist', 'heri'], 'gh-05': ['hist'],
    'gh-06': ['rel', 'heri', 'poles'], 'gh-07': ['fest', 'rel'], 'gh-08': ['land', 'rock', 'coast', 'mt', 'geo'], 'gh-09': ['clim', 'river', 'np'],
    'gh-10': ['name', 'geo', 'coast', 'poles'], 'gh-12': ['nsa', 'np', 'poles'],
    'gh-13': ['whist', 'wh'], 'gh-14': ['whist'], 'gh-15': ['whist'], 'gh-16': ['whist'], 'gh-17': ['whist', 'hist'], 'gh-18': ['whist'],
    'gh-19': ['wgeo', 'clim', 'geo'], 'gh-20': ['wgeo', 'clim', 'wh'], 'gh-21': ['wgeo', 'wh'], 'gh-22': ['wgeo', 'wh'], 'gh-23': ['wgeo', 'wh'],
    'gh-24': ['nsa', 'np'], 'gh-25': ['wh', 'wgeo']
  };
  function sec(id) { for (var i = 0; i < SECS.length; i++) if (SECS[i][0] === id) return SECS[i]; return null; }
  function link(id) { var s = sec(id); return s ? '<a href="觀光圖鑑.html#' + id + '">' + s[1] + ' ' + s[2] + '</a>' : ''; }
  function forCh(ch) { return (CH[ch] || []).slice(); }
  function chips(ch) {
    var ids = forCh(ch);
    return ids.length ? '<div class="alk nomask"><span>🗺️ 看圖整理</span>' + ids.map(link).join('') + '</div>' : '';
  }
  function strip() {
    return '<div class="atl nomask"><div class="atlh">🗺️ 觀光資源圖鑑:地圖、年表一表整理</div><div class="atlr">' + SECS.map(function (s) { return link(s[0]); }).join('') + '</div></div>';
  }
  root.ATLASLINK = { SECS: SECS, forCh: forCh, chips: chips, strip: strip };
})(typeof window !== 'undefined' ? window : this);
