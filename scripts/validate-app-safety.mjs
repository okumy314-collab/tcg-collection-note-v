import { readFileSync } from 'node:fs';
const html = readFileSync('index.html', 'utf8');
const updaterWorkflow = readFileSync('.github/workflows/update-data.yml', 'utf8');
const checks = [
  ['scheduled data updater pushes to its triggering branch', updaterWorkflow.includes('HEAD:$GITHUB_REF_NAME') && updaterWorkflow.includes('git rebase "origin/$GITHUB_REF_NAME"') && !updaterWorkflow.includes('origin/feature/japanese-one-piece-card-data')],
  ['backup menu is exposed', html.includes('全データをバックアップ（JSON）')],
  ['existing shop links, card master, and CSV tools remain available', html.includes('onclick="links()"') && html.includes('onclick="masterInfo()"') && html.includes('onclick="csv()"')],
  ['legacy version 2 backups remain restorable', html.includes('(payload?.version===2)')],
  ['restore file input is exposed', html.includes('onchange="restoreFullBackup(this)"')],
  ['backup contains collection and card master', html.includes("appState:{cards:S.cards,hist:S.hist},cardMaster:master")],
  ['backup format and version are explicit', html.includes("format:'tcg-collection-note-backup',version:1")],
  ['restore validates both collection and master data', html.includes("payload?.format==='tcg-collection-note-backup'") && html.includes('Array.isArray(state?.cards)') && html.includes('Array.isArray(master)')],
  ['restore asks before replacing existing data', html.includes('現在のコレクションとカードマスターを、バックアップの内容に置き換えます。続行しますか？')],
  ['restore attempts rollback on write failure', html.includes('await masterReplace(previousMaster)')],
  ['opening master does not run destructive official reconciliation', !html.includes('await masterSyncPromise;if(OP_READY&&OPI.length)await masterReconcileOfficialRecords()')],
  ['retry counts protected user images separately', html.includes('if(userImage){skippedUser++;continue}') && html.includes('ユーザー画像のため保護')],
  ['candidate image provenance is not marked as confirmed', html.includes("current.imageStatus=candidate?'candidate_unverified':'url_saved'")],
  ['user-confirmed images survive official reconciliation', html.includes("String(r.imageVerificationStatus||'').startsWith('user_confirmed')") && html.includes("String(saved.imageVerificationStatus||'').startsWith('user_confirmed')")],
  ['shop price updater has one three-argument implementation', (html.match(/function upd\(id,i,p\)/g)||[]).length===1 && !html.includes('function upd(id,p)')],
  ['candidate image status is visible in master', html.includes("String(r.imageVerificationStatus||'').startsWith('candidate_unverified')")],
  ['Pokémon images retry Japanese TCGdex mirror', html.includes('tcgjournal.de/kartenbilder/ja/') && html.includes('tcgjournal.de/kartenbilder/tpc/') && html.includes('assets.tcgdex.net/ja/') ],
  ['Pokémon image retry is wired to search result thumbnails', html.includes('function renderPKR(rows)') && html.includes('data-game="poke"') && html.includes('onerror="cardImageError(this)"')],
  ['image retry deduplicates previously failed URLs', html.includes("(el.dataset.tried||'').split('|').includes(u)")],
  ['image retry hides unavailable images instead of leaving broken thumbnails', html.includes("ph.textContent='画像なし'") && html.includes("el.replaceWith(ph)")],
  ['collection remains in localStorage while card master uses IndexedDB', html.includes("localStorage.getItem(K)") && html.includes("localStorage.setItem(K,JSON.stringify(S))") && html.includes("indexedDB.open(MASTER_DB_NAME,1)")],
  ['collection and card master backup restore uses a single versioned format', html.includes("format:'tcg-collection-note-backup',version:1") && html.includes('appState:{cards:S.cards,hist:S.hist},cardMaster:master')]
];
let failed = 0;
for (const [name, ok] of checks) { console.log((ok ? 'PASS ' : 'FAIL ') + name); if (!ok) failed++; }
if (failed) throw new Error(failed + ' app safety checks failed');
