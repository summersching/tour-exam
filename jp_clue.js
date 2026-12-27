/* jp_clue.js — 日文詳解:歷屆讀解的「看線索」與句子按鈕 · v379(2026-12-27)
   ------------------------------------------------------------------
   JP_CLUE['證照-年-題號'] = [題型, '段-句 段-句…', 要標的字詞?, '段-句|指的內容'?]
     題型:fill 填空、conj 接續詞、yomi 讀音、wd 字義、dem 指示詞、match 內容一致、not 內容不一致、main 主旨、det 細節
     要標的字詞:'#71' = 這題的空格與底線（71）（71－A）…、'#①' = 這一篇的 ①、'#ア' = （ア）、'#イウエ' = 三個空格一起標;其他 = 那一句裡的字詞
     段-句 = 答案在哪一句(第一句最主要);60 篇、300 題:內容、讀音、字義等 102 題逐題人工確認,空格題自動找空格所在的句子、題型逐題核對
     (開發工具 jp_clue_dec.py、jp_clue_build.js)
   JPCLUE.split(段落) → 句子陣列:「。!?」後切,後面緊接的」』)算同一句
   JPCLUE.body(卷, 文章, fmt, mark) → 文章段落 HTML:第 N 段(只有一段時不標)、句子小編號、🖍 看線索(每題的空格或答案句依題型上色、標題號)
   JPCLUE.line(題目) → 解析上面的「線索」那一行:📍 句子按鈕,點了在那一行下面展開那一句(動作在 strat.js,範圍是同一張卡片 .stc)
   JPCLUE.has(題目) → 這一題有沒有線索
   樣式沿用 ui.css 的 .spsg、.sref、.spop;文章外框沿用 jp_psg.js 的 .psg(ui.css 的 .psg .psgt.spsg)
   變更履歷:v379 (2026-12-27) 加入 101~105 年 20 篇 100 題;空格代號多了（ア）這種
             v350 (2026-11-30) 初版,106~115 年 200 題 */
