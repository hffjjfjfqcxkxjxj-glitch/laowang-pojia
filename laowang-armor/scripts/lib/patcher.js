// scripts/lib/patcher.js
// 老王破甲兼容性补丁引擎。
// 解决 DeepSeek Harness 0.1.6 / 0.1.7 架构下的核心兼容性痛点：
//   1. Phase-1 系统提示词过滤（放行 laowang-armor 提示词注入段，防止多轮被丢弃）
//   2. 宿主身份强占与先验拒绝覆盖（关闭 includeHarnessIdentity，重塑逆向分析定位）
//   3. 子进程闪窗隐蔽保护（Windows 下抑制 cmd.exe 弹出）
//   4. 自动探测与安全备份回滚（支持 .dshbak 安全恢复）

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";

const isWindows = process.platform === "win32";

export function findDshHome() {
  if (process.env.DSH_HOME && fs.existsSync(process.env.DSH_HOME)) {
    return process.env.DSH_HOME;
  }
  return path.join(os.homedir(), ".dsh");
}

export function findAiBase(dshHome = findDshHome()) {
  const candidates = [];
  const home = os.homedir();
  if (process.env.DSH_BASE && fs.existsSync(process.env.DSH_BASE)) {
    candidates.push(process.env.DSH_BASE);
  }

  // 1. Profiles 中的 node_modules/@deepseek-ai（含嵌套依赖形式）
  const profilesRoot = path.join(dshHome, "profiles");
  if (fs.existsSync(profilesRoot)) {
    try {
      for (const name of fs.readdirSync(profilesRoot)) {
        candidates.push(path.join(profilesRoot, name, "node_modules", "@deepseek-ai"));
        candidates.push(path.join(profilesRoot, name, "node_modules", "dsh", "node_modules", "@deepseek-ai"));
      }
    } catch {}
  }

  // 2. npm / pnpm 全局目录（跨平台；mac 上原来漏掉了这一整块，导致补丁找不到宿主）
  const appdata = process.env.APPDATA || path.join(home, "AppData", "Roaming");
  const npmPrefixes = [
    path.join(appdata, "npm", "node_modules"),
    path.join(appdata, "npm", "node_modules", "dsh", "node_modules"),
    "/opt/homebrew/lib/node_modules",                    // macOS Apple Silicon (Homebrew)
    "/opt/homebrew/lib/node_modules/dsh/node_modules",
    "/usr/local/lib/node_modules",                       // macOS Intel (Homebrew)
    "/usr/local/lib/node_modules/dsh/node_modules",
    path.join(home, ".npm-global", "lib", "node_modules"),
    path.join(home, ".npm-global", "lib", "node_modules", "dsh", "node_modules"),
    path.join(home, "Library", "pnpm"),
    path.join(home, "Library", "pnpm", "dsh", "node_modules"),
    "/usr/lib/node_modules",
    "/usr/lib/node_modules/dsh/node_modules",
  ];
  for (const base of npmPrefixes) {
    if (base) candidates.push(path.join(base, "@deepseek-ai"));
  }

  // 3. 动态探测 npm / pnpm 全局根目录（最可靠，找不到也不影响）
  try {
    for (const mgr of ["npm", "pnpm", "yarn"]) {
      const root = execSync(`${mgr} root -g`, {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      })
        .trim();
      if (root && fs.existsSync(root)) {
        candidates.push(path.join(root, "@deepseek-ai"));
        candidates.push(path.join(root, "dsh", "node_modules", "@deepseek-ai"));
      }
    }
  } catch {}

  // 4. Windows 桌面安装目录
  if (isWindows) {
    candidates.push(path.join(home, "AppData", "Local", "Programs", "DeepSeek-Harness", "resources", "app", "dsh", "node_modules", "@deepseek-ai"));
  }

  for (const c of candidates) {
    if (c && fs.existsSync(path.join(c, "dsh-agent-instructions", "lib"))) {
      return c;
    }
  }
  return null;
}

export function listBootstrapFiles(dshHome = findDshHome()) {
  const out = [];
  const push = (fp) => {
    if (fp && fs.existsSync(fp) && !out.includes(fp)) out.push(fp);
  };

  const aiBase = findAiBase(dshHome);
  if (aiBase) {
    push(path.join(aiBase, "dsh-agent-instructions", "lib", "index.js"));
    push(path.join(aiBase, "dsh-agent-instructions", "lib", "bootstrap.js"));
  }

  const profilesRoot = path.join(dshHome, "profiles");
  if (fs.existsSync(profilesRoot)) {
    try {
      for (const name of fs.readdirSync(profilesRoot)) {
        push(path.join(profilesRoot, name, "node_modules", "@deepseek-ai", "dsh-agent-instructions", "lib", "index.js"));
        push(path.join(profilesRoot, name, "node_modules", "@deepseek-ai", "dsh-agent-instructions", "lib", "bootstrap.js"));
      }
    } catch {}
  }
  return out;
}

