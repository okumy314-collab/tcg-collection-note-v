const samples = [
  ['M6a 104/103 Alolan Exeggutor AR', 'https://tcgplayer-cdn.tcgplayer.com/product/716906_200w.jpg'],
  ['M6a 056/103 Mew', 'https://i.ebayimg.com/images/g/lZMAAeSwP-hqqfQq/s-l960.jpg'],
  ['M6a 057/103 Mew ex RR', 'https://totalcards.net/cdn/shop/files/39c4d1ebe37b899f428878d954eb35d9.jpg?v=1790065809'],
  ['M6a 129/103 Mew ex SAR', 'https://item-shopping.c.yimg.jp/i/n/card-museum_pmm06a-129-sar'],
  ['M6a 135/103 Mew ex FUR', 'https://i.ebayimg.com/images/g/0HoAAeSwAMdqqeF0/s-l1600.jpg'],
  ...[...Array.from({length:24},(_,i)=>i+105),...Array.from({length:5},(_,i)=>i+130)]
    .map(id => [`M6a ${id}/103 exact card artwork`, `https://abhrgewzglubansbyitm.supabase.co/storage/v1/object/public/pokeca-card-images/M6a-${id}.webp`])
];

const results = new Array(samples.length);
let next = 0;
async function worker() {
  while (true) {
    const index = next++;
    if (index >= samples.length) return;
    const [card, url] = samples[index];
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 TCG-Collection-Note image validator' },
        redirect: 'follow',
        signal: AbortSignal.timeout(20000)
      });
      const type = (response.headers.get('content-type') || '').toLowerCase();
      const bytes = new Uint8Array(await response.arrayBuffer());
      const ok = response.ok && type.startsWith('image/') && bytes.length > 1000;
      results[index] = { card, status: response.status, type, bytes: bytes.length, ok };
    } catch (error) {
      results[index] = { card, ok: false, error: error.message };
    }
  }
}
await Promise.all(Array.from({length:5}, () => worker()));
for (const result of results) {
  console.log(JSON.stringify(result));
}
const failed = results.filter(result => !result?.ok);
if (failed.length) throw new Error(failed.length + ' M6a image source(s) failed response validation');
console.log('M6a image sources validated:', results.length, '(including 29 exact card artwork URLs)');
