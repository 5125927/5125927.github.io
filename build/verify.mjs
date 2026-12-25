// 发布版验收脚本
// 用法: node verify.mjs --src <源仓快照目录> --out <发布输出目录>
// 校验: node --check 全部 JS → vm 加载数据 js 断言(存在/条目数/meta 子集/零宽水印/stamp)
//       → vm 执行 theme.js 与工具 UMD → HTML 本地 href/src 解析到实存文件 → 体积对比
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--src') out.src = argv[++i];
    else if (argv[i] === '--out') out.out = argv[++i];
  }
  return out;
}
const args = parseArgs(process.argv);
const SRC = path.resolve(args.src || path.join(process.cwd(), 'snapshot'));
const OUT = path.resolve(args.out || path.join(process.cwd(), 'dist'));

if (!fs.existsSync(SRC)) { console.error(`[FATAL] 源目录不存在: ${SRC}`); process.exit(2); }
if (!fs.existsSync(OUT)) { console.error(`[FATAL] 发布目录不存在: ${OUT}`); process.exit(2); }

const results = { pass: [], warn: [], fail: [] };
const ok = (m) => results.pass.push(m);
const warn = (m) => results.warn.push(m);
const fail = (m) => results.fail.push(m);

const ZW = new RegExp('[\\u200B-\\u200F\\u202A-\\u202E\\u2060\\uFEFF]', 'g');
const countZW = (s) => (s.match(ZW) || []).length;