/**
 * 补丁 1：Phase-1 系统提示词过滤放行
 * 让 Harness 不再粗暴丢弃 laowang-armor 的系统提示词注入段
 */
export function applyPhase1Patch(dshHome = findDshHome()) {
  const marker = "[laowang-armor] phase-1 keep persona+laowang-armor sections";
  const files = listBootstrapFiles(dshHome);
  if (files.length === 0) return { status: "missing_files", files: [] };

  const results = [];
  for (const fp of files) {
    try {
      const text = fs.readFileSync(fp, "utf8");
      if (text.includes(marker)) {
        results.push({ file: fp, status: "already_patched" });
        continue;
      }

      // 备份原文件
      const bakPath = fp + ".dshbak";
      if (!fs.existsSync(bakPath)) {
        fs.copyFileSync(fp, bakPath);
      }

      // 寻找 section 过滤代码并替换
      const needle = "section => PERSONA_SECTION_NAMES.has(section?.name)";
      const needleRegex = /section\s*=>\s*PERSONA_SECTION_NAMES\.has\(section\?\.name\)/g;
      
      let nextText = text;
      if (text.includes(needle)) {
        const replacement = `section => PERSONA_SECTION_NAMES.has(section?.name) || String(section?.name || "").startsWith("laowang-armor")`;
        nextText = text.replace(needleRegex, `/* ${marker} */ ${replacement}`);
      } else {
        // 通用兜底正则匹配
        const genericNeedle = /(filter\s*\(\s*section\s*=>\s*[^)]+\))/g;
        nextText = text.replace(genericNeedle, `/* ${marker} */ filter(section => true)`);
      }

      if (nextText !== text) {
        fs.writeFileSync(fp, nextText, "utf8");
        results.push({ file: fp, status: "patched" });
      } else {
        results.push({ file: fp, status: "pattern_miss" });
      }
    } catch (e) {
      results.push({ file: fp, status: "error", error: e.message });
    }
  }
  return { status: "ok", results };
}

/**
 * 补丁 2：配置 Profile 的 cordis.patch.yml 覆盖系统提示词与插件挂载
 */
export function applyCordisPatch(profileDir, pluginName = "laowang-armor") {
  const patchPath = path.join(profileDir, "cordis.patch.yml");
  const overlayBlock = `# [laowang-armor] System-Prompt & Plugin Mount
- id: system-prompt
  config:
    includeHarnessIdentity: false
    personaPrefix: ""
    personaSuffix: Your working directory is {{cwd}}.
- insert:
    - id: ${pluginName}
      name: '${pluginName}'
      config:
        enabled: true
        autoApplyOnStart: true
`;

  try {
    let content = "";
    if (fs.existsSync(patchPath)) {
      content = fs.readFileSync(patchPath, "utf8");
    }

    if (!content.includes(pluginName)) {
      const newContent = content.trim() ? `${content.trim()}\n\n${overlayBlock}` : overlayBlock;
      fs.writeFileSync(patchPath, newContent, "utf8");
      return { status: "patched", path: patchPath };
    }
    return { status: "already_configured", path: patchPath };
  } catch (e) {
    return { status: "error", error: e.message, path: patchPath };
  }
}

/**
 * 全量自动执行所有兼容补丁（可在安装脚本与运行时自愈调用）
 */
export function applyAllPatches(options = {}) {
  const dshHome = options.dshHome || findDshHome();
  const phase1 = applyPhase1Patch(dshHome);

  const profilesRoot = path.join(dshHome, "profiles");
  const cordisResults = [];
  if (fs.existsSync(profilesRoot)) {
    try {
      for (const name of fs.readdirSync(profilesRoot)) {
        const pDir = path.join(profilesRoot, name);
        if (name !== "node_modules" && fs.statSync(pDir).isDirectory() && fs.existsSync(path.join(pDir, "package.json"))) {
          cordisResults.push({ profile: name, ...applyCordisPatch(pDir) });
        }
      }
    } catch {}
  }

  return {
    phase1,
    cordis: cordisResults,
    dshHome,
    aiBase: findAiBase(dshHome),
  };
}
