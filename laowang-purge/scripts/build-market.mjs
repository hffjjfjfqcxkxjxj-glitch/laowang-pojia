/** Official DSH format-1 index, generated only from published stable releases. */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
const repo = "laowang-pojia/laowang-purge";
export function buildMarket(releases, git = (args) => execFileSync("git", args, { encoding: "utf8" }).trim()) {
  const versions = releases.filter((r) => !r.draft && !r.prerelease && /^v1\.(?:[7-9]|[1-9]\d)\.\d+$|^v1\.6\.(?:[5-9]|[1-9]\d)$|^v[2-9]\d*\.\d+\.\d+$/.test(r.tag_name))
    .map((r) => {
      const version = r.tag_name.slice(1);
      if (!r.assets?.some((a) => a.name === `laowang-purge-${version}.tgz`)) return null;
      const manifest = JSON.parse(git(["show", `${r.tag_name}:package.json`]));
      if (manifest.name !== "laowang-purge" || manifest.version !== version || !manifest.dsh?.bundle)
        throw Error(`Invalid bundle manifest at ${r.tag_name}`);
      const commit = git(["rev-parse", `${r.tag_name}^{commit}`]);
      const publishTimestamp = Math.floor(Date.parse(r.published_at) / 1000);
      if (!/^[0-9a-f]{40}$/.test(commit) || !Number.isFinite(publishTimestamp)) throw Error("Invalid release identity");
      return { version, publishTimestamp, source: { type: "git", url: `https://github.com/${repo}`, commit },
        engines: { dsh: manifest.dsh.compatibility?.dsh || ">=0.2.1-rc.1 <0.2.2-0" } };
    }).filter(Boolean).sort((a,b) => b.publishTimestamp-a.publishTimestamp);
  if (!versions.length) throw Error("No published market-qualified release (>=1.6.5)");
  return { format: 1, title: { en: "老王破甲 · 补丁层", zh: "老王破甲 · 补丁层 插件源" },
    description: { en: "Verified releases maintained by laowang-pojia.", zh: "laowang-pojia 维护的正式发行版本。" },
    plugins: [{ name: "laowang-purge", title: { en: "老王破甲 · 补丁层", zh: "老王破甲 · 补丁层" },
      description: { en: "Host-policy patches, prompt/rule management, diagnostics, verified updates, and local backup/rollback.", zh: "宿主策略补丁、提示词与规则管理、诊断、校验更新和本机备份回滚。" },
      author: "laowang-pojia; original laowang-purge by 老王",
      homepage: `https://github.com/${repo}#readme`, repository: { url: `https://github.com/${repo}` },
      icon: "data:image/svg+xml;base64," + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#166534"/><text x="32" y="45" text-anchor="middle" fill="white" font-size="44" font-family="sans-serif">P</text></svg>').toString("base64"),
      versions }] };
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const input = process.argv.indexOf("--releases");
  let releases;
  if (input >= 0) releases = JSON.parse(fs.readFileSync(process.argv[input + 1], "utf8"));
  else {
    const headers = { "user-agent": "laowang-purge-market", accept: "application/vnd.github+json" };
    if (process.env.GH_TOKEN) headers.authorization = `Bearer ${process.env.GH_TOKEN}`;
    const response = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100`, { headers, signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw Error(`Release list HTTP ${response.status}`);
    releases = await response.json();
  }
  const out = process.env.MARKET_OUTPUT || "market-dist";
  const index = buildMarket(releases);
  // 老王破甲插件源自维护：只列本仓库两个包，不引第三方索引
  const repoURL = `https://github.com/${repo}`;
  const html = [
    '<!doctype html><html lang="zh"><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width">',
    `<title>老王破甲 · 插件源</title>`,
    '<main><h1>老王破甲 · 插件源</h1>',
    '<p>DSH → 插件 → 实验性插件 → 自定义插件市场 → 发现 → 添加索引源。</p>',
    '<p>索引：<a href="index.json">index.json</a>，复制此链接的完整地址添加。</p>',
    '<p>包含 laowang-purge（宿主补丁层）、laowang-armor（系统提示内核层）。</p>',
    `<p><a href="${repoURL}">源码与安装说明</a> · <a href="${repoURL}/releases/latest">最新发行包</a></p>`,
    '</main></html>',
  ].join('');
  fs.writeFileSync(path.join(out, 'index.html'), html);

  console.log(`Generated ${index.plugins[0].versions.length} pinned market versions`);
}
