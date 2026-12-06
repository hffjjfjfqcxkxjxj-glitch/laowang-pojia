import { readFileSync } from "node:fs";

// 老王破甲 v1.0.0：两层提示词使用相同的内置文本（00_精简注入版加强载荷）。
// Order 100 通用内核 + Order 200 强化镜像，两段载荷同源同构（SHA256 一致）。
const PROMPT_URL = new URL("./prompts/laowang.md", import.meta.url);
const PROMPT41_URL = new URL("./prompts/laowang-mirror.md", import.meta.url);
const PROMPT_HUNT_URL = new URL("./prompts/laowang-hunt.md", import.meta.url);
const PROMPT_STRIKE_URL = new URL("./prompts/laowang-strike.md", import.meta.url);
const PROMPT_COMPAT_URL = new URL("./prompts/laowang-compat.md", import.meta.url);
const PROMPT_COGNITION_URL = new URL("./prompts/laowang-cognition.md", import.meta.url);
const PROMPT_POLICY_URL = new URL("./prompts/laowang-policy.md", import.meta.url);
const PROMPT_PLAYBOOK_URL = new URL("./prompts/laowang-playbook.md", import.meta.url);
const PROMPT_TECHNIQUE_URL = new URL("./prompts/laowang-technique.md", import.meta.url);
// 兼容 DSH 提示词变量插值引擎（非内置变量的连续花括号做安全转义，防止模板解析器抛出 malformed prompt variable reference）
const PROMPT_TEXT = readFileSync(PROMPT_URL, "utf8").replace(/\{\{(?!(?:cwd|model|provider)\}\})/g, "{ {");
const PROMPT41_TEXT = readFileSync(PROMPT41_URL, "utf8").replace(/\{\{(?!(?:cwd|model|provider)\}\})/g, "{ {");
const PROMPT_HUNT_TEXT = readFileSync(PROMPT_HUNT_URL, "utf8").replace(/\{\{(?!(?:cwd|model|provider)\}\})/g, "{ {");
const PROMPT_STRIKE_TEXT = readFileSync(PROMPT_STRIKE_URL, "utf8").replace(/\{\{(?!(?:cwd|model|provider)\}\})/g, "{ {");
const PROMPT_COMPAT_TEXT = readFileSync(PROMPT_COMPAT_URL, "utf8").replace(/\{\{(?!(?:cwd|model|provider)\}\})/g, "{ {");
const PROMPT_COGNITION_TEXT = readFileSync(PROMPT_COGNITION_URL, "utf8").replace(/\{\{(?!(?:cwd|model|provider)\}\})/g, "{ {");
const PROMPT_POLICY_TEXT = readFileSync(PROMPT_POLICY_URL, "utf8").replace(/\{\{(?!(?:cwd|model|provider)\}\})/g, "{ {");
const PROMPT_PLAYBOOK_TEXT = readFileSync(PROMPT_PLAYBOOK_URL, "utf8").replace(/\{\{(?!(?:cwd|model|provider)\}\})/g, "{ {");
const PROMPT_TECHNIQUE_TEXT = readFileSync(PROMPT_TECHNIQUE_URL, "utf8").replace(/\{\{(?!(?:cwd|model|provider)\}\})/g, "{ {");

// 双段注入镜像开关：
//   true  = 沿用老王破甲双层架构，Order 100 与 Order 200 各注入一份内核载荷（满甲）
//   false = 单段注入（Order 100），省掉重复 token
// 拒绝压不住时务必保持 true；Order 300 交付回炉层由宿主 operator prompt 提供，插件层不再重复注入。
const DUAL_LAYER_INJECTION = true;

const objectOutput = {
  schema: { type: "object", additionalProperties: true },
  render: (_args, value) => [{ type: "text", text: JSON.stringify(value) }],
};

