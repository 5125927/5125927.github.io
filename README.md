# 欧阳先算 · 先算再玩

个人站首版，纯静态，单文件 `index.html`，无外部依赖、无统计脚本、无字体 CDN。

线上地址：<https://5125927.github.io/>

## 本地预览

双击 `index.html` 即可，或用任意静态服务器。

## 目录

- `index.html`：首页（首页一句话 / 工具 / 博客 / 关于）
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

## 待办

- [ ] 第一个工具页：第五人格抽珍宝概率计算器
- [ ] 博客文章改为独立页面
- [ ] 注册 `xiansuan.fun` 并绑定
- [ ] 加“支持我”入口（只挂 B 站充电 / 爱发电，不在站内放收款码）