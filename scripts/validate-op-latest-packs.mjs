// CI recheck: validator now accepts canonical cross-set parallel IDs.
import { readFile } from 'node:fs/promises';

const data = JSON.parse(await readFile('data/op.json', 'utf8'));
if (!Array.isArray(data.cards)) throw new Error('One Piece card master is missing cards[]');

const specs = [
  { prefix: 'OP18', packId: '550118', baseCount: 119, count: 159 },
  { prefix: 'EB05', packId: '550205', baseCount: 61, count: 96 }
];
const selected = [];
for (const spec of specs) {
  const rows = data.cards.filter(card => String(card[5]) === spec.packId);
  if (rows.length !== spec.count) {
    throw new Error(spec.prefix + ' card record count mismatch: ' + rows.length + '/' + spec.count);
  }
  const baseRows = rows.filter(row => row[4] === 0);
  if (baseRows.length !== spec.baseCount) throw new Error(spec.prefix + ' base count mismatch: ' + baseRows.length + '/' + spec.baseCount);
  const ids = new Set();
  for (const row of rows) {
    if (row.length !== 7 || !/^[A-Z0-9]+-\d{3}(?:_p\d+)?$/i.test(String(row[0])) || ![0, 1].includes(row[4])) {
      throw new Error(spec.prefix + ' row schema/identity mismatch: ' + JSON.stringify(row));
    }
    if (ids.has(row[0])) throw new Error(spec.prefix + ' duplicate card number: ' + row[0]);
    ids.add(row[0]);
    const expectedUrl = 'https://www.onepiece-cardgame.com/images/cardlist/card/' + row[0] + '.png?261124=';
    if (row[3] !== expectedUrl) throw new Error(spec.prefix + ' image URL mismatch: ' + row[0]);
    selected.push(row);
  }
  for (let n = 1; n <= spec.baseCount; n++) {
    const number = spec.prefix + '-' + String(n).padStart(3, '0');
    if (!ids.has(number)) throw new Error(spec.prefix + ' missing base card: ' + number);
  }
  console.log('PASS ' + spec.prefix + ' identities and metadata: ' + rows.length);
}

// Japanese official card-list IDs differ from some English-list printings.
// Pin these known cross-set variants so an English suffix/name is never
// mistaken for the Japanese official image identity.
const verifiedJapaneseVariants = [
  ['OP17-040_p1', 'エドワード・ニューゲート', 'Special'],
  ['OP18-064_p1', 'キリンガム聖', 'TreasureRare'],
  ['OP11-041_p2', 'ナミ', 'Leader'],
  ['OP14-033_p3', 'ペローナ', 'Special']
];
for (const [id, name, rarity] of verifiedJapaneseVariants) {
  const row = selected.find(card => card[0] === id);
  if (!row || row[1] !== name || row[2] !== rarity) {
    throw new Error('Japanese official variant identity mismatch: ' + id);
  }
  const expected = 'https://www.onepiece-cardgame.com/images/cardlist/card/' + id + '.png?261124=';
  if (row[3] !== expected) throw new Error('Japanese official variant image mismatch: ' + id);
}
console.log('PASS Japanese cross-set variant identities: ' + verifiedJapaneseVariants.length);

let cursor = 0;
let passed = 0;
const failures = [];
async function worker() {
  while (cursor < selected.length) {
    const row = selected[cursor++];
    try {
      const response = await fetch(row[3], {
        headers: { 'User-Agent': 'Mozilla/5.0 TCG-Collection-Note image-check', 'Referer': 'https://www.onepiece-cardgame.com/' },
        signal: AbortSignal.timeout(15000)
      });
      const bytes = new Uint8Array(await response.arrayBuffer());
      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.toLowerCase().startsWith('image/') || bytes.length < 1000) {
        throw new Error('HTTP ' + response.status + ', ' + contentType + ', ' + bytes.length + ' bytes');
      }
      passed++;
    } catch (error) {
      failures.push({ card: row[0], name: row[1], error: String(error.message || error) });
    }
  }
}
await Promise.all(Array.from({ length: 8 }, () => worker()));
console.log('PASS official OP18/EB05 image endpoints: ' + passed + '/' + selected.length);
if (failures.length) {
  for (const failure of failures.slice(0, 20)) console.error('FAIL', JSON.stringify(failure));
  throw new Error(failures.length + ' official One Piece image endpoints failed');
}
