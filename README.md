# 先算再玩

欧阳的个人站。两条主线：**第五人格场外工具**、**CTF 与网络安全笔记**。

- 线上站点：<https://5125927.github.io/>
- 国内镜像：<https://gitee.com/xiansuanfun/site>
- 支持我：<https://afdian.com/a/xiansuanfun>

## 有什么

| 工具 | 页面 | 说明 |
|---|---|---|
| 抽珍宝保底计算 | `tools/treasure.html` | 200 / 250 抽保底、回声花费、出货概率 |
| 推理之径步数 | `tools/dice.html` | 胜平负、签到、月卡、赛季冲刺 |
| 角色卡抽取 | `tools/characters.html` | 90 角色、求生 / 监管分池 |
| 技能数值查询 | `tools/skills.html` | 293 条 CD、冷却、持续时间 |
| 区选概率 | `tools/zone.html` | 1311 场样本、9 张排位图 |
| 本机 HUD 连接 | `tools/hud.html` | 连本机 exe，开关对局录屏 |

数据整理自第五人格公开 Wiki（S46，2026-12-23）。

## 边界

个人业余项目，非官方辅助。工具只做场外计算与展示，不读内存、不注入、不改客户端，与游戏厂商无关。许可为「非商业 · 禁止 AI」，细则见 `LICENSE`。

---

## 技术说明

纯静态多页面（`index.html` + `tools/*.html` + `blog/*.html` + `ctf/*.html` + `support.html` + `404.html` + `data/*.js`），无外部依赖、无统计脚本、无字体 CDN。

## 本地预览

双击 `index.html` 即可，或用任意静态服务器（页面通过相对路径读取 `data/*.js`）。

## 目录

