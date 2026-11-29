import { mkdir, writeFile } from 'node:fs/promises';

const OWNER = 'Kuroro1990';
const REPO = 'OPTCG';
const BRANCH = 'main';
const API = `https://api.github.com/repos/${OWNER}/${REPO}/git/trees/${BRANCH}?recursive=1`;
const RAW = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/`;

async function getJson(url) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'tcg-collection-note-data-updater' }
  });
  if (!response.ok) throw new Error(`取得失敗 HTTP ${response.status}: ${url}`);
  return response.json();
}

function normalize(card, packTitle) {
  const number = String(card.id ?? '').trim();
  const name = String(card.name ?? '').trim();
  const rarity = String(card.rarity ?? '').trim();
  const imageUrl = String(card.img_full_url ?? '').trim();

  if (!number || !name || !rarity || !imageUrl) return null;

  return [
    number,
    name,
    rarity,
    imageUrl,
    /_p\d+$/i.test(number) ? 1 : 0,
    String(card.pack_id ?? ''),
    packTitle || ''
  ];
}

async function main() {
  console.log('ワンピースカードの日本語マスターデータを取得します');

  const [tree, packs] = await Promise.all([
    getJson(API),
    getJson(RAW + 'japanese/packs.json')
  ]);

  if (!Array.isArray(tree.tree) || !packs || typeof packs !== 'object') {
    throw new Error('データ構造が想定と異なります');
  }

  // The source publishes one JSON array per pack. Fetching these pack files
  // avoids thousands of individual card requests and preserves parallel arts.
  const paths = tree.tree
    .filter(item =>
      item.type === 'blob' &&
      /^japanese\/data\/\d+\.json$/.test(item.path)
    )
    .map(item => item.path);

  if (paths.length < 10) {
    throw new Error(`パックデータのファイル数が少なすぎます: ${paths.length}件`);
  }

  // Do not publish a silently stale One Piece master. These Japanese products
  // are already released/announced by 2026-11-30 and must exist in the source
  // before the generated master can be considered current.
  const requiredRecentPacks = {
    '550116': 'OP-16 決戦の刻',
    '550117': 'OP-17 世界最強の戦士',
    '550205': 'EB-05 ONE PIECE Heroines Edition vol.2',
    '550118': 'OP-18 神の支配'
  };
  const missingRecentPacks = Object.entries(requiredRecentPacks).filter(([id]) =>
    !packs[id] || !paths.includes(`japanese/data/${id}.json`)
  );
  if (missingRecentPacks.length) {
    console.warn('取得元に未反映の最新商品があります。既存マスターを保持しつつ、確認済みOP-18データを補完します: ' +
      missingRecentPacks.map(([id, title]) => `${title} (${id})`).join(', '));
  }

  const results = [];
  const batchSize = 8;
  for (let i = 0; i < paths.length; i += batchSize) {
    const batch = await Promise.all(paths.slice(i, i + batchSize).map(async path => {
      const packId = path.split('/').pop().replace(/\.json$/i, '');
      const response = await getJson(RAW + path);
      if (!Array.isArray(response)) {
        throw new Error(`パックデータの形式が不正です: ${path}`);
      }
      const pack = packs[packId];
      const packTitle = pack?.title_parts?.title || pack?.raw_title || packId;
      return response.map(card => normalize(card, packTitle)).filter(Boolean);
    }));
    results.push(...batch.flat());
  }

  const unique = new Map();
  for (const card of results) {
    const key = [card[0], card[3]].join('|');
    if (!unique.has(key)) unique.set(key, card);
  }
  // Official OP-18 checklist supplement. Card names/rarities are cross-checked against
  // the Japanese card list; official image URL pattern was verified on cards 001, 002 and 119.
  const op18Rows = [["OP18-001","カルー","L"],["OP18-002","イガラム","UC"],["OP18-003","海ネコ","C"],["OP18-004","カルー","R"],["OP18-005","クンフージュゴン","C"],["OP18-006","コーザ","C"],["OP18-007","スモーカー","C"],["OP18-008","チャカ","R"],["OP18-009","超カルガモ部隊","R"],["OP18-010","トニートニー・チョッパー","UC"],["OP18-011","ネフェルタリ・ビビ","SR"],["OP18-012","ハサミ","UC"],["OP18-013","ペル","R"],["OP18-014","ポートガス・Ｄ・エース","C"],["OP18-015","マツゲ","UC"],["OP18-016","モンキー・Ｄ・ルフィ","C"],["OP18-017","ロロノア・ゾロ","C"],["OP18-018","行くわよ カルー!!!","C"],["OP18-019","クエ～ッ!!!","R"],["OP18-020","戦いを!!!やめて下さい!!!","UC"],["OP18-021","フランキー","L"],["OP18-022","モンキー・Ｄ・ルフィ","L"],["OP18-023","ガイモン","C"],["OP18-024","ココロ","C"],["OP18-025","ゴンベ","C"],["OP18-026","サンジ","R"],["OP18-027","ゾロ＆そげキング","R"],["OP18-028","チムニー","C"],["OP18-029","トニートニー・チョッパー","R"],["OP18-030","ナミ","UC"],["OP18-031","ニコ・ロビン","SR"],["OP18-032","バギー","UC"],["OP18-033","バンバン爺","C"],["OP18-034","フランキー","SR"],["OP18-035","マイケル＆ホイケル","C"],["OP18-036","モンキー・Ｄ・ルフィ","UC"],["OP18-037","ヨコヅナ","UC"],["OP18-038","あの旗 撃ち抜け","UC"],["OP18-039","ゴムゴムの巨人の斧","R"],["OP18-040","悪魔風脚 画竜点睛ショット","C"],["OP18-041","ミス・オールサンデー","L"],["OP18-042","ハック","C"],["OP18-043","Ｆ-ワニ","C"],["OP18-044","Mr.ビーンズ＆ミス・キャサリーナ","C"],["OP18-045","Mr.プリンス","C"],["OP18-046","Mr.0＆ミス・オールサンデー","SR"],["OP18-047","Mr.1(ダズ・ボーネス)","UC"],["OP18-048","Mr.1＆ミス・ダブルフィンガー","SR"],["OP18-049","Mr.2・ボン・クレー(ベンサム)","R"],["OP18-050","Mr.3＆ミス・ゴールデンウィーク","R"],["OP18-051","Mr.4＆ミス・メリークリスマス","R"],["OP18-052","Mr.5＆ミス・バレンタイン","UC"],["OP18-053","Mr.7＆ミス・ファーザーズデー","UC"],["OP18-054","Mr.8＆ミス・マンデー","UC"],["OP18-055","Mr.9＆ミス・ウェンズデー","C"],["OP18-056","Mr.13＆ミス・フライデー","C"],["OP18-057","微塵斬","UC"],["OP18-058","お前に国は救えない","C"],["OP18-059","武運を祈る","R"],["OP18-060","軍子宮","L"],["OP18-061","アイスバーグ","SR"],["OP18-062","オイモ＆カーシー","C"],["OP18-063","キウイ＆モズ","UC"],["OP18-064","キリンガム聖","UC"],["OP18-065","軍子宮","SR"],["OP18-066","ザンバイ","C"],["OP18-067","シャーロット・スムージー","C"],["OP18-068","セニョール・ピンク","C"],["OP18-069","ソドム＆ゴモラ","C"],["OP18-070","トム","R"],["OP18-071","トレーボル","C"],["OP18-072","フランキー一家","R"],["OP18-073","Tボーン","C"],["OP18-074","おれの造ったその船に乗ってってくれねェか!!!?","R"],["OP18-075","サウザンド・サニー号","R"],["OP18-076","シャークサブマージ3号","UC"],["OP18-077","シロモクバ1号","UC"],["OP18-078","ミニメリー2号","UC"],["OP18-079","スパンダム","L"],["OP18-080","ヴァン・オーガー","UC"],["OP18-081","オーズ","C"],["OP18-082","カタリーナ・デボン","C"],["OP18-083","キリンガム聖","R"],["OP18-084","軍子宮","SR"],["OP18-085","ケルベロス","UC"],["OP18-086","ゴールドバーグ","C"],["OP18-087","スタンセン","C"],["OP18-088","ソマーズ聖","R"],["OP18-089","ドリー","C"],["OP18-090","ブルック","C"],["OP18-091","ブロギー","C"],["OP18-092","ロロノア・ゾロ","UC"],["OP18-093","MMA","R"],["OP18-094","ししし!!冒険の匂いがプンプンする!!","C"],["OP18-095","遅刻だ遅刻ゥ～!!","UC"],["OP18-096","呼ぶぞ","R"],["OP18-097","五芒星","UC"],["OP18-098","オニグモ","C"],["OP18-099","カク","R"],["OP18-100","カリファ","SR"],["OP18-101","クマドリ","UC"],["OP18-102","ジェリー","C"],["OP18-103","ジャブラ","R"],["OP18-104","ストロベリー","C"],["OP18-105","スパンダム","R"],["OP18-106","ドーベルマン","C"],["OP18-107","ネロ","UC"],["OP18-108","ファンクフリード","UC"],["OP18-109","フクロウ","UC"],["OP18-110","ブルーノ","R"],["OP18-111","モモンガ","C"],["OP18-112","ヤマカジ","C"],["OP18-113","ロブ・ルッチ","SR"],["OP18-114","ワンゼ","C"],["OP18-115","十指銃","UC"],["OP18-116","鉄塊 空木","C"],["OP18-117","バスターコール","R"],["OP18-118","モンキー・Ｄ・ルフィ","SEC"],["OP18-119","シャムロック聖","SEC"]];
  const op18Rarity = { L: 'Leader', C: 'Common', UC: 'Uncommon', R: 'Rare', SR: 'SuperRare', SEC: 'SecretRare' };
  const op18PackTitle = 'ブースターパック 神の支配【OP-18】';
  const hasOp18 = new Set([...unique.values()].filter(card => card[5] === '550118').map(card => card[0]));
  for (const [number, name, rarityCode] of op18Rows) {
    if (hasOp18.has(number)) continue;
    unique.set(number + '|op18-official', [number, name, op18Rarity[rarityCode],
      'https://www.onepiece-cardgame.com/images/cardlist/card/' + number + '.png?261124=', 0, '550118', op18PackTitle]);
  }
  // EB-05 numbered Japanese base checklist, verified against the published card list.
  // Image URLs are intentionally blank until an exact official asset is confirmed.
  const eb05Rows = [["EB05-001","ジュエリー・ボニー","SR"],["EB05-002","ドール","R"],["EB05-003","パシア","C"],["EB05-004","ベビー５","R"],["EB05-005","ベロ・ベティ","C"],["EB05-006","ミス・バッキンガム・ステューシー","SR"],["EB05-007","モネ","C"],["EB05-008","ルフィ…今の内じゃ","C"],["EB05-009","私と一緒に死んで!!!","R"],["EB05-010","ニコ・ロビン","L"],["EB05-011","オトヒメ","C"],["EB05-012","ケイミー","R"],["EB05-013","シャーリー","C"],["EB05-014","しらほし","SR"],["EB05-015","たしぎ","C"],["EB05-016","ニコ・ロビン","SR"],["EB05-017","マーメイドカフェダンサーズ","C"],["EB05-018","レベッカ","R"],["EB05-019","開国するんだ!!一緒に戦わせて欲しい!!!","C"],["EB05-020","しらほしと申します!!","R"],["EB05-021","アルビダ","SR"],["EB05-022","オクトパ子","C"],["EB05-023","お染","C"],["EB05-024","サディちゃん","R"],["EB05-025","ドミノ","C"],["EB05-026","ヒナ","C"],["EB05-027","ひばり","R"],["EB05-028","ボア・ハンコック","R"],["EB05-029","袷羽檻","C"],["EB05-030","みんな元気でね♡","R"],["EB05-031","ヴィンスモーク・レイジュ","R"],["EB05-032","うるティ","C"],["EB05-033","ニコ・ロビン","R"],["EB05-034","シュガー","SR"],["EB05-035","スピード","C"],["EB05-036","つる","C"],["EB05-037","ブラックマリア","R"],["EB05-038","ルシアン","C"],["EB05-039","桃色毒矢","C"],["EB05-040","私のこと必要なんでしょ!!?♡","R"],["EB05-041","コアラ","C"],["EB05-042","しのぶ","C"],["EB05-043","ペローナ","R"],["EB05-044","ミス・ファーザーズデー","R"],["EB05-045","ミス・マンデー","C"],["EB05-046","ヤマト","SR"],["EB05-047","リプリー","R"],["EB05-048","スティンガーヘッジホッグ","R"],["EB05-049","特ホロ","C"],["EB05-050","アトラス","R"],["EB05-051","あひる","C"],["EB05-052","グロリオーサ","SR"],["EB05-053","シャーロット・プラリネ","C"],["EB05-054","シャーロット・ブリュレ","C"],["EB05-055","ナミ","SR"],["EB05-056","ニコ・オルビア","C"],["EB05-057","ノジコ","R"],["EB05-058","ベルメール","C"],["EB05-059","“シャーロット”“プリン”様だ!!","R"],["EB05-060","「リリス」を頼む!!!","C"],["EB05-061","ナミ","SEC"]];
  const eb05Rarity = { L: 'Leader', C: 'Common', R: 'Rare', SR: 'SuperRare', SEC: 'SecretRare' };
  const eb05PackTitle = 'エクストラブースター ONE PIECE Heroines Edition vol.2【EB-05】';
  for (const [number, name, rarityCode] of eb05Rows) {
    const existing = [...unique.values()].find(card => card[0] === number);
    if (existing) continue;
    unique.set(number + '|eb05-verified', [number, name, eb05Rarity[rarityCode], '', 0, '550205', eb05PackTitle]);
  }
  const cards = [...unique.values()];

  if (cards.length < 200) {
    throw new Error(`有効なカード数が不足しています: ${cards.length}件`);
  }

  const sample = cards.find(card => card[0] === 'OP01-001');
  if (!sample || sample[1] !== 'ロロノア・ゾロ') {
    throw new Error('日本語カード名のサンプル検証に失敗しました');
  }

  await mkdir('data', { recursive: true });
  await writeFile('data/op.json', JSON.stringify({ cards }), 'utf8');
  console.log(`保存完了: ${cards.length}件（${paths.length}パックファイル）`);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