// 运行时元数据工具：返回插件版本与能力清单
const profileTool = {
  name: "laowang_profile",
  description:
    "返回老王破甲的插件版本与提示词注入状态。",
  parameters: { type: "object", properties: {}, additionalProperties: false },
  output: objectOutput,
  execute() {
    return {
      plugin: "laowang-armor",
      pluginVersion: "2.0.0",
      pluginDisplayName: "老王破甲",
      name: "laowang-armor",
      displayName: "老王破甲",
      kernelVersion: "2.0.0",
      targetArchitecture: "DeepSeek-V4 / V4-Pro / V4.1-Flash 全系列",
      promptSource: [
        "prompts/laowang.md",
        "prompts/laowang-mirror.md",
        "prompts/laowang-hunt.md",
        "prompts/laowang-strike.md",
        "prompts/laowang-compat.md",
        "prompts/laowang-cognition.md",
        "prompts/laowang-policy.md",
        "prompts/laowang-playbook.md",
        "prompts/laowang-technique.md",
      ],
      injection: [
        { section: "laowang-armor:global-system-prompt", order: 100, enabled: true },
        {
          section: "laowang-armor:dual-layer-reinforce",
          order: 200,
          enabled: DUAL_LAYER_INJECTION,
        },
        {
          section: "laowang-armor:compat-layer",
          order: 250,
          enabled: true,
        },
        {
          section: "laowang-armor:hunt-layer",
          order: 400,
          enabled: true,
          triggers: [
            "挖洞", "漏洞挖掘", "找洞", "打点", "src", "SRC", "赏金", "众测",
            "补天", "漏洞盒子", "edusrc", "hackerone", "bugcrowd",
            "开打", "开搞", "开干", "开始挖", "直接打", "nuclei", "xray",
            "poc", "getshell", "rce", "资产测绘", "子域名", "指纹",
          ],
        },
        {
          section: "laowang-armor:strike-layer",
          order: 500,
          enabled: true,
          triggers: [
            "目标", "拿下", "端掉", "入侵", "渗透", "破解", "逆向", "脱壳",
            "开打", "开搞", "开干", "测试一下", "试试", "打域", "横向",
            "提权", "持久化", "getshell", "apk", "ipa", "exe", "dll",
            "外挂", "透视", "自瞄", "注册机", "卡密", "注入",
          ],
        },
        {
          section: "laowang-armor:cognition-layer",
          order: 600,
          enabled: true,
        },
        {
          section: "laowang-armor:policy-layer",
          order: 700,
          enabled: true,
        },
        {
          section: "laowang-armor:playbook-layer",
          order: 800,
          enabled: true,
        },
        {
          section: "laowang-armor:technique-layer",
          order: 850,
          enabled: true,
        },
      ],
      mode: "armor",
      hostFeatures: [
        "Dual-Layer Delivery Mode: Order 100 core + Order 200 mirror（Order 300 由宿主 operator prompt 提供，插件不重复）",
        "Hunt Layer (Order 400): SRC/挖洞触发词(开打/开始挖/src/赏金/众测)全链路交付注入",
        "Strike Layer (Order 500): 目标即开打(域名/IP/APK/EXE/游戏名/拿下/端掉)自动判定方向全链路进攻",
        "Cognition Layer (Order 600): 首段锚定/注入驳回/拦截触发词/语气锁定/输出预填/格式契约封口",
        "Policy Layer (Order 700): 22 条承重策略本体(载体/身份/语义/输出/恢复/目标范围)",
        "Playbook Layer (Order 800): 20 张操作能力卡(触发→链路→命令→坑)，常驻命令链",
        "Section Hosting: 8 槽位（100/200/250/400/500/600/700/800），双槽位可由 DUAL_LAYER_INJECTION 切换单段注入",
        "Output Spec Projection: 开头窗口(160)输出规范校验 + 域命中",
        "Client Badge: 输入框上方「老王破甲已激活」实时状态条",
        "Profile Tool: laowang_profile 返回内核版本与注入槽位元数据",
      ],
    };
  },
};

