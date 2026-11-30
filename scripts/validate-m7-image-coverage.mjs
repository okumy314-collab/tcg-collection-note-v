import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('data/poke.json', 'utf8'));
const set = data.sets.find(item => item.id === 'M7');
if (!set) throw new Error('M7 ハドウシーカーがありません');
if (set.c.length !== 114) throw new Error('M7カード数が114件ではありません: ' + set.c.length);
const expectedImages = {
  '079': { name: 'マダツボミ', url: 'https://img.charpullscdn.com/cards/pokemon-m7_ja-79/large.png.webp' },
  '080': { name: 'キュウコン', url: 'https://img.charpullscdn.com/cards/pokemon-m7_ja-80/large.png.webp' },
  '081': { name: 'カメックス', url: 'https://pokeca.jp/wp-content/uploads/pokeca/cards/yuyu/m7-081.webp' }
};
for (const [number, expected] of Object.entries(expectedImages)) {
  const row = set.c.find(card => String(card[0]) === number);
  if (!row || row[1] !== expected.name || row[2] !== expected.url || row[3] !== 'AR') {
    throw new Error('M7 verified image mapping mismatch: ' + number);
  }
}
const imageCount = set.c.filter(card => typeof card[2] === 'string' && card[2].startsWith('https://')).length;
if (imageCount !== 81) throw new Error('M7 verified image coverage must be 81/114; got ' + imageCount);
for (const number of ['088','090','091','107','108','114']) {
  const row = set.c.find(card => String(card[0]) === number);
  if (!row || row[2]) throw new Error('Unverified M7 art must remain blank: ' + number);
}
if (set.dataStatus !== 'verified_114_card_identities_rarities_81_images') {
  throw new Error('M7 data status is stale: ' + set.dataStatus);
}
console.log('PASS M7: 114 card identities/rarities; 81 exact image URLs; unverified artwork remains hidden');
