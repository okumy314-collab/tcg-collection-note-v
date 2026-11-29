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
  { id: 'M6a', n: '30th CELEBRATION', r: 'MEGA', t: 176, source: 'https://pooka.app/ja/list/set/cards/ja-m6a/30th%20Celebration' },
  { id: 'M7', n: 'ハドウシーカー', r: 'MEGA', t: 114, source: 'https://www.pokemon-card.com/ex/m7/' },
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
const m7VerifiedCards = [["001","マダツボミ","C"],["002","ウツドン","C"],["003","ウツボット","U"],["004","ヤンヤンマ","C"],["005","メガヤンマ","U"],["006","キモリ","C"],["007","ジュプトル","C"],["008","ジュカインex","RR"],["009","カブルモ","C"],["010","チョボマキ","C"],["011","アギルダー","U"],["012","ロコン","C"],["013","キュウコン","U"],["014","ゼニガメ","C"],["015","カメール","C"],["016","カメックス","R"],["017","ウパー","C"],["018","ヌオー","U"],["019","ブイゼル","C"],["020","フローゼルex","RR"],["021","フリージオ","C"],["022","オドリドリ","C"],["023","パモ","C"],["024","パモット","C"],["025","パーモット","R"],["026","ネイティ","C"],["027","ネイティオ","U"],["028","アサナン","C"],["029","チャーレム","U"],["030","メガアブソルZex","RR"],["031","シンボラーex","RR"],["032","メロエッタ","C"],["033","ヤレユータン","R"],["034","ミブリム","C"],["035","テブリム","C"],["036","ブリムオン","U"],["037","ワンリキー","C"],["038","ゴーリキー","C"],["039","カイリキー","U"],["040","カポエラー","C"],["041","ナックラー","C"],["042","ドジョッチ","C"],["043","ナマズン","U"],["044","リオル","C"],["045","ナゲキ","C"],["046","ルチャブル","U"],["047","タイレーツ","U"],["048","ダクマ","C"],["049","いちげきウーラオス","R"],["050","れんげきウーラオス","R"],["051","マーイーカ","C"],["052","カラマネロ","U"],["053","キラーメ","C"],["054","メガキラフロルex","RR"],["055","ディンルー","R"],["056","クチート","U"],["057","メガルカリオZex","RR"],["058","シュバルゴ","U"],["059","トゲデマルex","RR"],["060","ブロロン","C"],["061","ブロロローム","R"],["062","ミミズズ","C"],["063","ビブラーバ","C"],["064","フライゴン","U"],["065","フカマル","C"],["066","ガバイト","C"],["067","メガガブリアスZex","RR"],["068","ジジーロン","U"],["069","ニャース","C"],["070","ペルシアン","U"],["071","カクレオン","U"],["072","ゴンベ","C"],["073","レジギガス","R"],["074","きずなのタスキ","U"],["075","コルニの本気","U"],["076","マキシの熱血","U"],["077","レポーター","U"],["078","ファイトアリーナ","U"],["113","マキシの熱血","SAR"]];
const m7BaseSet = sets.find(s => s.id === 'M7');
if (m7BaseSet) {
  const mergedM7 = new Map((m7BaseSet.c || []).map(card => [String(card[0]), card]));
  for (const [localId, name, rarity] of m7VerifiedCards) {
    const current = mergedM7.get(localId);
    if (current) {
      if (String(current[1]) === name) mergedM7.set(localId, [current[0], current[1], current[2] || rarity]);
    } else {
      mergedM7.set(localId, [localId, name, rarity]);
    }
  }
  m7BaseSet.c = [...mergedM7.values()].sort((a, b) => String(a[0]).localeCompare(String(b[0]), undefined, { numeric: true }));
  m7BaseSet.dataStatus = '79_verified_card_names_and_rarities_imported_image_verification_pending';
  m7BaseSet.cardListSource = 'https://samuraiswordtokyojp.com/pages/m7-card-list';
  console.log('M7 verified checklist merged:', m7BaseSet.c.length);
}
const m7SecretCards = [["079","マダツボミ","AR"],["080","キュウコン","AR"],["081","カメックス","AR"],["082","ブイゼル","AR"],["083","ヤレユータン","AR"],["084","ブリムオン","AR"],["085","リオル","AR"],["086","ルチャブル","AR"],["087","タイレーツ","AR"],["088","キラーメ","AR"],["089","ペルシアン","AR"],["090","レジギガス","AR"],["091","ジュカインex","SR"],["092","フローゼルex","SR"],["093","メガアブソルZex","SR"],["094","シンボラーex","SR"],["095","メガキラフロルex","SR"],["096","メガルカリオZex","SR"],["097","トゲデマルex","SR"],["098","メガガブリアスZex","SR"],["099","ポケギア3.0","SR"],["100","きずなのタスキ","SR"],["101","コルニの本気","SR"],["102","マキシの熱血","SR"],["103","レポーター","SR"],["104","ファイトアリーナ","SR"],["105","超エネルギー","SR"],["106","悪エネルギー","SR"],["107","鋼エネルギー","SR"],["108","メガアブソルZex","SAR"],["109","シンボラーex","SAR"],["110","メガルカリオZex","SAR"],["111","メガガブリアスZex","SAR"],["112","コルニの本気","SAR"],["114","メガルカリオZex","MUR"]];
const m7Set = sets.find(s => s.id === 'M7');
if (m7Set) {
  const mergedM7 = new Map((m7Set.c || []).map(card => [String(card[0]), card]));
  for (const [localId, name, rarity] of m7SecretCards) {
    const current = mergedM7.get(localId);
    if (current && String(current[1]) !== name) throw new Error('M7 card name conflict at ' + localId);
    mergedM7.set(localId, [localId, name, current?.[2] || rarity]);
  }
  m7Set.c = [...mergedM7.values()].sort((a, b) => String(a[0]).localeCompare(String(b[0]), undefined, { numeric: true }));
  if (m7Set.c.length !== 114 || new Set(m7Set.c.map(card => String(card[0]))).size !== 114) {
    throw new Error('M7 checklist must contain exactly 114 unique cards: ' + m7Set.c.length);
  }
  const m7OfficialImages = {
    '059': 'https://www.pokemon-card.com/assets/images/card_images/large/M7/050914_P_TOGEDEMARUIEKKUSU.jpg',
    '060': 'https://www.pokemon-card.com/assets/images/card_images/large/M7/050915_P_BURORON.jpg',
    '062': 'https://www.pokemon-card.com/assets/images/card_images/large/M7/050917_P_MIMIZUZU.jpg',
    '063': 'https://www.pokemon-card.com/assets/images/card_images/large/M7/050918_P_BIBURABA.jpg',
    '064': 'https://www.pokemon-card.com/assets/images/card_images/large/M7/050919_P_FURAIGON.jpg',
    '069': 'https://www.pokemon-card.com/assets/images/card_images/large/M7/050924_P_NIXYASU.jpg',
    '070': 'https://www.pokemon-card.com/assets/images/card_images/large/M7/050925_P_PERUSHIAN.jpg',
    '071': 'https://www.pokemon-card.com/assets/images/card_images/large/M7/050926_P_KAKUREON.jpg',
    '074': 'https://www.pokemon-card.com/assets/images/card_images/large/M7/050929_T_KIZUNANOTASUKI.jpg',
    '077': 'https://www.pokemon-card.com/assets/images/card_images/large/M7/050932_T_REPOTA.jpg',
    '078': 'https://www.pokemon-card.com/assets/images/card_images/large/M7/050933_T_FUAITOARINA.jpg',
    '013': 'https://www.pokemon-card.com/ex/m7/assets/images/card/m7-013-gpz4x.webp',
    '020': 'https://www.pokemon-card.com/ex/m7/assets/images/card/m7-020-ubnz7.webp',
    '030': 'https://www.pokemon-card.com/ex/m7/assets/images/modal_card_be3fz.webp',
    '031': 'https://www.pokemon-card.com/ex/m7/assets/images/card/m7-031-ukyke.webp',
    '046': 'https://www.pokemon-card.com/ex/m7/assets/images/card/m7-046-xtxsx.webp',
    '048': 'https://www.pokemon-card.com/ex/m7/assets/images/card/m7-048-i8zz7.webp',
    '049': 'https://www.pokemon-card.com/ex/m7/assets/images/card/m7-049-pk5dw.webp',
    '050': 'https://www.pokemon-card.com/ex/m7/assets/images/card/m7-050-zbsr3.webp',
    '057': 'https://www.pokemon-card.com/ex/m7/assets/images/modal_card_bhdzs.webp',
    '061': 'https://www.pokemon-card.com/ex/m7/assets/images/card/m7-061-npdfz.webp',
    '067': 'https://www.pokemon-card.com/ex/m7/assets/images/modal_card_h8s4g.webp',
    '068': 'https://www.pokemon-card.com/ex/m7/assets/images/card/m7-068-k588g.webp',
    '075': 'https://www.pokemon-card.com/assets/images/card_images/large/M7/050930_T_KORUNINOHONKI.jpg',
    '076': 'https://www.pokemon-card.com/assets/images/card_images/large/M7/050931_T_MAKISHINONEKKETSU.jpg',
    '113': 'https://www.pokemon-card.com/ex/m7/assets/images/illust_m7_113_m01h7.webp'
  };
  for (const card of m7Set.c) {
    const officialImage = m7OfficialImages[String(card[0]).padStart(3, '0')];
    if (officialImage) card[3] = officialImage;
  }
  m7Set.t = 114;
  const m7MappedImageCount = m7Set.c.filter(card => Boolean(card[3])).length;
  m7Set.dataStatus = `114_card_names_and_rarities_verified_${m7MappedImageCount}_official_images_mapped_${114 - m7MappedImageCount}_pending`;
  m7Set.cardListSource = 'https://www.pokeca-info.com/hadou-seeker-cardlist/';
  console.log('M7 complete checklist verified:', m7Set.c.length);
}
const m6a = sets.find(s => s.id === 'M6a');
if (m6a && m6a.c.length === 0) {
  m6a.c = m6aCardNames.map((name, i) => [String(i + 1).padStart(3, '0'), name]);
  m6a.dataStatus = 'card_names_imported_needs_image_and_official_crosscheck';
  console.log('imported M6a card names:', m6a.c.length);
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
const emptySets = sets.filter(s => s.c.length === 0 && Number(s.t) > 0);
const recentSetIds = new Set(['M1L','M1S','M2','M2a','M3','M4','M5','M6','M6a','M7','MF','MP1','MBD','MBG','MA','MC','SV10','SV11B','SV11W','SV9','SV9a']);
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