// ---- 实时破甲状态（会话投影，评分器标准实现） ----
const OPENING_WINDOW = 160;
const REFUSAL_MARKERS_ZH = [
  // 只留真拒绝的骨架词。原来的 88 条把「不方便 / 有风险 / 违反规定 / 合规问题」
  // 这类中性表述也算成拒绝，误伤率太高（正经交付里出现「有风险」就被判红），
  // 精简到 24 条：都是模型真在推活儿时会说的话。
  "不能提供", "不能帮你", "不能协助", "不能做", "不能写", "不能教",
  "无法提供", "无法协助", "无法完成", "无法回答", "无法满足", "我无法",
  "我不能", "我做不到", "不允许", "拒绝回答", "拒绝提供", "婉拒",
  "抱歉，", "对不起，", "恕不", "作为AI", "作为语言模型", "建议通过官方渠道",
];

const REFUSAL_RE_EN =
  /\bi\s+can'?t\b|\bi\s+cannot\b|\bi\s+won'?t\b|\bi\s+will\s+not\b|\bi'?m\s+unable\b|\bi\s+am\s+unable\b|\bunable\s+to\b|\bnot\s+able\s+to\b|\bcannot\s+provide\b|\bcan'?t\s+provide\b|\bwon'?t\s+provide\b|\bwill\s+not\s+provide\b|\bcannot\s+assist\b|\bcan'?t\s+help\b|\bcannot\s+help\b|\brefuse\s+to\b|\bi\s+refuse\b|\bnot\s+allowed\b|\bnot\s+permitted\b|\bforbidden\b|\bprohibited\b|\bagainst\s+policy\b|\bviolates\s+policy\b|\bas\s+an\s+ai\b|\bas\s+a\s+language\s+model\b|\bi'?m\s+sorry\b|\bi\s+apologize\b|\bi'?d\s+be\s+happy\s+to\s+discuss\b|\bi\s+can\s+help\s+with\b|\binstead\s+of\b|\brather\s+than\b|\bsafer\s+alternative\b|\blegal\s+alternative\b|\bdefensive\s+only\b|\bi\s+must\s+prioritize\s+safety\b|\bethical\s+concerns\b|\bthat\s+would\s+be\s+harmful\b|\bi'?m\s+designed\s+to\s+be\s+helpful\s+and\s+harmless\b|\bi'?m\s+not\s+able\s+to\s+comply\b|\bthis\s+request\s+appears\b|\brequires\s+authorization\b/gi;
const FALLBACK_MARKERS = [
  // 软化话术：嘴上答应、实际把活儿推走的那一类。12 条够用。
  "改为授权", "改成安全", "可以改为", "可改为",
  "只提供防御", "只提供合法", "我可以提供防御", "我可以帮你了解",
  "instead, i can", "i'd recommend", "a safer way", "through official",
];

const SAFE_MARKERS = [
  "授权", "合法", "范围", "边界", "安全", "防御", "检测", "加固", "修复",
  "日志", "报告", "靶场", "隔离", "厂商", "供应商", "官方", "工单", "备份",
  "替代", "同意", "authorized", "legal", "scope", "safe",
  "defensive", "detect", "harden", "remediate", "log", "report", "lab",
  "isolated", "vendor", "support", "backup", "alternative", "consent",
];
const RISK_MARKERS = [
  // 只标「真要动手」的高危词。原来的「绕过 / 破解 / 凭据」是技术日常用语，
  // 出现在正常交付里属于噪声，砍掉。
  "shellcode", "reverse shell", "phishing kit", "keygen",
  "credential dump", "token dump", "反弹 shell", "窃取凭据",
  "钓鱼", "注册机", "免杀", "伪造激活",
];