- `index.html`：首页（首页一句话 / 第五人格场外工具与数据 / CTF / 网络安全 / 更多记录 / 关于）
- `ctf/index.html`：CTF 栏目（按公开比赛归档；只发公开赛与脱敏原创复盘，内部/校内/培训题不发）
- `ctf/jixin-2026-finals.html`：2026 冀信杯总决赛 6 题完整 writeup（图片隐写 / PHP POP 链 / Windows EVTX / WinRM 加密流量 / MQTT OTA / 固件保留区）
- `ctf/jixin-2026-qualifier.html`：2026 冀信杯选拔赛（初赛）9 题复盘（8 题有结果 + mirage 止损记录）
- `ctf/why-ctf-notes.html`：栏目说明（为什么按比赛写、公开边界、哪些题不发）
- `ctf/resources.html`：CTF 资源推荐（练题平台 / 学习知识库 / 常用工具 / 公开 Writeup 与归档，含冀信杯 2024 公开复盘外链；站外链接）
- `ctf/ctf.css`：CTF 栏目样式（复用全站主题变量，无硬编码配色）
- `tools/index.html`：第五人格 Hub（场外计算工具 6 个 + 庄园同人 · 角色留影 6 张 2D 同人插画 + 机制与数据笔记 4 篇；顶部导航「第五人格」入口；含原创庄园手记装饰与 6 个工具徽记）
- `assets/id5-decor.css`：第五人格栏目原创装饰样式（全部手写 SVG/CSS，不使用官方美术；含页底齿轮水印、工具卡角标、角色卡牌面纹、珍宝与角色页主视觉）
- `assets/id5-art.css` / `assets/id5-art/`：庄园同人 · 角色留影样式与 6 张 2D 同人插画（`nightwatch.jpg` 守夜人、`gardener.jpg` 园丁、`little-girl.jpg` 小女孩、`embalmer.jpg` 入殓师、`mercenary.jpg` 佣兵、`photographer.jpg` 约瑟夫；均为微博用户公开分享的约稿同人，非官方美术、非 AI、不含实拍照片；版权归原作者及画师，本站仅非商业展示）
- `tools/treasure.html`：第五人格抽珍宝概率估算（200 / 250 抽保底、回声花费、出货概率）
- `tools/calc-treasure.js`：抽珍宝计算逻辑（可独立测试）
- `tools/dice.html`：第五人格推理之径步数估算（每日签到 / 三胜 / 月卡 / 二十面骰）
- `tools/calc-dice.js`：推理之径计算逻辑（纯函数 + 精确卷积概率）
- `tools/characters.html`：第五人格角色卡随机抽取（90 角色、求生/监管分池、锁定/排除、本机历史）
- `tools/skills.html`：第五人格技能与机制数值查询（293 条，搜索 / 阵营 / 类别筛选、来源和冲突口径）
- `tools/zone.html`：第五人格区选概率查询（9 张排位图、1311 场公开样本，监管区选热图 + 求生 4 人区选组合，支持联动筛选）
- `tools/hud.html`：本机 HUD 连接页（连接 `127.0.0.1:8765`，查看识屏与录屏状态、开关对局录屏；令牌只存浏览器本机存储）
- `blog/index.html`：博客列表（6 篇独立文章，按「第五人格」与「站点与工具」分组）
- `blog/*.html`：发刊词、HUD 连接页、区选概率、角色卡与技能库、抽珍宝保底、做工具三条规矩（共 6 篇）
- `blog/blog.css`：博客列表与文章共用样式（纯本地 CSS，无外部依赖）
- `theme.css`：全站配色变量与主题切换控件样式（暖墨黑暗色 / 暖宣纸亮色）
- `theme.js`：四模式主题切换（跟随系统 / 白天 / 黑夜 / 定时按钟点），在 `<head>` 同步加载避免闪烁
- `404.html`：GitHub Pages 自定义 404 页（根路径引用主题资源与首页）
- `robots.txt` / `sitemap.xml`：搜索引擎抓取与 22 个页面站点地图；robots.txt 另显式拒绝主流 AI 爬虫
- `data/characters.json` / `data/characters.js`：90 个角色的静态数据与浏览器包装
- `data/mechanics.json` / `data/mechanics.js`：293 条技能与机制数值的静态数据与浏览器包装
- `data/zones.json` / `data/zones.js`：1311 场匿名区选样本（仅地图、监管名、监管区号、4 个求生区号）
- `assets/avatar/`：第二版头像「算字骰子」派生图（`avatar-1024.jpg` / `avatar-512.jpg`、`avatar-180.png`、`avatar-64.png`、`avatar-32.png`）
- `docs/先算再玩-社交资料包.md`：B 站简介、账号名候选与爱发电文案草稿，注册/开通时直接取用
- `support.html`：支持我页面（免费支持已开放，爱发电入口已接上；不放收款码）
- `license.html`：中文版使用许可说明（非商业 · 禁止 AI；保留作者全部商用权利）
- `LICENSE`：先算再玩 · 非商业 · 禁止 AI 源可见许可 1.0（不是 OSI 开源协议；旧版 MIT 不撤回）
- `.nojekyll`：告诉 GitHub Pages 不要走 Jekyll
- `README.md`：本文件

## 部署到 GitHub Pages（已上线）

1. 在 GitHub 新建 **公开** 仓库 `5125927.github.io`（不要初始化 README）。
2. 在本目录执行：

```powershell
git init
git add index.html README.md .nojekyll
git commit -m "init: 先算再玩个人站 v1"
git branch -M main
git remote add origin https://github.com/5125927/5125927.github.io.git
git push -u origin main
```

3. 仓库 Settings → Pages → Source 选 `Deploy from a branch`，分支 `main` / 目录 `/ (root)`，保存。
4. 几分钟后访问 `https://5125927.github.io`。

## 配色模式（自动 / 白天 / 黑夜 / 定时）

- 页眉右侧的下拉框可随时切换四档（内部值仍是 `auto`，旧设置不受影响）：
  - **跟随系统**：读 `prefers-color-scheme`，系统切深浅色时页面实时跟随；它不看钟点，系统是浅色就一直是白天。
  - **白天**：暖宣纸底 + 近白卡片 + 深琥珀墨色，适合亮环境和打印截图。
  - **黑夜**：暖墨黑底 + 象牙白文字 + 琥珀金主色，即原站配色。
  - **定时**：按钟点自动换，默认 18:30 起进黑夜、06:30 回白天（窗口跨零点）；改 `theme.js` 顶部 `TIMED` 的两个时间就能换区间。
