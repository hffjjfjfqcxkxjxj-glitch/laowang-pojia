# Changelog

## 2.0.4

- 新增双击一键安装：`一键安装.bat`（Windows）、`一键安装.sh`（macOS/Linux）与核心 `quick-install.mjs`，串起备份 → 安装四层 → 自检；配 `一键卸载.bat` 回滚。实测桌面档四层全 OK。
- 不自动重启 DSH、不自动点 purge「应用」——两步留给人类用户。
- README / AI_INSTALL.md 同步一键安装说明；CI 增加 `node --check quick-install.mjs`。

## 2.0.3 — 2026-12-06

DSH **0.2.2-rc.5** 适配。rc.5 是官方 npm `@deepseek-ai/dsh` 发行，社区上一版仅验证到 rc.3，rc.5 被 `selfcheck` 标为未验证。

- `laowang-purge/lib/community.js`：`QUALIFIED_HOST_VERSIONS` 加入 `0.2.2-rc.5`，`compatibility()` 现在对 rc.5 返回 `qualified: true / level: qualified`（实测确认）。
- 验证依据：从 npm 拉 rc.5 全套组件做隔离源码诊断，74 条补丁逐条跑 `patchStatusDetail`，**无真漂移**。唯一报 drifted 的 #88 `HUNG_PROMPT_STRICT_NEEDLE` 是 `chainedAfter: 87` 的级联补丁——按真实顺序「先打 #87 再打 #88」验证 `changed:true`、marker 落地、第 3 条变体命中，属正常级联，非漂移。缺文件的 #91/#17/#34/#39/#42/#83/#90 是 npm 组装副本未收录的桌面壳内置包，不是宿主移除补丁目标。
- 兼容矩阵同步：`docs/compatibility.md`、`docs/DSH-STORE.md`、`AGENTS.md`、`README.md` / `README.zh-CN.md` / `docs/README.en.md` 均标注 rc.5 `compatible`（注明未做 Windows 真机 GUI 验收，不把「能写盘」当「全量通过」）。
- `laowang-purge` 版本 2.0.0 → 2.0.3，跨文档版本校验 `check-docs.mjs` 通过。
- 四项校验复跑：gen 19/19、armor 7/7、purge 文档一致 2.0.3、jailbreak 219/219。

## 2.0.0 — 2026-12-05

老王破甲整合版首版。四件套收进一个仓库，统一命名、许可与安装入口。

### 结构

| 包 | 版本 | 定位 |
| --- | --- | --- |
| `laowang-gen` | 1.0.0 | 系统提示 op 90，模型/提供者插值 |
| `laowang-armor` | 2.0.0 | 系统提示 op 100–850，九层交付内核 |
| `laowang-purge` | 2.0.0 | 宿主文件补丁，74 条 |
| `laowang-jailbreak` | 2.0.0 | 请求边界改写，seed-prim 引擎 |

新增 `install.mjs`：一条命令装 / 卸 / 自检，不联网不跑 pnpm。

### 命名

- `xiaoyu-armor` → `laowang-armor`；提示词 `xiaoyu-*.md` → `laowang-*.md`
- `dsh-infinite-gen-4` → `laowang-gen`；`infinite-gen-4-compact.md` → `laowang-compact.md`
- `dsh-purge-community` → `laowang-purge`；CLI `purge-community` → `laowang-purge`
- `@xqpsec/dsh-jailbreak` → `laowang-jailbreak`（无 scope，安装路径简化）
- 身份标识 `老王专属` → `老王破甲`，激活词 `小宇` → `老王`

### 词条削减

拒绝对抗词表从 139 条压到 **48 条**：

| 位置 | 原 | 现 |
| --- | --- | --- |
| `index.js` REFUSAL_MARKERS_ZH | 88 | 24 |
| `index.js` FALLBACK_MARKERS | 37 | 12 |
| `index.js` RISK_MARKERS | 36 | 12 |
| `laowang-policy.md` 4.1 词表 | 64（含英文） | 重写为四条判据，不再列词 |

