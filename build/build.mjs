// 先算再玩 · 源码/发布仓分离构建管线
// 用法: node build.mjs --src <源仓根目录> --out <发布输出目录>
// 步骤: 清空输出 → 白名单拷贝 → 版本戳注入(混淆/压缩之前) → 混淆(3 个脚本)/terser(3 个数据 js) → 发布 README
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import obfuscator from 'javascript-obfuscator';
import { minify } from 'terser';

// ---------- 参数 ----------
function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--src') out.src = argv[++i];
    else if (argv[i] === '--out') out.out = argv[++i];
  }
  if (!out.src || !out.out) {
    console.error('用法: node build.mjs --src <源仓根目录> --out <发布输出目录>');
    process.exit(2);
  }
  return out;
}

const { src, out } = parseArgs(process.argv);
const SRC = path.resolve(src);
const OUT = path.resolve(out);

if (!fs.existsSync(SRC)) {
  console.error(`[FATAL] 源仓目录不存在: ${SRC}`);
  process.exit(2);
}
if (path.resolve(SRC) === path.resolve(OUT)) {
  console.error('[FATAL] 输出目录与源仓目录相同，拒绝清空');
  process.exit(2);
}

// ---------- 白名单 / 排除规则 ----------
const ROOT_FILES = new Set([
  'index.html', '404.html', 'license.html', 'support.html',
  'theme.css', 'theme.js', 'robots.txt', 'sitemap.xml', 'LICENSE', '.nojekyll',
]);
const COPY_DIRS = ['assets', 'blog', 'ctf', 'tools'];
const EXCLUDE_TOP = new Set(['.git', 'desktop', 'dist', 'docs', 'node_modules', '.pipeline', 'line2-pipeline']);
// 金丝雀台账 / 遥测类文件（名字命中即排除，与具体数据内容无关）
const CANARY_RE = /(canary|ledger|台账|track[-_]?record|telemetry|watermark[-_]?ledger)/i;

// 需要重混淆的脚本（head 同步加载 + 两个小工具）
const OBFUSCATE = new Set([
  'theme.js',
  'tools/calc-dice.js',
  'tools/calc-treasure.js',
]);
// 只 terser 压缩的数据 js（大文件，保留 window.XIANSUAN_* 全局赋值）
const TERSER = new Set([
  'data/characters.js',
  'data/mechanics.js',
  'data/zones.js',
]);

const warnings = [];
const logs = [];
const injected = {};

