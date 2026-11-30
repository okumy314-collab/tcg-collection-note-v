import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('data/poke.json', 'utf8'));
const targetIds = [
  'SV9','SV9a','SV10','SV11B','SV11W',
  'M1L','M1S','M2','M2a','M3','M4','M5','M6','MC','MP1','MF','MBD','MBG','MA'
];
const missingSets = targetIds.filter(id => !data.sets.some(set => set.id === id));
if (missingSets.length) throw new Error('Recent Pokémon sets missing from master: ' + missingSets.join(', '));

const pending = [];
const checks = [];
for (const id of targetIds) {
  const set = data.sets.find(item => item.id === id);
  if (!set.c?.length || set.dataStatus === 'verified_card_identities_image_sources_pending') {
    // These recent products have verified identities but no reviewed image sources yet.
    // Keep them visible in the pending report; do not invent TCGdex fallback URLs for deck-only products.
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
// M7 master list includes rarity as a separate field; never encode it into the display name.
const expectedM7 = [["001","マダツボミ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-bellsprout.jpg","C"],["002","ウツドン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-weepinbell.jpg","C"],["003","ウツボット","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-victreebel.jpg","U"],["004","ヤンヤンマ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-yanma.jpg","C"],["005","メガヤンマ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-yanmega.jpg","U"],["006","キモリ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-treecko.jpg","C"],["007","ジュプトル","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-grovyle.jpg","C"],["008","ジュカインex","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-sceptile-ex.jpg","RR"],["009","カブルモ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-karrablast.jpg","C"],["010","チョボマキ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-shelmet.jpg","C"],["011","アギルダー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-accelgor.jpg","U"],["012","ロコン","https://www.pokemon-card.com/assets/images/card_images/large/M7/050867_P_ROKON.jpg","C"],["013","キュウコン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-ninetales.png","U"],["014","ゼニガメ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-squirtle.jpg","C"],["015","カメール","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-wartortle.jpg","C"],["016","カメックス","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-blastoise.jpg","R"],["017","ウパー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-upah-215x300.jpg","C"],["018","ヌオー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-nuoh-215x300.jpg","U"],["019","ブイゼル","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-buizel-215x300.jpg","C"],["020","フローゼルex","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-floatzel-ex-215x300.jpg","RR"],["021","フリージオ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-cryogonal.jpg","C"],["022","オドリドリ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-oricorio.jpg","C"],["023","パモ","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-7-215x300.png","C"],["024","パモット","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-6-215x300.png","C"],["025","パーモット","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-5-215x300.png","R"],["026","ネイティ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-natu.jpg","C"],["027","ネイティオ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-xatu.jpg","U"],["028","アサナン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-asanan-215x300.jpg","C"],["029","チャーレム","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-charem-215x300.jpg","U"],["030","メガアブソルZex","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-1-215x300.png","RR"],["031","シンボラーex","https://www.pokeca-info.com/wp-content/uploads/2026/08/%E3%82%B7%E3%83%B3%E3%83%9C%E3%83%A9%E3%83%BC-216x300.jpg","RR"],["032","メロエッタ","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-11-215x300.png","C"],["033","ヤレユータン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-oranguru.jpg","R"],["034","ミブリム","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-hatenna.jpg","C"],["035","テブリム","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-hattrem.jpg","C"],["036","ブリムオン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-hatterene.jpg","U"],["037","ワンリキー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-wanriky-215x300.jpg","C"],["038","ゴーリキー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-goriky-215x300.jpg","C"],["039","カイリキー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-kairiky-215x300.jpg","U"],["040","カポエラー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-kapoerer-215x300.jpg","C"],["041","ナックラー","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-10-215x300.png","C"],["042","ドジョッチ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-barboach.jpg","C"],["043","ナマズン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-whiscash.jpg","U"],["044","リオル","https://www.pokeca-info.com/wp-content/uploads/2026/08/%E3%83%AA%E3%82%AA%E3%83%AB-217x300.jpg","C"],["045","ナゲキ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-nageki-215x300.jpg","C"],["046","ルチャブル","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-rucha-215x300.jpg","U"],["047","タイレーツ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-falinks.jpg","U"],["048","ダクマ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-kubfu.png","C"],["049","いちげきウーラオス","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-ichigeki-urshifu.png","R"],["050","れんげきウーラオス","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-rengeki-urshifu.png","R"],["051","マーイーカ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-inkay.jpg","C"],["052","カラマネロ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-malamar.jpg","U"],["053","キラーメ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-glimmet.jpg","C"],["054","メガキラフロルex","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-mega-glimmora-ex.jpg","RR"],["055","ディンルー","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-ting-lu.jpg","R"],["056","クチート","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-13-215x300.png","U"],["057","メガルカリオZex","https://www.pokemon-card.com/assets/images/card_images/large/M7/050912_P_MRUKARIOZETTOIEKKUSU.jpg","RR"],["058","シュバルゴ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-escavalier.jpg","U"],["059","トゲデマルex","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-togedemaru-ex.jpg","RR"],["060","ブロロン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-bulolon-215x300.jpg","C"],["061","ブロロローム","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-14-215x300.png","R"],["062","ミミズズ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-orthworm.jpg","C"],["063","ビブラーバ","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-9-215x300.png","C"],["064","フライゴン","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-8-215x300.png","U"],["065","フカマル","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-4-215x300.png","C"],["066","ガバイト","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-3-215x300.png","C"],["067","メガガブリアスZex","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-215x300.png","RR"],["068","ジジーロン","https://www.pokeca-info.com/wp-content/uploads/2026/10/image-12-215x300.png","U"],["069","ニャース","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-meowth.png","C"],["070","ペルシアン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-persian.png","U"],["071","カクレオン","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-kecleon.png","U"],["072","ゴンベ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-munchlax.jpg","C"],["073","レジギガス","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-regigigas.jpg","R"],["074","きずなのタスキ","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-kizuna-tasuki.jpg","U"],["075","コルニの本気","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-korrina-215x300.jpg","U"],["076","マキシの熱血","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-maxie-215x300.jpg","U"],["077","レポーター","https://www.pokeca-info.com/wp-content/uploads/2026/11/m7-reporter.jpg","U"],["078","ファイトアリーナ","https://www.pokemon-card.com/assets/images/card_images/large/M7/050933_T_FUAITOARINA.jpg","U"],["079","マダツボミ","https://img.charpullscdn.com/cards/pokemon-m7_ja-79/large.png.webp","AR"],["080","キュウコン","https://img.charpullscdn.com/cards/pokemon-m7_ja-80/large.png.webp","AR"],["081","カメックス","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-081.webp","AR"],["082","ブイゼル","","AR"],["083","ヤレユータン","","AR"],["084","ブリムオン","","AR"],["085","リオル","","AR"],["086","ルチャブル","","AR"],["087","タイレーツ","","AR"],["088","キラーメ","","AR"],["089","ペルシアン","","AR"],["090","レジギガス","","AR"],["091","ジュカインex","","SR"],["092","フローゼルex","","SR"],["093","メガアブソルZex","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-093.webp","SR"],["094","シンボラーex","","SR"],["095","メガキラフロルex","","SR"],["096","メガルカリオZex","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-096.webp","SR"],["097","トゲデマルex","","SR"],["098","メガガブリアスZex","","SR"],["099","ポケギア3.0","","SR"],["100","きずなのタスキ","","SR"],["101","コルニの本気","","SR"],["102","マキシの熱血","","SR"],["103","レポーター","","SR"],["104","ファイトアリーナ","","SR"],["105","超エネルギー","","SR"],["106","悪エネルギー","","SR"],["107","鋼エネルギー","","SR"],["108","メガアブソルZex","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-108.webp","SAR"],["109","シンボラーex","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-109.webp","SAR"],["110","メガルカリオZex","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-110.webp","SAR"],["111","メガガブリアスZex","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-111.webp","SAR"],["112","コルニの本気","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-112.webp","SAR"],["113","マキシの熱血","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-113.webp","SAR"],["114","メガルカリオZex","https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-114.webp","MUR"]];
if (!m7 || m7.c.length !== 114) throw new Error('M7 verified card list must contain exactly 114 records');
if (m7.dataStatus !== 'verified_114_card_identities_rarities_90_images') throw new Error('M7 data status is not current');
for (const [index, [no, name, url, rarity]] of expectedM7.entries()) {
  const card = m7.c[index];
  if (!card || String(card[0]) !== no || String(card[1]) !== name || String(card[2] || '') !== url || String(card[3] || '') !== rarity) throw new Error('M7 card identity/rarity/image mapping mismatch at ' + no);
  if (url) checks.push({ setId: 'M7', cardId: no, name, urls: [url] });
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
