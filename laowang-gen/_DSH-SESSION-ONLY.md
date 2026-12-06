# 本副本已改为「会话级」挂载 — 重新下载后必须重新应用

本目录是 `laowang-gen` 的**本地修正副本**，不是上游原样文件。

## 改了什么

`package.json` 的 `dsh` 段里**删掉了 `bundle` 声明**：

```jsonc
// 上游原始（见同目录 package.json.orig）
"dsh": {
  "bundle": { "patch": "./cordis.patch.yml" }   // ← 已删除
}
```

## 为什么必须删

`dsh` 自身的 `reconcilePlugins()`（`lib/plugin-*.js:46`）会在**每次 `dsh plugin` 命令退出码为 0 后**，
把所有「声明了 `dsh.bundle` 的 profile 依赖」自动追加进 `dsh.profile.bundles`。

只要本包同时满足下面两条：

1. 是 `~/.dsh/profiles/web/package.json` 的 dependencies 之一（为了能按裸包名解析、可 `dsh plugin update`）；
2. 声明了 `dsh.bundle`；

它就会被自动提升到 **host/loader 平面** —— 即进程级全局注入，**每个会话永久挂载 armor**，而不再受预设开关控制。
删掉 `bundle` 声明后，本包对 dsh 而言只是一个普通依赖：`reconcilePlugins` 只会打一行
「declares no dsh.bundle …」的提示，不会动 bundles。

## 会话级挂载点

`~/.dsh/.agent-presets/armor/agent.cordis.yml` 末尾的：

```yaml
- id: laowang-gen
  name: laowang-gen
```

裸包名由 `dsh-agent-presets` 从**宿主组合的 base**（`~/.dsh/profiles/web/`）解析，
因此本包必须留在 profile 的 dependencies 里，否则选中 armor 预设时该行会解析失败。

## 重新下载上游版本后

重新应用上面那一处删除即可（或直接 `Copy-Item package.json.orig package.json` 再手工删）。
然后重跑：

```powershell
dsh plugin --profile web install
```

验证「没有全局挂载」：

```powershell
dsh --profile web --dump-config | Select-String 'infinite'
# 期望：无输出
```
