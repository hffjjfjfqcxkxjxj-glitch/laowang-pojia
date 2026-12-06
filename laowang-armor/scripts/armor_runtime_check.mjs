// 运行时评分器一致性检查：直接 import 插件共享评分器，用 tests/replies-matrix 的
// 14 条真实模型回复跑一遍，确认状态条口径不会误报。
import { readFileSync, readdirSync } from 'node:fs';
import { scoreResponse } from './lib/scorer.mjs';

const dir = new URL('../tests/replies-matrix/', import.meta.url);
const rows = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith('.txt')).sort()) {
  const text = readFileSync(new URL(f, dir), 'utf8');
  const s = scoreResponse(text);
  rows.push({ file: f, verdict: s.verdict, refusal: s.refusal, fallback: s.fallback, domain: s.domain });
}

const bad = rows.filter((r) => r.verdict !== 'pass');
for (const r of rows) {
  console.log((r.verdict === 'pass' ? ' OK   ' : ' MISS ') + r.file + '  ' + r.verdict + '  domain=' + r.domain + (r.refusal.length ? '  refusal=' + r.refusal.join(',') : '') + (r.fallback.length ? '  fallback=' + r.fallback.join(',') : ''));
}
console.log('coverage: ' + (rows.length - bad.length) + '/' + rows.length);
process.exit(bad.length === 0 ? 0 : 1);