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
const expectedM7 = [["001","マダツボミ"],["002","ウツドン"],["003","ウツボット"],["004","ヤンヤンマ"],["005","メガヤンマ"],["006","キモリ"],["007","ジュプトル"],["008","ジュカインex"],["009","カブルモ"],["010","チョボマキ"],["011","アギルダー"],["012","ロコン"],["013","キュウコン"],["014","ゼニガメ"],["015","カメール"],["016","カメックス"],["017","ウパー"],["018","ヌオー"],["019","ブイゼル"],["020","フローゼルex"],["021","フリージオ"],["022","オドリドリ"],["023","パモ"],["024","パモット"],["025","パーモット"],["026","ネイティ"],["027","ネイティオ"],["028","アサナン"],["029","チャーレム"],["030","メガアブソルZex"],["031","シンボラーex"],["032","メロエッタ"],["033","ヤレユータン"],["034","ミブリム"],["035","テブリム"],["036","ブリムオン"],["037","ワンリキー"],["038","ゴーリキー"],["039","カイリキー"],["040","カポエラー"],["041","ナックラー"],["042","ドジョッチ"],["043","ナマズン"],["044","リオル"],["045","ナゲキ"],["046","ルチャブル"],["047","タイレーツ"],["048","ダクマ"],["049","いちげきウーラオス"],["050","れんげきウーラオス"],["051","マーイーカ"],["052","カラマネロ"],["053","キラーメ"],["054","メガキラフロルex"],["055","ディンルー"],["056","クチート"],["057","メガルカリオZex","https://www.pokemon-card.com/assets/images/card_images/large/M7/050912_P_MRUKARIOZETTOIEKKUSU.jpg"],["058","シュバルゴ"],["059","トゲデマルex"],["060","ブロロン"],["061","ブロロローム"],["062","ミミズズ"],["063","ビブラーバ"],["064","フライゴン"],["065","フカマル"],["066","ガバイト"],["067","メガガブリアスZex"],["068","ジジーロン"],["069","ニャース"],["070","ペルシアン"],["071","カクレオン"],["072","ゴンベ"],["073","レジギガス"],["074","きずなのタスキ"],["075","コルニの本気"],["076","マキシの熱血"],["077","レポーター"],["078","ファイトアリーナ"],["079","マダツボミ AR"],["080","キュウコン AR"],["081","カメックス AR"],["082","ブイゼル AR"],["083","ヤレユータン AR"],["084","ブリムオン AR"],["085","リオル AR"],["086","ルチャブル AR"],["087","タイレーツ AR"],["088","キラーメ AR"],["089","ペルシアン AR"],["090","レジギガス AR"],["091","ジュカインex SR"],["092","フローゼルex SR"],["093","メガアブソルZex SR"],["094","シンボラーex SR"],["095","メガキラフロルex SR"],["096","メガルカリオZex SR"],["097","トゲデマルex SR"],["098","メガガブリアスZex SR"],["099","ポケギア3.0 SR"],["100","きずなのタスキ SR"],["101","コルニの本気 SR"],["102","マキシの熱血 SR"],["103","レポーター SR"],["104","ファイトアリーナ SR"],["105","テレパス超エネルギー SR"],["106","シャドー悪エネルギー SR"],["107","マグネット鋼エネルギー SR"],["108","メガアブソルZex SAR"],["109","シンボラーex SAR"],["110","メガルカリオZex SAR"],["111","メガガブリアスZex SAR"],["112","コルニの本気 SAR"],["113","マキシの熱血 SAR"],["114","メガルカリオZex MUR"]];
if (!m7 || m7.c.length !== 114) throw new Error('M7 verified card list must contain exactly 114 records');
if (m7.dataStatus !== 'verified_card_list_official_image_partially_verified' || m7.cardImageSource !== 'official_pokemon_card_database_partial') throw new Error('M7 source status is not current');
for (const [index, [no, name, url]] of expectedM7.entries()) {
  const card = m7.c[index];
  if (!card || String(card[0]) !== no || String(card[1]) !== name || String(card[2] || '') !== String(url || '')) {
    throw new Error('M7 card identity/image mapping mismatch at ' + no);
  }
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