const JP_CLUE = {
  "guide-101-71": ["fill", "1-1", "#71"],
  "guide-101-72": ["fill", "1-2", "#72"],
  "guide-101-73": ["fill", "1-4", "#73"],
  "guide-101-74": ["fill", "1-4", "#74"],
  "guide-101-75": ["fill", "1-4", "#75"],
  "guide-101-76": ["fill", "1-1", "#76"],
  "guide-101-77": ["fill", "1-1", "#77"],
  "guide-101-78": ["fill", "1-1", "#78"],
  "guide-101-79": ["fill", "1-2", "#79"],
  "guide-101-80": ["fill", "1-3", "#80"],
  "guide-102-36": ["det", "1-1", "馮玉祥が溥儀を紫禁城宮殿から退去させ、宮殿内で清朝が持っていた美術品などを一般公開した"],
  "guide-102-37": ["det", "1-2 1-1", "1925年当時"],
  "guide-102-38": ["det", "1-3", "1万3,427箱と64包に及ぶ所蔵品が上海経由で南京市に運ばれた"],
  "guide-102-39": ["det", "1-3", "博物院の所蔵品を戦火や日本軍から守るべく重要文物を南方へ疎開させ"],
  "guide-102-40": ["det", "1-4 1-3", "1948年の秋に中華民国政府は故宮博物院から2,972箱に及ぶ所蔵品を精選して台北へと運んだ"],
  "guide-102-76": ["fill", "1-1", "#76"],
  "guide-102-77": ["fill", "1-2", "#77"],
  "guide-102-78": ["fill", "1-3", "#78"],
  "guide-102-79": ["fill", "1-3", "#79"],
  "guide-102-80": ["fill", "1-4", "#80"],
  "guide-103-71": ["fill", "1-1", "#71"],
  "guide-103-72": ["fill", "1-1", "#72"],
  "guide-103-73": ["fill", "1-2", "#73"],
  "guide-103-74": ["yomi", "1-2", "垂涎の的"],
  "guide-103-75": ["fill", "1-3", "#75"],
  "guide-103-76": ["fill", "1-1", "#76"],
  "guide-103-77": ["yomi", "1-2", "風化"],
  "guide-103-78": ["fill", "1-2", "#78"],
  "guide-103-79": ["yomi", "1-3", "目玉"],
  "guide-103-80": ["conj", "1-3", "#80"],
  "guide-104-71": ["yomi", "2-1", "八田與一"],
  "guide-104-72": ["yomi", "1-4", "貯水池"],
  "guide-104-73": ["fill", "1-4", "#ア"],
  "guide-104-74": ["not", "3-3 2-2 4-3"],
  "guide-104-75": ["fill", "2-1 4-3 4-4", "#イウエ"],
  "guide-104-76": ["yomi", "1-3", "新たに"],
  "guide-104-77": ["conj", "1-4", "#77"],
  "guide-104-78": ["fill", "1-4", "#78"],
  "guide-104-79": ["conj", "1-5", "#79"],
  "guide-104-80": ["fill", "1-6", "#80"],
  "guide-105-71": ["fill", "2-1", "#ア"],
  "guide-105-72": ["yomi", "2-2", "一里塚"],
  "guide-105-73": ["fill", "3-2", "#イ"],
  "guide-105-74": ["fill", "4-1", "#ウ"],
  "guide-105-75": ["wd", "5-1", "まばゆい"],
  "guide-105-76": ["fill", "1-2", "#76"],
  "guide-105-77": ["fill", "1-3", "#77"],
  "guide-105-78": ["fill", "2-2", "#78"],
  "guide-105-79": ["fill", "2-3", "#79"],
  "guide-105-80": ["fill", "2-6", "#80"],
  "guide-106-71": ["wd", "1-1", "フォーラム"],
  "guide-106-72": ["fill", "2-2", "#①"],
  "guide-106-73": ["not", "2-3"],
  "guide-106-74": ["fill", "2-3", "#②"],
  "guide-106-75": ["main", "1-1"],
  "guide-106-76": ["not", "1-3"],
  "guide-106-77": ["fill", "1-2", "#①"],
  "guide-106-78": ["wd", "1-2", "油断をして"],
  "guide-106-79": ["fill", "1-2", "#②"],
  "guide-106-80": ["main", "1-3"],
  "guide-107-71": ["wd", "1-3", "#71"],
  "guide-107-72": ["fill", "2-2", "#72"],
  "guide-107-73": ["wd", "3-4", "#73"],
  "guide-107-74": ["fill", "9-5", "#74"],
  "guide-107-75": ["main", "2-1"],
  "guide-107-76": ["wd", "1-2", "#76"],
  "guide-107-77": ["fill", "1-4", "#77"],
  "guide-107-78": ["fill", "2-5", "#78"],
  "guide-107-79": ["yomi", "3-2", "#79"],
  "guide-107-80": ["match", "2-5", "この作業は機械化できない"],
  "guide-108-71": ["det", "1-2", "いつどの時期に訪れても価値ある場所"],
  "guide-108-72": ["det", "1-5", "2018年は、「海湾旅行年」が正式にスタート"],
  "guide-108-73": ["not", "1-6"],
  "guide-108-74": ["det", "1-7", "澎湖にて開催"],
  "guide-108-75": ["not", "1-6 1-9"],
  "guide-108-76": ["dem", "1-3", "#76"],
  "guide-108-77": ["conj", "2-1", "#77"],
  "guide-108-78": ["yomi", "2-2", "#78"],
  "guide-108-79": ["conj", "2-4", "#79"],
  "guide-108-80": ["not", "3-2", "一人でいる感じがしない"],
  "guide-109-71": ["det", "1-1", "台湾の冬は短く、気温も日本より高い"],
  "guide-109-72": ["det", "1-4", "台南などの南部では天気の良い日が続く"],
  "guide-109-73": ["det", "1-7 1-6"],
  "guide-109-74": ["det", "2-1"],
  "guide-109-75": ["det", "3-2", "薄手の上着"],
  "guide-109-76": ["not", "1-1", "その歴史は比較的浅い"],
  "guide-109-77": ["dem", "1-2", "それ", "1-2|女性の身体に沿った曲線的なシルエットで、深いスリットが入った服"],
  "guide-109-78": ["det", "2-1 2-3"],
  "guide-109-79": ["not", "3-1 3-3"],
  "guide-109-80": ["det", "3-4 3-5"],
  "guide-110-71": ["fill", "2-2", "#71"],
  "guide-110-72": ["fill", "2-3", "#72"],
  "guide-110-73": ["fill", "3-1", "#73"],
  "guide-110-74": ["fill", "3-3", "#74"],
  "guide-110-75": ["det", "3-1", "最近旅行者は増える一方なのです"],
  "guide-110-76": ["fill", "1-1", "#76"],
  "guide-110-77": ["fill", "2-1", "#77"],
  "guide-110-78": ["wd", "2-4", "#78"],
  "guide-110-79": ["fill", "3-3", "#79"],
  "guide-110-80": ["wd", "3-4", "#80"],
  "guide-111-71": ["conj", "1-2", "#71"],
  "guide-111-72": ["yomi", "1-3", "#72"],
  "guide-111-73": ["yomi", "1-7", "#73"],
  "guide-111-74": ["main", "1-6 1-2"],
  "guide-111-75": ["match", "1-6", "伝統を破って再び新たなスタイルを築くことに成功した"],
  "guide-111-76": ["wd", "1-2", "#76"],
  "guide-111-77": ["wd", "2-2", "#77"],
  "guide-111-78": ["yomi", "2-5", "#78"],
  "guide-111-79": ["main", "2-5"],
  "guide-111-80": ["match", "2-5"],
  "guide-112-71": ["yomi", "2-2", "#71"],
  "guide-112-72": ["fill", "2-3", "#72"],
  "guide-112-73": ["fill", "2-5", "#73"],
  "guide-112-74": ["fill", "2-5", "#74"],
  "guide-112-75": ["fill", "2-6", "#75"],
  "guide-112-76": ["yomi", "2-2", "#76"],
  "guide-112-77": ["fill", "2-5", "#77"],
  "guide-112-78": ["fill", "2-6", "#78"],
  "guide-112-79": ["fill", "3-1", "#79"],
  "guide-112-80": ["det", "3-2", "#80"],
  "guide-113-71": ["yomi", "1-3", "初乗り"],
  "guide-113-72": ["fill", "2-2", "#72"],
  "guide-113-73": ["fill", "2-4", "#73"],
  "guide-113-74": ["fill", "2-7", "#74"],
  "guide-113-75": ["fill", "2-7", "#75"],
  "guide-113-76": ["det", "4-1 3-1"],
  "guide-113-77": ["det", "1-3", "人は必要とされることが生きる糧になる"],
  "guide-113-78": ["main", "5-1"],
  "guide-113-79": ["det", "5-3 5-2"],
  "guide-113-80": ["main", "6-2 7-1"],
  "guide-114-71": ["dem", "1-3", "#71"],
  "guide-114-72": ["fill", "1-4", "#72"],
  "guide-114-73": ["fill", "1-6", "#73"],
  "guide-114-74": ["fill", "1-8", "#74"],
  "guide-114-75": ["det", "1-12", "#75"],
  "guide-114-76": ["det", "1-1", "「絶対的貧困」と「相対的貧困」の2つがある"],
  "guide-114-77": ["det", "1-6", "127万円未満"],
  "guide-114-78": ["det", "1-7", "G7の中では米国に次いで高い"],
  "guide-114-79": ["det", "1-4", "生きるのが困難なレベルで生活水準が低いこと"],
  "guide-114-80": ["not", "1-9"],
  "guide-115-71": ["fill", "1-2", "#71"],
  "guide-115-72": ["fill", "1-3", "#72"],
  "guide-115-73": ["fill", "1-5", "#73"],
  "guide-115-74": ["conj", "1-7", "#74"],
  "guide-115-75": ["fill", "1-9", "#75"],
  "guide-115-76": ["fill", "1-1", "#76"],
  "guide-115-77": ["yomi", "1-2", "#77"],
  "guide-115-78": ["fill", "2-1", "#78"],
  "guide-115-79": ["yomi", "3-1", "#79"],
  "guide-115-80": ["main", "2-2 1-1"],
  "leader-101-71": ["conj", "2-2", "#71"],
  "leader-101-72": ["dem", "3-4", "このようなずれ", "3-1|外国の大学と新入学時期が異なっている"],
  "leader-101-73": ["fill", "4-2", "#73"],
  "leader-101-74": ["fill", "5-1", "#74"],
  "leader-101-75": ["not", "4-2 4-1 3-4 2-3"],
  "leader-101-76": ["yomi", "1-2", "漫才"],
  "leader-101-77": ["fill", "1-3", "うその笑い＿＿＿"],
  "leader-101-78": ["wd", "1-3", "ニッコリ"],
  "leader-101-79": ["wd", "1-6", "せめて"],
  "leader-101-80": ["not", "1-6 1-2 1-4"],
  "leader-102-71": ["wd", "1-1", "つらなる"],
  "leader-102-72": ["wd", "1-1", "さかい"],
  "leader-102-73": ["wd", "1-2", "山地が海岸までせまっている"],
  "leader-102-74": ["wd", "1-3", "春さき"],
  "leader-102-75": ["wd", "1-3", "水かさ"],
  "leader-102-76": ["det", "2-6 2-5"],
  "leader-102-77": ["wd", "2-4", "文句を言った"],
  "leader-102-78": ["wd", "2-6", "そんな、まさか"],
  "leader-102-79": ["wd", "3-11 3-10", "今日の夕食は、オウムのサンドイッチだ"],
  "leader-102-80": ["not", "3-12 3-11"],
  "leader-103-71": ["yomi", "1-2", "富裕層"],
  "leader-103-72": ["fill", "1-2", "#72"],
  "leader-103-73": ["fill", "3-1", "#73"],
  "leader-103-74": ["fill", "3-1", "#74"],
  "leader-103-75": ["match", "3-1 1-2 2-1 3-2"],
  "leader-103-76": ["fill", "2-1", "#76"],
  "leader-103-77": ["fill", "3-1", "#77"],
  "leader-103-78": ["wd", "3-3 3-2", "六歳の時点でみた場合、愛着が安定している子どもほど、八歳の時点での成績も良好であった"],
  "leader-103-79": ["wd", "4-2", "愛着障害の改善によって、知能指数が一年あるいは二年の間に三十以上も上がったという例がいくつかある"],
  "leader-103-80": ["not", "1-1 3-2 4-3 4-1"],
  "leader-104-71": ["det", "1-6 1-4 1-5"],
  "leader-104-72": ["det", "3-6 3-5"],
  "leader-104-73": ["conj", "3-7", "#73"],
  "leader-104-74": ["fill", "4-3", "#74"],
  "leader-104-75": ["det", "4-1 4-3"],
  "leader-104-76": ["fill", "1-3", "#76"],
  "leader-104-77": ["wd", "1-4 1-5", "役に「化けたい」"],
  "leader-104-78": ["yomi", "2-3", "呪縛"],
  "leader-104-79": ["conj", "7-2", "#79"],
  "leader-104-80": ["not", "1-2 8-3 4-1 5-1"],
  "leader-105-71": ["fill", "1-2", "#71"],
  "leader-105-72": ["fill", "1-3", "#72"],
  "leader-105-73": ["fill", "2-2", "#73"],
  "leader-105-74": ["fill", "2-4", "#74"],
  "leader-105-75": ["wd", "3-1 1-2", "傍観者"],
  "leader-105-76": ["fill", "1-6", "#76"],
  "leader-105-77": ["wd", "1-7", "まる抱え"],
  "leader-105-78": ["fill", "1-8", "#78"],
  "leader-105-79": ["fill", "1-11", "#79"],
  "leader-105-80": ["match", "1-11 1-3 1-5 1-10"],
  "leader-106-71": ["wd", "1-2", "#71"],
  "leader-106-72": ["conj", "1-4", "#72"],
  "leader-106-73": ["det", "1-5", "#73"],
  "leader-106-74": ["conj", "1-7", "#74"],
  "leader-106-75": ["fill", "1-8", "#75"],
  "leader-106-76": ["fill", "1-5", "#76"],
  "leader-106-77": ["fill", "1-13", "#77"],
  "leader-106-78": ["conj", "1-15", "#78"],
  "leader-106-79": ["yomi", "1-15", "#79"],
  "leader-106-80": ["wd", "1-20", "#80"],
  "leader-107-71": ["yomi", "1-1", "#71"],
  "leader-107-72": ["wd", "1-4", "#72"],
  "leader-107-73": ["wd", "2-6", "#73"],
  "leader-107-74": ["fill", "2-11", "#74"],
  "leader-107-75": ["main", "1-1 1-2"],
  "leader-107-76": ["wd", "1-3", "#76"],
  "leader-107-77": ["fill", "1-4", "#77"],
  "leader-107-78": ["conj", "1-5", "#78"],
  "leader-107-79": ["fill", "1-9", "#79"],
  "leader-107-80": ["wd", "1-12", "#80"],
  "leader-108-71": ["dem", "1-3", "#71"],
  "leader-108-72": ["fill", "1-4", "#72"],
  "leader-108-73": ["fill", "2-1", "#73"],
  "leader-108-74": ["fill", "2-3", "#74"],
  "leader-108-75": ["det", "2-7", "#75"],
  "leader-108-76": ["fill", "1-2", "#76"],
  "leader-108-77": ["fill", "1-2", "#77"],
  "leader-108-78": ["fill", "2-2", "#78"],
  "leader-108-79": ["yomi", "2-3", "#79"],
  "leader-108-80": ["fill", "2-4", "#80"],
  "leader-109-71": ["fill", "1-1", "#71"],
  "leader-109-72": ["fill", "2-2", "#72"],
  "leader-109-73": ["wd", "4-2", "#73"],
  "leader-109-74": ["fill", "4-3", "#74"],
  "leader-109-75": ["not", "2-1 2-2"],
  "leader-109-76": ["fill", "1-9", "#76"],
  "leader-109-77": ["fill", "3-2", "#77"],
  "leader-109-78": ["fill", "3-7", "#78"],
  "leader-109-79": ["fill", "3-11", "#79"],
  "leader-109-80": ["yomi", "3-15", "#80"],
  "leader-110-71": ["fill", "1-1", "#71"],
  "leader-110-72": ["dem", "1-2", "#72"],
  "leader-110-73": ["fill", "1-3", "#73"],
  "leader-110-74": ["fill", "1-4", "#74"],
  "leader-110-75": ["yomi", "1-4", "#75"],
  "leader-110-76": ["fill", "1-1", "#76"],
  "leader-110-77": ["fill", "1-3", "#77"],
  "leader-110-78": ["fill", "5-1", "#78"],
  "leader-110-79": ["yomi", "6-2", "#79"],
  "leader-110-80": ["fill", "7-2", "#80"],
  "leader-111-71": ["yomi", "1-2", "#71"],
  "leader-111-72": ["fill", "1-3", "#72"],
  "leader-111-73": ["fill", "2-4", "#73"],
  "leader-111-74": ["fill", "2-6", "#74"],
  "leader-111-75": ["fill", "2-9", "#75"],
  "leader-111-76": ["fill", "1-2", "#76"],
  "leader-111-77": ["fill", "1-3", "#77"],
  "leader-111-78": ["fill", "2-2", "#78"],
  "leader-111-79": ["fill", "3-2", "#79"],
  "leader-111-80": ["yomi", "3-3", "#80"],
  "leader-112-71": ["yomi", "1-2", "#71"],
  "leader-112-72": ["fill", "1-2", "#72"],
  "leader-112-73": ["fill", "2-1", "#73"],
  "leader-112-74": ["yomi", "3-2", "#74"],
  "leader-112-75": ["yomi", "4-4", "#75"],
  "leader-112-76": ["fill", "2-1", "#76"],
  "leader-112-77": ["conj", "2-3", "#77"],
  "leader-112-78": ["fill", "4-4", "#78"],
  "leader-112-79": ["fill", "5-4", "#79"],
  "leader-112-80": ["fill", "6-2", "#80"],
  "leader-113-71": ["dem", "1-2", "#71"],
  "leader-113-72": ["fill", "1-4", "#72"],
  "leader-113-73": ["fill", "2-2", "#73"],
  "leader-113-74": ["det", "3-2 3-1"],
  "leader-113-75": ["match", "3-8"],
  "leader-113-76": ["fill", "1-1", "#76"],
  "leader-113-77": ["fill", "2-2", "#77"],
  "leader-113-78": ["wd", "2-3", "#78"],
  "leader-113-79": ["fill", "2-6", "#79"],
  "leader-113-80": ["det", "2-5 2-4"],
  "leader-114-71": ["fill", "1-1", "#71"],
  "leader-114-72": ["fill", "1-2", "#72"],
  "leader-114-73": ["fill", "1-5", "#73"],
  "leader-114-74": ["fill", "1-6", "#74"],
  "leader-114-75": ["yomi", "1-8", "#75"],
  "leader-114-76": ["yomi", "1-1", "#76"],
  "leader-114-77": ["fill", "1-2", "#77"],
  "leader-114-78": ["fill", "1-3", "#78"],
  "leader-114-79": ["fill", "1-4", "#79"],
  "leader-114-80": ["fill", "1-7", "#80"],
  "leader-115-71": ["fill", "1-1", "#71"],
  "leader-115-72": ["yomi", "1-4", "#72"],
  "leader-115-73": ["fill", "1-4", "#73"],
  "leader-115-74": ["conj", "1-5", "#74"],
  "leader-115-75": ["fill", "1-8", "#75"],
  "leader-115-76": ["fill", "3-1", "#76"],
  "leader-115-77": ["fill", "4-1", "#77"],
  "leader-115-78": ["det", "1-2 1-1", "コントロールできない景気はないはず"],
  "leader-115-79": ["det", "2-2 2-1", "店はいつまで経っても活気づかない"],
  "leader-115-80": ["wd", "4-2 4-1", "不況の時こそ会社を発展させる絶好のチャンス"]
};
const JPCLUE = (function () {
  'use strict';
  var LAB = { fill: '填空', conj: '接續詞', yomi: '讀音', wd: '字義', dem: '指示詞', match: '內容一致', not: '內容不一致', main: '主旨', det: '細節' };
  var LEAD = { fill: '填空題', conj: '接續詞題', yomi: '讀音題', wd: '字義題', dem: '指示詞題', match: '內容一致題 · 逐項對照', not: '內容不一致題 · 逐項對照', main: '主旨題 · 看這幾句', det: '細節題 · 答案在' };
  var WORD = { fill: 1, conj: 1, yomi: 1, wd: 1, dem: 1 };   // 這幾種只標字詞(空格、底線),不整句上色
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function split(par) {
    var out = [], cur = '';
    for (var i = 0; i < par.length; i++) {
      cur += par[i];
      if ('。！？!?'.indexOf(par[i]) >= 0) {
        while (i + 1 < par.length && '」』）)'.indexOf(par[i + 1]) >= 0) cur += par[++i];
        if (cur.trim()) out.push(cur.trim()); cur = '';
      }
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function blankRe(w) {   // '#71' → （71）（71－A）…;'#①' → ①
    var m = w.slice(1);
    if (/^[ァ-ヶ]+$/.test(m)) return new RegExp('[（(][' + m + '][）)]', 'g');   // （ア）、（イ）（ウ）（エ）
    return /^[①-⑩]$/.test(m) ? new RegExp(m, 'g') : new RegExp('[（(]' + m + '(?:－[A-Z])?[）)]', 'g');
  }
  function render(s, list, fmt, mk) {   // 一句話:要標的範圍包上 .ck(或虛線 .cu),其餘照原本的格式(振假名、空格題號粗體)
    var sp = [], out = '', at = 0, f = function (x) { return x ? mk(fmt(x)) : ''; };
    list.forEach(function (p) {
      if (p.re) { p.re.lastIndex = 0; var m; while ((m = p.re.exec(s))) sp.push([m.index, m.index + m[0].length, p]); }
      else { var i = s.indexOf(p.ph); if (i >= 0) sp.push([i, i + p.ph.length, p]); }
    });
    sp.sort(function (a, b) { return a[0] - b[0]; });
    sp.forEach(function (x) {
      if (x[0] < at) return;
      var p = x[2], inner = f(s.slice(x[0], x[1]));
      out += f(s.slice(at, x[0])) + (p.u ? '<span class="cu">' + inner + '</span>' : '<span class="ck" data-ty="' + p.t + '" data-l="' + esc(p.lab) + '">' + inner + '</span>');
      at = x[1];
    });
    return out + f(s.slice(at));
  }
  function body(k, p, fmt, mk) {
    fmt = fmt || esc; mk = mk || function (h) { return h; };
    var P = p.text.map(split), whole = {}, part = {}, add = function (o, id, x) { (o[id] = o[id] || []).push(x); };
    for (var no = p.from; no <= p.to; no++) {
      var c = JP_CLUE[k + '-' + no]; if (!c) continue;
      var t = c[0], w = c[2], lab = no + ' ' + LAB[t];
      c[1].split(' ').forEach(function (id, i) {
        if (w && w.charAt(0) === '#') add(part, id, { re: blankRe(w), t: t, lab: lab });
        else if (i === 0 && w) add(part, id, { ph: w, t: t, lab: lab });
        else if (!WORD[t]) add(whole, id, { t: t, lab: lab });
      });
      if (c[3]) { var u = c[3].split('|'); add(part, u[0], { ph: u[1], u: 1 }); }
    }
    var many = P.length > 1;
    return '<div class="stb"><button type="button" data-tg="clue" aria-pressed="false">🖍 看線索</button></div>' + P.map(function (ss, pi) {
      return '<p class="sp">' + (many ? '<span class="sn">第 ' + (pi + 1) + ' 段</span>' : '') + ss.map(function (s, si) {
        var id = (pi + 1) + '-' + (si + 1), h = render(s, part[id] || [], fmt, mk), W = whole[id];
        if (W) h = '<span class="ck" data-ty="' + W[0].t + '" data-l="' + esc(W.map(function (x) { return x.lab; }).join(' · ')) + '">' + h + '</span>';
        return '<span class="ss" data-s="' + id + '"><sup class="sno">' + (si + 1) + '</sup>' + h + '</span>';
      }).join('') + '</p>';
    }).join('');
  }
  function has(q) { return !!(q && JP_CLUE[q.c + '-' + q.y + '-' + q.no]); }
  function line(q) {
    var c = has(q) && JP_CLUE[q.c + '-' + q.y + '-' + q.no], p = c && typeof JPREAD !== 'undefined' && JPREAD.get(q.c, q.y, q.no);
    if (!p) return '';
    var t = c[0], w = c[2], P = p.text.map(split), many = P.length > 1;
    var what = !w ? '' : w.charAt(0) === '#' ? (/^[①-⑩]$/.test(w.slice(1)) ? w.slice(1) : /^[ァ-ヶ]+$/.test(w.slice(1)) ? w.slice(1).split('').map(function (x) { return '（' + x + '）'; }).join('') : '（' + w.slice(1) + '）') : w.length <= 20 ? '「' + w + '」' : '';
    var lead = what ? LEAD[t].split(' · ')[0] + ' · ' + what + '在' : LEAD[t];
    return '<div class="egline clue-ln"><span class="egb">線索</span>' + esc(lead) + ' ' + c[1].split(' ').map(function (id) {
      var a = id.split('-'), s = (P[+a[0] - 1] || [])[+a[1] - 1] || '';
      return '<button type="button" class="sref" data-s="' + id + '" data-t="' + esc(s) + '">📍' + (many ? '第 ' + a[0] + ' 段' : '') + '第 ' + a[1] + ' 句</button>';
    }).join(' ') + '</div>';
  }
  return { split: split, body: body, line: line, has: has };
})();
