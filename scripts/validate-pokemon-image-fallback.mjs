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
  if (!/^https:\/\/www\\.pokemon-card\\.com\/assets\/images\/card_images\/large\/M-P\/049\d{3}_[PT]_[A-Z0-9]+\\.jpg$/.test(officialImage)) {
    throw new Error('MP1 official card image URL is malformed: ' + no);
  }
  checks.push({ setId: 'MP1', cardId: no, name, urls: [officialImage] });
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
