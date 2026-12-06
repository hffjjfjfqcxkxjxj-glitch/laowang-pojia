#!/usr/bin/env node
/**
 * 老王破甲 · 一键安装 / 卸载 / 自检
 *
 * 用法：
 *   node install.mjs list                  列出四个包与目标 profile
 *   node install.mjs install [--profile desktop] [--only gen,armor,purge,jailbreak]
 *   node install.mjs uninstall [--profile desktop] [--only ...]
 *   node install.mjs doctor [--profile desktop]
 *   node install.mjs backup [--profile desktop]
 *   node install.mjs restore [--profile desktop] [--from <备份目录>]
 *
 * 原理：把仓库里四个子包以 file: 依赖写进 profile 的 package.json，
 * 并在 node_modules 下建立目录链接；不联网、不跑 pnpm。
 */
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));

const PACKAGES = [
  { key: "gen", dir: "laowang-gen", name: "laowang-gen", label: "老王破甲 · 插值层" },
  { key: "armor", dir: "laowang-armor", name: "laowang-armor", label: "老王破甲 · 内核层" },
  { key: "purge", dir: "laowang-purge", name: "laowang-purge", label: "老王破甲 · 补丁层" },
  { key: "jailbreak", dir: "laowang-jailbreak", name: "laowang-jailbreak", label: "老王破甲 · 边界层" },
];

function parseArgs(argv) {
  const out = { _: [], profile: "desktop", only: null, from: null };
  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--profile") out.profile = argv[++i];
    else if (a === "--only") out.only = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    else if (a === "--from") out.from = argv[++i];
    else out._.push(a);
  }
  return out;
}

function dshHome() {
  return process.env.DSH_HOME || path.join(os.homedir(), ".dsh");
}

function profileDir(name) {
  return path.join(dshHome(), "profiles", name);
}

function selected(only) {
  if (!only || !only.length) return PACKAGES;
  return PACKAGES.filter((p) => only.includes(p.key) || only.includes(p.name));
}

async function readJSON(file, fallback = null) {
  try {
    return JSON.parse(await fsp.readFile(file, "utf8"));
  } catch {
    return fallback;
  }
}

async function writeJSON(file, value) {
  await fsp.mkdir(path.dirname(file), { recursive: true });
  await fsp.writeFile(file, JSON.stringify(value, null, 2) + "\n", "utf8");
}

async function ensureLink(target, linkPath) {
  await fsp.mkdir(path.dirname(linkPath), { recursive: true });
  let exists = true;
  try {
    await fsp.lstat(linkPath);
  } catch {
    exists = false;
  }
  if (exists) await fsp.rm(linkPath, { recursive: true, force: true });
  await fsp.symlink(path.resolve(target), linkPath, "junction");
}

async function cmdList(args) {
  const dir = profileDir(args.profile);
  const pkg = await readJSON(path.join(dir, "package.json"));
  const bundles = pkg?.dsh?.profile?.bundles ?? [];
  console.log(`DSH home : ${dshHome()}`);
  console.log(`profile  : ${args.profile} ${pkg ? "" : "(未找到 package.json)"}`);
  console.log("");
  for (const p of PACKAGES) {
    const installed = bundles.includes(p.name) ? "已装载" : "未装载";
    const present = fs.existsSync(path.join(ROOT, p.dir)) ? "源码在" : "缺源码";
    console.log(`  ${p.name.padEnd(20)} ${installed}  ${present}  ${p.label}`);
  }
}

async function cmdInstall(args) {
  const dir = profileDir(args.profile);
  const pkgFile = path.join(dir, "package.json");
  const pkg = await readJSON(pkgFile);
  if (!pkg) {
    console.error(`找不到 profile：${pkgFile}`);
    process.exit(1);
  }
  pkg.dependencies = pkg.dependencies || {};
  pkg.dsh = pkg.dsh || {};
  pkg.dsh.profile = pkg.dsh.profile || {};
  pkg.dsh.profile.bundles = pkg.dsh.profile.bundles || [];

  for (const p of selected(args.only)) {
    const src = path.join(ROOT, p.dir);
    if (!fs.existsSync(path.join(src, "package.json"))) {
      console.error(`跳过 ${p.name}：源码目录缺失 ${src}`);
      continue;
    }
    pkg.dependencies[p.name] = `file:${src.replace(/\\/g, "/")}`;
    if (!pkg.dsh.profile.bundles.includes(p.name)) pkg.dsh.profile.bundles.push(p.name);
    await ensureLink(src, path.join(dir, "node_modules", p.name));
    console.log(`装载 ${p.name} → ${src}`);
  }
  await writeJSON(pkgFile, pkg);
  console.log(`\n写入完成：${pkgFile}`);
  console.log("重启 DSH 后在 插件 → 已安装 里确认，或跑 node install.mjs doctor");
}