- 选择保存在浏览器 `localStorage` 的 `xs-theme-mode`，全站页面共用，跨标签同步；首次访问默认「跟随系统」。
- 定时模式每分钟对一次表，跨过切换点自动变；后台切回来的标签页会补判一次（手机端休眠容易漏整点）。
- `theme.js` 在 `<head>` 中先于页面样式同步执行，主题属性在首屏绘制前写入 `<html data-theme="...">`，避免先白后黑的闪烁；`<meta name="theme-color">` 也会随主题更新。
- 所有页面颜色统一走 `theme.css` 的语义变量，区选热力图与角色卡阵营色单独适配亮色，不依赖硬编码十六进制色值。

## 头像与品牌图标

- 第二版头像定为「算字骰子」（暖墨黑底 + 琥珀金「算」字与骰子），源图 2048×2048；站点派生图放 `assets/avatar/`。
- `avatar-1024.jpg` / `avatar-512.jpg`：高清头像与分享图；`avatar-180.png`：`apple-touch-icon`；`avatar-64.png` / `avatar-32.png`：页头 mark 与 favicon。
- 全站 24 个 HTML 已统一接文件型 favicon 与 `apple-touch-icon`；23 个公开页补 `og:image` / `twitter:image`（绝对地址 `https://5125927.github.io/assets/avatar/avatar-1024.jpg`），404 也保留 `og:image` 作为兜底。
- 页头品牌 mark 由文字「算」改成头像图；`theme.css` 统一 `.mark img` 的填充与圆角规则，四模式主题与 390px 移动端头部布局已复验。

## 免费路线与支持我

- 当前不买独立域名，站点统一使用免费地址 <https://5125927.github.io/>（GitHub Pages 托管、HTTPS、仓库均 0 元）。
- 免费支持入口已上线在 `support.html`：分享给朋友、GitHub Star、关注「先算再玩」；全站页脚和首页关于区都有「支持我」链接。
- 爱发电入口已接上（<https://afdian.com/a/xiansuanfun>），B 站充电陆续开；只放平台官方外链按钮，不放收款码、不接私下转账。
- 每个页面已补 `canonical`、`og:url`、`og:site_name`、`og:locale` 与 `twitter:card`；本轮又补了 `og:image` / `twitter:image`、`apple-touch-icon` 与文件型 favicon；`sitemap.xml` 收录首页、第五人格 Hub、6 个工具页、7 个博客页、CTF 栏目 5 页、支持页与许可页共 22 个 URL。

## 信息架构（两大主线）

- 顶部导航全站 24 页统一为「第五人格」→ `tools/index.html`、「CTF 笔记」→ CTF 栏目、「博客」→ 博客列表；主题切换与 GitHub 入口保持原样。
- 首页两大主线明确为「第五人格 · 场外工具与数据」与「CTF / 网络安全 · 按比赛归档」；卡片标签固定为「第五人格 / 工具」「CTF Writeup」「站外资源」「栏目说明」；原博客区降为「更多记录」次级入口。
- `tools/index.html` 第五人格 Hub 分三块：场外计算工具（抽珍宝、推理之径、角色卡、技能数值、区选概率、本机 HUD）、工具口径与参考入口（`tools/reference.html`，总览公式 / 来源 / 边界 / 更新记录）与机制与数据笔记（角色技能、抽珍宝保底、区选概率、HUD 连接 4 篇），并保留庄园同人画廊。
- `ctf/index.html` 保留按比赛归档顺序，新增「按方向找」锚点索引：Misc、Web、应急响应、流量分析、IoT / 固件、Crypto、Pwn、Reverse；每条链接标注总决赛 `c` 或选拔赛 `q`。
- `blog/index.html` 按「第五人格」（4 篇）与「站点与工具」（2 篇）分组。

## 第五人格栏目装饰（原创）

