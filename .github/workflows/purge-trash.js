// 휴지통 비우기: 지운 날부터 30일이 지난 항목을 projects.json에서 빼고, 시안 폴더(archive/…)·코멘트·주요 업무 핀까지 지운다.
// 실행: node .github/workflows/purge-trash.js  (DRY_RUN=1 이면 지울 목록만 출력)
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const M = require(path.join(ROOT, 'admin', 'model.js'));
const DRY = process.env.DRY_RUN === '1';
const file = f => path.join(ROOT, f);
const read = f => (fs.existsSync(file(f)) ? JSON.parse(fs.readFileSync(file(f), 'utf8')) : null);
const write = (f, d) => fs.writeFileSync(file(f), JSON.stringify(d, null, 2) + '\n');

const today = M.todayKST();
const r = M.purgeTrash(read('projects.json'), today);
if (!r.purged.length) { console.log(`${today} 지울 항목 없음`); process.exit(0); }

for (const t of r.purged)
  console.log(`- ${t.deleted} 삭제 · ${t.type === 'project' ? `프로젝트 ${t.project.title}` : `버전 ${t.projectId} › ${t.version.label}`}`);
console.log(`폴더 ${r.folders.length}개: ${r.folders.join(', ')}`);
if (DRY) process.exit(0);

write('projects.json', r.data);
for (const f of r.folders) fs.rmSync(file(f), { recursive: true, force: true });

const pids = new Set(r.projectIds), vids = new Set(r.versionIds);
const cm = read('data/comments.json');
if (cm && Array.isArray(cm.comments)) {
  const keep = cm.comments.filter(c => !pids.has(c.project) && !vids.has(c.version));
  if (keep.length !== cm.comments.length) write('data/comments.json', { ...cm, comments: keep });
}
const wk = read('data/work.json');
if (wk && Array.isArray(wk.pins)) {
  const keep = wk.pins.filter(p => !pids.has(p.id));
  if (keep.length !== wk.pins.length) write('data/work.json', { ...wk, pins: keep });
}
fs.writeFileSync(process.env.GITHUB_OUTPUT || '/dev/null', `count=${r.purged.length}\n`, { flag: 'a' });