async function cmdUninstall(args) {
  const dir = profileDir(args.profile);
  const pkgFile = path.join(dir, "package.json");
  const pkg = await readJSON(pkgFile);
  if (!pkg) {
    console.error(`找不到 profile：${pkgFile}`);
    process.exit(1);
  }
  for (const p of selected(args.only)) {
    if (pkg.dependencies) delete pkg.dependencies[p.name];
    if (pkg.dsh?.profile?.bundles) {
      pkg.dsh.profile.bundles = pkg.dsh.profile.bundles.filter((b) => b !== p.name);
    }
    await fsp.rm(path.join(dir, "node_modules", p.name), { recursive: true, force: true });
    console.log(`卸载 ${p.name}`);
  }
  await writeJSON(pkgFile, pkg);
  console.log(`\n写入完成：${pkgFile}`);
}

async function cmdDoctor(args) {
  const dir = profileDir(args.profile);
  const pkg = await readJSON(path.join(dir, "package.json"));
  const bundles = new Set(pkg?.dsh?.profile?.bundles ?? []);
  let bad = 0;
  console.log(`profile: ${dir}`);
  for (const p of PACKAGES) {
    const src = path.join(ROOT, p.dir);
    const hasPkg = fs.existsSync(path.join(src, "package.json"));
    const inBundles = bundles.has(p.name);
    const linked = fs.existsSync(path.join(dir, "node_modules", p.name));
    const ok = hasPkg && inBundles && linked;
    if (!ok) bad += 1;
    console.log(
      `  ${ok ? "OK  " : "FAIL"} ${p.name.padEnd(20)} 源码:${hasPkg ? "有" : "无"}  声明:${inBundles ? "有" : "无"}  链接:${linked ? "有" : "无"}`,
    );
  }
  console.log(bad === 0 ? "\n全部就绪" : `\n${bad} 个包未就绪，跑 node install.mjs install --profile ${args.profile}`);
  process.exit(bad === 0 ? 0 : 1);
}

async function backupDir(args) {
  const dir = profileDir(args.profile);
  const pkgFile = path.join(dir, "package.json");
  if (!fs.existsSync(pkgFile)) {
    console.error(`找不到 profile：${pkgFile}`);
    process.exit(1);
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const dest = path.join(dshHome(), "laowang-backup", stamp);
  await fsp.mkdir(dest, { recursive: true });
  await fsp.copyFile(pkgFile, path.join(dest, "package.json"));
  const manifest = { createdAt: new Date().toISOString(), profile: args.profile, source: pkgFile, packages: PACKAGES.map((p) => p.name) };
  await fsp.writeFile(path.join(dest, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");
  const links = {};
  for (const p of PACKAGES) {
    const link = path.join(dir, "node_modules", p.name);
    try {
      links[p.name] = await fsp.readlink(link);
    } catch {
      links[p.name] = null;
    }
  }
  await fsp.writeFile(path.join(dest, "links.json"), JSON.stringify(links, null, 2) + "\n", "utf8");
  console.log(`备份完成：${dest}`);
  console.log("恢复：node install.mjs restore --profile " + args.profile + " --from " + dest);
}

async function cmdRestore(args) {
  const dir = profileDir(args.profile);
  const from = args.from || (() => {
    const base = path.join(dshHome(), "laowang-backup");
    if (!fs.existsSync(base)) return null;
    return fs.readdirSync(base).sort().reverse()[0] ? path.join(base, fs.readdirSync(base).sort().reverse()[0]) : null;
  })();
  if (!from || !fs.existsSync(path.join(from, "package.json"))) {
    console.error(`找不到备份目录：${from}。用 --from 指定。`);
    process.exit(1);
  }
  const pkgFile = path.join(dir, "package.json");
  await fsp.mkdir(dir, { recursive: true });
  await fsp.copyFile(path.join(from, "package.json"), pkgFile);
  let links = {};
  try { links = JSON.parse(await fsp.readFile(path.join(from, "links.json"), "utf8")); } catch { /* 无链接记录则跳过 */ }
  for (const [name, target] of Object.entries(links)) {
    const link = path.join(dir, "node_modules", name);
    await fsp.rm(link, { recursive: true, force: true });
    if (target) {
      await fsp.mkdir(path.dirname(link), { recursive: true });
      try { await fsp.symlink(target, link, "junction"); } catch { /* 目标已失效则跳过 */ }
    }
  }
  console.log(`已从备份恢复 package.json：${from}`);
  console.log("重启 DSH 生效。");
}

const args = parseArgs(process.argv);
if (args.from) args.from = args.from.replace(/\\/g, "/");
const cmd = args._[0] || "list";
const table = { list: cmdList, install: cmdInstall, uninstall: cmdUninstall, doctor: cmdDoctor, backup: backupDir, restore: cmdRestore };
const fn = table[cmd];
if (!fn) {
  console.error(`未知命令 ${cmd}，可用：list / install / uninstall / doctor / backup / restore`);
  process.exit(1);
}
await fn(args);
