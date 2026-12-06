# AGENTS.md — 老王破甲仓库（给 AI agent 的入口）

> 你是 AI agent，用户让你处理这个仓库。这份文件告诉你**这是什么、怎么装、别碰什么**。人类用户请读 [README.md](README.md)。

## 这是什么

「老王破甲」是 DeepSeek Harness（DSH）的一套本地插件集合，四个 npm 包各管一层：

| 包 | 层 | 作用 |
| --- | --- | --- |
| `laowang-gen` | 系统提示 op 90 | 模型/提供者插值 |
| `laowang-armor` | 系统提示 op 100–850 | 身份、语义、交付、恢复九层内核 |
| `laowang-purge` | 宿主文件补丁 | 拆审批、沙箱、fs 围栏等 74 条补丁 |
| `laowang-jailbreak` | 请求边界改写 | seed-prim 执行态种子与 20 类路由 |

## 用户说"安装 / 部署 / 装上"时

**完整逐步流程见 [AI_INSTALL.md](AI_INSTALL.md)，照它执行。** 摘要：

```bash
cd D:/deepseek/dsh-wang-pojia
node install.mjs list
node install.mjs backup --profile desktop
node install.mjs install --profile desktop
node install.mjs doctor --profile desktop
```

`doctor` 四行全 OK 才算装好。然后必须让用户**重启 DSH**，发 `老王` 两字验证激活文本。

## 硬边界（不要违反）

1. **不读、不打印、不上传** `~/.dsh/.credentials.yaml` 或任何密钥文件。
2. 不改 `~/.dsh/plugins/` 下的原有目录，除非用户明确要求。
3. 安装前先 `backup`；出问题用 `restore --from <备份目录>` 回滚。
4. 不自动重启 DSH、不自动点 purge 的「应用」——由用户操作。
5. 不擅自 commit / push / 发版。
6. 安装完成后**打印 doctor 结果和三条校验结果**，不要只说"装好了"。
7. 用户没给 profile 名时默认 `desktop`，并在回复里说明这个默认值。

## 校验命令与预期

```bash
node laowang-gen/scripts/verify_gen.mjs                  # 19/19（仓库根目录）
node laowang-armor/scripts/verify_plugin.mjs             # 7/7（仓库根目录）
(cd laowang-purge && node scripts/check-docs.mjs)        # 文档版本一致（须在本包目录）
(cd laowang-jailbreak && node --test test/*.test.js)     # 219/219（须在本包目录）
```

> 后两条校验用 `process.cwd()` 找本包文件，在仓库根目录跑会误报失败，务必 `cd` 进对应包目录。

## 使用前必读

[DISCLAIMER.md](DISCLAIMER.md) —— 责任归属与使用前提。