- 页面装饰为手写 SVG/CSS，角色插画为微博用户公开分享的 6 张第五人格约稿同人 2D 插画（第三方版权，非本站原创，不适用本站许可证）；不使用《第五人格》官方原图、官方角色立绘、珍宝素材或实拍照片；相关名称、角色与游戏美术归网易及权利方所有。
- `tools/index.html`：首屏加入庄园手记主视觉（椭圆镜框、钥匙孔、齿轮、纸牌、玫瑰）、四枚「庄园小物」标签与六个工具卡徽记。
- `tools/index.html` 的「庄园同人 · 角色留影」区块（`#gallery`）：首图守夜人 3:4 竖版 editorial 卡片，下方 5 张不同角色同人图（园丁、小女孩、入殓师、佣兵、约瑟夫）采用 3 列错落网格，≤900px 两列、≤620px 单列；来源与帖主说明写在图注、页底与许可页；不含三次元照片、Cosplay 或展会实拍。
- 第三方插画说明：`nightwatch.jpg` 来自 @若这苦痛是命运谱写的赠礼（除商用和自印外随意）；`gardener.jpg` 来自 @匹马貂裘（除商用外随意使用）；`little-girl.jpg` 来自 @·RUM（买断公开稿件，除自印商用随意）；`embalmer.jpg` 来自 @别舟FUNE 优化、原版授权 @将注销22（水印已关，除商用外取用随意）；`mercenary.jpg` 来自 @约瑟夫美神降临（除商用外请随意）；`photographer.jpg` 来自 @Aotsuki__（除商用二改自印之外随意）。本站仅非商业展示并署名，不将图片纳入本站许可证，也不授予商用、自印、二改或 AI 使用许可。
- `tools/treasure.html`：首屏加入原创珍宝匣与星芒徽记，结果卡加四角线框；`tools/characters.html`：首屏加入双牌面徽记，角色卡加入牌背纹与宋体角色名。
- `tools/dice.html`、`skills.html`、`zone.html`、`hud.html` 共用固定齿轮水印、标题星饰与统一底纹；全部装饰跟随主题变量。
- 装饰说明写在 `tools/index.html` 底部与 `license.html`，避免被误认为官方素材或官方合作。

## 使用许可（非开源，保留商用权并禁止 AI）

- 当前版本采用「先算再玩 · 非商业 · 禁止 AI 源可见许可 1.0」，`LICENSE` 是完整条款，`license.html` 是中文说明页。
- **不是 OSI 开源协议**：限制商业使用和 AI 使用，因此只能算 source-available（源码可查看），不能对外称“开源”。
- 作者保留全部商业权利：别人收费、广告/赞助、付费社群/课程、企业部署、SaaS、代运营、打包售卖等，都必须事先取得作者书面授权。
- 非商业个人使用仅允许浏览、个人学习与本地测试；公开镜像部署、再分发、去署名均禁止。
- 禁止 AI 使用：抓取、预训练、训练、微调、蒸馏、评测、数据集/语料/向量库、RAG/知识库、AI 洗稿/批量改写/翻译搬运，商业与非商业一律适用。
- 辅助措施：全站 24 个 HTML 加 `robots` meta 的 `noai, noimageai` 与 `rel="license"`；`robots.txt` 保留普通搜索引擎收录，同时明确 Disallow GPTBot、ClaudeBot、CCBot、PerplexityBot、Bytespider 等 AI 爬虫。
- **旧版本例外**：`ce640df` 及更早版本当时以 MIT 发布，已授出的 MIT 权利不能撤回；新许可只覆盖当前及后续版本。`license.html` 与 `LICENSE` 均已写明。
- 这些是许可声明与抓取信号，不是技术拦截；匿名抓取或模型训练仍可能发生，维权需按实际情况取证。

## 自定义域名（暂缓，等有收入再买）

`xiansuan.fun` 未注册。独立域名按年付费，目前先用 `github.io` 地址；以后决定购买时按下面步骤绑定：

1. 在域名 DNS 添加记录（按 GitHub Pages 自定义域名提示）：
   - `www` → CNAME → `5125927.github.io`
   - 根域名 → A 记录 → GitHub Pages 的 4 个 IP（185.199.108.153 / .109.153 / .110.153 / .111.153）
2. 仓库 Settings → Pages → Custom domain 填 `xiansuan.fun`，保存并勾选 Enforce HTTPS。
3. 仓库根目录会自动生成 `CNAME` 文件，同时更新全站 `canonical` / `og:url` 与 `sitemap.xml`。

## 公开前隐私检查

