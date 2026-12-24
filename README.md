# 欧阳先算 · 先算再玩

个人站首版，纯静态，单文件 `index.html`，无外部依赖、无统计脚本、无字体 CDN。

线上地址：<https://5125927.github.io/>

## 本地预览

双击 `index.html` 即可，或用任意静态服务器。

## 目录

- `index.html`：首页（首页一句话 / 工具 / 博客 / 关于）
- `tools/treasure.html`：第五人格抽珍宝概率估算（200 / 250 抽保底、回声花费、出货概率）
- `tools/calc-treasure.js`：抽珍宝计算逻辑（可独立测试）
- `tools/dice.html`：第五人格推理之径步数估算（每日签到 / 三胜 / 月卡 / 二十面骰）
- `tools/calc-dice.js`：推理之径计算逻辑（纯函数 + 精确卷积概率）
- `.nojekyll`：告诉 GitHub Pages 不要走 Jekyll
- `README.md`：本文件

## 部署到 GitHub Pages（已上线）

1. 在 GitHub 新建 **公开** 仓库 `5125927.github.io`（不要初始化 README）。
2. 在本目录执行：

```powershell
git init
git add index.html README.md .nojekyll
git commit -m "init: 欧阳先算个人站 v1"
git branch -M main
git remote add origin https://github.com/5125927/5125927.github.io.git
git push -u origin main
```

3. 仓库 Settings → Pages → Source 选 `Deploy from a branch`，分支 `main` / 目录 `/ (root)`，保存。
4. 几分钟后访问 `https://5125927.github.io`。

## 以后绑定 xiansuan.fun

1. 在域名 DNS 添加记录（按 GitHub Pages 自定义域名提示）：
   - `www` → CNAME → `5125927.github.io`
   - 根域名 → A 记录 → GitHub Pages 的 4 个 IP（185.199.108.153 / .109.153 / .110.153 / .111.153）
2. 仓库 Settings → Pages → Custom domain 填 `xiansuan.fun`，保存并勾选 Enforce HTTPS。
3. 仓库根目录会自动生成 `CNAME` 文件。

## 公开前隐私检查

- 公开仓库只放 `index.html`、`README.md`、`.nojekyll`，不放备份、配置、密钥、证件、聊天记录。
- Git 提交身份使用 GitHub 提供的 noreply 地址，不含真实邮箱。
- 确认 GitHub 账号设置里已开启 **Keep my email addresses private**。
- 页面里只出现网名“欧阳先算”和 GitHub 用户名 `5125927`，不出现真实姓名、单位、城市、手机号。

## 工具口径与参考

- 抽珍宝：官方公示 50 抽 6.3%、100 抽 25%；2025-04-03 起常规赛季精华 200 抽必出稀世（官方平均单次 0.7%），记忆珍宝 250 抽必出（平均 0.5%）。页面用平滑累计风险曲线拟合 50 / 100 两个锚点，硬保底强制 100%，属估算而非官方逐抽概率表。单抽 96 回声、十连 960 回声。
- 推理之径：四面骰 1~4 均匀；二十面骰 10~20 均匀、10 回声/个、每日限购 1 个；每日签到 1 个四面骰；每场胜利 500 基础分，每日前 3 场每场再 +500 额外分；基础分受每周 42,000 上限约束；每 1000 分换 1 个四面骰。未计赛季冲刺加成、角色推演任务与活动赠送。
- 参考：<https://id5.163.com/news/update/20190807/26477_827001.html>、<https://wiki.biligame.com/dwrg/推理之径>。

## 待办

- [x] 第一个工具页：第五人格抽珍宝概率计算器
- [x] 第二个工具页：推理之径步数计算器
- [ ] 博客文章改为独立页面
- [ ] 注册 `xiansuan.fun` 并绑定
- [ ] 加“支持我”入口（只挂 B 站充电 / 爱发电，不在站内放收款码）