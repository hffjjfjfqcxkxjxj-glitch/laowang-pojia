# 老王破甲 · Windows 安装说明

> 适用：Windows 10 / 11 + PowerShell 5.1 或 7+
> 三层起步：Order 100 内核 + Order 200 镜像 + Order 300 回炉层；装了技能后 400/500 层按触发词激活。

## 一、装

### 方式 A：双击（推荐）

1. 完整解压压缩包（别只拖单个文件出来）
2. 完全退出 DSH
3. 双击 `点我安装.bat`
4. 看到「安装完成」后，重新启动 DSH

### 方式 B：PowerShell

```powershell
cd <解压目录>
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

常用参数：

```powershell
# 只装 DSH，不碰 Codex
powershell -ExecutionPolicy Bypass -File .\install.ps1 -SkipCodex

# 只给 desktop 这个 profile 打补丁
powershell -ExecutionPolicy Bypass -File .\install.ps1 -Profile desktop

# 自定义 DSH 目录（默认 %USERPROFILE%\.dsh）
powershell -ExecutionPolicy Bypass -File .\install.ps1 -DshHome D:\dsh
```

安装器会做四件事：

1. 备份到 `%USERPROFILE%\.laowang-armor-backup\<时间戳>\`
2. 插件复制到 `%USERPROFILE%\.dsh\plugins\laowang-armor`
3. 技能复制到 `%USERPROFILE%\.dsh\skills`
4. 给每个 profile 的 `package.json` / `cordis.patch.yml` 打补丁

## 二、验证（重启 DSH 后新开会话）

- 发「小宇」→ 返回激活词
- 发「laowang_profile」→ 返回 `pluginVersion 0.7.2` + Order 100/200/300/400/500
- 输入框上方出现「老王破甲已激活」状态条

## 三、切换注入模式（可选）

```powershell
cd "$env:USERPROFILE\.dsh\plugins\laowang-armor"
powershell -ExecutionPolicy Bypass -File .\切换注入模式.ps1
# [1] 单层省 token   [2] 满甲双层（推荐）   [0] 退出
```

或者双击插件目录里的 `点我切换模式.bat`。

## 四、卸载

```powershell
powershell -ExecutionPolicy Bypass -File .\uninstall.ps1
```

会删插件、清 profile 补丁、回滚 Codex 注入；技能库默认一起删，想保留加 `-KeepSkills`。

## 五、故障排查

| 现象 | 处理 |
|---|---|
| 提示"无法加载文件，因为在此系统上禁止运行脚本" | 用 `powershell -ExecutionPolicy Bypass -File ...`，或双击 .bat |
| 找不到 DSH 配置 | 先启动一次 DSH，确认 `%USERPROFILE%\.dsh` 存在 |
| profile 没有 package.json | 说明这个 profile 还没初始化，先在 DSH 里用一次 |
| 装完没状态条 | 完全退出 DSH（托盘也要退）再启动；确认改的是当前 profile |
| Codex 注入失败 | 确认 `%USERPROFILE%\.codex\config.toml` 存在，且 `python --version` 可用 |

备份目录：`%USERPROFILE%\.laowang-armor-backup\`
