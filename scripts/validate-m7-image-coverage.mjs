import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('data/poke.json', 'utf8'));
const set = data.sets.find(item => item.id === 'M7');
if (!set) throw new Error('M7 ハドウシーカーがありません');
if (set.c.length !== 114) throw new Error('M7カード数が114件ではありません: ' + set.c.length);
const expectedImages = {
  '079': { name: 'マダツボミ', url: 'https://img.charpullscdn.com/cards/pokemon-m7_ja-79/large.png.webp' },
  '080': { name: 'キュウコン', url: 'https://img.charpullscdn.com/cards/pokemon-m7_ja-80/large.png.webp' },
  '081': { name: 'カメックス', url: 'https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-081.webp' },
  '114': { name: 'メガルカリオZex', rarity: 'MUR', url: 'https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-114.webp' },
  '093': { name: 'メガアブソルZex', rarity: 'SR', url: 'https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-093.webp' },
  '096': { name: 'メガルカリオZex', rarity: 'SR', url: 'https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-096.webp' },
  '108': { name: 'メガアブソルZex', rarity: 'SAR', url: 'https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-108.webp' },
  '109': { name: 'シンボラーex', rarity: 'SAR', url: 'https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-109.webp' },
  '110': { name: 'メガルカリオZex', rarity: 'SAR', url: 'https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-110.webp' },
  '111': { name: 'メガガブリアスZex', rarity: 'SAR', url: 'https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-111.webp' },
  '112': { name: 'コルニの本気', rarity: 'SAR', url: 'https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-112.webp' },
  '113': { name: 'マキシの熱血', rarity: 'SAR', url: 'https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-113.webp' }
};
for (const [number, expected] of Object.entries(expectedImages)) {
  const row = set.c.find(card => String(card[0]) === number);
  if (!row || row[1] !== expected.name || row[2] !== expected.url || row[3] !== (expected.rarity || 'AR')) {
    throw new Error('M7 verified image mapping mismatch: ' + number);
  }
}
const imageCount = set.c.filter(card => typeof card[2] === 'string' && card[2].startsWith('https://')).length;
if (imageCount !== 90) throw new Error('M7 verified image coverage must be 90/114; got ' + imageCount);
for (const number of ['082','083','084','085','086','087','088','089','090','091','092','094','095','097','098','099','100','101','102','103','104','105','106','107']) {
  const row = set.c.find(card => String(card[0]) === number);
  if (!row || row[2]) throw new Error('Unverified M7 art must remain blank: ' + number);
}
if (set.dataStatus !== 'verified_114_card_identities_rarities_90_images') {
  throw new Error('M7 data status is stale: ' + set.dataStatus);
}
console.log('PASS M7: 114 card identities/rarities; 90 exact image URLs; unverified artwork remains hidden');
