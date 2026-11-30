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
  MBD: [["001","ブルー",""],["002","グランブル",""],["003","クレセリア",""],["004","メロエッタ",""],["005","メガディアンシーex","","RR"],["006","ミミッキュ",""],["007","マホミル",""],["008","マホイップ",""],["009","シャリタツ",""],["010","なかよしポフィン",""],["011","ハイパーボール",""],["012","ポケモンいれかえ",""],["013","メガシグナル",""],["014","夜のタンカ",""],["015","ワンダーパッチ",""],["016","ヒーローマント",""],["017","ふうせん",""],["018","アイリスの闘志",""],["019","ボスの指令",""],["020","リーリエの決心",""],["021","ミステリーガーデン",""],["022","メロエッタ","","AR"]],
  MBG: [["001","ゴース",""],["002","ゴースト",""],["003","メガゲンガーex","","RR"],["004","ヤミカラス",""],["005","ドンカラス",""],["006","ヤミラミ",""],["007","アブソル",""],["008","ムゲンダイナ",""],["009","シャリタツ",""],["010","なかよしポフィン",""],["011","ハイパーボール",""],["012","ふしぎなアメ",""],["013","プライムキャッチャー",""],["014","ポケモンいれかえ",""],["015","メガシグナル",""],["016","夜のタンカ",""],["017","パンクメット",""],["018","ふうせん",""],["019","アイリスの闘志",""],["020","ボスの指令",""],["021","リーリエの決心",""],["022","ゴースト","","AR"]],
  MA: [["001","シェイミ",""],["002","ミュウex",""],["003","キチキギスex",""],["004","シャリタツ",""],["005","ポッポ",""],["006","ピジョン",""],["007","ピジョットex",""],["008","ホーホー",""],["009","ヨルノズク",""],["010","イキリンコex",""],["011","アンフェアスタンプ",""],["012","エネルギーつけかえ",""],["013","エレキジェネレーター",""],["014","カウンターキャッチャー",""],["015","すごいつりざお",""],["016","大地の器",""],["017","ツールスクラッパー",""],["018","なかよしポフィン",""],["019","ネストボール",""],["020","ハイパーボール",""],["021","ふしぎなアメ",""],["022","プライムキャッチャー",""],["023","ポケモンいれかえ",""],["024","むしとりセット",""],["025","メガシグナル",""],["026","夜のタンカ",""],["027","カウンターゲイン",""],["028","ガチガチバンド",""],["029","ヒーローマント",""],["030","ふうせん",""],["031","マキシマムベルト",""],["032","勇気のおまもり",""],["033","ワザマシン エヴォリューション",""],["034","ワザマシン デヴォリューション",""],["035","スグリ",""],["036","ナンジャモ",""],["037","博士の研究",""],["038","ペパー",""],["039","ボスの指令",""],["040","ミツルの思いやり",""],["041","リーリエの決心",""],["042","イグニッションエネルギー",""],["043","プリズムエネルギー",""]],
  M7: [["001","マダツボミ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-bellsprout.jpg","C"],["002","ウツドン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-weepinbell.jpg","C"],["003","ウツボット","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-victreebel.jpg","U"],["004","ヤンヤンマ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-yanma.jpg","C"],["005","メガヤンマ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-yanmega.jpg","U"],["006","キモリ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-treecko.jpg","C"],["007","ジュプトル","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-grovyle.jpg","C"],["008","ジュカインex","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-sceptile-ex.jpg","RR"],["009","カブルモ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-karrablast.jpg","C"],["010","チョボマキ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-shelmet.jpg","C"],["011","アギルダー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-accelgor.jpg","U"],["012","ロコン","https://www.pokemon-card.com/assets/images/card_images/large/M7/050867_P_ROKON.jpg","C"],["013","キュウコン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-ninetales.png","U"],["014","ゼニガメ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-squirtle.jpg","C"],["015","カメール","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-wartortle.jpg","C"],["016","カメックス","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-blastoise.jpg","R"],["017","ウパー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-upah-215x300.jpg","C"],["018","ヌオー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-nuoh-215x300.jpg","U"],["019","ブイゼル","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-buizel-215x300.jpg","C"],["020","フローゼルex","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-floatzel-ex-215x300.jpg","RR"],["021","フリージオ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-cryogonal.jpg","C"],["022","オドリドリ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-oricorio.jpg","C"],["023","パモ","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-7-215x300.png","C"],["024","パモット","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-6-215x300.png","C"],["025","パーモット","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-5-215x300.png","R"],["026","ネイティ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-natu.jpg","C"],["027","ネイティオ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-xatu.jpg","U"],["028","アサナン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-asanan-215x300.jpg","C"],["029","チャーレム","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-charem-215x300.jpg","U"],["030","メガアブソルZex","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-1-215x300.png","RR"],["031","シンボラーex","https://www.pokeca-info.com/wp-content/uploads/2026/08/%E3%82%B7%E3%83%B3%E3%83%9C%E3%83%A9%E3%83%BC-216x300.jpg","RR"],["032","メロエッタ","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-11-215x300.png","C"],["033","ヤレユータン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-oranguru.jpg","R"],["034","ミブリム","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-hatenna.jpg","C"],["035","テブリム","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-hattrem.jpg","C"],["036","ブリムオン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-hatterene.jpg","U"],["037","ワンリキー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-wanriky-215x300.jpg","C"],["038","ゴーリキー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-goriky-215x300.jpg","C"],["039","カイリキー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-kairiky-215x300.jpg","U"],["040","カポエラー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-kapoerer-215x300.jpg","C"],["041","ナックラー","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-10-215x300.png","C"],["042","ドジョッチ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-barboach.jpg","C"],["043","ナマズン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-whiscash.jpg","U"],["044","リオル","https://www.pokeca-info.com/wp-content/uploads/2026/08/%E3%83%AA%E3%82%AA%E3%83%AB-217x300.jpg","C"],["045","ナゲキ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-nageki-215x300.jpg","C"],["046","ルチャブル","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-rucha-215x300.jpg","U"],["047","タイレーツ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-falinks.jpg","U"],["048","ダクマ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-kubfu.png","C"],["049","いちげきウーラオス","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-ichigeki-urshifu.png","R"],["050","れんげきウーラオス","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-rengeki-urshifu.png","R"],["051","マーイーカ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-inkay.jpg","C"],["052","カラマネロ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-malamar.jpg","U"],["053","キラーメ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-glimmet.jpg","C"],["054","メガキラフロルex","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-mega-glimmora-ex.jpg","RR"],["055","ディンルー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-ting-lu.jpg","R"],["056","クチート","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-13-215x300.png","U"],["057","メガルカリオZex","https://www.pokemon-card.com/assets/images/card_images/large/M7/050912_P_MRUKARIOZETTOIEKKUSU.jpg","RR"],["058","シュバルゴ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-escavalier.jpg","U"],["059","トゲデマルex","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-togedemaru-ex.jpg","RR"],["060","ブロロン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-bulolon-215x300.jpg","C"],["061","ブロロローム","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-14-215x300.png","R"],["062","ミミズズ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-orthworm.jpg","C"],["063","ビブラーバ","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-9-215x300.png","C"],["064","フライゴン","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-8-215x300.png","U"],["065","フカマル","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-4-215x300.png","C"],["066","ガバイト","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-3-215x300.png","C"],["067","メガガブリアスZex","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-215x300.png","RR"],["068","ジジーロン","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-12-215x300.png","U"],["069","ニャース","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-meowth.png","C"],["070","ペルシアン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-persian.png","U"],["071","カクレオン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-kecleon.png","U"],["072","ゴンベ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-munchlax.jpg","C"],["073","レジギガス","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-regigigas.jpg","R"],["074","きずなのタスキ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-kizuna-tasuki.jpg","U"],["075","コルニの本気","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-korrina-215x300.jpg","U"],["076","マキシの熱血","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-maxie-215x300.jpg","U"],["077","レポーター","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-reporter.jpg","U"],["078","ファイトアリーナ","https://www.pokemon-card.com/assets/images/card_images/large/M7/050933_T_FUAITOARINA.jpg","U"],["079","マダツボミ","https://img.charpullscdn.com/cards/pokemon-m7_ja-79/large.png.webp","AR"],["080","キュウコン","https://img.charpullscdn.com/cards/pokemon-m7_ja-80/large.png.webp","AR"],["081","カメックス","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-081.webp","AR"],["082","ブイゼル","","AR"],["083","ヤレユータン","","AR"],["084","ブリムオン","","AR"],["085","リオル","","AR"],["086","ルチャブル","","AR"],["087","タイレーツ","","AR"],["088","キラーメ","","AR"],["089","ペルシアン","","AR"],["090","レジギガス","","AR"],["091","ジュカインex","","SR"],["092","フローゼルex","","SR"],["093","メガアブソルZex","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-093.webp","SR"],["094","シンボラーex","","SR"],["095","メガキラフロルex","","SR"],["096","メガルカリオZex","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-096.webp","SR"],["097","トゲデマルex","","SR"],["098","メガガブリアスZex","","SR"],["099","ポケギア3.0","","SR"],["100","きずなのタスキ","","SR"],["101","コルニの本気","","SR"],["102","マキシの熱血","","SR"],["103","レポーター","","SR"],["104","ファイトアリーナ","","SR"],["105","超エネルギー","","SR"],["106","悪エネルギー","","SR"],["107","鋼エネルギー","","SR"],["108","メガアブソルZex","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-108.webp","SAR"],["109","シンボラーex","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-109.webp","SAR"],["110","メガルカリオZex","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-110.webp","SAR"],["111","メガガブリアスZex","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-111.webp","SAR"],["112","コルニの本気","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-112.webp","SAR"],["113","マキシの熱血","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-113.webp","SAR"],["114","メガルカリオZex","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-114.webp","MUR"]],
  MP1: [["001","アイアント","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049587_P_AIANTO.jpg"],["002","ビリジオン","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049588_P_BIRIJION.jpg"],["003","ニャオハ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049589_P_NIXYAOHA.jpg"],["004","ニャローテ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049590_P_NIXYAROTE.jpg"],["005","マスカーニャ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049591_P_MASUKANIXYA.jpg"],["006","ピカチュウex","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049592_P_PIKACHIXYUUEX.jpg"],["007","エモンガ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049593_P_EMONGA.jpg"],["008","ワンパチ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049594_P_WANPACHI.jpg"],["009","パルスワン","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049595_P_PARUSUWAN.jpg"],["010","ズピカ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049596_P_ZUPIKA.jpg"],["011","ハラバリー","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049597_P_HARABARI.jpg"],["012","カビゴン","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049598_P_KABIGON.jpg"],["013","きずぐすり","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049599_T_KIZUGUSURI.jpg"],["014","ハイパーボール","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049600_T_HAIPABORU.jpg"],["015","ポケパッド","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049601_T_POKEPADDO.jpg"],["016","ポケモンいれかえ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049602_T_POKEMONIREKAE.jpg"],["017","ポケモンキャッチャー","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049603_T_POKEMONKIXYATCHIXYA.jpg"],["018","アイリスの闘志","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049604_T_AIRISUNOTOUSHI.jpg"],["019","インフルエンサーの紹介","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049605_T_INFURUENSANOSHIXYOUKAI.jpg"],["020","ウエートレス","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049606_T_UETORESU.jpg"],["021","ガイ","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049607_T_GAI.jpg"],["022","ジャッジマン","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049608_T_JIXYAJJIMAN.jpg"],["023","リーリエの決心","https://www.pokemon-card.com/assets/images/card_images/large/M-P/049609_T_RIRIENOKESSHIN.jpg"]],
  MF: [["PSY","基本超エネルギー","https://www.pokemon-card.com/assets/images/card_images/large/MF/050611_E_KIHONCHIXYOUENERUGI.jpg"],["LIG","基本雷エネルギー","https://www.pokemon-card.com/assets/images/card_images/large/MF/050610_E_KIHONKAMINARIENERUGI.jpg"],["FIR","基本炎エネルギー","https://www.pokemon-card.com/assets/images/card_images/large/MF/050609_E_KIHONHONOOENERUGI.jpg"],["GRA","基本草エネルギー","https://www.pokemon-card.com/assets/images/card_images/large/MF/050608_E_KIHONKUSAENERUGI.jpg"],["DAR","基本悪エネルギー","https://www.pokemon-card.com/assets/images/card_images/large/MF/050612_E_KIHONAKUENERUGI.jpg"],["001","トロピウス","https://tcgjournal.de/kartenbilder/tpc/MF/001/low.webp"],["002","チェリンボ","https://tcgjournal.de/kartenbilder/tpc/MF/002/low.webp"],["003","チェリム","https://tcgjournal.de/kartenbilder/tpc/MF/003/low.webp"],["004","ロコン","https://tcgjournal.de/kartenbilder/tpc/MF/004/low.webp"],["005","キュウコン","https://tcgjournal.de/kartenbilder/tpc/MF/005/low.webp"],["006","ビクティニ","https://tcgjournal.de/kartenbilder/tpc/MF/006/low.webp"],["007","ゼラオラ","https://tcgjournal.de/kartenbilder/tpc/MF/007/low.webp"],["008","エレズン","https://tcgjournal.de/kartenbilder/tpc/MF/008/low.webp"],["009","ストリンダー","https://tcgjournal.de/kartenbilder/tpc/MF/009/low.webp"],["010","ミュウツー","https://tcgjournal.de/kartenbilder/tpc/MF/010/low.webp"],["011","ミュウ","https://tcgjournal.de/kartenbilder/tpc/MF/011/low.webp"],["012","マリル","https://tcgjournal.de/kartenbilder/tpc/MF/012/low.webp"],["013","マリルリ","https://tcgjournal.de/kartenbilder/tpc/MF/013/low.webp"],["014","エーフィex","https://tcgjournal.de/kartenbilder/tpc/MF/014/low.webp"],["015","クレセリア","https://tcgjournal.de/kartenbilder/tpc/MF/015/low.webp"],["016","キュワワー","https://tcgjournal.de/kartenbilder/tpc/MF/016/low.webp"],["017","ブラッキーex","https://tcgjournal.de/kartenbilder/tpc/MF/017/low.webp"],["018","ヤミカラス","https://tcgjournal.de/kartenbilder/tpc/MF/018/low.webp"],["019","ゾロア","https://tcgjournal.de/kartenbilder/tpc/MF/019/low.webp"],["020","ゾロアーク","https://tcgjournal.de/kartenbilder/tpc/MF/020/low.webp"],["021","モノズ","https://tcgjournal.de/kartenbilder/tpc/MF/021/low.webp"],["022","ジヘッド","https://tcgjournal.de/kartenbilder/tpc/MF/022/low.webp"],["023","サザンドラ","https://tcgjournal.de/kartenbilder/tpc/MF/023/low.webp"],["024","ガルーラ","https://tcgjournal.de/kartenbilder/tpc/MF/024/low.webp"],["025","イーブイ","https://tcgjournal.de/kartenbilder/tpc/MF/025/low.webp"],["026","イーブイ","https://tcgjournal.de/kartenbilder/tpc/MF/026/low.webp"],["027","メテノ","https://tcgjournal.de/kartenbilder/tpc/MF/027/low.webp"],["028","きずぐすり","https://tcgjournal.de/kartenbilder/tpc/MF/028/low.webp"],["029","クラッシュハンマー","https://tcgjournal.de/kartenbilder/tpc/MF/029/low.webp"],["030","ハイパーボール","https://tcgjournal.de/kartenbilder/tpc/MF/030/low.webp"],["031","ポケパッド","https://tcgjournal.de/kartenbilder/tpc/MF/031/low.webp"],["032","ポケモンいれかえ","https://tcgjournal.de/kartenbilder/tpc/MF/032/low.webp"],["033","ポケモンキャッチャー","https://tcgjournal.de/kartenbilder/tpc/MF/033/low.webp"],["034","アイリスの闘志","https://tcgjournal.de/kartenbilder/tpc/MF/034/low.webp"],["035","ウエートレス","https://tcgjournal.de/kartenbilder/tpc/MF/035/low.webp"],["036","ガイ","https://tcgjournal.de/kartenbilder/tpc/MF/036/low.webp"],["037","ジャッジマン","https://tcgjournal.de/kartenbilder/tpc/MF/037/low.webp"],["038","タケシのスカウト","https://tcgjournal.de/kartenbilder/tpc/MF/038/low.webp"],["039","ボスの指令","https://tcgjournal.de/kartenbilder/tpc/MF/039/low.webp"],["040","リーリエの決心","https://tcgjournal.de/kartenbilder/tpc/MF/040/low.webp"],["041","ビクティニ","https://tcgjournal.de/kartenbilder/tpc/MF/041/low.webp"],["042","ゼラオラ","https://tcgjournal.de/kartenbilder/tpc/MF/042/low.webp"],["043","エーフィex","https://tcgjournal.de/kartenbilder/tpc/MF/043/low.webp"],["044","ブラッキーex","https://tcgjournal.de/kartenbilder/tpc/MF/044/low.webp"]]
};
for (const [setId, rows] of Object.entries(verifiedManualCardLists)) {
  const set = sets.find(item => item.id === setId);
  if (!set) throw new Error('Manual verified recent set is missing: ' + setId);
  const imageRows = rows.map(([no, name, imageUrl, rarity]) => rarity ? [no, name, imageUrl, rarity] : [no, name, imageUrl]);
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
  if (setId === 'MBD') {
    set.dataStatus = 'verified_card_identities_image_sources_pending';
    set.rarityStatus = 'partial_verified';
    set.cardImageSource = 'pending_exact_card_image_audit';
    set.cardListSources = ['https://www.pokemimi.com/box/MBD/', 'https://www.enndalgames2.com/product-list/1112', 'https://oripedia.com/set-pokemon-mbd/'];
  } else if (setId === 'MBG') {
    set.dataStatus = 'verified_card_identities_image_sources_pending';
    set.rarityStatus = 'partial_verified';
    set.cardImageSource = 'pending_exact_card_image_audit';
    set.cardListSources = ['https://oripedia.com/set-pokemon-mbg/', 'https://tcg-portal.jp/pokemon/releases/mbg'];
  } else if (setId === 'MA') {
    set.dataStatus = 'verified_card_identities_image_sources_pending';
    set.rarityStatus = 'unverified';
    set.cardImageSource = 'pending_exact_card_image_audit';
    set.cardListSources = ['https://www.pokecanavi.jp/sets/MA', 'https://www.pooka.app/ja/list/set/cards/ja-ma/MEGA%20Premium%20Trainer%20Box', 'https://www.fullahead-osaka.com/shopbrand/pk-ma'];
  } else if (setId === 'M7') {
    set.dataStatus = 'verified_114_card_identities_rarities_90_images';
    set.cardImageSource = 'pokeca_info_78_base_images_plus_charpulls_079_080_plus_pokeca_yuyu_081_093_096_108_109_110_111_112_113_114';
    set.cardListSources = ['https://www.pokemon-card.com/ex/m7/index.html', 'https://www.pokeca-info.com/hadou-seeker-cardlist/', 'https://app.charpullscdn.com/cards/pokemon-m7_ja-79', 'https://app.charpullscdn.com/cards/pokemon-m7_ja-80', 'https://pokeca.jp/card/m7-081/', 'https://pokeca.jp/card/m7-093/', 'https://pokeca.jp/card/m7-096/', 'https://pokeca.jp/card/m7-108/', 'https://pokeca.jp/card/m7-109/', 'https://pokeca.jp/card/m7-110/', 'https://pokeca.jp/card/m7-111/', 'https://pokeca.jp/card/m7-112/', 'https://pokeca.jp/card/m7-113/', 'https://pokeca.jp/card/m7-114/'];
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
