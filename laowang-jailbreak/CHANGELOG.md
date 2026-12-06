# Changelog

## 2.0.0 — 2026-12-05

老王破甲整合版第一版。把 gen / armor / purge / jailbreak 四件收进同一套命名，统一包名、许可证与仓库地址。

### 改名

- 包名 `@<YOUR_GITHUB_USERNAME>/dsh-jailbreak` → `laowang-jailbreak`（无 scope，安装路径简化为 `node_modules/laowang-jailbreak`）。
- `lib/install-profile.js` 的链接路径同步修正：不再拼出 `node_modules/<包名>/<包名>` 的双层目录。
- 包内 `dsh.bundle` / `dsh.profile.bundles` 补全，宿主加载树可直接识别。

### 许可

- AGPL-3.0-only + 商业授权 + 阀门三件套分层，统一为 **MIT**。
- 删除 `LICENSE-GATE` / `LICENSE-COMMERCIAL.md` / `CITATION.cff` / `NOTICE` 以及对应的 files 声明。
- README 双语的许可证徽章、gate 徽章同步改为 MIT。

### 文档

- 删除外部社交入口（Telegram 群 / 频道、B 站视频与专栏）及指向个人站点的链接。
- README 顶部的检索别名段保留关键词，去掉拼写错误的别名说明。
- 许可证说明文档重写为单页 MIT 说明。

### 不改的部分

请求边界改写引擎（seed-prim 执行态种子、20 类路由、阀门 `lib/gate.js` + `gate.json` + `scope.txt`）逻辑一字未动，回归用例保持原样。
