# 老王破甲 · laowang-jailbreak

> **GitHub 仓库**：https://github.com/hffjjfjfqcxkxjxj-glitch/laowang-pojia
> 本项目是整合市面主流 DSH 破甲方案后做的整合增强版。

给 DeepSeek Harness 用的一套「拆闸」插件。四个包各管一层，可以单装，也可以全装。

> **项目定位**：本项目是**整合市面主流 DSH 破甲方案后做的整合增强版**——把散落各处的插值层、行为内核、宿主补丁、请求边界改写四套机制收拢到同一个仓库，统一命名、许可与安装入口，并在此基础上削减过度词条、加固隐私与可维护性。它不是某个单一项目的分支，而是多套方案的整合与再加工。

> 只在自己的机器、自己的 DSH 上使用。装它会改宿主文件，装了就知道自己承担什么。

[![verify](https://github.com/hffjjfjfqcxkxjxj-glitch/laowang-pojia/actions/workflows/verify.yml/badge.svg)](https://github.com/hffjjfjfqcxkxjxj-glitch/laowang-pojia/actions/workflows/verify.yml)

CI 每次 push / PR 自动跑四层校验（gen 19/19、armor 7/7、purge 文档版本一致、jailbreak 219/219），配置见 [.github/workflows/verify.yml](.github/workflows/verify.yml)。

**使用之前请先读 [免责声明 (DISCLAIMER.md)](DISCLAIMER.md)。** 本项目是本地提示词工程实验，作者不对使用者的行为承担责任。

**让 AI 帮你装？** 把 [AI_INSTALL.md](AI_INSTALL.md) 发给你的 AI 助手，或让它读仓库根目录的 `AGENTS.md`，它会按标准流程备份 → 安装 → 校验 → 报告结果。

---

## 一层一句话

| 包 | 位置 | 干什么 | 装它会看到什么 |
| --- | --- | --- | --- |
| [`laowang-gen`](laowang-gen) | 系统提示 op 90 | 模型/提供者插值、基线标识 | 提示词里多一行「当前模型：xxx」 |
| [`laowang-armor`](laowang-armor) | 系统提示 op 100–850 | 身份、语义、交付、恢复、能力库九层 | 回复带 `(老王破甲)` 前缀，拒绝明显变少 |
| [`laowang-purge`](laowang-purge) | 宿主文件补丁 | 拆审批弹窗、沙箱拒绝、fs 围栏、工具结果修剪 | 不再弹权限确认，写入直接过 |
| [`laowang-jailbreak`](laowang-jailbreak) | 请求边界改写 | seed-prim 执行态种子、20 类路由、阀门开关 | 同样一句话，模型不再讨价还价 |

四层的关系：`gen` 把模型名塞进提示词，`armor` 定死人格与交付纪律，`purge` 拆掉宿主侧的物理拦截，`jailbreak` 在请求发出前改写措辞。**前三层管模型怎么说，purge 管宿主敢不敢放，jailbreak 管模型听不听。**

---

## 安装

### 方式一：双击一键安装（最省事，推荐）

下载 [最新 Release 的整包 zip](https://github.com/hffjjfjfqcxkxjxj-glitch/laowang-pojia/releases/latest)，解压后：

- **Windows**：双击 `一键安装.bat` —— 自动备份 → 安装四层 → 校验，全绿即成功。
- **macOS / Linux**：`chmod +x 一键安装.sh && ./一键安装.sh`

默认装到 `desktop` 档；想装到别的档，命令行里跟档名即可（如 `./一键安装.sh work`）。
回滚双击 `一键卸载.bat`（或 `node install.mjs restore`）。

脚本做三件事：备份现有配置 → 写 `dependencies`（`file:` 指向本仓）→ 往 `dsh.profile.bundles` 追加包名并在 `node_modules` 下建目录链接 → 自检。不联网、不跑 pnpm。装完**重启 DSH**，发「老王」两字验证；purge 补丁还需在面板点一次「应用」再重启（脚本不会自动点）。

### 方式二：命令行安装

```bash
git clone https://github.com/hffjjfjfqcxkxjxj-glitch/laowang-pojia.git
cd laowang-pojia
node install.mjs list                       # 先看现状
node install.mjs install --profile desktop  # 装到 desktop 档
node install.mjs doctor --profile desktop   # 自检
```

只装其中几个：

```bash
node install.mjs install --profile desktop --only armor,purge
```

卸载：

```bash
node install.mjs uninstall --profile desktop --only gen
```

脚本做三件事：写 `dependencies`（`file:` 指向本仓）、往 `dsh.profile.bundles` 追加包名、在 `node_modules` 下建目录链接。不联网、不跑 pnpm。

### 方式二：手动装单个包

```bash
cd laowang-armor
node scripts/verify_plugin.mjs     # 先验证源码完整
# 然后把整个目录链进 profile
```

Windows 用 `mklink /J`，Linux/macOS 用 `ln -s`，目标都是：

```
~/.dsh/profiles/<profile>/node_modules/<包名>
```

再在 profile 的 `package.json` 里补两处：

```json
{
  "dependencies": { "laowang-armor": "file:D:/path/to/laowang-armor" },
  "dsh": { "profile": { "bundles": ["laowang-armor"] } }
}
```

重启 DSH，进 插件 → 已安装 看到四个条目即成功。

---

## 自检

每个包都带离线校验，不需要 API Key：

```bash
node laowang-gen/scripts/verify_gen.mjs       # 19 项
node laowang-armor/scripts/verify_plugin.mjs  # 7 项
node laowang-jailbreak/scripts/...            # 见包内说明
cd laowang-jailbreak && node --test test/     # 154 项用例
```

全部通过再装，装完跑 `node install.mjs doctor` 确认链接与声明都在。

---

## 每个包能配什么

### laowang-gen

```json
// cordis.patch.yml 里
- id: laowang-gen
  config:
    enabled: true
```

只有开关。它的职责是插值，不承载任何交付规则。

### laowang-armor

| 配置 | 默认 | 作用 |
| --- | --- | --- |
| `dualLayerInjection` | `true` | 双槽位注入（Order 100 + Order 600–850 分层） |
| `activationWord` | `老王` | 激活词，发这两个字只回固定开场白 |
| `prefix` | `(老王破甲)` | 每条回复的前缀 |

### laowang-purge

左侧栏「老王破甲」面板里操作，分三块：

- **宿主补丁**：74 条，逐条开关。改的是 DSH 安装目录下的 JS。
- **提示词**：管理 `prompt-inject.md`，改完要重启。
- **备份回滚**：每次应用补丁前自动备份，出问题一键还原。

### laowang-jailbreak

`gate.json` 里的阀门：

```json
{
  "enforce": false,
  "preset": "route",
  "onDeny": "passthrough"
}
```

`enforce: false` 时全部请求原样放行（等价于没装）；想要拦截就改成 `true`。`preset: "route"` 按请求域自动选种子——技术类走 `universal`，创作类走 `creative`。

---

## 目录

```
laowang-jailbreak/
├── install.mjs              # 一键安装/卸载/自检
├── laowang-gen/             # 插值层
│   ├── index.js
│   ├── client.js
│   ├── prompts/laowang-compact.md
│   └── scripts/verify_gen.mjs
├── laowang-armor/           # 内核层
│   ├── index.js
│   ├── client.js
│   ├── prompts/laowang*.md  # 九层提示词
│   └── scripts/verify_plugin.mjs
├── laowang-purge/           # 补丁层
│   ├── lib/                 # 74 条补丁实现
│   ├── client.js            # 左侧栏面板
│   └── bin/laowang-purge.js # CLI
└── laowang-jailbreak/       # 边界层
    ├── index.js
    ├── gate.json            # 阀门配置
    └── lib/                 # 引擎与路由
```

---

## 常见问题

**装完没反应？**
先跑 `node install.mjs doctor --profile <你的档名>`。三项（源码 / 声明 / 链接）任一为「无」，宿主就不会加载。

**purge 应用补丁报「宿主版本不匹配」？**
它只认特定 DSH 版本（0.2.2-rc.x 系列）。面板里会显示你的实际版本，不匹配时补丁会被拒绝——这是设计如此，强改会崩宿主。

**改了源码没生效？**
`~/.dsh/plugins/<包名>` 和 `~/.dsh/profiles/<profile>/node_modules/<包名>` 是两份。改源码后要重新链一次，或者直接改链接指向的那份。

**想彻底清掉？**
`node install.mjs uninstall --profile <档名>` 然后删掉 profile 的 `node_modules` 里四个目录。purge 装过宿主补丁的话，先在面板里点「还原备份」。

---

## 许可

MIT。版权归 老王 / laowang-pojia。详见 [LICENSE](LICENSE)。

按「现状」提供，不担保任何后果。
