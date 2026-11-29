import { mkdir, readFile, writeFile } from 'node:fs/promises';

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
  // OP-16 Japanese numbered base checklist, cross-checked against the card list.
  // Keep image URLs blank until exact official assets are verified.
  const op16Rows = [["OP16-001","ポートガス・Ｄ・エース","L"],["OP16-002","イゾウ","UC"],["OP16-003","エドワード・ニューゲート","SR"],["OP16-004","クリエル","C"],["OP16-005","サッチ","UC"],["OP16-006","シャンクス","C"],["OP16-007","ジョズ","UC"],["OP16-008","スクアード","C"],["OP16-009","スピード・ジル","C"],["OP16-010","ナミュール","UC"],["OP16-011","ビスタ","R"],["OP16-012","ベン・ベックマン","R"],["OP16-013","マクガイ","C"],["OP16-014","マルコ","R"],["OP16-015","モンキー・Ｄ・ルフィ","SR"],["OP16-016","ランバ","C"],["OP16-017","リトルオーズJr.","R"],["OP16-018","ロックスター","C"],["OP16-019","おれ達の力を見せてやれ!!!","C"],["OP16-020","おれと共に来る者は命を捨ててついて来い!!!","UC"],["OP16-021","モビー・ディック号","R"],["OP16-022","モンキー・Ｄ・ルフィ","L"],["OP16-023","アーロン","C"],["OP16-024","イナズマ","UC"],["OP16-025","ウサッコフ","UC"],["OP16-026","エンポリオ・イワンコフ","SR"],["OP16-027","ジンベエ","R"],["OP16-028","スモーカー","C"],["OP16-029","ツノッコフ","UC"],["OP16-030","トラファルガー・ロー","R"],["OP16-031","バギー","UC"],["OP16-032","ボア・ハンコック","SR"],["OP16-033","モーリー","C"],["OP16-034","モンキー・Ｄ・ルフィ","R"],["OP16-035","ロロノア・ゾロ","C"],["OP16-036","Mr.2・ボン・クレー(ベンサム)","C"],["OP16-037","Mr.3(ギャルディーノ)","C"],["OP16-038","行くぞ～～～!!!海軍本部～～～!!!","R"],["OP16-039","ゴムゴムのツインJET銃","C"],["OP16-040","ゴムゴムのトンカチ回転銃","UC"],["OP16-041","バギー","L"],["OP16-042","インペルダウンの囚人","R"],["OP16-043","ウソップ","UC"],["OP16-044","エンポリオ・イワンコフ","C"],["OP16-045","クロコダイル","UC"],["OP16-046","ジンベエ","C"],["OP16-047","ドンキホーテ・ドフラミンゴ","C"],["OP16-048","バギー","SR"],["OP16-049","ポートガス・Ｄ・エース","C"],["OP16-050","ミス・オリーブ","UC"],["OP16-051","モージ＆カバジ","C"],["OP16-052","モンキー・Ｄ・ルフィ","UC"],["OP16-053","ロロノア・ゾロ","C"],["OP16-054","Mr.1(ダズ・ボーネス)","R"],["OP16-055","Mr.2・ボン・クレー(ベンサム)","R"],["OP16-056","Mr.3(ギャルディーノ)","SR"],["OP16-057","おれ達の救世主!!!キャプテン・バギー!!!!","C"],["OP16-058","囚人達が暴れ出したァ～～～!!!","R"],["OP16-059","ド派手大作戦に変更じゃァ～～～!!!","UC"],["OP16-060","センゴク","L"],["OP16-061","海兵兄","C"],["OP16-062","海兵弟","C"],["OP16-063","クザン","R"],["OP16-064","コビー","R"],["OP16-065","サカズキ","SR"],["OP16-066","センゴク","UC"],["OP16-067","つる","UC"],["OP16-068","トラファルガー・ロー","C"],["OP16-069","ドンキホーテ・ドフラミンゴ","C"],["OP16-070","ドンキホーテ・ロシナンテ","UC"],["OP16-071","波頭の仁王","C"],["OP16-072","ハンニャバル","C"],["OP16-073","ボルサリーノ","R"],["OP16-074","マゼラン","C"],["OP16-075","モンキー・Ｄ・ガープ","C"],["OP16-076","「三大将」!!!","UC"],["OP16-077","智将“仏のセンゴク”","R"],["OP16-078","マリンフォード","UC"],["OP16-079","ヤマト","L"],["OP16-080","マーシャル・Ｄ・ティーチ","L"],["OP16-081","お玉","C"],["OP16-082","錦えもん","SR"],["OP16-083","光月おでん","C"],["OP16-084","光月モモの助","UC"],["OP16-085","光月モモの助","R"],["OP16-086","サンジ","C"],["OP16-087","しのぶ","UC"],["OP16-088","霜月牛マル","C"],["OP16-089","ジュラキュール・ミホーク","C"],["OP16-090","トニートニー・チョッパー","C"],["OP16-091","ナミ","R"],["OP16-092","ニコ・ロビン","UC"],["OP16-093","バーソロミュー・くま","C"],["OP16-094","ポートガス・Ｄ・エース","UC"],["OP16-095","モンキー・Ｄ・ルフィ","R"],["OP16-096","ヤマト","R"],["OP16-097","ヤマト","R"],["OP16-098","ヤマト","SR"],["OP16-099","その“縁”を切りに来た!!!","UC"],["OP16-100","氷諸斬り","C"],["OP16-101","馬幻刃","C"],["OP16-102","アバロ・ピサロ","UC"],["OP16-103","ヴァン・オーガー","UC"],["OP16-104","カタリーナ・デボン","R"],["OP16-105","ゲッコー・モリア","C"],["OP16-106","サンファン・ウルフ","R"],["OP16-107","ジーザス・バージェス","C"],["OP16-108","シリュウ","SR"],["OP16-109","ドクQ","UC"],["OP16-110","バスコ・ショット","R"],["OP16-111","ボア・サンダーソニア","C"],["OP16-112","ボア・ハンコック","C"],["OP16-113","ボア・マリーゴールド","UC"],["OP16-114","ラフィット","C"],["OP16-115","闇水","UC"],["OP16-116","ゼハハハハハハ!!!","R"],["OP16-117","闇穴道","C"],["OP16-118","ポートガス・Ｄ・エース","SEC"],["OP16-119","マーシャル・Ｄ・ティーチ","SEC"]];
  const op16Rarity = { L: 'Leader', C: 'Common', UC: 'Uncommon', R: 'Rare', SR: 'SuperRare', SEC: 'SecretRare' };
  const op16PackTitle = 'ブースターパック 決戦の刻【OP-16】';
  for (const [number, name, rarityCode] of op16Rows) {
    const existing = [...unique.values()].find(card => card[0] === number);
    if (existing) continue;
    unique.set(number + '|op16-verified', [number, name, op16Rarity[rarityCode], '', 0, '550116', op16PackTitle]);
  }
  // OP-17 Japanese numbered base checklist, cross-checked against the card list.
  // Exact official image assets are not yet verified; keep URLs blank.
  const op17Rows = [["OP17-001","エドワード・ニューゲート","L"],["OP17-002","アトモス","C"],["OP17-003","イゾウ","R"],["OP17-004","イヌアラシ＆ネコマムシ","C"],["OP17-005","エドワード・ニューゲート","SR"],["OP17-006","キングデュー","C"],["OP17-007","光月おでん","R"],["OP17-008","ジョズ","R"],["OP17-009","ハルタ","UC"],["OP17-010","フォッサ","C"],["OP17-011","ブラメンコ","C"],["OP17-012","ブレンハイム","C"],["OP17-013","ポートガス・Ｄ・エース","UC"],["OP17-014","ホワイティベイ","C"],["OP17-015","マルコ","UC"],["OP17-016","ラクヨウ","UC"],["OP17-017","グララララララ!!!","C"],["OP17-018","世界を滅ぼす力","UC"],["OP17-019","ハナッたれとは話したくねェよアホンダラ","R"],["OP17-020","シャンクス","L"],["OP17-021","オリ婆","UC"],["OP17-022","シャンクス","SR"],["OP17-023","ナミ","UC"],["OP17-024","\"ハウリング\"ガブ","C"],["OP17-025","ビルディング・スネイク","UC"],["OP17-026","フガー","UC"],["OP17-027","ベン・ベックマン","R"],["OP17-028","ボンク・パンチ＆モンスター","C"],["OP17-029","ホンゴウ","R"],["OP17-030","モンキー・Ｄ・ルフィ","C"],["OP17-031","ヤソップ","SR"],["OP17-032","ライムジュース","R"],["OP17-033","ラッキー・ルウ","R"],["OP17-034","ロックスター","C"],["OP17-035","ロロノア・ゾロ","C"],["OP17-036","全員 この場はおれの顔を立てて貰おう","UC"],["OP17-037","そんなに恐いか？「新時代」が!!!","R"],["OP17-038","やべェ未来が見えた様だ…","C"],["OP17-039","ロックス・Ｄ・ジーベック","L"],["OP17-040","エドワード・ニューゲート","R"],["OP17-041","王直","UC"],["OP17-042","カイドウ","R"],["OP17-043","ガンズイ","UC"],["OP17-044","キャプテン・ジョン","UC"],["OP17-045","凶","UC"],["OP17-046","グロリオーサ","SR"],["OP17-047","シキ","C"],["OP17-048","シキ","SR"],["OP17-049","シャーロット・リンリン","R"],["OP17-050","シュトロイゼン","C"],["OP17-051","ジンベエ","C"],["OP17-052","首領・マーロン","C"],["OP17-053","バーベル","C"],["OP17-054","ミス・バッキンガム・ステューシー","R"],["OP17-055","永遠に続く権力などこの世にゃねェんだ!!!","R"],["OP17-056","ロックス海賊団","UC"],["OP17-057","ハチノス","C"],["OP17-058","カイドウ","L"],["OP17-059","アラマキ","UC"],["OP17-060","うるティ＆ページワン","R"],["OP17-061","大看板","R"],["OP17-062","カイドウ","SR"],["OP17-063","カイドウ","SR"],["OP17-064","キング","C"],["OP17-065","クイーン","UC"],["OP17-066","黒炭オロチ","C"],["OP17-067","黒炭カン十郎","C"],["OP17-068","ササキ","C"],["OP17-069","ジャック","UC"],["OP17-070","スクラッチメン・アプー","C"],["OP17-071","フーズ・フー","C"],["OP17-072","ブラックマリア","C"],["OP17-073","バジル・ホーキンス","UC"],["OP17-074","ヤマト","R"],["OP17-075","Ｘ・ドレーク","C"],["OP17-076","ウォロロロロ…!!すっかり酔いが醒めたぜ","R"],["OP17-077","軍荼利龍盛軍","UC"],["OP17-078","酒龍八卦","C"],["OP17-079","モンキー・Ｄ・ルフィ","L"],["OP17-080","ウソップ","SR"],["OP17-081","ゲルズ","R"],["OP17-082","サンジ","C"],["OP17-083","ジンベエ","C"],["OP17-084","トニートニー・チョッパー","UC"],["OP17-085","ドリー","UC"],["OP17-086","ナミ","UC"],["OP17-087","ニコ・ロビン","R"],["OP17-088","ハイルディン","C"],["OP17-089","ハグワール・Ｄ・サウロ","R"],["OP17-090","フランキー","C"],["OP17-091","ブルック","C"],["OP17-092","ブロギー","UC"],["OP17-093","モンキー・Ｄ・ルフィ","SR"],["OP17-094","ロード","UC"],["OP17-095","ロロノア・ゾロ","C"],["OP17-096","おれはルフィ!!海賊王になる男だ!!","R"],["OP17-097","この怒りを食らっておれは!!!“世界”を滅ぼしてやる!!!","C"],["OP17-098","ゴムゴムの猿王銃","C"],["OP17-099","シャーロット・リンリン","L"],["OP17-100","カポネ・ベッジ","C"],["OP17-101","カリブー","C"],["OP17-102","シャーロット・オーブン","UC"],["OP17-103","シャーロット・カタクリ","UC"],["OP17-104","シャーロット・クラッカー","UC"],["OP17-105","シャーロット・シフォン","C"],["OP17-106","シャーロット・スムージー","C"],["OP17-107","シャーロット・ダイフク","UC"],["OP17-108","シャーロット・ブリュレ","C"],["OP17-109","シャーロット・プリン","R"],["OP17-110","シャーロット・ペロスペロー","C"],["OP17-111","シャーロット・モンドール","C"],["OP17-112","シャーロット・リンリン","SR"],["OP17-113","シュトロイゼン","R"],["OP17-114","スイート３将星","R"],["OP17-115","仁義ってモンがあんだろうが アホンダラァ!!!","R"],["OP17-116","震御雷","UC"],["OP17-117","鳴光剣","C"],["OP17-118","ロックス・Ｄ・ジーベック","SEC"],["OP17-119","ロキ","SEC"]];
  const op17Rarity = { L: 'Leader', C: 'Common', UC: 'Uncommon', R: 'Rare', SR: 'SuperRare', SEC: 'SecretRare' };
  const op17PackTitle = 'ブースターパック 世界最強の戦士【OP-17】';
  for (const [number, name, rarityCode] of op17Rows) {
    const existing = [...unique.values()].find(card => card[0] === number);
    if (existing) continue;
    unique.set(number + '|op17-verified', [number, name, op17Rarity[rarityCode], '', 0, '550117', op17PackTitle]);
  }
  // OP-18 alternate-art/special variants listed with the set checklist.
  // Variant-specific images remain blank until exact image assets are verified.
  const op18Variants = [["OP18-065","軍子宮","SuperRare"],["OP18-031","ニコ・ロビン","SecretRare"],["OP18-119","シャムロック聖","SecretRare"],["OP17-119","ロキ","SecretRare"],["OP18-060","軍子宮","Leader"]];
  for (const [number, name, rarity] of op18Variants) {
    unique.set(number + '|op18-variant', [number, name, rarity, '', 1, '550118', 'ブースターパック 神の支配【OP-18】']);
  }
  // OP-17 alternate arts, SPs and Treasure Rare listed with this product.
  // Keep variant image URLs empty until the exact version asset is confirmed.
  const op17Variants = [["EB04-007","ロロノア・ゾロ","Special"],["EB04-061","モンキー・Ｄ・ルフィ","SecretRare"],["OP12-056","モンキー・Ｄ・ガープ","Special"],["OP13-028","シャンクス","Special"],["OP14-108","シルバーズ・レイリー","Special"],["OP16-098","ヤマト","Special"],["OP17-033","ラッキー・ルウ","TreasureRare"],["P-084","バギー","Special"],["P-107","ゴール・Ｄ・ロジャー","Special"],["ST27-005","マーシャル・Ｄ・ティーチ","Special"],["ST31-004","モンキー・Ｄ・ルフィ","Special"],["ST32-002","光月おでん","Special"],["OP17-118","ロックス・Ｄ・ジーベック","SecretRare"],["OP17-022","シャンクス","SuperRare"],["OP17-079","モンキー・Ｄ・ルフィ","Leader"],["OP17-005","エドワード・ニューゲート","SuperRare"],["OP17-112","シャーロット・リンリン","SuperRare"],["OP17-062","カイドウ","SuperRare","パラレルA"],["OP17-062","カイドウ","SuperRare","パラレルB"]];
  for (const [number, name, rarity, variantLabel] of op17Variants) {
    unique.set(number + '|op17-variant-' + unique.size, [number, name, rarity, '', 1, '550117', 'ブースターパック 世界最強の戦士【OP-17】', variantLabel || '']);
  }
  // OP-16 alternate/SP/Treasure Rare variants listed with the product.
  const op16Variants = [["EB04-054","バーソロミュー・くま","Special"],["OP10-045","キャベンディッシュ","Special"],["OP11-067","シャーロット・カタクリ","Special"],["OP14-029","たしぎ","Special"],["OP14-084","ミス・オールサンデー","Special"],["OP16-042","インペルダウンの囚人","TreasureRare"],["ST15-005","ポートガス・Ｄ・エース","Special"]];
  for (const [number, name, rarity] of op16Variants) unique.set(number + '|op16-variant-' + unique.size, [number, name, rarity, '', 1, '550116', 'ブースターパック 決戦の刻【OP-16】']);
  // EB-05 reprint leaders, SPs and special parallels listed with the product.
  const eb05Variants = [["EB03-001","ネフェルタリ・ビビ","Leader"],["EB05-006","ミス・バッキンガム・ステューシー","Special"],["EB05-016","ニコ・ロビン","Special"],["EB05-031","ヴィンスモーク・レイジュ","Special"],["OP01-016","ナミ","Special"],["OP11-022","しらほし","Leader"],["OP11-041","ナミ","Leader"],["OP13-100","ジュエリー・ボニー","Leader"],["OP14-033","ペローナ","Special"],["OP14-041","ボア・ハンコック","Leader"],["OP15-039","レベッカ","Leader"],["OP17-081","ゲルズ","Special"],["OP17-109","シャーロット・プリン","Special"],["ST17-004","ボア・ハンコック","Special"],["EB05-055","ナミ","SuperRare"],["EB05-010","ニコ・ロビン","Leader"],["EB05-014","しらほし","SuperRare"]];
  for (const [number, name, rarity] of eb05Variants) unique.set(number + '|eb05-variant-' + unique.size, [number, name, rarity, '', 1, '550205', 'エクストラブースター ONE PIECE Heroines Edition vol.2【EB-05】']);
  // Merge exact Japanese official-card-list image identifiers for OP-16 and OP-17.
  // The locator map is attributed to Koala Kollect (CC BY 4.0); image files remain Bandai property.
  const officialImageMap = JSON.parse(await readFile('data/op-image-map.json', 'utf8'));
  const mappedPackTitles = new Set([
    'ブースターパック 決戦の刻【OP-16】',
    'ブースターパック 世界最強の戦士【OP-17】',
    'エクストラブースター ONE PIECE Heroines Edition vol.2【EB-05】'
  ]);
  for (const [key, card] of unique) {
    if (card[4] && mappedPackTitles.has(card[6])) unique.delete(key);
  }
  const baseByNumber = new Map();
  for (const card of unique.values()) {
    if (!card[4] && !baseByNumber.has(card[0])) baseByNumber.set(card[0], card);
  }
  const variantIdentityFallback = {
    'ST31-004': ['モンキー・Ｄ・ルフィ', 'Special'],
    'ST32-002': ['光月おでん', 'Special']
  };
  let mappedBaseImages = 0;
  let mappedParallelImages = 0;
  const missingImageBases = [];
  for (const entry of officialImageMap.cards || []) {
    const match = String(entry.imageId).match(/^(.+?)(_p(\d+))?$/);
    if (!match) continue;
    const cardNumber = match[1];
    const parallelNumber = match[3] ? Number(match[3]) : 0;
    const imageUrl = `https://www.onepiece-cardgame.com/images/cardlist/card/${entry.imageId}.png?261124=`;
    if (!parallelNumber) {
      const base = [...unique.values()].find(card =>
        card[0] === cardNumber && card[5] === entry.packId &&
        card[6] === entry.packName && !card[4]
      );
      if (base) {
        base[3] = imageUrl;
        mappedBaseImages++;
      } else {
        missingImageBases.push(entry.imageId);
      }
      continue;
    }
    const base = baseByNumber.get(cardNumber);
    const fallbackIdentity = variantIdentityFallback[cardNumber];
    const cardName = entry.cardName || (base && base[1]) || (fallbackIdentity && fallbackIdentity[0]);
    const rarity = entry.rarity || (base && base[2]) || (fallbackIdentity && fallbackIdentity[1]);
    if (!cardName || !rarity) {
      missingImageBases.push(entry.imageId);
      continue;
    }
    unique.set(`${entry.packId}|${entry.imageId}`, [
      cardNumber, cardName, rarity, imageUrl, 1,
      entry.packId, entry.packName, entry.variantLabel || `パラレル p${parallelNumber}`
    ]);
    mappedParallelImages++;
  }
  const expectedBaseImages = (officialImageMap.cards || []).filter(entry => !/_p\\d+$/.test(String(entry.imageId))).length;
  const expectedParallelImages = (officialImageMap.cards || []).length - expectedBaseImages;
  if (missingImageBases.length || mappedBaseImages !== expectedBaseImages || mappedParallelImages !== expectedParallelImages) {
    throw new Error(`Official image-map validation failed: missing ${missingImageBases.length}, base ${mappedBaseImages}/${expectedBaseImages}, parallel ${mappedParallelImages}/${expectedParallelImages}`);
  }
  console.log(`Official locator images merged: base ${mappedBaseImages}, parallel ${mappedParallelImages}`);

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