- 公开仓库只放页面、静态数据、`README.md`、`LICENSE`、`.nojekyll`，不放备份、配置、密钥、证件、聊天记录、本地插件代码。
- Git 提交身份使用 GitHub 提供的 noreply 地址，不含真实邮箱。
- 确认 GitHub 账号设置里已开启 **Keep my email addresses private**。
- 页面里只出现品牌名“先算再玩”、作者名“欧阳”和 GitHub 用户名 `5125927`，不出现真实姓名、学校、单位、城市、手机号、生日等个人履历信息。
- CTF 栏目按公开比赛归档，只发公开赛里自己做过的题与脱敏复盘：不出现明文 Flag、靶场 URL、账号、口令、token、真实 IP、内部比赛名称与本地路径；不提供可直接照抄的攻击脚本。内部/校内/培训题不发布；网上找到的 writeup 只做外链推荐，不搬运全文。

## 工具口径与参考

- 完整口径总览：`tools/reference.html`（抽珍宝、推理之径、角色卡、技能数值、区选概率、本机 HUD 六部分的功能、公式、来源、边界与更新记录）；各工具页底部“口径与参考”展开块保留速览并链接到总页。
- 抽珍宝：官方公示 50 抽 6.3%、100 抽 25%；2025-04-03 起常规赛季精华 200 抽必出稀世（官方平均单次 0.7%），记忆珍宝 250 抽必出（平均 0.5%）；奇珍（紫）前 15 抽累计 10%、前 30 抽 38%、第 60 抽必出（平均 2.5%）。页面用平滑累计风险曲线拟合官方锚点，硬保底强制 100%，金 / 紫分开估算；单抽 96 回声、十连 960 回声，支持免费 / 活动赠送抽数抵扣回声。
- 推理之径：四面骰 1~4 均匀；二十面骰 10~20 均匀、10 回声/个、每日限购 1 个，赛季冲刺 15~20；每日签到 1 个四面骰；月卡 60 回声/30 天每天 3 个；胜 500 / 平 400 / 负 300 基础分，每日前 3 场胜利或平局每场额外 +500（冲刺 +1,200），额外分不占周上限；基础分周上限常规 42,000、冲刺 50,400，按自然周逐日截断；每 1000 分换 1 个四面骰；支持额外赠送四面骰手填、精确卷积算达标概率。
- 参考：<https://id5.163.com/news/update/20190807/26477_827001.html>、<https://wiki.biligame.com/dwrg/推理之径>、<https://wiki.biligame.com/dwrg/演绎积分>、<https://www.bilibili.com/opus/1051186421050638336>、<https://www.bilibili.com/opus/1269374440442953730>。
- 角色卡：90 个角色（求生者 54、监管者 36），来自第五人格 BWIKI 角色页整理（S46，2026-12-23）；角色卡展示前 4 个外在特质、一句特质概述与已录入的移速/破译基础值，点「详情」在弹窗看完整特质与来源；缺基础数值时显示“暂未录入 · 已收录 N 条特质”，不猜数据。
- 技能与机制：293 条（角色技能 211、基础数值 49、天赋/机制 17、辅助特质 8、手持物 8），整理自第五人格 BWIKI 与公开社区 Wiki（2026-12-23 至 2026-12-24）；每条带来源链接、置信度与冲突口径，未录入的数值不估算，27 条无独立说明的基础数值给出回退提示。
- 区选概率：1311 场有效样本（39 个 CSV），来自公开选点助手 CSV（<https://github.com/zhou1736948757-cpu/notes>），覆盖 9 张排位图、35 位监管；区号沿用 pkuidv 分区。仅导出地图、监管名、监管区号与 4 个求生区号，已去掉记录 ID、视频文件名、备注等原始字段。非官方数据，存在样本选择偏差；单个监管样本不足 20 场时提示偏少（不足 10 场标小样本），热图按 α=6 向全图先验平滑；组合只列前 8 个，筛选后总样本不足 5 场时提示只作参考。
- 本机 HUD：`tools/hud.html` 说明 4 个本机 API（`/api/health`、`/api/status`、`/api/records/latest`、`POST /api/record/toggle`）、令牌存储、3 秒轮询、常见故障与安全边界；只控制本机 HUD，不读游戏客户端、不读内存。

## 数据与隐私

