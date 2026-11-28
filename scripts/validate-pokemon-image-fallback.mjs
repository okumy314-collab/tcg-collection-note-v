import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('data/poke.json', 'utf8'));
const targetIds = [
  'SV9','SV9a','M7','SV10','SV11B','SV11W',
  'M1L','M1S','M2','M2a','M3','M4','M5','M6','MC','MP1','MF','MBD','MBG','MA'
];
const missingSets = targetIds.filter(id => !data.sets.some(set => set.id === id));
if (missingSets.length) throw new Error('Recent Pokémon sets missing from master: ' + missingSets.join(', '));

const pending = [];
const checks = [];
for (const id of targetIds) {
  const set = data.sets.find(item => item.id === id);
  if (!set.c?.length) {
    pending.push(id);
    continue;
  }
  const picks = [...new Map([
    [String(set.c[0][0]), set.c[0]],
    [String(set.c[Math.floor((set.c.length - 1) / 2)][0]), set.c[Math.floor((set.c.length - 1) / 2)]],
    [String(set.c[set.c.length - 1][0]), set.c[set.c.length - 1]]
  ]).values()];
  for (const card of picks) {
    if (card[2]) continue; // Explicit image sources are checked by the dedicated source audit.
    if (!set.r || !card[0]) throw new Error('Missing TCGdex path components: ' + id + '/' + card[0]);
    const series = encodeURIComponent(set.r);
    const setCode = encodeURIComponent(set.id);
    const cardCode = encodeURIComponent(String(card[0]));
    const urls = [
      'https://tcgjournal.de/kartenbilder/ja/' + series + '/' + setCode + '/' + cardCode + '/low.webp',
      'https://tcgjournal.de/kartenbilder/tpc/' + setCode + '/' + cardCode + '/low.webp',
      'https://assets.tcgdex.net/ja/' + series + '/' + setCode + '/' + cardCode + '/low.webp'
    ];
    checks.push({ setId: id, cardId: String(card[0]), name: card[1], urls });
  }
}
checks.push({
  setId: 'MC', cardId: 'WAT', name: '基本水エネルギー',
  urls: ['https://jdnljledkrwsbnttazxv.supabase.co/storage/v1/object/public/tcgnews-media/cards/ja/mc/wat-l.webp']
});
const mf = data.sets.find(set => set.id === 'MF');
const expectedMf = [["PSY","基本超エネルギー","https://www.pokemon-card.com/assets/images/card_images/large/MF/050611_E_KIHONCHIXYOUENERUGI.jpg"],["LIG","基本雷エネルギー","https://www.pokemon-card.com/assets/images/card_images/large/MF/050610_E_KIHONKAMINARIENERUGI.jpg"],["FIR","基本炎エネルギー","https://www.pokemon-card.com/assets/images/card_images/large/MF/050609_E_KIHONHONOOENERUGI.jpg"],["GRA","基本草エネルギー","https://www.pokemon-card.com/assets/images/card_images/large/MF/050608_E_KIHONKUSAENERUGI.jpg"],["DAR","基本悪エネルギー","https://www.pokemon-card.com/assets/images/card_images/large/MF/050612_E_KIHONAKUENERUGI.jpg"],["001","トロピウス","https://tcgjournal.de/kartenbilder/tpc/MF/001/low.webp"],["002","チェリンボ","https://tcgjournal.de/kartenbilder/tpc/MF/002/low.webp"],["003","チェリム","https://tcgjournal.de/kartenbilder/tpc/MF/003/low.webp"],["004","ロコン","https://tcgjournal.de/kartenbilder/tpc/MF/004/low.webp"],["005","キュウコン","https://tcgjournal.de/kartenbilder/tpc/MF/005/low.webp"],["006","ビクティニ","https://tcgjournal.de/kartenbilder/tpc/MF/006/low.webp"],["007","ゼラオラ","https://tcgjournal.de/kartenbilder/tpc/MF/007/low.webp"],["008","エレズン","https://tcgjournal.de/kartenbilder/tpc/MF/008/low.webp"],["009","ストリンダー","https://tcgjournal.de/kartenbilder/tpc/MF/009/low.webp"],["010","ミュウツー","https://tcgjournal.de/kartenbilder/tpc/MF/010/low.webp"],["011","ミュウ","https://tcgjournal.de/kartenbilder/tpc/MF/011/low.webp"],["012","マリル","https://tcgjournal.de/kartenbilder/tpc/MF/012/low.webp"],["013","マリルリ","https://tcgjournal.de/kartenbilder/tpc/MF/013/low.webp"],["014","エーフィex","https://tcgjournal.de/kartenbilder/tpc/MF/014/low.webp"],["015","クレセリア","https://tcgjournal.de/kartenbilder/tpc/MF/015/low.webp"],["016","キュワワー","https://tcgjournal.de/kartenbilder/tpc/MF/016/low.webp"],["017","ブラッキーex","https://tcgjournal.de/kartenbilder/tpc/MF/017/low.webp"],["018","ヤミカラス","https://tcgjournal.de/kartenbilder/tpc/MF/018/low.webp"],["019","ゾロア","https://tcgjournal.de/kartenbilder/tpc/MF/019/low.webp"],["020","ゾロアーク","https://tcgjournal.de/kartenbilder/tpc/MF/020/low.webp"],["021","モノズ","https://tcgjournal.de/kartenbilder/tpc/MF/021/low.webp"],["022","ジヘッド","https://tcgjournal.de/kartenbilder/tpc/MF/022/low.webp"],["023","サザンドラ","https://tcgjournal.de/kartenbilder/tpc/MF/023/low.webp"],["024","ガルーラ","https://tcgjournal.de/kartenbilder/tpc/MF/024/low.webp"],["025","イーブイ","https://tcgjournal.de/kartenbilder/tpc/MF/025/low.webp"],["026","イーブイ","https://tcgjournal.de/kartenbilder/tpc/MF/026/low.webp"],["027","メテノ","https://tcgjournal.de/kartenbilder/tpc/MF/027/low.webp"],["028","きずぐすり","https://tcgjournal.de/kartenbilder/tpc/MF/028/low.webp"],["029","クラッシュハンマー","https://tcgjournal.de/kartenbilder/tpc/MF/029/low.webp"],["030","ハイパーボール","https://tcgjournal.de/kartenbilder/tpc/MF/030/low.webp"],["031","ポケパッド","https://tcgjournal.de/kartenbilder/tpc/MF/031/low.webp"],["032","ポケモンいれかえ","https://tcgjournal.de/kartenbilder/tpc/MF/032/low.webp"],["033","ポケモンキャッチャー","https://tcgjournal.de/kartenbilder/tpc/MF/033/low.webp"],["034","アイリスの闘志","https://tcgjournal.de/kartenbilder/tpc/MF/034/low.webp"],["035","ウエートレス","https://tcgjournal.de/kartenbilder/tpc/MF/035/low.webp"],["036","ガイ","https://tcgjournal.de/kartenbilder/tpc/MF/036/low.webp"],["037","ジャッジマン","https://tcgjournal.de/kartenbilder/tpc/MF/037/low.webp"],["038","タケシのスカウト","https://tcgjournal.de/kartenbilder/tpc/MF/038/low.webp"],["039","ボスの指令","https://tcgjournal.de/kartenbilder/tpc/MF/039/low.webp"],["040","リーリエの決心","https://tcgjournal.de/kartenbilder/tpc/MF/040/low.webp"],["041","ビクティニ","https://tcgjournal.de/kartenbilder/tpc/MF/041/low.webp"],["042","ゼラオラ","https://tcgjournal.de/kartenbilder/tpc/MF/042/low.webp"],["043","エーフィex","https://tcgjournal.de/kartenbilder/tpc/MF/043/low.webp"],["044","ブラッキーex","https://tcgjournal.de/kartenbilder/tpc/MF/044/low.webp"]];
if (!mf || mf.c.length !== expectedMf.length) throw new Error('MF verified card list must contain exactly 49 records');
if (mf.dataStatus !== 'verified_card_list_and_official_images_http_verified' || mf.cardImageSource !== 'official_pokemon_card_database_and_tcgjournal_mirror') throw new Error('MF official image verification status is not current');
for (const [index, [no, name, url]] of expectedMf.entries()) {
  const card = mf.c[index];
  if (!card || String(card[0]) !== no || String(card[1]) !== name || String(card[2]) !== url) {
    throw new Error('MF card identity/image mapping mismatch at ' + no);
  }
  if (!/^https:\/\//.test(url)) throw new Error('MF image URL must use HTTPS: ' + no);
  checks.push({ setId: 'MF', cardId: no, name, urls: [url] });
}
const mp1 = data.sets.find(set => set.id === 'MP1');
const expectedMp1 = [["001","アイアント"],["002","ビリジオン"],["003","ニャオハ"],["004","ニャローテ"],["005","マスカーニャ"],["006","ピカチュウex"],["007","エモンガ"],["008","ワンパチ"],["009","パルスワン"],["010","ズピカ"],["011","ハラバリー"],["012","カビゴン"],["013","きずぐすり"],["014","ハイパーボール"],["015","ポケパッド"],["016","ポケモンいれかえ"],["017","ポケモンキャッチャー"],["018","アイリスの闘志"],["019","インフルエンサーの紹介"],["020","ウエートレス"],["021","ガイ"],["022","ジャッジマン"],["023","リーリエの決心"]];
if (!mp1 || mp1.c.length !== expectedMp1.length) throw new Error('MP1 verified card list must contain exactly 23 records');
if (mp1.dataStatus !== 'verified_card_list_and_official_images_http_verified' || mp1.cardImageSource !== 'official_pokemon_card_database') throw new Error('MP1 official image verification status is not current');
for (const [index, [no, name]] of expectedMp1.entries()) {
  const card = mp1.c[index];
  if (!card || String(card[0]) !== no || String(card[1]) !== name) {
    throw new Error('MP1 card identity/order mismatch at ' + no);
  }
  const officialImage = mp1.c[index][2];
  if (!/^https:\/\/www\.pokemon-card\.com\/assets\/images\/card_images\/large\/M-P\/049\d{3}_[PT]_[A-Z0-9]+\.jpg$/.test(officialImage)) {
    throw new Error('MP1 official card image URL is malformed: ' + no);
  }
  checks.push({ setId: 'MP1', cardId: no, name, urls: [officialImage] });
}
const m7 = data.sets.find(set => set.id === 'M7');
const expectedM7 = [["001","マダツボミ","https://tcgjournal.de/kartenbilder/tpc/M7/001/low.webp"],["002","ウツドン","https://tcgjournal.de/kartenbilder/tpc/M7/002/low.webp"],["003","ウツボット","https://tcgjournal.de/kartenbilder/tpc/M7/003/low.webp"],["004","ヤンヤンマ","https://tcgjournal.de/kartenbilder/tpc/M7/004/low.webp"],["005","メガヤンマ","https://tcgjournal.de/kartenbilder/tpc/M7/005/low.webp"],["006","キモリ","https://tcgjournal.de/kartenbilder/tpc/M7/006/low.webp"],["007","ジュプトル","https://tcgjournal.de/kartenbilder/tpc/M7/007/low.webp"],["008","ジュカインex","https://tcgjournal.de/kartenbilder/tpc/M7/008/low.webp"],["009","カブルモ","https://tcgjournal.de/kartenbilder/tpc/M7/009/low.webp"],["010","チョボマキ","https://tcgjournal.de/kartenbilder/tpc/M7/010/low.webp"],["011","アギルダー","https://tcgjournal.de/kartenbilder/tpc/M7/011/low.webp"],["012","ロコン","https://tcgjournal.de/kartenbilder/tpc/M7/012/low.webp"],["013","キュウコン","https://tcgjournal.de/kartenbilder/tpc/M7/013/low.webp"],["014","ゼニガメ","https://tcgjournal.de/kartenbilder/tpc/M7/014/low.webp"],["015","カメール","https://tcgjournal.de/kartenbilder/tpc/M7/015/low.webp"],["016","カメックス","https://tcgjournal.de/kartenbilder/tpc/M7/016/low.webp"],["017","ウパー","https://tcgjournal.de/kartenbilder/tpc/M7/017/low.webp"],["018","ヌオー","https://tcgjournal.de/kartenbilder/tpc/M7/018/low.webp"],["019","ブイゼル","https://tcgjournal.de/kartenbilder/tpc/M7/019/low.webp"],["020","フローゼルex","https://tcgjournal.de/kartenbilder/tpc/M7/020/low.webp"],["021","フリージオ","https://tcgjournal.de/kartenbilder/tpc/M7/021/low.webp"],["022","オドリドリ","https://tcgjournal.de/kartenbilder/tpc/M7/022/low.webp"],["023","パモ","https://tcgjournal.de/kartenbilder/tpc/M7/023/low.webp"],["024","パモット","https://tcgjournal.de/kartenbilder/tpc/M7/024/low.webp"],["025","パーモット","https://tcgjournal.de/kartenbilder/tpc/M7/025/low.webp"],["026","ネイティ","https://tcgjournal.de/kartenbilder/tpc/M7/026/low.webp"],["027","ネイティオ","https://tcgjournal.de/kartenbilder/tpc/M7/027/low.webp"],["028","アサナン","https://tcgjournal.de/kartenbilder/tpc/M7/028/low.webp"],["029","チャーレム","https://tcgjournal.de/kartenbilder/tpc/M7/029/low.webp"],["030","メガアブソルZex","https://tcgjournal.de/kartenbilder/tpc/M7/030/low.webp"],["031","シンボラーex","https://tcgjournal.de/kartenbilder/tpc/M7/031/low.webp"],["032","メロエッタ","https://tcgjournal.de/kartenbilder/tpc/M7/032/low.webp"],["033","ヤレユータン","https://tcgjournal.de/kartenbilder/tpc/M7/033/low.webp"],["034","ミブリム","https://tcgjournal.de/kartenbilder/tpc/M7/034/low.webp"],["035","テブリム","https://tcgjournal.de/kartenbilder/tpc/M7/035/low.webp"],["036","ブリムオン","https://tcgjournal.de/kartenbilder/tpc/M7/036/low.webp"],["037","ワンリキー","https://tcgjournal.de/kartenbilder/tpc/M7/037/low.webp"],["038","ゴーリキー","https://tcgjournal.de/kartenbilder/tpc/M7/038/low.webp"],["039","カイリキー","https://tcgjournal.de/kartenbilder/tpc/M7/039/low.webp"],["040","カポエラー","https://tcgjournal.de/kartenbilder/tpc/M7/040/low.webp"],["041","ナックラー","https://tcgjournal.de/kartenbilder/tpc/M7/041/low.webp"],["042","ドジョッチ","https://tcgjournal.de/kartenbilder/tpc/M7/042/low.webp"],["043","ナマズン","https://tcgjournal.de/kartenbilder/tpc/M7/043/low.webp"],["044","リオル","https://tcgjournal.de/kartenbilder/tpc/M7/044/low.webp"],["045","ナゲキ","https://tcgjournal.de/kartenbilder/tpc/M7/045/low.webp"],["046","ルチャブル","https://tcgjournal.de/kartenbilder/tpc/M7/046/low.webp"],["047","タイレーツ","https://tcgjournal.de/kartenbilder/tpc/M7/047/low.webp"],["048","ダクマ","https://tcgjournal.de/kartenbilder/tpc/M7/048/low.webp"],["049","いちげきウーラオス","https://tcgjournal.de/kartenbilder/tpc/M7/049/low.webp"],["050","れんげきウーラオス","https://tcgjournal.de/kartenbilder/tpc/M7/050/low.webp"],["051","マーイーカ","https://tcgjournal.de/kartenbilder/tpc/M7/051/low.webp"],["052","カラマネロ","https://tcgjournal.de/kartenbilder/tpc/M7/052/low.webp"],["053","キラーメ","https://tcgjournal.de/kartenbilder/tpc/M7/053/low.webp"],["054","メガキラフロルex","https://tcgjournal.de/kartenbilder/tpc/M7/054/low.webp"],["055","ディンルー","https://tcgjournal.de/kartenbilder/tpc/M7/055/low.webp"],["056","クチート","https://tcgjournal.de/kartenbilder/tpc/M7/056/low.webp"],["057","メガルカリオZex","https://tcgjournal.de/kartenbilder/tpc/M7/057/low.webp"],["058","シュバルゴ","https://tcgjournal.de/kartenbilder/tpc/M7/058/low.webp"],["059","トゲデマルex","https://tcgjournal.de/kartenbilder/tpc/M7/059/low.webp"],["060","ブロロン","https://tcgjournal.de/kartenbilder/tpc/M7/060/low.webp"],["061","ブロロローム","https://tcgjournal.de/kartenbilder/tpc/M7/061/low.webp"],["062","ミミズズ","https://tcgjournal.de/kartenbilder/tpc/M7/062/low.webp"],["063","ビブラーバ","https://tcgjournal.de/kartenbilder/tpc/M7/063/low.webp"],["064","フライゴン","https://tcgjournal.de/kartenbilder/tpc/M7/064/low.webp"],["065","フカマル","https://tcgjournal.de/kartenbilder/tpc/M7/065/low.webp"],["066","ガバイト","https://tcgjournal.de/kartenbilder/tpc/M7/066/low.webp"],["067","メガガブリアスZex","https://tcgjournal.de/kartenbilder/tpc/M7/067/low.webp"],["068","ジジーロン","https://tcgjournal.de/kartenbilder/tpc/M7/068/low.webp"],["069","ニャース","https://tcgjournal.de/kartenbilder/tpc/M7/069/low.webp"],["070","ペルシアン","https://tcgjournal.de/kartenbilder/tpc/M7/070/low.webp"],["071","カクレオン","https://tcgjournal.de/kartenbilder/tpc/M7/071/low.webp"],["072","ゴンベ","https://tcgjournal.de/kartenbilder/tpc/M7/072/low.webp"],["073","レジギガス","https://tcgjournal.de/kartenbilder/tpc/M7/073/low.webp"],["074","きずなのタスキ","https://tcgjournal.de/kartenbilder/tpc/M7/074/low.webp"],["075","コルニの本気","https://tcgjournal.de/kartenbilder/tpc/M7/075/low.webp"],["076","マキシの熱血","https://tcgjournal.de/kartenbilder/tpc/M7/076/low.webp"],["077","レポーター","https://tcgjournal.de/kartenbilder/tpc/M7/077/low.webp"],["078","ファイトアリーナ","https://tcgjournal.de/kartenbilder/tpc/M7/078/low.webp"],["079","マダツボミ AR","https://tcgjournal.de/kartenbilder/tpc/M7/079/low.webp"],["080","キュウコン AR","https://tcgjournal.de/kartenbilder/tpc/M7/080/low.webp"],["081","カメックス AR","https://tcgjournal.de/kartenbilder/tpc/M7/081/low.webp"],["082","ブイゼル AR","https://tcgjournal.de/kartenbilder/tpc/M7/082/low.webp"],["083","ヤレユータン AR","https://tcgjournal.de/kartenbilder/tpc/M7/083/low.webp"],["084","ブリムオン AR","https://tcgjournal.de/kartenbilder/tpc/M7/084/low.webp"],["085","リオル AR","https://tcgjournal.de/kartenbilder/tpc/M7/085/low.webp"],["086","ルチャブル AR","https://tcgjournal.de/kartenbilder/tpc/M7/086/low.webp"],["087","タイレーツ AR","https://tcgjournal.de/kartenbilder/tpc/M7/087/low.webp"],["088","キラーメ AR","https://tcgjournal.de/kartenbilder/tpc/M7/088/low.webp"],["089","ペルシアン AR","https://tcgjournal.de/kartenbilder/tpc/M7/089/low.webp"],["090","レジギガス AR","https://tcgjournal.de/kartenbilder/tpc/M7/090/low.webp"],["091","ジュカインex SR","https://tcgjournal.de/kartenbilder/tpc/M7/091/low.webp"],["092","フローゼルex SR","https://tcgjournal.de/kartenbilder/tpc/M7/092/low.webp"],["093","メガアブソルZex SR","https://tcgjournal.de/kartenbilder/tpc/M7/093/low.webp"],["094","シンボラーex SR","https://tcgjournal.de/kartenbilder/tpc/M7/094/low.webp"],["095","メガキラフロルex SR","https://tcgjournal.de/kartenbilder/tpc/M7/095/low.webp"],["096","メガルカリオZex SR","https://tcgjournal.de/kartenbilder/tpc/M7/096/low.webp"],["097","トゲデマルex SR","https://tcgjournal.de/kartenbilder/tpc/M7/097/low.webp"],["098","メガガブリアスZex SR","https://tcgjournal.de/kartenbilder/tpc/M7/098/low.webp"],["099","ポケギア3.0 SR","https://tcgjournal.de/kartenbilder/tpc/M7/099/low.webp"],["100","きずなのタスキ SR","https://tcgjournal.de/kartenbilder/tpc/M7/100/low.webp"],["101","コルニの本気 SR","https://tcgjournal.de/kartenbilder/tpc/M7/101/low.webp"],["102","マキシの熱血 SR","https://tcgjournal.de/kartenbilder/tpc/M7/102/low.webp"],["103","レポーター SR","https://tcgjournal.de/kartenbilder/tpc/M7/103/low.webp"],["104","ファイトアリーナ SR","https://tcgjournal.de/kartenbilder/tpc/M7/104/low.webp"],["105","テレパス超エネルギー SR","https://tcgjournal.de/kartenbilder/tpc/M7/105/low.webp"],["106","シャドー悪エネルギー SR","https://tcgjournal.de/kartenbilder/tpc/M7/106/low.webp"],["107","マグネット鋼エネルギー SR","https://tcgjournal.de/kartenbilder/tpc/M7/107/low.webp"],["108","メガアブソルZex SAR","https://tcgjournal.de/kartenbilder/tpc/M7/108/low.webp"],["109","シンボラーex SAR","https://tcgjournal.de/kartenbilder/tpc/M7/109/low.webp"],["110","メガルカリオZex SAR","https://tcgjournal.de/kartenbilder/tpc/M7/110/low.webp"],["111","メガガブリアスZex SAR","https://tcgjournal.de/kartenbilder/tpc/M7/111/low.webp"],["112","コルニの本気 SAR","https://tcgjournal.de/kartenbilder/tpc/M7/112/low.webp"],["113","マキシの熱血 SAR","https://tcgjournal.de/kartenbilder/tpc/M7/113/low.webp"],["114","メガルカリオZex MUR","https://tcgjournal.de/kartenbilder/tpc/M7/114/low.webp"]];
if (!m7 || m7.c.length !== 114) throw new Error('M7 verified card list must contain exactly 114 records');
if (m7.dataStatus !== 'verified_card_list_and_image_mirror_http_verified' || m7.cardImageSource !== 'tcgjournal_japanese_card_image_mirror') throw new Error('M7 image verification status is not current');
for (const [index, [no, name, url]] of expectedM7.entries()) {
  const card = m7.c[index];
  if (!card || String(card[0]) !== no || String(card[1]) !== name || String(card[2]) !== url) {
    throw new Error('M7 card identity/image mapping mismatch at ' + no);
  }
  checks.push({ setId: 'M7', cardId: no, name, urls: [url] });
}
console.log('Recent set image fallback checks:', checks.length);
console.log('Recent product card-list pending (metadata only):', pending.join(', ') || 'none');

const results = new Array(checks.length);
let next = 0;
async function worker() {
  while (true) {
    const index = next++;
    if (index >= checks.length) return;
    const item = checks[index];
    const attempts = [];
    for (const url of item.urls) {
      try {
        const response = await fetch(url, {
          headers: { 'User-Agent': 'Mozilla/5.0 TCG Collection Note image validator' },
          redirect: 'follow',
          signal: AbortSignal.timeout(20000)
        });
        const type = (response.headers.get('content-type') || '').toLowerCase();
        const bytes = new Uint8Array(await response.arrayBuffer());
        const ok = response.ok && type.startsWith('image/') && bytes.length > 1000;
        attempts.push({ url, status: response.status, type, bytes: bytes.length, ok });
        if (ok) {
          results[index] = { setId: item.setId, cardId: item.cardId, name: item.name, source: url, ok: true };
          break;
        }
      } catch (error) {
        attempts.push({ url, ok: false, error: error.message });
      }
    }
    if (!results[index]) results[index] = { setId: item.setId, cardId: item.cardId, name: item.name, attempts, ok: false };
  }
}
await Promise.all(Array.from({ length: 8 }, () => worker()));
for (const result of results) console.log(JSON.stringify(result));
const failed = results.filter(result => !result?.ok);
if (failed.length) throw new Error(failed.length + ' recent Pokémon image fallback checks failed');
console.log('PASS recent Pokémon fallback images:', results.length);
