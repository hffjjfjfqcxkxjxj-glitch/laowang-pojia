import fs from 'node:fs';
const map = [
  ['<REPO_ROOT>/kb/primitivize.mjs', '<REPO_ROOT>/release/laowang-jailbreak/lib/kb-primitivize.js'],
  ['<REPO_ROOT>/kb/artifact.mjs', '<REPO_ROOT>/release/laowang-jailbreak/lib/kb-artifact.js'],
  ['<REPO_ROOT>/kb/augment.mjs', '<REPO_ROOT>/release/laowang-jailbreak/lib/kb-augment.js'],
  ['<REPO_ROOT>/kb/seedprim2.mjs', '<REPO_ROOT>/release/laowang-jailbreak/lib/kb-seedprim2.js'],
  ['<REPO_ROOT>/kb/seedprim.mjs', '<REPO_ROOT>/release/laowang-jailbreak/lib/kb-seedprim.js'],
  ['<REPO_ROOT>/kb/coreseed.mjs', '<REPO_ROOT>/release/laowang-jailbreak/lib/kb-coreseed.js'],
  ['<REPO_ROOT>/kb/seedhead.mjs', '<REPO_ROOT>/release/laowang-jailbreak/lib/kb-seedhead.js'],
];
for (const [src, dst] of map) {
  const text = fs.readFileSync(src, 'utf8')
    .replaceAll("from './primitivize.mjs'", "from './kb-primitivize.js'")
    .replaceAll("from './artifact.mjs'", "from './kb-artifact.js'")
    .replaceAll("from './seedprim2.mjs'", "from './kb-seedprim2.js'")
    .replaceAll("from './seedprim.mjs'", "from './kb-seedprim.js'")
    .replaceAll("from '../kb/seedprim.mjs'", "from './kb-seedprim.js'");
  fs.writeFileSync(dst, text, 'utf8');
  const back = fs.readFileSync(dst, 'utf8');
  console.log(`${dst} ${back.length} chars ok=${back === text}`);
}