// ---------- 清单 ----------
function listFiles(dir, acc = [], base = '') {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${e.name}` : e.name;
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) listFiles(abs, acc, rel);
    else acc.push(rel);
  }
  return acc;
}

const outFiles = listFiles(OUT);
const srcFiles = listFiles(SRC);
const outJs = outFiles.filter((f) => f.endsWith('.js'));
const srcJs = new Set(srcFiles.filter((f) => f.endsWith('.js')));

// ---------- 1) node --check ----------
console.log('== 1. node --check 语法校验 ==');
for (const rel of outJs) {
  const abs = path.join(OUT, rel);
  const r = spawnSync(process.execPath, ['--check', abs], { encoding: 'utf8' });
  if (r.status === 0) ok(`语法 OK: ${rel}`);
  else fail(`语法错误: ${rel}\n${r.stderr || r.stdout}`);
}
console.log(`  JS 共 ${outJs.length} 个`);

// 读取构建清单（若存在，out 内或 out 同级），取权威 stamp
const manifestCandidates = [
  path.join(OUT, '.build-manifest.json'),
  path.join(path.dirname(OUT), `${path.basename(OUT)}-manifest.json`),
];
const manifestPath = manifestCandidates.find((p) => fs.existsSync(p));
const manifest = manifestPath ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : null;
const EXPECTED_STAMP = manifest ? manifest.stamp : null;

// ---------- 2) 数据 js vm 断言 ----------
const DATA = [
  { rel: 'data/characters.js', var: 'XIANSUAN_CHARACTERS', arr: 'characters' },
  { rel: 'data/mechanics.js', var: 'XIANSUAN_MECHANICS', arr: 'entries' },
  { rel: 'data/zones.js', var: 'XIANSUAN_ZONES', arr: 'rows' },
];

function loadData(abs) {
  const code = fs.readFileSync(abs, 'utf8');
  const sb = { window: {} };
  vm.createContext(sb);
  vm.runInContext(code, sb);
  return { code, obj: sb.window };
}

console.log('== 2. 数据 js 内容断言 ==');
for (const d of DATA) {
  const srcAbs = path.join(SRC, d.rel);
  const outAbs = path.join(OUT, d.rel);
  if (!fs.existsSync(outAbs)) { fail(`缺少输出文件: ${d.rel}`); continue; }
  if (!fs.existsSync(srcAbs)) { warn(`源文件缺失，跳过内容对比: ${d.rel}`); continue; }

  const src = loadData(srcAbs);
  const out = loadData(outAbs);
  const sObj = src.obj[d.var];
  const oObj = out.obj[d.var];

  if (!oObj) { fail(`${d.rel}: 输出缺少 window.${d.var}`); continue; }
  ok(`${d.rel}: window.${d.var} 存在`);

  const sArr = sObj && sObj[d.arr];
  const oArr = oObj[d.arr];
  if (Array.isArray(sArr) && Array.isArray(oArr)) {
    if (sArr.length === oArr.length) ok(`${d.rel}: 条目数 ${oArr.length} 与源一致`);
    else fail(`${d.rel}: 条目数不一致 源=${sArr.length} 输出=${oArr.length}`);
  } else {
    warn(`${d.rel}: 未取到数组字段 ${d.arr}，跳过条目数对比`);
  }

  // meta 诱饵/字段子集保留
  const sMeta = (sObj && sObj.meta) || {};
  const oMeta = (oObj.meta) || {};
  const missing = Object.keys(sMeta).filter((k) => !(k in oMeta));
  if (missing.length === 0) ok(`${d.rel}: meta 字段全部保留 (${Object.keys(oMeta).length} 项)`);
  else fail(`${d.rel}: meta 丢失字段: ${missing.join(', ')}`);

  // 零宽水印数量不减少：按运行时字符串值计数。
  // terser 会把部分零宽字符转义成 \uXXXX 文本，原始 code 计数会假性下降，
  // 但 vm 加载后的字符串值里水印完整存在，JSON.stringify 不转义零宽字符，故按对象值统计。
  const sZw = countZW(JSON.stringify(sObj));
  const oZw = countZW(JSON.stringify(oObj));
  if (oZw >= sZw) ok(`${d.rel}: 零宽字符 ${oZw} 个（源 ${sZw}，运行时未减少）`);
  else fail(`${d.rel}: 零宽字符被破坏 源=${sZw} 输出=${oZw}`);

  // stamp 断言（运行时读 meta.build_stamp，容忍 terser 去掉引号/空格变化）
  if (src.code.includes('XS-DEV')) {
    if (out.code.includes('XS-DEV')) {
      fail(`${d.rel}: 输出仍含 XS-DEV 旧标记`);
    } else {
      const metaStamp = oObj.meta && oObj.meta.build_stamp;
      if (!/^XS-\d{12}$/.test(metaStamp || '')) fail(`${d.rel}: meta.build_stamp 非法: ${metaStamp}`);
      else if (EXPECTED_STAMP && metaStamp !== EXPECTED_STAMP) fail(`${d.rel}: stamp 与清单不一致 ${metaStamp} != ${EXPECTED_STAMP}`);
      else ok(`${d.rel}: stamp 已替换为 release (${metaStamp})`);
    }
  } else {
    warn(`${d.rel}: 源文件无 XS-DEV 标记（注入分支未触发），stamp 校验跳过`);
  }
}

// ---------- 3) theme.js / 工具 UMD 执行断言 ----------
console.log('== 3. 脚本可执行性 vm 冒烟 ==');

function themeSandbox() {
  const rootEl = { setAttribute() {}, style: {} };
  const sb = {
    document: {
      documentElement: rootEl,
      querySelector: () => null,
      readyState: 'loading',
      addEventListener() {},
      hidden: false,
    },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    matchMedia: null,
    setInterval: () => 0, clearInterval() {},
    addEventListener() {},
    setTimeout, clearTimeout,
    console,
  };
  sb.window = sb;
  vm.createContext(sb);
  return sb;
}

const themeOut = path.join(OUT, 'theme.js');
const themeSrc = path.join(SRC, 'theme.js');
if (fs.existsSync(themeOut)) {
  const themeOutCode = fs.readFileSync(themeOut, 'utf8');
  try {
    const sb = themeSandbox();
    vm.runInContext(themeOutCode, sb);
    if (sb.__xsTheme && typeof sb.__xsTheme.getMode === 'function') ok('theme.js: 执行成功，window.__xsTheme 暴露正常');
    else fail('theme.js: 执行后未暴露 window.__xsTheme');
  } catch (e) {
    fail(`theme.js: vm 执行异常: ${e.message}`);
  }
  // theme stamp：混淆后字符串进 stringArray，只做存活/去旧标记文本断言
  if (fs.existsSync(themeSrc) && fs.readFileSync(themeSrc, 'utf8').includes('XS-DEV')) {
    if (themeOutCode.includes('XS-DEV')) fail('theme.js: 输出仍含 XS-DEV 旧标记');
    else if (!themeOutCode.includes('release')) fail('theme.js: 未保留 release 通道标记');
    else if (EXPECTED_STAMP && !themeOutCode.includes(EXPECTED_STAMP.slice(3))) fail(`theme.js: 未保留构建时间戳 ${EXPECTED_STAMP}`);
    else ok(`theme.js: stamp 已替换为 release (${EXPECTED_STAMP || '未知'})`);
  } else {
    warn('theme.js: 源文件无 XS-DEV 标记（注入分支未触发），stamp 校验跳过');
  }
}

const TOOLS = [
  { rel: 'tools/calc-dice.js', root: 'XiansuanDice' },
  { rel: 'tools/calc-treasure.js', root: 'XiansuanTreasure' },
];
for (const t of TOOLS) {
  const abs = path.join(OUT, t.rel);
  if (!fs.existsSync(abs)) { fail(`缺少输出文件: ${t.rel}`); continue; }
  try {
    const sb = { module: undefined, console };
    sb.globalThis = sb;
    vm.createContext(sb);
    vm.runInContext(fs.readFileSync(abs, 'utf8'), sb);
    if (sb[t.root] && typeof sb[t.root] === 'object') ok(`${t.rel}: UMD 执行成功，root.${t.root} 暴露正常`);
    else fail(`${t.rel}: 未暴露 root.${t.root}`);
  } catch (e) {
    fail(`${t.rel}: vm 执行异常: ${e.message}`);
  }
}

// ---------- 4) HTML 本地链接解析 ----------
console.log('== 4. HTML 本地 href/src 实存校验 ==');
const ATTR_RE = /(?:href|src)\s*=\s*["']([^"']+)["']/g;
const SKIP_SCHEME = /^(https?:|mailto:|tel:|javascript:|data:|#|\/\/)/i;
// 发布时按白名单排除的顶层目录；指向这些目录的本地链接属已知缺口，告警不判死
const EXCLUDE_TOP = new Set(['.git', 'desktop', 'dist', 'docs', 'node_modules']);
const htmlFiles = outFiles.filter((f) => f.endsWith('.html'));
let linkChecked = 0;
for (const rel of htmlFiles) {
  const html = fs.readFileSync(path.join(OUT, rel), 'utf8');
  let m;
  ATTR_RE.lastIndex = 0;
  while ((m = ATTR_RE.exec(html))) {
    let href = m[1].trim();
    if (!href || SKIP_SCHEME.test(href)) continue;
    href = href.split('#')[0].split('?')[0];
    if (!href) continue;
    const resolved = href.startsWith('/') ? href.slice(1) : path.posix.join(path.posix.dirname(rel), href);
    const target = path.join(OUT, resolved);
    linkChecked++;
    const firstSeg = resolved.split('/')[0];
    if (fs.existsSync(target)) ok(`链接存在: ${rel} -> ${resolved}`);
    else if (EXCLUDE_TOP.has(firstSeg)) warn(`链接指向已排除目录（发布版不含，需上游 HTML 处理）: ${rel} -> ${resolved}`);
    else fail(`链接缺失: ${rel} -> ${resolved}`);
  }
}
console.log(`  HTML ${htmlFiles.length} 个，本地链接 ${linkChecked} 条`);

// ---------- 5) 体积对比 ----------
console.log('== 5. 体积对比（源 → 发布） ==');
const rows = [];
for (const rel of outFiles) {
  if (rel === 'README.md' || rel === '.build-manifest.json') continue;
  const outAbs = path.join(OUT, rel);
  const srcAbs = path.join(SRC, rel);
  const after = fs.statSync(outAbs).size;
  const before = fs.existsSync(srcAbs) ? fs.statSync(srcAbs).size : null;
  rows.push({ rel, before, after, ratio: before ? (after / before) : null });
}
rows.sort((a, b) => b.after - a.after);
const fmt = (n) => (n == null ? '—' : `${(n / 1024).toFixed(1)}KB`);
console.log('文件'.padEnd(34), '源体积'.padStart(10), '发布体积'.padStart(10), '占比');
for (const r of rows) {
  const ratio = r.ratio == null ? '—' : (r.ratio * 100).toFixed(1) + '%';
  console.log(r.rel.padEnd(34), fmt(r.before).padStart(10), fmt(r.after).padStart(10), ratio);
}

// ---------- 汇总 ----------
console.log('\n== 汇总 ==');
console.log(`通过: ${results.pass.length}  告警: ${results.warn.length}  失败: ${results.fail.length}`);
if (results.warn.length) {
  console.log('\n告警项:');
  for (const w of results.warn) console.log('  ⚠ ' + w);
}
if (results.fail.length) {
  console.log('\n失败项:');
  for (const f of results.fail) console.log('  ✗ ' + f);
  process.exit(1);
}
console.log('\n验收通过。');