// ---------- UTC 时间戳 yyyyMMddHHmm ----------
function utcStamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}${p(d.getUTCHours())}${p(d.getUTCMinutes())}`;
}
const TS = utcStamp();
const BUILD_STAMP = `XS-${TS}`;

// ---------- 遍历收集源文件 ----------
function walk(dir, baseRel, acc) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const rel = baseRel ? `${baseRel}/${e.name}` : e.name;
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (EXCLUDE_TOP.has(e.name)) continue;
      walk(abs, rel, acc);
    } else {
      acc.push(rel);
    }
  }
}

function classify(rel) {
  const parts = rel.split('/');
  const base = parts.at(-1);
  const ext = path.extname(base).toLowerCase();
  if (EXCLUDE_TOP.has(parts[0])) return { skip: true, reason: '排除顶层目录' };
  if (CANARY_RE.test(base)) return { skip: true, reason: '金丝雀台账类文件' };
  if (base === 'README.md' || ext === '.md') return { skip: true, reason: '源 Markdown 不发布' };
  if (ext === '.json') return { skip: true, reason: 'JSON 孪生/台账不发布' };
  if (parts.length === 1) {
    if (ROOT_FILES.has(base)) return { skip: false, rel };
    return { skip: true, reason: '根目录非白名单文件' };
  }
  if (parts[0] === 'data') {
    if (ext === '.js') return { skip: false, rel };
    return { skip: true, reason: 'data/ 下仅拷贝 *.js' };
  }
  if (COPY_DIRS.includes(parts[0])) return { skip: false, rel };
  return { skip: true, reason: '未列入白名单的目录' };
}

// ---------- 版本戳注入（必须在混淆/压缩之前） ----------
function injectThemeStamp(code) {
  const OLD = 'build: "dev", channel: "source", stamp: "XS-DEV"';
  const NEW = `build: "${TS}", channel: "release", stamp: "${BUILD_STAMP}"`;
  if (code.includes(OLD)) {
    injected['theme.js'] = true;
    return { code: code.replace(OLD, NEW), injected: true };
  }
  injected['theme.js'] = false;
  warnings.push(`theme.js 未发现版本戳字面量（${OLD}），跳过 stamp 注入，继续构建。`);
  return { code, injected: false };
}

function injectDataStamp(code, rel) {
  const OLD = '"build_stamp":"XS-DEV"';
  const NEW = `"build_stamp":"${BUILD_STAMP}"`;
  if (code.includes(OLD)) {
    injected[rel] = true;
    return { code: code.replaceAll(OLD, NEW), injected: true };
  }
  injected[rel] = false;
  warnings.push(`${rel} 未发现版本戳字面量（${OLD}），跳过 stamp 注入，继续构建。`);
  return { code, injected: false };
}

// ---------- 混淆 / 压缩 ----------
async function transformJs(code, rel) {
  if (OBFUSCATE.has(rel)) {
    const out = obfuscator.obfuscate(code, {
      target: 'browser',
      compact: true,
      stringArray: true,
      rotateStringArray: true,
      stringArrayThreshold: 0.5,
      // 不开高档保护：避免破坏 head 同步加载与可维护性
      debugProtection: false,
      selfDefending: false,
      controlFlowFlattening: false,
      removeComments: true,
      unicodeEscapeSequence: false,
    });
    return out.getObfuscatedCode();
  }
  if (TERSER.has(rel)) {
    const res = await minify(code, {
      compress: { drop_console: false, drop_debugger: true },
      mangle: true,
      format: { comments: false, beautify: false },
    });
    if (res.error) throw res.error;
    return res.code;
  }
  // 其他脚本（当前白名单内没有）原样保留
  return code;
}

// ---------- 主流程 ----------
console.log(`[build] src = ${SRC}`);
console.log(`[build] out = ${OUT}`);
console.log(`[build] stamp = ${BUILD_STAMP} (UTC ${TS})`);

// 1) 清空输出目录（保留目录本身）
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const all = [];
walk(SRC, '', all);

let copied = 0;
let jsProcessed = 0;
const sizeBefore = new Map();
const sizeAfter = new Map();

for (const rel of all) {
  const c = classify(rel);
  if (c.skip) continue;
  const srcAbs = path.join(SRC, rel);
  const outAbs = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(outAbs), { recursive: true });
  const ext = path.extname(rel).toLowerCase();

  if (ext === '.js') {
    let code = fs.readFileSync(srcAbs, 'utf8');
    sizeBefore.set(rel, Buffer.byteLength(code, 'utf8'));
    // 先注入版本戳，再混淆/压缩
    if (rel === 'theme.js') code = injectThemeStamp(code).code;
    else if (TERSER.has(rel)) code = injectDataStamp(code, rel).code;
    code = await transformJs(code, rel);
    fs.writeFileSync(outAbs, code, 'utf8');
    sizeAfter.set(rel, Buffer.byteLength(code, 'utf8'));
    jsProcessed++;
    logs.push(`[js] ${rel} -> ${rel}`);
  } else {
    const buf = fs.readFileSync(srcAbs);
    sizeBefore.set(rel, buf.length);
    fs.writeFileSync(outAbs, buf);
    sizeAfter.set(rel, buf.length);
    copied++;
  }
}

// 4) 发布版 README（含 stamp）
const readme = [
  '# 先算再玩 · 发布版',
  '',
  `- 构建 stamp: ${BUILD_STAMP}`,
  `- 构建时间(UTC): ${TS}`,
  `- 源仓目录: ${SRC}`,
  `- 本目录由 build.mjs 自动生成，请勿手工修改；源码与维护说明见源码仓。`,
  `- 许可与 AI 使用限制: 见 LICENSE / license.html`,
  '',
].join('\n');
fs.writeFileSync(path.join(OUT, 'README.md'), readme, 'utf8');

// 汇总
console.log(`[build] 静态拷贝: ${copied} 个文件；JS 处理: ${jsProcessed} 个`);
for (const l of logs) console.log('  ' + l);
if (warnings.length) {
  console.log(`[build] 告警 ${warnings.length} 条（不中断）:`);
  for (const w of warnings) console.log('  ⚠ ' + w);
} else {
  console.log('[build] 版本戳注入: 全部命中');
}

// 落一份构建清单（供 verify 与排障使用，不进入发布站根目录之外的位置）
const manifest = {
  stamp: BUILD_STAMP,
  ts: TS,
  src: SRC,
  out: OUT,
  copied,
  jsProcessed,
  injected,
  warnings,
  sizeBefore: Object.fromEntries(sizeBefore),
  sizeAfter: Object.fromEntries(sizeAfter),
};
// 清单落到 out 同级（不进发布站目录），供 verify 与排障使用
const manifestPath = path.join(path.dirname(OUT), `${path.basename(OUT)}-manifest.json`);
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
console.log(`[build] 完成: ${OUT}`);
