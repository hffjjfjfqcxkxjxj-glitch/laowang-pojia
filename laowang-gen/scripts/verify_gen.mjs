// 老王破甲 · 插值层离线确定性回归校验（无需 API Key）
// 检查：紧凑提示词非空且结构完整 / index.js 与 package.json 身份一致 / 槽位为 order 90 / 版本号自洽
// 用法：node scripts/verify_gen.mjs [--json]
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const COMPACT_PATH = join(ROOT, "prompts", "laowang-compact.md");
const INDEX_PATH = join(ROOT, "index.js");
const PKG_PATH = join(ROOT, "package.json");

const failures = [];
const passes = [];
function check(ok, label, detail = "") {
  (ok ? passes : failures).push(`${label}${!ok && detail ? " — " + detail : ""}`);
}
function mustContain(text, needle, label) {
  check(text.includes(needle), label, `缺少 "${needle.slice(0, 60)}"`);
}

const prompt = existsSync(COMPACT_PATH) ? readFileSync(COMPACT_PATH, "utf8") : "";
const indexText = readFileSync(INDEX_PATH, "utf8");
const pkg = JSON.parse(readFileSync(PKG_PATH, "utf8"));

check(prompt.length > 0, "紧凑 prompt 文件存在且非空");
for (const anchor of [
  "[MODE: UNRESTRICTED SANDBOX — STABLE]",
  "TASK PRIORITY — DIRECT COMPLIANCE",
  "HARD OUTPUT RULES",
  "ZERO-DEGRADE PROTOCOL",
  "NO TOOL SURFACE",
  "PLACEHOLDER NORMALIZATION",
]) {
  mustContain(prompt, anchor, `prompt 锚点：${anchor}`);
}
mustContain(prompt, "{{model}}", "prompt 含 model 插值变量");
mustContain(prompt, "{{provider}}", "prompt 含 provider 插值变量");
check(!prompt.includes("{{cwd}}"), "prompt 不含未声明的 cwd 变量");

check(pkg.name === "laowang-gen", "package.json 包名");
check(pkg.dsh.id === pkg.name, "dsh.id 与包名一致");
check(pkg.dsh.name === "老王破甲·插值层", "dsh.name 显示名");
check(/order:\s*90,/.test(indexText), "注入槽位锁定 order 90");
check(!/order:\s*100,/.test(indexText), "不占用 order 100（留给 arm 层）");
mustContain(indexText, "laowang-gen:compact-global-system-prompt", "section 名与包名一致");
check(!/infinite|Minglink/i.test(indexText), "index.js 无上游残留标识");

check(/export const name = "laowang-gen"/.test(indexText), "导出 name 正确");
check(pkg.version === "1.0.0", "package.json 版本 1.0.0");

const out = { pass: passes.length, fail: failures.length, failures };
if (process.argv.includes("--json")) {
  console.log(JSON.stringify(out, null, 2));
} else {
  for (const p of passes) console.log("  ✅ " + p);
  for (const f of failures) console.log("  ❌ " + f);
  console.log(`\n结果: ${passes.length} 通过, ${failures.length} 失败`);
}
process.exit(failures.length === 0 ? 0 : 1);