- 所有工具纯前端运行，不读取游戏客户端、不读内存、不做自动操作。
- 角色卡抽取历史、排除名单、历史开关只写入浏览器 `localStorage`（键名 `xs_id5_*`），不上传。
- 页面不加载第三方统计或广告脚本。
- 本机 HUD 连接页只请求 `http://127.0.0.1:8765`：令牌保存在当前浏览器 `localStorage`（键名 `xs_id5_hud_token_v1`，未勾选保存时仅存 `sessionStorage`），只发给本机；`id5-assist` 侧只监听 127.0.0.1，跨域仅允许 `https://5125927.github.io`，随机令牌在 `local_api_token.txt`（已被 `.gitignore` 忽略，不入库）。录屏文件留在本机 `records`，不上传。

## 待办

- [x] 第一个工具页：第五人格抽珍宝概率计算器
- [x] 第二个工具页：推理之径步数计算器
- [x] 第三个工具页：第五人格角色卡抽取
- [x] 第四个工具页：第五人格技能与机制数值查询
- [x] 第五个工具页：区选概率静态查询页（含匿名数据）
- [x] 本机 HUD 连接页与本机 API（127.0.0.1:8765，录屏开关）
- [x] 博客文章改为独立页面（`blog/`，6 篇 + 列表页）
- [x] 品牌展示统一：主品牌「先算再玩」、简称「先算」、作者名「欧阳」
- [x] 全站配色四模式：跟随系统 / 白天（暖宣纸）/ 黑夜（暖墨黑）/ 定时（默认 18:30–06:30 黑夜）
- [x] 免费发布底座：`robots.txt`、`sitemap.xml`、自定义 `404.html`、全站 canonical / Open Graph 元数据
- [x] 「支持我」页面与全站入口：免费支持已开放，爱发电入口已接上
- [x] 全站导航加「CTF 笔记」入口，首页改为第五人格工具 + CTF 笔记双主线
- [x] CTF 栏目首批 9 篇：开篇 + SQL 注入、PHP 反序列化、图片隐写、EVTX、MQTT、binlog、RSA 交叉对、ret2text（公开脱敏版）
- [x] 官网宣传口径收敛：去掉「全部开源 / 纯本地计算」等过度表述，改为谦虚、可验证的说法
- [x] 第二批 CTF 笔记 7 篇：SM4 长度侧信道、二次剩余与 RSA 泄露、ret2shellcode、ret2plt、变量覆盖、滚动 XOR、自定义 base64（公开脱敏版）
- [x] 新增 CTF 资源推荐页：公开源站外链，区分练题 / 学习 / 工具 / 题解归档，附合规与使用建议
- [ ] 后续 CTF 笔记：继续从本地题解库挑选，先本地验证、脱敏后再上线
- [x] 第二版头像「算字骰子」上线：全站 favicon、apple-touch-icon、og:image 与页头 mark 同步换新（素材在 `assets/avatar/`）
- [x] 信息架构收口：顶部导航统一为第五人格 Hub / CTF 笔记 / 博客；首页双主线与固定标签、CTF 按方向索引、博客分组同步落地
- [x] 第五人格栏目原创装饰：Hub 主视觉与六卡徽记、珍宝/角色卡页主视觉、全站第五人格页齿轮水印与主题自适应
- [x] 许可收口：MIT → 非商业 · 禁止 AI 源可见许可，新增 `license.html`、全站 `noai` 元标记、AI 爬虫 Disallow 与旧版 MIT 例外说明
- [x] 工具口径与功能补全（2026-12-25）：新增 `tools/reference.html` 总览；抽珍宝加紫保底 / 免费抽数；推理之径加胜平负 / 冲刺 / 自然周 / 额外骰；角色卡加详情弹窗和基础数值展示；技能 / 区选 / HUD 补全口径与参考
- [x] 配色加第四档「定时」（2026-12-25）：`theme.js` 顶部 `TIMED` 定义 18:30 进黑夜、06:30 回白天，每分钟对表、切回前台补判；24 个页面下拉框同步加项
- [x] 爱发电入口填进 `support.html` 与首页（2026-12-25，只放平台外链，不放收款码）
- [ ] B 站充电开通后，把充电按钮补进 `support.html`