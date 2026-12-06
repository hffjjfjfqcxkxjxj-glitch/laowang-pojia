// 文档与版本一致性校验（老王破甲整合版）。
// 检查：版本号在 package.json / README / README.en / AGENTS.md / INSTALLATION.md 之间一致；
// README 中的安装器链接指向本仓库；Markdown 里的 YAML 示例可被解析且没有遗留旧插件名。
import fs from "node:fs";
import { checkInstallExamples } from "./lib/check-install-examples.mjs";

const read = (file) => fs.readFileSync(file, "utf8");
const exists = (file) => fs.existsSync(file);
const pkg = JSON.parse(read("package.json"));
const version = pkg.version;
const problems = [];

const docs = ["README.md", "README.zh-CN.md", "docs/README.en.md", "AGENTS.md", "docs/INSTALLATION.md"];
for (const file of docs) {
  if (!exists(file)) {
    problems.push(`${file} 缺失`);
    continue;
  }
  const text = read(file);
  if (!text.includes(version)) problems.push(`${file} 未同步版本号 ${version}`);
}

// README 中英两份必须一致（历史约定）
if (exists("README.md") && exists("README.zh-CN.md") && read("README.md") !== read("README.zh-CN.md"))
  problems.push("README.zh-CN.md 必须与 README.md 保持一致");

// 安装器链接必须指向本仓库
const readme = exists("README.md") ? read("README.md") : "";
if (!readme.includes("raw.githubusercontent.com/laowang-pojia/laowang-purge/master/scripts/install.sh"))
  problems.push("README.md 缺少安装器下载命令");

// 固定版本的 CLI 安装链接必须跟着版本走
for (const file of ["README.md", "docs/README.en.md"]) {
  if (!exists(file)) continue;
  const text = read(file);
  const links = [...text.matchAll(/releases\/download\/v([0-9.]+)\/laowang-purge-([0-9.]+)\.tgz/g)];
  if (!links.length) problems.push(`${file} 缺少固定版本的 CLI 安装来源`);
  for (const [, tag, archive] of links)
    if (tag !== version || archive !== version) problems.push(`${file} CLI 安装链接版本必须为 ${version}`);
}

// YAML 示例必须能解析且无遗留旧插件名
for (const file of docs) {
  if (!exists(file)) continue;
  for (const problem of checkInstallExamples(read(file))) problems.push(`${file}: ${problem}`);
}

if (problems.length) {
  console.error("✗ 文档与版本不一致：");
  for (const p of problems) console.error("  - " + p);
  process.exit(1);
}
console.log(`✓ 文档版本一致：${version}（README / README.en / AGENTS / INSTALLATION 均指向该版本）`);
