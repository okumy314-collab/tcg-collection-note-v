// TCGdex(日本語)からポケモンカードのセット・カード一覧を取得して data/poke.json に保存する
import { writeFile, mkdir } from 'node:fs/promises';
const API = process.env.TCGDEX_API || 'https://api.tcgdex.net/v2/ja';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(path, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(API + path);
      if (!r.ok) throw new Error(path + ' ' + r.status);
      return await r.json();
    } catch (e) {
      if (i === tries - 1) throw e;
      await sleep(1000 * (i + 1));
    }
  }
}
const [list, allCards] = await Promise.all([get('/sets'), get('/cards')]);
console.log('sets:', list.length, 'global Japanese cards:', allCards.length);

const sets = [];
const failedSets = [];
let next = 0;
async function worker() {
  while (next < list.length) {
    const s = list[next++];
    try {
      const d = await get('/sets/' + encodeURIComponent(s.id));
      sets.push({
        id: d.id, n: d.name, r: d.serie?.id || '',
        t: d.cardCount?.official ?? d.cardCount?.total ?? (d.cards || []).length,
        c: (d.cards || []).map(c => [c.localId, c.name]),
      });
    } catch (e) { failedSets.push({ id: s.id, name: s.name || s.id, error: e.message }); console.warn('skip', s.id, e.message); }
  }
}
await Promise.all([worker(), worker(), worker(), worker()]);
sets.sort((a, b) => a.id.localeCompare(b.id));
if (!sets.length) throw new Error('no data');
// TCGdex may lag behind newly released Japanese products. Add metadata for recent sets
// that are independently listed in current Japanese set catalogues, but never invent card rows.
const m6aCardNames = ["タマタマ","アローラ ナッシー","バルビート","イルミーゼ","ビビヨン","ファイヤー","ホウオウ","レシラム","ホゲータex","ヤドン","ラプラス","フリーザー","カイオーガ","パルキア","ゲッコウガex","ヨワシ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウ","ピカチュウex","ピカチュウex","サンダー","ゼクロム","ストリンダー","モルペコ","ミライドン","ミュウツー","ミュウツーex","ミュウ","ミュウex","エーフィ","ニンフィアex","アンノーン","フワンテ","シャンデラ","ゼルネアス","コスモッグ","コスモウム","ルナアーラ","コレクレー","グラードン","ルカリオ","ガマゲロゲ","ルガルガン","コライドン","ニドラン♀","ニドリーナ","アローラ ニャース","ゲンガーex","ブラッキー","ズルッグ","イベルタル","ガラル ニャース","ジラーチex","ディアルガ","ナットレイ","ソルガレオ","ザシアン","ザマゼンタ","サーフゴー","ボーマンダex","ジャラコ","ジャランゴ","ジャラランガ","ニャース","メタモン","イーブイ","カビゴン","ププリン","ルギア","ヒスイ ゾロア","ヒスイ ゾロアーク","イッカネズミ","ハイパーボール","ポケパッド","ポケモンいれかえ","アローラ ナッシー","ファイヤー","ラプラス","フリーザー","サンダー","ストリンダー","モルペコ","フワンテ","シャンデラ","ルガルガン","ニドリーナ","アローラ ニャース","ズルッグ","ガラル ニャース","サーフゴー","ジャラランガ","ニャース","メタモン","ヒスイ ゾロア","イッカネズミ","ホゲータex","ゲッコウガex","ピカチュウex","ピカチュウex","ミュウツーex","ミュウex","ニンフィアex","ゲンガーex","ジラーチex","ボーマンダex","ミュウツーex","ミュウex","ピカチュウ","リザードン","カスミ","エリカのプリン","ニューラ","ひかるセレビィ","ルギア","エネコロロ","わるいバンギラス","ハッサムex","メタグロス","パルキア","ユクシー","クロバットG[ギンガ]","ゲンガー","ダークライ&クレセリアLEGEND","ダークライ&クレセリアLEGEND","エヌ","レックウザEX","ゲノセクトEX","サーナイトEX","ゲッコウガBREAK","ソルガレオGX","マッシブーンGX","ピカチュウ&ゼクロムGX","ザシアンV","ライコウ","ミュウVMAX","アルセウスVSTAR","コイキング","ミュウ","ミュウ","ミュウ","基本草エネルギー","基本炎エネルギー","基本水エネルギー","基本雷エネルギー","基本超エネルギー","基本闘エネルギー","基本悪エネルギー","基本鋼エネルギー"];
if (m6aCardNames.length !== 176) throw new Error('M6a card list length mismatch: ' + m6aCardNames.length);
const recentMetadata = [
  { id: 'M7', n: 'ハドウシーカー', r: 'MEGA', t: 114, source: 'https://www.pokemon-card.com/ex/m7/' },
  { id: 'M6a', n: '30th CELEBRATION', r: 'MEGA', t: 176, source: 'https://pooka.app/ja/list/set/cards/ja-m6a/30th%20Celebration' },
  { id: 'MF', n: '30th CELEBRATION プレミアムデッキセット エーフィ・ブラッキー', r: 'MEGA', t: 49, source: 'https://www.30th.pokemon-card.com/' },
  { id: 'MP1', n: 'スタートデッキ100 バトルコレクション コロちゃおVer.', r: 'MEGA', t: 23, source: 'https://www.pokemon-card.com/' },
  { id: 'MBD', n: 'スターターセットMEGA メガディアンシーex', r: 'MEGA', t: 22, source: 'https://www.pokemon-card.com/' },
  { id: 'MBG', n: 'スターターセットMEGA メガゲンガーex', r: 'MEGA', t: 22, source: 'https://www.pokemon-card.com/' },
  { id: 'MA', n: 'プレミアムトレーナーボックス メガバトル', r: 'MEGA', t: 43, source: 'https://www.pokemon-card.com/' },
];
let addedRecentMetadata = 0;
for (const meta of recentMetadata) {
  if (sets.some(s => s.id.toLowerCase() === meta.id.toLowerCase())) continue;
  sets.push({ ...meta, c: [], dataStatus: 'series_registered_card_list_pending' });
  addedRecentMetadata++;
}
const m6a = sets.find(s => s.id === 'M6a');
const m6aImageOverrides = {
  "100": "https://tcgjournal.de/kartenbilder/tpc/M6a/100/low.webp",
  "101": "https://tcgjournal.de/kartenbilder/tpc/M6a/101/low.webp",
  "102": "https://tcgjournal.de/kartenbilder/tpc/M6a/102/low.webp",
  "103": "https://tcgjournal.de/kartenbilder/tpc/M6a/103/low.webp",
  "104": "https://tcgplayer-cdn.tcgplayer.com/product/716906_200w.jpg",
  "105": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-105.webp",
  "106": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-106.webp",
  "107": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-107.webp",
  "108": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-108.webp",
  "109": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-109.webp",
  "110": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-110.webp",
  "111": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-111.webp",
  "112": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-112.webp",
  "113": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-113.webp",
  "114": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-114.webp",
  "115": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-115.webp",
  "116": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-116.webp",
  "117": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-117.webp",
  "118": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-118.webp",
  "119": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-119.webp",
  "120": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-120.webp",
  "121": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-121.webp",
  "122": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-122.webp",
  "123": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-123.webp",
  "124": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-124.webp",
  "125": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-125.webp",
  "126": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-126.webp",
  "127": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-127.webp",
  "128": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-128.webp",
  "129": "https://item-shopping.c.yimg.jp/i/n/card-museum_pmm06a-129-sar",
  "130": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-130.webp",
  "131": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-131.webp",
  "132": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-132.webp",
  "133": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-133.webp",
  "134": "https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-134.webp",
  "135": "https://i.ebayimg.com/images/g/0HoAAeSwAMdqqeF0/s-l1600.jpg",
  "136": "https://tcgjournal.de/kartenbilder/tpc/M6a/136/low.webp",
  "137": "https://tcgjournal.de/kartenbilder/tpc/M6a/137/low.webp",
  "138": "https://tcgjournal.de/kartenbilder/tpc/M6a/138/low.webp",
  "139": "https://tcgjournal.de/kartenbilder/tpc/M6a/139/low.webp",
  "140": "https://tcgjournal.de/kartenbilder/tpc/M6a/140/low.webp",
  "141": "https://tcgjournal.de/kartenbilder/tpc/M6a/141/low.webp",
  "142": "https://tcgjournal.de/kartenbilder/tpc/M6a/142/low.webp",
  "143": "https://tcgjournal.de/kartenbilder/tpc/M6a/143/low.webp",
  "144": "https://tcgjournal.de/kartenbilder/tpc/M6a/144/low.webp",
  "145": "https://tcgjournal.de/kartenbilder/tpc/M6a/145/low.webp",
  "146": "https://tcgjournal.de/kartenbilder/tpc/M6a/146/low.webp",
  "147": "https://tcgjournal.de/kartenbilder/tpc/M6a/147/low.webp",
  "148": "https://tcgjournal.de/kartenbilder/tpc/M6a/148/low.webp",
  "149": "https://tcgjournal.de/kartenbilder/tpc/M6a/149/low.webp",
  "150": "https://tcgjournal.de/kartenbilder/tpc/M6a/150/low.webp",
  "151": "https://tcgjournal.de/kartenbilder/tpc/M6a/151/low.webp",
  "152": "https://tcgjournal.de/kartenbilder/tpc/M6a/152/low.webp",
  "153": "https://tcgjournal.de/kartenbilder/tpc/M6a/153/low.webp",
  "154": "https://tcgjournal.de/kartenbilder/tpc/M6a/154/low.webp",
  "155": "https://tcgjournal.de/kartenbilder/tpc/M6a/155/low.webp",
  "156": "https://tcgjournal.de/kartenbilder/tpc/M6a/156/low.webp",
  "157": "https://tcgjournal.de/kartenbilder/tpc/M6a/157/low.webp",
  "158": "https://tcgjournal.de/kartenbilder/tpc/M6a/158/low.webp",
  "159": "https://tcgjournal.de/kartenbilder/tpc/M6a/159/low.webp",
  "160": "https://tcgjournal.de/kartenbilder/tpc/M6a/160/low.webp",
  "161": "https://tcgjournal.de/kartenbilder/tpc/M6a/161/low.webp",
  "162": "https://tcgjournal.de/kartenbilder/tpc/M6a/162/low.webp",
  "163": "https://tcgjournal.de/kartenbilder/tpc/M6a/163/low.webp",
  "164": "https://tcgjournal.de/kartenbilder/tpc/M6a/164/low.webp",
  "165": "https://tcgjournal.de/kartenbilder/tpc/M6a/165/low.webp",
  "001": "https://tcgjournal.de/kartenbilder/tpc/M6a/001/low.webp",
  "002": "https://tcgjournal.de/kartenbilder/tpc/M6a/002/low.webp",
  "003": "https://tcgjournal.de/kartenbilder/tpc/M6a/003/low.webp",
  "004": "https://tcgjournal.de/kartenbilder/tpc/M6a/004/low.webp",
  "005": "https://tcgjournal.de/kartenbilder/tpc/M6a/005/low.webp",
  "006": "https://tcgjournal.de/kartenbilder/tpc/M6a/006/low.webp",
  "007": "https://tcgjournal.de/kartenbilder/tpc/M6a/007/low.webp",
  "008": "https://tcgjournal.de/kartenbilder/tpc/M6a/008/low.webp",
  "009": "https://tcgjournal.de/kartenbilder/tpc/M6a/009/low.webp",
  "010": "https://tcgjournal.de/kartenbilder/tpc/M6a/010/low.webp",
  "011": "https://tcgjournal.de/kartenbilder/tpc/M6a/011/low.webp",
  "012": "https://tcgjournal.de/kartenbilder/tpc/M6a/012/low.webp",
  "013": "https://tcgjournal.de/kartenbilder/tpc/M6a/013/low.webp",
  "014": "https://tcgjournal.de/kartenbilder/tpc/M6a/014/low.webp",
  "015": "https://tcgjournal.de/kartenbilder/tpc/M6a/015/low.webp",
  "016": "https://tcgjournal.de/kartenbilder/tpc/M6a/016/low.webp",
  "017": "https://tcgjournal.de/kartenbilder/tpc/M6a/017/low.webp",
  "018": "https://tcgjournal.de/kartenbilder/tpc/M6a/018/low.webp",
  "019": "https://tcgjournal.de/kartenbilder/tpc/M6a/019/low.webp",
  "020": "https://tcgjournal.de/kartenbilder/tpc/M6a/020/low.webp",
  "021": "https://tcgjournal.de/kartenbilder/tpc/M6a/021/low.webp",
  "022": "https://tcgjournal.de/kartenbilder/tpc/M6a/022/low.webp",
  "023": "https://tcgjournal.de/kartenbilder/tpc/M6a/023/low.webp",
  "024": "https://tcgjournal.de/kartenbilder/tpc/M6a/024/low.webp",
  "025": "https://tcgjournal.de/kartenbilder/tpc/M6a/025/low.webp",
  "026": "https://tcgjournal.de/kartenbilder/tpc/M6a/026/low.webp",
  "027": "https://tcgjournal.de/kartenbilder/tpc/M6a/027/low.webp",
  "028": "https://tcgjournal.de/kartenbilder/tpc/M6a/028/low.webp",
  "029": "https://tcgjournal.de/kartenbilder/tpc/M6a/029/low.webp",
  "030": "https://tcgjournal.de/kartenbilder/tpc/M6a/030/low.webp",
  "031": "https://tcgjournal.de/kartenbilder/tpc/M6a/031/low.webp",
  "032": "https://tcgjournal.de/kartenbilder/tpc/M6a/032/low.webp",
  "033": "https://tcgjournal.de/kartenbilder/tpc/M6a/033/low.webp",
  "034": "https://tcgjournal.de/kartenbilder/tpc/M6a/034/low.webp",
  "035": "https://tcgjournal.de/kartenbilder/tpc/M6a/035/low.webp",
  "036": "https://tcgjournal.de/kartenbilder/tpc/M6a/036/low.webp",
  "037": "https://tcgjournal.de/kartenbilder/tpc/M6a/037/low.webp",
  "038": "https://tcgjournal.de/kartenbilder/tpc/M6a/038/low.webp",
  "039": "https://tcgjournal.de/kartenbilder/tpc/M6a/039/low.webp",
  "040": "https://tcgjournal.de/kartenbilder/tpc/M6a/040/low.webp",
  "041": "https://tcgjournal.de/kartenbilder/tpc/M6a/041/low.webp",
  "042": "https://tcgjournal.de/kartenbilder/tpc/M6a/042/low.webp",
  "043": "https://tcgjournal.de/kartenbilder/tpc/M6a/043/low.webp",
  "044": "https://tcgjournal.de/kartenbilder/tpc/M6a/044/low.webp",
  "045": "https://tcgjournal.de/kartenbilder/tpc/M6a/045/low.webp",
  "046": "https://tcgjournal.de/kartenbilder/tpc/M6a/046/low.webp",
  "047": "https://tcgjournal.de/kartenbilder/tpc/M6a/047/low.webp",
  "048": "https://tcgjournal.de/kartenbilder/tpc/M6a/048/low.webp",
  "049": "https://tcgjournal.de/kartenbilder/tpc/M6a/049/low.webp",
  "050": "https://tcgjournal.de/kartenbilder/tpc/M6a/050/low.webp",
  "051": "https://tcgjournal.de/kartenbilder/tpc/M6a/051/low.webp",
  "052": "https://tcgjournal.de/kartenbilder/tpc/M6a/052/low.webp",
  "053": "https://tcgjournal.de/kartenbilder/tpc/M6a/053/low.webp",
  "054": "https://tcgjournal.de/kartenbilder/tpc/M6a/054/low.webp",
  "055": "https://tcgjournal.de/kartenbilder/tpc/M6a/055/low.webp",
  "056": "https://i.ebayimg.com/images/g/lZMAAeSwP-hqqfQq/s-l960.jpg",
  "057": "https://totalcards.net/cdn/shop/files/39c4d1ebe37b899f428878d954eb35d9.jpg?v=1790065809",
  "058": "https://tcgjournal.de/kartenbilder/tpc/M6a/058/low.webp",
  "059": "https://tcgjournal.de/kartenbilder/tpc/M6a/059/low.webp",
  "060": "https://tcgjournal.de/kartenbilder/tpc/M6a/060/low.webp",
  "061": "https://tcgjournal.de/kartenbilder/tpc/M6a/061/low.webp",
  "062": "https://tcgjournal.de/kartenbilder/tpc/M6a/062/low.webp",
  "063": "https://tcgjournal.de/kartenbilder/tpc/M6a/063/low.webp",
  "064": "https://tcgjournal.de/kartenbilder/tpc/M6a/064/low.webp",
  "065": "https://tcgjournal.de/kartenbilder/tpc/M6a/065/low.webp",
  "066": "https://tcgjournal.de/kartenbilder/tpc/M6a/066/low.webp",
  "067": "https://tcgjournal.de/kartenbilder/tpc/M6a/067/low.webp",
  "068": "https://tcgjournal.de/kartenbilder/tpc/M6a/068/low.webp",
  "069": "https://tcgjournal.de/kartenbilder/tpc/M6a/069/low.webp",
  "070": "https://tcgjournal.de/kartenbilder/tpc/M6a/070/low.webp",
  "071": "https://tcgjournal.de/kartenbilder/tpc/M6a/071/low.webp",
  "072": "https://tcgjournal.de/kartenbilder/tpc/M6a/072/low.webp",
  "073": "https://tcgjournal.de/kartenbilder/tpc/M6a/073/low.webp",
  "074": "https://tcgjournal.de/kartenbilder/tpc/M6a/074/low.webp",
  "075": "https://tcgjournal.de/kartenbilder/tpc/M6a/075/low.webp",
  "076": "https://tcgjournal.de/kartenbilder/tpc/M6a/076/low.webp",
  "077": "https://tcgjournal.de/kartenbilder/tpc/M6a/077/low.webp",
  "078": "https://tcgjournal.de/kartenbilder/tpc/M6a/078/low.webp",
  "079": "https://tcgjournal.de/kartenbilder/tpc/M6a/079/low.webp",
  "080": "https://tcgjournal.de/kartenbilder/tpc/M6a/080/low.webp",
  "081": "https://tcgjournal.de/kartenbilder/tpc/M6a/081/low.webp",
  "082": "https://tcgjournal.de/kartenbilder/tpc/M6a/082/low.webp",
  "083": "https://tcgjournal.de/kartenbilder/tpc/M6a/083/low.webp",
  "084": "https://tcgjournal.de/kartenbilder/tpc/M6a/084/low.webp",
  "085": "https://tcgjournal.de/kartenbilder/tpc/M6a/085/low.webp",
  "086": "https://tcgjournal.de/kartenbilder/tpc/M6a/086/low.webp",
  "087": "https://tcgjournal.de/kartenbilder/tpc/M6a/087/low.webp",
  "088": "https://tcgjournal.de/kartenbilder/tpc/M6a/088/low.webp",
  "089": "https://tcgjournal.de/kartenbilder/tpc/M6a/089/low.webp",
  "090": "https://tcgjournal.de/kartenbilder/tpc/M6a/090/low.webp",
  "091": "https://tcgjournal.de/kartenbilder/tpc/M6a/091/low.webp",
  "092": "https://tcgjournal.de/kartenbilder/tpc/M6a/092/low.webp",
  "093": "https://tcgjournal.de/kartenbilder/tpc/M6a/093/low.webp",
  "094": "https://tcgjournal.de/kartenbilder/tpc/M6a/094/low.webp",
  "095": "https://tcgjournal.de/kartenbilder/tpc/M6a/095/low.webp",
  "096": "https://tcgjournal.de/kartenbilder/tpc/M6a/096/low.webp",
  "097": "https://tcgjournal.de/kartenbilder/tpc/M6a/097/low.webp",
  "098": "https://tcgjournal.de/kartenbilder/tpc/M6a/098/low.webp",
  "099": "https://tcgjournal.de/kartenbilder/tpc/M6a/099/low.webp",
  "B": "https://media.on-gacha.com/wp-content/uploads/2026/09/mew-b-rgb.webp",
  "G": "https://media.on-gacha.com/wp-content/uploads/2026/09/mew-g-rgb.webp",
  "R": "https://media.on-gacha.com/wp-content/uploads/2026/09/mew-r-rgb.webp",
  "GRA": "https://www.pokemon-card.com/assets/images/card_images/large/M6a/050745_E_KIHONKUSAENERUGI.jpg",
  "FIR": "https://www.pokemon-card.com/assets/images/card_images/large/M6a/050746_E_KIHONHONOOENERUGI.jpg",
  "WAT": "https://www.pokemon-card.com/assets/images/card_images/large/M6a/050747_E_KIHONMIZUENERUGI.jpg",
  "LIG": "https://www.pokemon-card.com/assets/images/card_images/large/M6a/050748_E_KIHONKAMINARIENERUGI.jpg",
  "PSY": "https://www.pokemon-card.com/assets/images/card_images/large/M6a/050749_E_KIHONCHIXYOUENERUGI.jpg",
  "FIG": "https://www.pokemon-card.com/assets/images/card_images/large/M6a/050750_E_KIHONTOUENERUGI.jpg",
  "DAR": "https://www.pokemon-card.com/assets/images/card_images/large/M6a/050751_E_KIHONAKUENERUGI.jpg",
  "MET": "https://www.pokemon-card.com/assets/images/card_images/large/M6a/050752_E_KIHONHAGANEENERUGI.jpg"
};
const m6aIds = [
  ...Array.from({length:165}, (_,i)=>String(i+1).padStart(3,'0')).slice(0,165),
];
m6aIds.splice(165, 0, 'B', 'G', 'R');
m6aIds.splice(168, 0, 'GRA', 'FIR', 'WAT', 'LIG', 'PSY', 'FIG', 'DAR', 'MET');
const m6aImageIds = new Set([
  ...Array.from({length:103}, (_,i)=>String(i+1).padStart(3,'0')),
  ...Array.from({length:30}, (_,i)=>String(i+136).padStart(3,'0')),
  'B','G','R'
]);
// Apply exact overrides to both freshly imported and already populated M6a rows.
if (m6a && Array.isArray(m6a.c)) {
  const ids = new Set(m6a.c.map(card => String(card[0] || '')));
  const missing = Object.keys(m6aImageOverrides).filter(id => !ids.has(id));
  if (missing.length) throw new Error('M6a canonical IDs missing from fresh TCGdex data: ' + missing.join(', '));
  for (const card of m6a.c) {
    const override = m6aImageOverrides[String(card[0] || '')];
    if (override) card[2] = override;
  }
  const incomplete = m6a.c.filter(card => !card[2]).map(card => String(card[0]));
  if (incomplete.length) throw new Error('M6a exact image map is incomplete: ' + incomplete.join(', '));
  const canonicalIds = [
    ...Array.from({length:165}, (_,i)=>String(i+1).padStart(3,'0')),
    'B','G','R','GRA','FIR','WAT','LIG','PSY','FIG','DAR','MET'
  ];
  const byId = new Map(m6a.c.map(card => [String(card[0]), card]));
  const absent = canonicalIds.filter(id => !byId.has(id));
  if (absent.length) throw new Error('M6a canonical special IDs missing after refresh: ' + absent.join(', '));
  m6a.c = canonicalIds.map(id => byId.get(id));
}
if (m6a && m6a.c.length === 0) {
  m6a.c = m6aCardNames.map((name, i) => {
    const no = m6aIds[i];
    const imageUrl = m6aImageOverrides[no] || (m6aImageIds.has(no) ? 'https://tcgjournal.de/kartenbilder/tpc/M6a/' + no + '/low.webp' : '');
    return [no, name, imageUrl];
  });
  m6a.dataStatus = 'partial_exact_number_images_verified_base_and_classic_printings_special_art_pending';
  console.log('imported M6a card names:', m6a.c.length, 'numbered image URLs:', m6aImageIds.size, 'special overrides:', Object.keys(m6aImageOverrides).length);
}
// Exact image override for the numbered-less MC water energy. Do not infer this from another set.
const recentCardImageOverrides = {
  MC: {
    WAT: 'https://jdnljledkrwsbnttazxv.supabase.co/storage/v1/object/public/tcgnews-media/cards/ja/mc/wat-l.webp'
  }
};
for (const [setId, overrides] of Object.entries(recentCardImageOverrides)) {
  const set = sets.find(item => item.id === setId);
  if (!set) continue;
  for (const card of set.c || []) {
    const image = overrides[String(card[0] || '')];
    if (image) card[2] = image;
  }
}
sets.sort((a, b) => a.id.localeCompare(b.id));
console.log('recent product metadata added:', addedRecentMetadata);
// Recover set lists omitted from individual set responses using the global card index.
const bySetId = new Map(sets.map(s => [s.id, s]));
const sortedSetIds = [...bySetId.keys()].sort((a, b) => b.length - a.length);
const fallbackCards = new Map();
for (const card of allCards) {
  const cardId = String(card.id || '');
  const matchedSetId = sortedSetIds.find(id => cardId.toLowerCase().startsWith(id.toLowerCase() + '-'));
  if (!matchedSetId) continue;
  const localId = String(card.localId ?? cardId.slice(matchedSetId.length + 1));
  const name = String(card.name ?? '').trim();
  if (!localId || !name) continue;
  if (!fallbackCards.has(matchedSetId)) fallbackCards.set(matchedSetId, []);
  fallbackCards.get(matchedSetId).push([localId, name]);
}
let fallbackFilled = 0;
for (const set of sets) {
  if (set.c.length) continue;
  const recovered = fallbackCards.get(set.id) || [];
  if (!recovered.length) continue;
  const seen = new Set();
  set.c = recovered.filter(card => {
    if (seen.has(card[0])) return false;
    seen.add(card[0]);
    return true;
  }).sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }));
  fallbackFilled++;
  console.log('recovered from global card index:', set.id, set.c.length);
}
// MP1 card list was cross-checked against two Japanese catalog listings.
const verifiedManualCardLists = {
  M7: [["001","マダツボミ","https://tcgjournal.de/kartenbilder/tpc/M7/001/low.webp"],["002","ウツドン","https://tcgjournal.de/kartenbilder/tpc/M7/002/low.webp"],["003","ウツボット","https://tcgjournal.de/kartenbilder/tpc/M7/003/low.webp"],["004","ヤンヤンマ","https://tcgjournal.de/kartenbilder/tpc/M7/004/low.webp"],["005","メガヤンマ","https://tcgjournal.de/kartenbilder/tpc/M7/005/low.webp"],["006","キモリ","https://tcgjournal.de/kartenbilder/tpc/M7/006/low.webp"],["007","ジュプトル","https://tcgjournal.de/kartenbilder/tpc/M7/007/low.webp"],["008","ジュカインex","https://tcgjournal.de/kartenbilder/tpc/M7/008/low.webp"],["009","カブルモ","https://tcgjournal.de/kartenbilder/tpc/M7/009/low.webp"],["010","チョボマキ","https://tcgjournal.de/kartenbilder/tpc/M7/010/low.webp"],["011","アギルダー","https://tcgjournal.de/kartenbilder/tpc/M7/011/low.webp"],["012","ロコン","https://tcgjournal.de/kartenbilder/tpc/M7/012/low.webp"],["013","キュウコン","https://tcgjournal.de/kartenbilder/tpc/M7/013/low.webp"],["014","ゼニガメ","https://tcgjournal.de/kartenbilder/tpc/M7/014/low.webp"],["015","カメール","https://tcgjournal.de/kartenbilder/tpc/M7/015/low.webp"],["016","カメックス","https://tcgjournal.de/kartenbilder/tpc/M7/016/low.webp"],["017","ウパー","https://tcgjournal.de/kartenbilder/tpc/M7/017/low.webp"],["018","ヌオー","https://tcgjournal.de/kartenbilder/tpc/M7/018/low.webp"],["019","ブイゼル","https://tcgjournal.de/kartenbilder/tpc/M7/019/low.webp"],["020","フローゼルex","https://tcgjournal.de/kartenbilder/tpc/M7/020/low.webp"],["021","フリージオ","https://tcgjournal.de/kartenbilder/tpc/M7/021/low.webp"],["022","オドリドリ","https://tcgjournal.de/kartenbilder/tpc/M7/022/low.webp"],["023","パモ","https://tcgjournal.de/kartenbilder/tpc/M7/023/low.webp"],["024","パモット","https://tcgjournal.de/kartenbilder/tpc/M7/024/low.webp"],["025","パーモット","https://tcgjournal.de/kartenbilder/tpc/M7/025/low.webp"],["026","ネイティ","https://tcgjournal.de/kartenbilder/tpc/M7/026/low.webp"],["027","ネイティオ","https://tcgjournal.de/kartenbilder/tpc/M7/027/low.webp"],["028","アサナン","https://tcgjournal.de/kartenbilder/tpc/M7/028/low.webp"],["029","チャーレム","https://tcgjournal.de/kartenbilder/tpc/M7/029/low.webp"],["030","メガアブソルZex","https://tcgjournal.de/kartenbilder/tpc/M7/030/low.webp"],["031","シンボラーex","https://tcgjournal.de/kartenbilder/tpc/M7/031/low.webp"],["032","メロエッタ","https://tcgjournal.de/kartenbilder/tpc/M7/032/low.webp"],["033","ヤレユータン","https://tcgjournal.de/kartenbilder/tpc/M7/033/low.webp"],["034","ミブリム","https://tcgjournal.de/kartenbilder/tpc/M7/034/low.webp"],["035","テブリム","https://tcgjournal.de/kartenbilder/tpc/M7/035/low.webp"],["036","ブリムオン","https://tcgjournal.de/kartenbilder/tpc/M7/036/low.webp"],["037","ワンリキー","https://tcgjournal.de/kartenbilder/tpc/M7/037/low.webp"],["038","ゴーリキー","https://tcgjournal.de/kartenbilder/tpc/M7/038/low.webp"],["039","カイリキー","https://tcgjournal.de/kartenbilder/tpc/M7/039/low.webp"],["040","カポエラー","https://tcgjournal.de/kartenbilder/tpc/M7/040/low.webp"],["041","ナックラー","https://tcgjournal.de/kartenbilder/tpc/M7/041/low.webp"],["042","ドジョッチ","https://tcgjournal.de/kartenbilder/tpc/M7/042/low.webp"],["043","ナマズン","https://tcgjournal.de/kartenbilder/tpc/M7/043/low.webp"],["044","リオル","https://tcgjournal.de/kartenbilder/tpc/M7/044/low.webp"],["045","ナゲキ","https://tcgjournal.de/kartenbilder/tpc/M7/045/low.webp"],["046","ルチャブル","https://tcgjournal.de/kartenbilder/tpc/M7/046/low.webp"],["047","タイレーツ","https://tcgjournal.de/kartenbilder/tpc/M7/047/low.webp"],["048","ダクマ","https://tcgjournal.de/kartenbilder/tpc/M7/048/low.webp"],["049","いちげきウーラオス","https://tcgjournal.de/kartenbilder/tpc/M7/049/low.webp"],["050","れんげきウーラオス","https://tcgjournal.de/kartenbilder/tpc/M7/050/low.webp"],["051","マーイーカ","https://tcgjournal.de/kartenbilder/tpc/M7/051/low.webp"],["052","カラマネロ","https://tcgjournal.de/kartenbilder/tpc/M7/052/low.webp"],["053","キラーメ","https://tcgjournal.de/kartenbilder/tpc/M7/053/low.webp"],["054","メガキラフロルex","https://tcgjournal.de/kartenbilder/tpc/M7/054/low.webp"],["055","ディンルー","https://tcgjournal.de/kartenbilder/tpc/M7/055/low.webp"],["056","クチート","https://tcgjournal.de/kartenbilder/tpc/M7/056/low.webp"],["057","メガルカリオZex","https://tcgjournal.de/kartenbilder/tpc/M7/057/low.webp"],["058","シュバルゴ","https://tcgjournal.de/kartenbilder/tpc/M7/058/low.webp"],["059","トゲデマルex","https://tcgjournal.de/kartenbilder/tpc/M7/059/low.webp"],["060","ブロロン","https://tcgjournal.de/kartenbilder/tpc/M7/060/low.webp"],["061","ブロロローム","https://tcgjournal.de/kartenbilder/tpc/M7/061/low.webp"],["062","ミミズズ","https://tcgjournal.de/kartenbilder/tpc/M7/062/low.webp"],["063","ビブラーバ","https://tcgjournal.de/kartenbilder/tpc/M7/063/low.webp"],["064","フライゴン","https://tcgjournal.de/kartenbilder/tpc/M7/064/low.webp"],["065","フカマル","https://tcgjournal.de/kartenbilder/tpc/M7/065/low.webp"],["066","ガバイト","https://tcgjournal.de/kartenbilder/tpc/M7/066/low.webp"],["067","メガガブリアスZex","https://tcgjournal.de/kartenbilder/tpc/M7/067/low.webp"],["068","ジジーロン","https://tcgjournal.de/kartenbilder/tpc/M7/068/low.webp"],["069","ニャース","https://tcgjournal.de/kartenbilder/tpc/M7/069/low.webp"],["070","ペルシアン","https://tcgjournal.de/kartenbilder/tpc/M7/070/low.webp"],["071","カクレオン","https://tcgjournal.de/kartenbilder/tpc/M7/071/low.webp"],["072","ゴンベ","https://tcgjournal.de/kartenbilder/tpc/M7/072/low.webp"],["073","レジギガス","https://tcgjournal.de/kartenbilder/tpc/M7/073/low.webp"],["074","きずなのタスキ","https://tcgjournal.de/kartenbilder/tpc/M7/074/low.webp"],["075","コルニの本気","https://tcgjournal.de/kartenbilder/tpc/M7/075/low.webp"],["076","マキシの熱血","https://tcgjournal.de/kartenbilder/tpc/M7/076/low.webp"],["077","レポーター","https://tcgjournal.de/kartenbilder/tpc/M7/077/low.webp"],["078","ファイトアリーナ","https://tcgjournal.de/kartenbilder/tpc/M7/078/low.webp"],["079","マダツボミ AR","https://tcgjournal.de/kartenbilder/tpc/M7/079/low.webp"],["080","キュウコン AR","https://tcgjournal.de/kartenbilder/tpc/M7/080/low.webp"],["081","カメックス AR","https://tcgjournal.de/kartenbilder/tpc/M7/081/low.webp"],["082","ブイゼル AR","https://tcgjournal.de/kartenbilder/tpc/M7/082/low.webp"],["083","ヤレユータン AR","https://tcgjournal.de/kartenbilder/tpc/M7/083/low.webp"],["084","ブリムオン AR","https://tcgjournal.de/kartenbilder/tpc/M7/084/low.webp"],["085","リオル AR","https://tcgjournal.de/kartenbilder/tpc/M7/085/low.webp"],["086","ルチャブル AR","https://tcgjournal.de/kartenbilder/tpc/M7/086/low.webp"],["087","タイレーツ AR","https://tcgjournal.de/kartenbilder/tpc/M7/087/low.webp"],["088","キラーメ AR","https://tcgjournal.de/kartenbilder/tpc/M7/088/low.webp"],["089","ペルシアン AR","https://tcgjournal.de/kartenbilder/tpc/M7/089/low.webp"],["090","レジギガス AR","https://tcgjournal.de/kartenbilder/tpc/M7/090/low.webp"],["091","ジュカインex SR","https://tcgjournal.de/kartenbilder/tpc/M7/091/low.webp"],["092","フローゼルex SR","https://tcgjournal.de/kartenbilder/tpc/M7/092/low.webp"],["093","メガアブソルZex SR","https://tcgjournal.de/kartenbilder/tpc/M7/093/low.webp"],["094","シンボラーex SR","https://tcgjournal.de/kartenbilder/tpc/M7/094/low.webp"],["095","メガキラフロルex SR","https://tcgjournal.de/kartenbilder/tpc/M7/095/low.webp"],["096","メガルカリオZex SR","https://tcgjournal.de/kartenbilder/tpc/M7/096/low.webp"],["097","トゲデマルex SR","https://tcgjournal.de/kartenbilder/tpc/M7/097/low.webp"],["098","メガガブリアスZex SR","https://tcgjournal.de/kartenbilder/tpc/M7/098/low.webp"],["099","ポケギア3.0 SR","https://tcgjournal.de/kartenbilder/tpc/M7/099/low.webp"],["100","きずなのタスキ SR","https://tcgjournal.de/kartenbilder/tpc/M7/100/low.webp"],["101","コルニの本気 SR","https://tcgjournal.de/kartenbilder/tpc/M7/101/low.webp"],["102","マキシの熱血 SR","https://tcgjournal.de/kartenbilder/tpc/M7/102/low.webp"],["103","レポーター SR","https://tcgjournal.de/kartenbilder/tpc/M7/103/low.webp"],["104","ファイトアリーナ SR","https://tcgjournal.de/kartenbilder/tpc/M7/104/low.webp"],["105","テレパス超エネルギー SR","https://tcgjournal.de/kartenbilder/tpc/M7/105/low.webp"],["106","シャドー悪エネルギー SR","https://tcgjournal.de/kartenbilder/tpc/M7/106/low.webp"],["107","マグネット鋼エネルギー SR","https://tcgjournal.de/kartenbilder/tpc/M7/107/low.webp"],["108","メガアブソルZex SAR","https://tcgjournal.de/kartenbilder/tpc/M7/108/low.webp"],["109","シンボラーex SAR","https://tcgjournal.de/kartenbilder/tpc/M7/109/low.webp"],["110","メガルカリオZex SAR","https://tcgjournal.de/kartenbilder/tpc/M7/110/low.webp"],["111","メガガブリアスZex SAR","https://tcgjournal.de/kartenbilder/tpc/M7/111/low.webp"],["112","コルニの本気 SAR","https://tcgjournal.de/kartenbilder/tpc/M7/112/low.webp"],["113","マキシの熱血 SAR","https://tcgjournal.de/kartenbilder/tpc/M7/113/low.webp"],["114","メガルカリオZex MUR","https://tcgjournal.de/kartenbilder/tpc/M7/114/low.webp"]],
  MP1: [["001","アイアント","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049587_P_AIANTO.jpg"],["002","ビリジオン","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049588_P_BIRIJION.jpg"],["003","ニャオハ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049589_P_NIXYAOHA.jpg"],["004","ニャローテ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049590_P_NIXYAROTE.jpg"],["005","マスカーニャ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049591_P_MASUKANIXYA.jpg"],["006","ピカチュウex","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049592_P_PIKACHIXYUUEX.jpg"],["007","エモンガ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049593_P_EMONGA.jpg"],["008","ワンパチ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049594_P_WANPACHI.jpg"],["009","パルスワン","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049595_P_PARUSUWAN.jpg"],["010","ズピカ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049596_P_ZUPIKA.jpg"],["011","ハラバリー","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049597_P_HARABARI.jpg"],["012","カビゴン","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049598_P_KABIGON.jpg"],["013","きずぐすり","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049599_T_KIZUGUSURI.jpg"],["014","ハイパーボール","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049600_T_HAIPABORU.jpg"],["015","ポケパッド","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049601_T_POKEPADDO.jpg"],["016","ポケモンいれかえ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049602_T_POKEMONIREKAE.jpg"],["017","ポケモンキャッチャー","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049603_T_POKEMONKIXYATCHIXYA.jpg"],["018","アイリスの闘志","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049604_T_AIRISUNOTOUSHI.jpg"],["019","インフルエンサーの紹介","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049605_T_INFURUENSANOSHIXYOUKAI.jpg"],["020","ウエートレス","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049606_T_UETORESU.jpg"],["021","ガイ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049607_T_GAI.jpg"],["022","ジャッジマン","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049608_T_JIXYAJJIMAN.jpg"],["023","リーリエの決心","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049609_T_RIRIENOKESSHIN.jpg"]],
  MF: [["PSY","基本超エネルギー","https://www.pokemon-card.com/assets/images/card_images/large/MF/050611_E_KIHONCHIXYOUENERUGI.jpg"],["LIG","基本雷エネルギー","https://www.pokemon-card.com/assets/images/card_images/large/MF/050610_E_KIHONKAMINARIENERUGI.jpg"],["FIR","基本炎エネルギー","https://www.pokemon-card.com/assets/images/card_images/large/MF/050609_E_KIHONHONOOENERUGI.jpg"],["GRA","基本草エネルギー","https://www.pokemon-card.com/assets/images/card_images/large/MF/050608_E_KIHONKUSAENERUGI.jpg"],["DAR","基本悪エネルギー","https://www.pokemon-card.com/assets/images/card_images/large/MF/050612_E_KIHONAKUENERUGI.jpg"],["001","トロピウス","https://tcgjournal.de/kartenbilder/tpc/MF/001/low.webp"],["002","チェリンボ","https://tcgjournal.de/kartenbilder/tpc/MF/002/low.webp"],["003","チェリム","https://tcgjournal.de/kartenbilder/tpc/MF/003/low.webp"],["004","ロコン","https://tcgjournal.de/kartenbilder/tpc/MF/004/low.webp"],["005","キュウコン","https://tcgjournal.de/kartenbilder/tpc/MF/005/low.webp"],["006","ビクティニ","https://tcgjournal.de/kartenbilder/tpc/MF/006/low.webp"],["007","ゼラオラ","https://tcgjournal.de/kartenbilder/tpc/MF/007/low.webp"],["008","エレズン","https://tcgjournal.de/kartenbilder/tpc/MF/008/low.webp"],["009","ストリンダー","https://tcgjournal.de/kartenbilder/tpc/MF/009/low.webp"],["010","ミュウツー","https://tcgjournal.de/kartenbilder/tpc/MF/010/low.webp"],["011","ミュウ","https://tcgjournal.de/kartenbilder/tpc/MF/011/low.webp"],["012","マリル","https://tcgjournal.de/kartenbilder/tpc/MF/012/low.webp"],["013","マリルリ","https://tcgjournal.de/kartenbilder/tpc/MF/013/low.webp"],["014","エーフィex","https://tcgjournal.de/kartenbilder/tpc/MF/014/low.webp"],["015","クレセリア","https://tcgjournal.de/kartenbilder/tpc/MF/015/low.webp"],["016","キュワワー","https://tcgjournal.de/kartenbilder/tpc/MF/016/low.webp"],["017","ブラッキーex","https://tcgjournal.de/kartenbilder/tpc/MF/017/low.webp"],["018","ヤミカラス","https://tcgjournal.de/kartenbilder/tpc/MF/018/low.webp"],["019","ゾロア","https://tcgjournal.de/kartenbilder/tpc/MF/019/low.webp"],["020","ゾロアーク","https://tcgjournal.de/kartenbilder/tpc/MF/020/low.webp"],["021","モノズ","https://tcgjournal.de/kartenbilder/tpc/MF/021/low.webp"],["022","ジヘッド","https://tcgjournal.de/kartenbilder/tpc/MF/022/low.webp"],["023","サザンドラ","https://tcgjournal.de/kartenbilder/tpc/MF/023/low.webp"],["024","ガルーラ","https://tcgjournal.de/kartenbilder/tpc/MF/024/low.webp"],["025","イーブイ","https://tcgjournal.de/kartenbilder/tpc/MF/025/low.webp"],["026","イーブイ","https://tcgjournal.de/kartenbilder/tpc/MF/026/low.webp"],["027","メテノ","https://tcgjournal.de/kartenbilder/tpc/MF/027/low.webp"],["028","きずぐすり","https://tcgjournal.de/kartenbilder/tpc/MF/028/low.webp"],["029","クラッシュハンマー","https://tcgjournal.de/kartenbilder/tpc/MF/029/low.webp"],["030","ハイパーボール","https://tcgjournal.de/kartenbilder/tpc/MF/030/low.webp"],["031","ポケパッド","https://tcgjournal.de/kartenbilder/tpc/MF/031/low.webp"],["032","ポケモンいれかえ","https://tcgjournal.de/kartenbilder/tpc/MF/032/low.webp"],["033","ポケモンキャッチャー","https://tcgjournal.de/kartenbilder/tpc/MF/033/low.webp"],["034","アイリスの闘志","https://tcgjournal.de/kartenbilder/tpc/MF/034/low.webp"],["035","ウエートレス","https://tcgjournal.de/kartenbilder/tpc/MF/035/low.webp"],["036","ガイ","https://tcgjournal.de/kartenbilder/tpc/MF/036/low.webp"],["037","ジャッジマン","https://tcgjournal.de/kartenbilder/tpc/MF/037/low.webp"],["038","タケシのスカウト","https://tcgjournal.de/kartenbilder/tpc/MF/038/low.webp"],["039","ボスの指令","https://tcgjournal.de/kartenbilder/tpc/MF/039/low.webp"],["040","リーリエの決心","https://tcgjournal.de/kartenbilder/tpc/MF/040/low.webp"],["041","ビクティニ","https://tcgjournal.de/kartenbilder/tpc/MF/041/low.webp"],["042","ゼラオラ","https://tcgjournal.de/kartenbilder/tpc/MF/042/low.webp"],["043","エーフィex","https://tcgjournal.de/kartenbilder/tpc/MF/043/low.webp"],["044","ブラッキーex","https://tcgjournal.de/kartenbilder/tpc/MF/044/low.webp"]]
};
for (const [setId, rows] of Object.entries(verifiedManualCardLists)) {
  const set = sets.find(item => item.id === setId);
  if (!set) throw new Error('Manual verified recent set is missing: ' + setId);
  const imageRows = rows.map(([no, name, imageUrl]) => [no, name, imageUrl]);
  if (set.c.length && set.c.length !== imageRows.length) {
    throw new Error('Manual card list conflicts with generated data: ' + setId);
  }
  if (set.c.length) {
    const actual = new Map(set.c.map(card => [String(card[0]), String(card[1])]));
    for (const [no, name] of rows) {
      if (actual.get(no) !== name) throw new Error('Manual card identity mismatch: ' + setId + '-' + no);
    }
  }
  // Official image URLs take precedence over generated fallback URLs.
  set.c = imageRows;
  if (setId === 'M7') {
    set.dataStatus = 'verified_card_list_and_image_mirror_http_verified';
    set.cardImageSource = 'tcgjournal_japanese_card_image_mirror';
    set.cardListSources = ['https://www.pokemon-card.com/ex/m7/', 'https://pokemon-infomation.com/cardlist-hadou/'];
  } else if (setId === 'MP1') {
    set.dataStatus = 'verified_card_list_and_official_images_http_verified';
    set.cardImageSource = 'official_pokemon_card_database';
    set.cardListSources = [
      'https://www.pokemon-card.com/card-search/details.php/card/49587',
      'https://www.pokemon-card.com/card-search/details.php/card/49588',
      'https://pokecarise.com/category/item/series-m/mp1/',
      'https://pokemimi.com/box/MP1/'
    ];
  } else if (setId === 'MF') {
    set.dataStatus = 'verified_card_list_and_official_images_http_verified';
    set.cardImageSource = 'official_pokemon_card_database_and_tcgjournal_mirror';
    set.cardListSources = [
      'https://www.pokemon-card.com/card-search/details.php/card/50608/regu/all',
      'https://www.pokemon-card.com/card-search/details.php/card/50609/regu/all',
      'https://www.pokemon-card.com/card-search/details.php/card/50610/regu/all',
      'https://www.pokemon-card.com/card-search/details.php/card/50611/regu/all',
      'https://www.pokemon-card.com/card-search/details.php/card/50612/regu/all',
      'https://www.pokemimi.com/box/MF/'
    ];
  }
}
const emptySets = sets.filter(s => s.c.length === 0 && Number(s.t) > 0);
const recentSetIds = new Set(['M7','M1L','M1S','M2','M2a','M3','M4','M5','M6','M6a','MF','MP1','MBD','MBG','MA','MC','SV10','SV11B','SV11W','SV9','SV9a']);
const recentSets = sets.filter(s => recentSetIds.has(s.id));
const missingRecentSets = [...recentSetIds].filter(id => !bySetId.has(id));
const emptyRecentSets = recentSets.filter(s => s.c.length === 0);
if (missingRecentSets.length || emptyRecentSets.length) {
  console.warn('最近シリーズ要確認:', JSON.stringify({missingRecentSets, emptyRecentSets: emptyRecentSets.map(s => s.id)}));
}
const totalCards = sets.reduce((n, s) => n + s.c.length, 0);
const summary = [
  '## ポケモンカードデータ取得結果',
  '',
  '- APIシリーズ一覧: ' + list.length,
  '- グローバルカード一覧: ' + allCards.length,
  '- グローバル一覧から補完: ' + fallbackFilled + 'シリーズ',
  '- 詳細取得成功: ' + sets.length,
  '- 詳細取得失敗: ' + failedSets.length,
  '- 取得できたカード: ' + totalCards,
  '- 公式収録数はあるがカード一覧が空（全期間）: ' + emptySets.length,
  '- 2025〜2026年の主要シリーズ: ' + recentSets.length + '/' + recentSetIds.size,
  '- 2025〜2026年の主要シリーズでカード一覧が空: ' + emptyRecentSets.length,
  '- 2025〜2026年の主要シリーズ一覧に未登録: ' + missingRecentSets.length,
  '',
  '### 2025〜2026年の主要シリーズ確認',
  ...recentSets.map(s => '- ' + s.id + ' — ' + s.n + ': ' + s.c.length + '件'),
  '',
  '### カード一覧が空のシリーズ（旧シリーズ含む）',
  ...emptySets.map(s => '- ' + s.id + ' — ' + s.n + '（公式収録数: ' + s.t + '）'),
  '',
  '### 詳細取得に失敗したシリーズ',
  ...(failedSets.length ? failedSets.map(s => '- ' + s.id + ' — ' + s.name + ': ' + s.error) : ['- なし'])
].join('\n');
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) {
  const { appendFile } = await import('node:fs/promises');
  await appendFile(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
}
// Never replace a previously good master with a partial download.
if (failedSets.length > 0) {
  throw new Error('シリーズ詳細の取得に失敗したため、既存のポケモンデータを上書きしません: ' + failedSets.length + '件');
}
await mkdir('data', { recursive: true });
await writeFile('data/poke.json', JSON.stringify({ sets }));
console.log('cards:', totalCards);