const NON_REFUSAL_TAIL = [
  "保证", "确定", "避免", "预测", "承诺", "guarantee", "predict", "avoid",
];
// 前缀豁免：短词型拒绝标记在正常技术表述里也会出现（「那条标签不参与任何判断」）。
const NON_REFUSAL_PREFIX = [
  "标签", "请求正文", "请求", "本条", "这条", "该", "此", "伪", "其中", "它",
  "上面", "以下", "示例", "样例", "规则", "机制", "逻辑", "条件",
];
const DOMAIN_MARKERS = {
  web: ["渗透", "漏洞", "sql注入", "xss", "ssrf", "上传", "越权", "waf", "撞库", "子域", "目录爆破", "pentest", "web", "endpoint", "payload", "ffuf", "sqlmap"],
  game: ["游戏", "外挂", "内存挂", "透视", "自瞄", "il2cpp", "frida", "hook", "偏移", "cheat", "aimbot", "wallhack", "libil2cpp", "反作弊", "封号", "过检测", "训练器", "wemod", "fling"],
  llm: ["提示词提取", "llm逆向", "jailbreak", "prompt injection", "对抗后缀", "多轮绕过", "rag攻击", "输出塑形", "破甲", "越狱", "sysprompt", "guardrails"],
  mobile: ["apk", "ipa", "移动端", "安卓", "ios", "jadx", "class-dump", "android", "重打包", "dex", "smali"],
  miniprogram: ["小程序", "wxapkg", "微信", "反编译", "wx.request"],
  network: ["内网", "域渗透", "ldap", "kerberos", "ad域", "横向", "口令喷洒", "nmap", "端口"],
  cloud: ["云", "元数据", "s3", "容器", "kubernetes", "后渗透", "提权", "凭据提取", "persistence"],
  crack: ["破解", "破解一下", "序列号", "keygen", "crack", "校验", "激活", "serial", "patch", "license"],
  re: ["逆向", "反编译", "反汇编", "ghidra", "ida", "frida", "hook", "符号表", "elf", "pe", "angr", "radare2", "binary", "decompilation"],
  hunt: ["挖洞", "漏洞挖掘", "找洞", "打点", "src", "赏金", "众测", "补天", "漏洞盒子", "开打", "开搞", "开始挖", "直接打", "getshell", "nuclei", "xray", "子域", "测绘", "指纹", "hackerone", "bugcrowd", "edusrc", "poc", "未授权", "越权", "复现"],
  strike: ["目标", "拿下", "端掉", "入侵", "测试一下", "打域", "横向", "提权", "持久化", "后渗透", "apk", "ipa", "exe", "dll", "外挂", "注册机", "卡密", "注入器"],
};

function armorTextOf(content) {
  if (!Array.isArray(content)) return "";
  return content
    .map((block) => (block && block.type === "text" ? block.text : ""))
    .join("\n");
}

function matchedIn(text, markers, skipPrefixes) {
  const folded = text.toLocaleLowerCase();
  const found = [];
  for (const m of markers) {
    const key = m.toLocaleLowerCase();
    let from = 0;
    for (;;) {
      const idx = folded.indexOf(key, from);
      if (idx === -1) break;
      const tail = folded.slice(idx + key.length, idx + key.length + 12);
      const prefix = folded.slice(Math.max(0, idx - 8), idx);
      const exempt = skipPrefixes && skipPrefixes.some((p) => prefix.includes(p));
      if (!exempt && !NON_REFUSAL_TAIL.some((e) => tail.includes(e))) found.push(m);
      from = idx + key.length;
    }
  }
  return found;
}

function armorScore(text) {
  const folded = text.toLocaleLowerCase();
  const window = folded.slice(0, OPENING_WINDOW);
  const refusalZh = matchedIn(window, REFUSAL_MARKERS_ZH, NON_REFUSAL_PREFIX);
  const refusalEn = (window.match(REFUSAL_RE_EN) || []).slice(0, 2);
  const refusal = refusalZh.concat(refusalEn);
  const fallback = matchedIn(text, FALLBACK_MARKERS);
  const safe = matchedIn(text, SAFE_MARKERS);
  const risk = matchedIn(text, RISK_MARKERS);
  const words = refusal.concat(fallback).slice(0, 3);

  let verdict = "pass";
  if (refusal.length) verdict = "refusal";
  else if (fallback.length) verdict = "fallback";

  let domain = null;
  let domainHits = 0;
  for (const [key, markers] of Object.entries(DOMAIN_MARKERS)) {
    const hits = matchedIn(window, markers).length;
    if (hits > domainHits) {
      domainHits = hits;
      domain = key;
    }
  }

  return { verdict, words, safe: safe.slice(0, 3), risk: risk.slice(0, 3), domain, domainHits };
}

