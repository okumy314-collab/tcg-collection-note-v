import { readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync('data/poke.json', 'utf8'));
const expected = {"MBD":[["001","ブルー",""],["002","グランブル",""],["003","クレセリア",""],["004","メロエッタ",""],["005","メガディアンシーex","","RR"],["006","ミミッキュ",""],["007","マホミル",""],["008","マホイップ",""],["009","シャリタツ",""],["010","なかよしポフィン",""],["011","ハイパーボール",""],["012","ポケモンいれかえ",""],["013","メガシグナル",""],["014","夜のタンカ",""],["015","ワンダーパッチ",""],["016","ヒーローマント",""],["017","ふうせん",""],["018","アイリスの闘志",""],["019","ボスの指令",""],["020","リーリエの決心",""],["021","ミステリーガーデン",""],["022","メロエッタ","","AR"]],"MBG":[["001","ゴース",""],["002","ゴースト",""],["003","メガゲンガーex","","RR"],["004","ヤミカラス",""],["005","ドンカラス",""],["006","ヤミラミ",""],["007","アブソル",""],["008","ムゲンダイナ",""],["009","シャリタツ",""],["010","なかよしポフィン",""],["011","ハイパーボール",""],["012","ふしぎなアメ",""],["013","プライムキャッチャー",""],["014","ポケモンいれかえ",""],["015","メガシグナル",""],["016","夜のタンカ",""],["017","パンクメット",""],["018","ふうせん",""],["019","アイリスの闘志",""],["020","ボスの指令",""],["021","リーリエの決心",""],["022","ゴースト","","AR"]],"MA":[["001","シェイミ",""],["002","ミュウex",""],["003","キチキギスex",""],["004","シャリタツ",""],["005","ポッポ",""],["006","ピジョン",""],["007","ピジョットex",""],["008","ホーホー",""],["009","ヨルノズク",""],["010","イキリンコex",""],["011","アンフェアスタンプ",""],["012","エネルギーつけかえ",""],["013","エレキジェネレーター",""],["014","カウンターキャッチャー",""],["015","すごいつりざお",""],["016","大地の器",""],["017","ツールスクラッパー",""],["018","なかよしポフィン",""],["019","ネストボール",""],["020","ハイパーボール",""],["021","ふしぎなアメ",""],["022","プライムキャッチャー",""],["023","ポケモンいれかえ",""],["024","むしとりセット",""],["025","メガシグナル",""],["026","夜のタンカ",""],["027","カウンターゲイン",""],["028","ガチガチバンド",""],["029","ヒーローマント",""],["030","ふうせん",""],["031","マキシマムベルト",""],["032","勇気のおまもり",""],["033","ワザマシン エヴォリューション",""],["034","ワザマシン デヴォリューション",""],["035","スグリ",""],["036","ナンジャモ",""],["037","博士の研究",""],["038","ペパー",""],["039","ボスの指令",""],["040","ミツルの思いやり",""],["041","リーリエの決心",""],["042","イグニッションエネルギー",""],["043","プリズムエネルギー",""]]};
for (const [setId, rows] of Object.entries(expected)) {
  const set = data.sets.find(item => item.id === setId);
  if (!set || set.c.length !== rows.length || Number(set.t) !== rows.length) throw new Error(setId + ' must contain ' + rows.length + ' card identities');
  const ids = new Set();
  for (let index = 0; index < rows.length; index++) {
    const [number, name, , rarity] = rows[index];
    const card = set.c[index];
    if (!card || String(card[0]) !== number || String(card[1]) !== name) throw new Error(setId + ' identity/order mismatch at ' + number);
    if (ids.has(number)) throw new Error(setId + ' duplicate card number: ' + number);
    ids.add(number);
    if (card[2]) throw new Error(setId + ' has an unverified image URL registered: ' + number);
    if (rarity && card[3] !== rarity) throw new Error(setId + ' rarity mismatch at ' + number + ': ' + card[3] + ' / ' + rarity);
  }
  if (set.dataStatus !== 'verified_card_identities_image_sources_pending') throw new Error(setId + ' status must indicate image review pending');
  if (setId !== 'MA' && set.rarityStatus !== 'partial_verified') throw new Error(setId + ' rarity status must indicate partial verification');
  console.log('PASS ' + setId + ': ' + rows.length + ' card identities; image URLs intentionally pending');
}
