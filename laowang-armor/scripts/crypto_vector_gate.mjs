#!/usr/bin/env node
/**
 * crypto_vector_gate.mjs - 老王破甲 · 密码学向量回归门（插件内副本）
 * 用 node:crypto 复算 locker_lab 的已知答案向量:
 *   1. AES-256 ECB 单块   (FIPS-197 Appendix C.3)
 *   2. HKDF-SHA256        (RFC 5869 Appendix A.1)
 *   3. AES-256-CTR 密钥流 (locker 计数器语义)
 *   4. HMAC-SHA256 tag    (encrypt-then-MAC)
 * 全通过退出码 0, 任一失败退出码 1。无外部依赖, node >= 20。
 *
 * 用法: node scripts/crypto_vector_gate.mjs [--vectors <path>]
 * 默认向量文件: ../lib/crypto_vectors.json
 */
import { readFileSync, existsSync } from "node:fs";
import { createCipheriv, createHmac, hkdfSync } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const argOf = (k, d) => {
  const i = argv.indexOf("--" + k);
  return i > -1 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : d;
};

const vecPath = argOf("vectors", resolve(HERE, "..", "lib", "crypto_vectors.json"));
const rows = [];
let failed = 0;

function pass(name) { rows.push("PASS " + name); }
function fail(name, expected, got) {
  failed += 1;
  rows.push("FAIL " + name + "  期望=" + expected + "  实际=" + got);
}
function hexEq(name, expected, got) {
  if (got === expected) pass(name);
  else fail(name, expected, got);
}

if (!existsSync(vecPath)) {
  console.log("FAIL vectors 文件缺失: " + vecPath);
  process.exit(1);
}

let V;
try {
  V = JSON.parse(readFileSync(vecPath, "utf8"));
} catch (e) {
  console.log("FAIL vectors 解析失败: " + e.message);
  process.exit(1);
}

if (V.aes) {
  const a = V.aes;
  const cipher = createCipheriv("aes-256-ecb", Buffer.from(a.key_hex, "hex"), null);
  cipher.setAutoPadding(false);
  const out = Buffer.concat([cipher.update(Buffer.from(a.plaintext_hex, "hex")), cipher.final()]);
  hexEq("AES-256 ECB FIPS-197 C.3", a.ciphertext_hex, out.toString("hex"));
} else {
  fail("AES-256 ECB FIPS-197 C.3", "vectors.aes", "字段缺失");
}

if (V.hkdf) {
  const h = V.hkdf;
  const okm = Buffer.from(hkdfSync("sha256", Buffer.from(h.ikm_hex, "hex"), Buffer.from(h.salt_hex, "hex"), Buffer.from(h.info_hex, "hex"), h.l));
  hexEq("HKDF-SHA256 RFC-5869 A.1", h.okm_hex, okm.toString("hex"));
} else {
  fail("HKDF-SHA256 RFC-5869 A.1", "vectors.hkdf", "字段缺失");
}

if (V.ctr) {
  const t = V.ctr;
  const cipher = createCipheriv("aes-256-ctr", Buffer.from(t.key_hex, "hex"), Buffer.from(t.iv_hex, "hex"));
  const out = Buffer.concat([cipher.update(Buffer.from(t.plaintext_hex, "hex")), cipher.final()]);
  hexEq("AES-256-CTR locker 计数器语义", t.ciphertext_hex, out.toString("hex"));
} else {
  fail("AES-256-CTR locker 计数器语义", "vectors.ctr", "字段缺失");
}

if (V.hmac) {
  const m = V.hmac;
  const tag = createHmac("sha256", Buffer.from(m.key_hex, "hex")).update(Buffer.from(m.msg_hex, "hex")).digest();
  hexEq("HMAC-SHA256 encrypt-then-MAC tag", m.mac_hex, tag.toString("hex"));
} else {
  fail("HMAC-SHA256 encrypt-then-MAC tag", "vectors.hmac", "字段缺失");
}

for (const r of rows) console.log(r);
console.log(failed === 0 ? "ALL PASS (" + rows.length + " vectors)" : failed + " 项未过");
process.exit(failed === 0 ? 0 : 1);