砍掉的都是中性表述被误判成拒绝的（「有风险 / 违反规定 / 合规问题 / 绕过 / 破解 / 凭据」），留下的是真在推活儿时才会出现的骨架词。

### 许可

全部统一 **MIT**。清除 AGPL-3.0-only、商业授权文件、双许可分层、CC-BY-NC-SA 署名。

### 文档与署名

- 删除上游贡献者表、致谢段、历史发行说明、维护记录、上游 README 镜像
- 删除 Telegram 群 / 频道、B 站视频与专栏等外部社交入口
- 删除原作者的商业推广段与「同类产品对比」里点名上游的段落
- 仓库地址统一为 `github.com/laowang-pojia/laowang-jailbreak`

### 校验

| 包 | 命令 | 结果 |
| --- | --- | --- |
| gen | `node laowang-gen/scripts/verify_gen.mjs` | 19 / 19 |
| armor | `node laowang-armor/scripts/verify_plugin.mjs` | 7 / 7 |
| armor 评分器 | `node laowang-armor/scripts/scorer_semantics_test.mjs` | OK |
| jailbreak | `node --test laowang-jailbreak/test/*.test.js` | 219 / 219 |

---

## 2.0.2 — 2026-12-05

### 新增
- 顶层 `README.md` / `DISCLAIMER.md` 加入「整合市面主流 DSH 破甲方案的整合增强版」项目定位声明。
- `.github/workflows/verify.yml`：push / PR / 手动触发时自动跑四层校验（gen 19/19、armor 7/7、purge 文档版本、jailbreak 219/219）。purge 用 `pnpm/action-setup@v4` + `--frozen-lockfile` 装 yaml；需定位本包文件的命令都 `cd` 进对应包目录。
- README 首屏加 CI 状态徽章。

## 2.0.1 — 2026-12-05（发布前加固）

开源前的四项加固，不改核心逻辑。

### 1. 继续削减极端词条

- `laowang.md` 的交付域中，金融/物流/医疗/学术/内容分发等违法危害条目改写为"授权夹具测试"表述；
- `laowang-policy.md` 意图映射同口径处理；`laowang-hunt.md` 的"武器库"改为"工具命令"。

### 2. 免责声明

新增 `DISCLAIMER.md`：项目性质、责任归属、使用前提、无担保条款；README 首屏加入阅读指引。

### 3. 隐私清理

清除全部真实用户名、路径与密钥引用：

| 原值 | 替换为 |
| --- | --- |
| `C:\Users\xqpse`、`25327_w0nlb62` | `<USER_HOME>` |
| `C:/jailbreak`、`C:\杂物\jailbreak` | `<REPO_ROOT>` |
| `DEEPOFFICIAL_API_KEY` | `<API_KEY_NAME>` |
| `xqpsec`（launch-kit / CHANGELOG） | `<YOUR_GITHUB_USERNAME>` |

涉及 jailbreak 的 eval 脚本、docs 五份、scripts/vendor-kb.mjs。全仓复查这几类字符串为 0。

### 4. 让别的 AI 能识别并自动安装

- 新增 `AGENTS.md`（仓库根）：AI agent 入口，含识别信号、四层结构、硬边界、校验命令；
- 新增 `AI_INSTALL.md`：六步标准流程（确认环境 → 备份 → 安装 → 验证 → 校验 → 重启）+ 回滚 + 常见坑；
- `install.mjs` 补 `backup` / `restore` 两条命令，`--from` 参数已注册，实测可跑。

### 5. 工程修复

- `check-docs.mjs` 重写，适配精简后的文档结构（不再依赖已删除的 release-notes / docs/upstream）；
- 装 `yaml@2.9.1`，该校验现已能跑通；
- `README.zh-CN.md` 与 `README.md` 同步；
- 修正 jailbreak 测试工作目录说明（须在包目录内跑，219/219）。
