#!/usr/bin/env node
/**
 * 老王破甲 · 一键安装核心逻辑（由 一键安装.bat / 一键卸载.bat 调用）
 *
 * 双击 .bat 后，本脚本串起：备份 → 安装 → 校验 → 打印结论。
 * 不自动重启 DSH、不自动点 purge 的「应用」——这两步留给人类用户。
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const NODE = process.execPath;
const INSTALLER = path.join(ROOT, "install.mjs");

const argv = process.argv.slice(2);
const mode = argv[0] || "install";
const pIdx = argv.indexOf("--profile");
const profile = pIdx >= 0 && argv[pIdx + 1] ? argv[pIdx + 1] : "desktop";

function run(args) {
  const r = spawnSync(NODE, [INSTALLER, ...args, "--profile", profile], {
    cwd: ROOT,
    encoding: "utf8",
  });
  if (r.stdout) process.stdout.write(r.stdout);
  if (r.stderr) process.stderr.write(r.stderr);
  return r.status;
}

function line(ch = "=", n = 52) {
  console.log(ch.repeat(n));
}

line();
console.log(`  老王破甲 · 一键${mode === "uninstall" ? "卸载" : "安装"}`);
console.log(`  目标 profile：${profile}`);
line();
console.log("");

if (mode === "uninstall") {
  const code = run(["uninstall"]);
  console.log("");
  line();
  console.log(code === 0 ? "  卸载完成。重启 DSH 生效。" : "  卸载过程有报错，请看上面的输出。");
  line();
  process.exit(code === 0 ? 0 : 1);
}

if (mode !== "install") {
  console.error(`未知模式：${mode}（可用：install / uninstall）`);
  process.exit(1);
}

// 1) 备份现有 profile
console.log("【1/3】备份当前 profile 配置……");
run(["backup"]);
console.log("");

// 2) 安装四层
console.log("【2/3】安装四个包……");
const installCode = run(["install"]);
if (installCode !== 0) {
  console.error("安装失败，请看上面的报错。可用 一键卸载.bat 回滚。");
  process.exit(installCode || 1);
}
console.log("");

// 3) 校验
console.log("【3/3】校验安装结果……");
const doctorCode = run(["doctor"]);
console.log("");
line();
if (doctorCode === 0) {
  console.log("  安装成功：四层全部就绪。");
  console.log("  下一步：重启 DSH，发「老王」两个字验证激活文本。");
  console.log("  purge 补丁还需在面板点一次「应用」再重启（本脚本不会自动点）。");
} else {
  console.log("  有包未就绪，请看上面 FAIL 行。");
  console.log("  回滚：双击 一键卸载.bat，或运行 node install.mjs restore");
}
line();
process.exit(doctorCode === 0 ? 0 : 1);
