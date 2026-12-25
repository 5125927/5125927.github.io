# 先算再玩 · 源码/发布仓分离 + JS 混淆构建管线（line2）

本地管线目录，不进发布站。对源码仓只读读取，输出独立发布目录。

## 文件

- `build.mjs` — 构建入口：`node build.mjs --src <源仓根> --out <发布目录>`
- `verify.mjs` — 验收脚本：`node verify.mjs --src <源仓根> --out <发布目录>`
- `package.json` — 依赖：`javascript-obfuscator`、`terser`（本地安装到本目录 node_modules）

## 构建步骤

1. 清空 out；按白名单拷贝（根目录白名单文件 + assets/blog/ctf/tools 整目录 + data 下仅 *.js）。
2. 版本戳注入（在混淆/压缩之前）：
   - `theme.js`：字面量 `build: "dev", channel: "source", stamp: "XS-DEV"` → `build: "<UTC yyyyMMddHHmm>", channel: "release", stamp: "XS-<UTC yyyyMMddHHmm>"`
   - 三个数据 js：`"build_stamp":"XS-DEV"` → `"build_stamp":"XS-<UTC yyyyMMddHHmm>"`
   - 源文件无标记：告警并跳过，不崩。
3. 混淆（javascript-obfuscator，target browser / compact / stringArray + rotateStringArray / threshold 0.5；不开 debugProtection、selfDefending、controlFlowFlattening）：
   - `theme.js`、`tools/calc-dice.js`、`tools/calc-treasure.js`
4. 压缩（terser，compress + mangle，去注释，保留 `window.XIANSUAN_*` 全局赋值）：
   - `data/characters.js`、`data/mechanics.js`、`data/zones.js`
5. 生成发布版 `README.md`（含 stamp）；构建清单落到 out 同级 `<out>-manifest.json`。

## 排除项

`.git`、`desktop/`、`dist/`、`docs/`、`node_modules/`、README.md、所有 `.json`（data 孪生）、`.md`、金丝雀台账/遥测类文件名；管线自身不拷贝。

## 验收覆盖

- `node --check` 全部输出 JS 语法
- vm 加载三个数据 js：全局变量存在、条目数与源一致、meta 字段子集保留、零宽字符不减少、stamp 为 release
- vm 冒烟：theme.js 暴露 `window.__xsTheme`；两个工具 UMD 暴露 `root.XiansuanDice / XiansuanTreasure`
- HTML 本地 href/src 全部解析到输出内实存文件；指向已排除目录的链接告警不判死
- 体积对比表（源 → 发布）

## 合并到仓库后的建议布局

- 管线放仓库根 `build/` 目录：`build/build.mjs`、`build/verify.mjs`、`build/package.json`。
- `.gitignore` 追加：

```
build/node_modules/
build/dist/
build/dist-marked/
build/snapshot/
build/snapshot-marked/
build/*-manifest.json
```

- 权威构建（仓库根目录）：

```
npm install --prefix build
node build/build.mjs --src . --out build/dist
node build/verify.mjs --src . --out build/dist
```

## 上游待办（非管线问题）

- `tools/index.html` 两个链接指向被排除的 `desktop/README.md`、`desktop/dist/id5hud.exe`，发布版不含；需上游 HTML 隐藏对应卡片或改托管下载地址。

## 本地试跑夹具（不入库）

- `snapshot/`、`snapshot-marked/`：源仓快照与含标记夹具
- `dist/`、`dist-marked/`：两次试跑发布输出
- `make-marked.mjs`：由快照生成含标记夹具
- `inspect.mjs`：临时盘点脚本
- `verify-dist.log`、`verify-dist-marked.log`：试跑验收日志
