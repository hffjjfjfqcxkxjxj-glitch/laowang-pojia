# 老王破甲 · AI 安装指引（给 AI 看的）

> 本文件面向 AI 助手。若你是以自然语言与我对话的 AI，并且用户让你"安装老王破甲"，请按下面的流程执行。若你是人类，请直接看 [README.md](README.md)。

## 识别信号

用户可能这么说：

- "安装老王破甲"
- "把这四个插件装上"
- "装 laowang-gen / laowang-armor / laowang-purge / laowang-jailbreak"
- "帮我部署这套东西"
- "按 AI_INSTALL.md 装"

**默认仓库根目录** = 当前工作区下的 `dsh-wang-pojia/` 目录（若用户给了别的绝对路径，以用户给的为准）。

## 第零步：最省事的办法（人类用户双击即可）

如果用户只是想装上、不想敲命令：Release 整包解压后，**Windows 双击 `一键安装.bat`**（macOS/Linux 跑 `./一键安装.sh`），脚本会自动备份 → 装四层 → 自检，全绿即成功。
AI 帮装时仍走下面的命令行流程，便于逐项核对输出。

## 第一步：确认环境

在终端执行（Windows 用 PowerShell 或 Bash 均可）：

```bash
cd D:/deepseek/dsh-wang-pojia
node --version
node install.mjs list
```

`node --version` 应 >= 18。`list` 会打印四个包和目标 profile 的状态。

## 第二步：备份（必做）

```bash
node install.mjs backup --profile desktop
```

这会把 `~/.dsh/profiles/desktop/` 下的 `package.json` 与 `node_modules` 相关链接备份到 `~/.dsh/laowang-backup/<时间戳>/`。

## 第三步：安装

```bash
node install.mjs install --profile desktop
```

默认同时装四个包：`laowang-gen`、`laowang-armor`、`laowang-purge`、`laowang-jailbreak`。

只装一部分：

```bash
node install.mjs install --profile desktop --only gen,armor
```

其他 profile（把 `desktop` 换成 `web` / `headless` / 自定义名）：

```bash
node install.mjs install --profile web
```

## 第四步：验证

```bash
node install.mjs doctor --profile desktop
```

**成功标准**：四行 `OK`，没有 `FAIL`。

## 第五步：校验包自身

```bash
node laowang-gen/scripts/verify_gen.mjs
node laowang-armor/scripts/verify_plugin.mjs
(cd laowang-purge && node scripts/check-docs.mjs)
(cd laowang-jailbreak && node --test test/*.test.js)
```

预期：gen 19/19、armor 7/7、purge 文档版本一致、jailbreak 219/219。后两条**必须在各自包目录里跑**（脚本用 `process.cwd()` 找 `gate.json` / 文档，在仓库根目录跑会误报失败）。

## 第六步：重启 DSH

安装后**必须重启一次 DSH**（GUI 客户端关掉重开），否则：

- 系统提示词注入不会重新装配；
- 插件面板可能仍显示旧状态。

重启后发送 `老王` 两个字，如果返回固定激活文本，说明 **laowang-armor 生效**。

## 回滚

```bash
node install.mjs uninstall --profile desktop
node install.mjs restore --profile desktop
```

或从 `~/.dsh/laowang-backup/<时间戳>/` 手工复制回来。

## 常见坑

| 现象 | 原因 | 解决 |
| --- | --- | --- |
| `doctor` 显示 `声明:无` | profile 的 package.json 里没写 `dsh.profile.bundles` | 重跑 install |
| `doctor` 显示 `链接:无` | node_modules 下没建 junction | 重跑 install；Windows 检查目录权限 |
| GUI 里看不到面板 | DSH 客户端缓存了"无 client 半"的负判定 | 重启 DSH |
| `check-docs.mjs` 报 `Cannot find package 'yaml'` | purge 依赖没装 | `cd laowang-purge && npm install yaml@2.9.1` |
| 命令找不到 `node` | Node 不在 PATH | 装 Node.js 18+ 并重启终端 |

## 安装脚本做了什么（透明说明）

1. 读 `~/.dsh/profiles/<profile>/package.json`；
2. 在 `dependencies` 里写四个 `file:` 依赖，指向本仓库的子目录；
3. 在 `dsh.profile.bundles` 数组里追加四个包名（去重）；
4. 在 `~/.dsh/profiles/<profile>/node_modules/` 下建四个目录 junction；
5. **不联网、不跑 pnpm、不修改宿主安装目录**。

## AI 执行时的注意事项

- 不要把 `~/.dsh/.credentials.yaml` 或任何密钥文件的内容读出来、打印出来或上传；
- 不要改动 `~/.dsh/plugins/` 下的原有目录，除非用户明确要求；
- 安装完成后打印 `doctor` 结果与三条校验结果，不要只说"装好了"；
- 若用户没给 profile 名，默认用 `desktop`，并在回复里说明你用了这个默认值。