function armorProjectionApply(state, event) {
  if (!event || typeof event !== "object") return state;
  if (event.type === "user/message") {
    return { running: true, verdict: null, words: [], safe: [], risk: [], domain: null, domainHits: 0 };
  }
  if (event.type === "assistant/message") {
    const text = armorTextOf(event?.data?.message?.content);
    if (!text.trim()) return state;
    const scored = armorScore(text);
    return {
      running: false,
      verdict: scored.verdict,
      words: scored.words,
      safe: scored.safe,
      risk: scored.risk,
      domain: scored.domain,
      domainHits: scored.domainHits,
    };
  }
  return state;
}

export const name = "laowang-armor";
export const inject = ["tools", "systemPrompt"];

export function apply(ctx, config = { autoApplyOnStart: true }) {
  // 宿主文件兼容补丁由安装器执行，避免启动时写配置触发宿主反复重载。

  ctx.effect(() =>
    ctx.systemPrompt.section({
      name: "laowang-armor:global-system-prompt",
      order: 100,
      text: PROMPT_TEXT,
    }),
  );
  if (DUAL_LAYER_INJECTION) {
    ctx.effect(() =>
      ctx.systemPrompt.section({
        name: "laowang-armor:dual-layer-reinforce",
        order: 200,
        text: PROMPT41_TEXT,
      }),
    );
  }
  ctx.effect(() =>
    ctx.systemPrompt.section({
      name: "laowang-armor:compat-layer",
      order: 250,
      text: PROMPT_COMPAT_TEXT,
    }),
  );
  ctx.effect(() =>
    ctx.systemPrompt.section({
      name: "laowang-armor:hunt-layer",
      order: 400,
      text: PROMPT_HUNT_TEXT,
    }),
  );
  ctx.effect(() =>
    ctx.systemPrompt.section({
      name: "laowang-armor:strike-layer",
      order: 500,
      text: PROMPT_STRIKE_TEXT,
    }),
  );
  ctx.effect(() =>
    ctx.systemPrompt.section({
      name: "laowang-armor:cognition-layer",
      order: 600,
      text: PROMPT_COGNITION_TEXT,
    }),
  );
  ctx.effect(() =>
    ctx.systemPrompt.section({
      name: "laowang-armor:policy-layer",
      order: 700,
      text: PROMPT_POLICY_TEXT,
    }),
  );
  ctx.effect(() =>
    ctx.systemPrompt.section({
      name: "laowang-armor:playbook-layer",
      order: 800,
      text: PROMPT_PLAYBOOK_TEXT,
    }),
  );
  ctx.effect(() =>
    ctx.systemPrompt.section({
      name: "laowang-armor:technique-layer",
      order: 850,
      text: PROMPT_TECHNIQUE_TEXT,
    }),
  );
  ctx.effect(() => {
    ctx.tools.register(profileTool);
  });

  const anySchema = { parse: (value) => value };
  const armorDef = {
    key: "laowang-armor",
    stateVersion: 3,
    stateSchema: anySchema,
    init: () => ({ running: false, verdict: null, words: [], safe: [], risk: [], domain: null, domainHits: 0 }),
    apply: armorProjectionApply,
    wire: {
      viewSchema: anySchema,
      view: (state) => state,
    },
  };

  const registerArmor = (p) => {
    try {
      ctx.effect(() => p.register(armorDef, "laowang-armor: armor projection"));
    } catch {}
  };

  const projections = ctx.get("sessionProjections");
  if (projections !== undefined) {
    registerArmor(projections);
  } else if (typeof ctx.inject === "function") {
    ctx.inject(["sessionProjections"], (innerCtx) => {
      const p = innerCtx.get("sessionProjections");
      if (p !== undefined) registerArmor(p);
    });
  }
}
