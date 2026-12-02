'use strict';
// ORBIQUANT_CODE_AUDIT_V1 — no runtime dependencies; analysis only.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = process.cwd();
const frontend = path.join(root, 'frontend');
const backend = path.join(root, 'backend');
const reportRoot = path.join(root, '.orbiquant-reports');
const ignoreDirs = new Set(['.git','node_modules','dist','build','.venv','venv','.pytest_cache','__pycache__','.orbiquant-reports','.orbiquant-backups','.next']);
const sourceExts = new Set(['.js','.jsx','.cjs','.mjs','.ts','.tsx','.css','.py']);
const jsExts = new Set(['.js','.jsx','.cjs','.mjs','.ts','.tsx']);
const iso = new Date().toISOString().replace(/[:.]/g, '-');
function rel(p) { return path.relative(root,p).replace(/\\/g,'/'); }
function filesIn(dir) {
  if (!fs.existsSync(dir)) return [];
  const out=[];
  function walk(p) {
    for (const ent of fs.readdirSync(p, {withFileTypes:true})) {
      if (ent.isDirectory()) { if (!ignoreDirs.has(ent.name)) walk(path.join(p,ent.name)); }
      else if (ent.isFile() && sourceExts.has(path.extname(ent.name))) out.push(path.join(p,ent.name));
    }
  }
  walk(dir); return out.sort();
}
function mdTable(rows, columns) { if (!rows.length) return 'None identified.\n'; return '| '+columns.join(' | ')+' |\n|'+columns.map(()=> '---').join('|')+'|\n'+rows.map(row=>'| '+row.map(x=>String(x).replace(/\|/g,'\\|')).join(' | ')+' |').join('\n')+'\n'; }
function matchesLine(src,re){ const lines=src.split(/\r?\n/),found=[]; for(let i=0;i<lines.length;i++) if(re.test(lines[i])) found.push(i+1); return found; }
function moduleImports(src) {
  const specs=[];
  for(const re of [/(?:^|\n)\s*import\s*(?:[\s\S]*?\sfrom\s*)?['"]([^'"\n]+)['"]/g,/(?:^|\n)\s*export\s+(?:[\s\S]*?\sfrom\s*)['"]([^'"\n]+)['"]/g,/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,/\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g]){
    let m; while((m=re.exec(src))!==null){ specs.push(m[1]); if (specs.length>1000) break; }
  }
  return specs;
}
const paths=[...filesIn(path.join(frontend,'src')),...filesIn(path.join(backend,'app')),...filesIn(path.join(backend,'tests'))];
const info=paths.map(p=>({path:p,id:rel(p),src:fs.readFileSync(p,'utf8')}));
let totalLines=0;
const largest=[],checks=[],duplicates=[],markerHits=[];
const hashes=new Map();
const secretRegex = /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|(?:password|api[_-]?secret|access[_-]?token)\s*[:=]\s*['"][^'"\n]{10,}['"]/i;
const patterns=[
  ['debugger statement', /\bdebugger\s*;/],
  ['console.log', /\bconsole\.log\s*\(/],
  ['TODO/FIXME', /\b(?:TODO|FIXME|HACK|XXX)\b/i],
  ['eval / dynamic function', /\b(?:eval\s*\(|new\s+Function\s*\()/],
  ['possibly hardcoded secret', secretRegex],
];
for(const f of info) {
  const lines=f.src.split(/\r?\n/).length; totalLines+=lines;
  if(lines>=400)largest.push([f.id,lines,lines>=800?'High':'Medium']);
  for(const [label,re] of patterns){const found=matchesLine(f.src,re);if(found.length)checks.push([f.id,label,found.slice(0,12).join(', ')+(found.length>12?'…':''),found.length]);}
  const digest=crypto.createHash('sha256').update(f.src.trim().replace(/\s+/g,' ')).digest('hex');
  if(hashes.has(digest))duplicates.push([hashes.get(digest),f.id]);else hashes.set(digest,f.id);
  const marks=matchesLine(f.src,/ORBIQUANT_[A-Z][A-Z0-9_]+|(?:vibe[- ]?cod|auto[- ]?generated)/i);
  if(marks.length)markerHits.push([f.id,marks.slice(0,20).join(', ')]);
}
const importsFrom = new Map();
for(const f of info.filter(i=>jsExts.has(path.extname(i.path)))) {
  for(const spec of moduleImports(f.src)) {
    if(!spec.startsWith('.'))continue;
    const base=path.resolve(path.dirname(f.path),spec);
    for(const candidate of [base,...['.js','.jsx','.ts','.tsx','.mjs','.cjs','.css'].map(e=>base+e),...['index.js','index.jsx','index.ts','index.tsx'].map(n=>path.join(base,n))]){
      if(fs.existsSync(candidate) && fs.statSync(candidate).isFile()){
        const target=rel(candidate); const prev=importsFrom.get(target)||[];prev.push(f.id);importsFrom.set(target,prev);break;
      }
    }
  }
}
const candidateOrphans=info.filter(f=>{
  if(!f.id.startsWith('frontend/src/')||!(jsExts.has(path.extname(f.path))||path.extname(f.path)==='.css'))return false;
  const basename=path.basename(f.path).toLowerCase();
  return !/^main\.(js|jsx|ts|tsx)$|^vite-env\.d\.ts$/.test(basename)&&!importsFrom.has(f.id);
}).map(f=>f.id);
const configList=['frontend/package.json','frontend/vite.config.js','frontend/vite.config.ts','frontend/firebase.json','backend/requirements.txt','backend/app/promo_main.py','backend/app/broker_connections.py'];
const present=configList.map(name=>[name,fs.existsSync(path.join(root,name))?'Present':'Missing / not in this checkout']);
const recommended=[];
if(largest.length)recommended.push('Break large modules into focused components/services after reviewing their actual imports and state flow; do not extract via blind regex.');
if(candidateOrphans.length)recommended.push('Review potentially unreferenced frontend files; dynamic routes and asset loading may make them necessary. No files were auto-deleted.');
if(checks.length)recommended.push('Review debugger/logging, TODOs and possible hardcoded secrets without exposing secret values in tickets or reports.');
if(markerHits.length)recommended.push('Review patch-marker comments and temporary feature flags and remove only after confirming no behavior depends on them.');
recommended.push('Keep trade execution disabled until separately authorized and tested. Preserve authentication, database IDs, Razorpay payment flow, Replay demo markers and manually published P&L.');
const output=`# ORBIQUANT — Code Quality & Developer Handoff Audit\n\nGenerated: ${new Date().toISOString()}\n\n**Scope:** ${info.length} source files; ${totalLines} total lines. Static heuristic audit only. Findings are **review candidates, not proof of dead code**. No business logic, credentials, customer data or trading code was deleted by this audit.\n\n## Project files\n\n${mdTable(present,['Path','Status'])}\n## Large source modules (400+ lines)\n\n${mdTable(largest.sort((a,b)=>b[1]-a[1]).slice(0,30),['File','Lines','Priority'])}\n## Potentially unreferenced frontend files\n\n${candidateOrphans.length?candidateOrphans.slice(0,100).map(p=>'- `'+p+'`').join('\n'):'None identified.'}\n\n**Warning:** Imports resolved by a simple static scan. Files used via dynamic paths, URL routing, stylesheets or plugin entry points may be falsely flagged. Do not delete automatically.\n\n## Duplicate normalized source files\n\n${mdTable(duplicates.slice(0,50),['File A','File B'])}\n## Debug / TODO / security review candidates\n\n${mdTable(checks.slice(0,100),['File','Pattern','Line(s)','Count'])}\n## Patch-marker review candidates\n\n${mdTable(markerHits.slice(0,60),['File','Line(s)'])}\n## Recommended follow-up refactoring\n\n${recommended.map((s,i)=>`${i+1}. ${s}`).join('\n')}\n\n## Verification checklist\n\n- [ ] npm run build passes (see cleanup PowerShell output)\n- [ ] /, /market-watch, /features, /brokers, /strategies, /plans, /community and /replay direct links work\n- [ ] Login/Signup/broker auto-select persists correctly per user\n- [ ] Razorpay plan limits and backend subscription validation pass\n- [ ] Replay demo chart/E-X markers preserved; P&L comes only from published manual data\n- [ ] Admin remains private, paper-only, and past-day results are not represented as live trades\n- [ ] No secrets, .env, keys or databases are committed\n- [ ] Mobile and desktop smoke tests pass\n\n## Boundaries\n\nThis report cannot establish runtime correctness or code reachability. Professional structural refactoring requires reviewing each flagged module and its tests. The running website is not modified without a separate, verified deployment.\n`;
fs.mkdirSync(reportRoot,{recursive:true});
const outfile=path.join(reportRoot,'ORBIQUANT_CODE_AUDIT.md');
fs.writeFileSync(outfile,output,'utf8');
console.log(`Audit complete: ${info.length} source files, ${totalLines} lines. Report: ${outfile}`);
console.log(`Large modules: ${largest.length}; potential orphan candidates: ${candidateOrphans.length}; review findings: ${checks.length}`);
