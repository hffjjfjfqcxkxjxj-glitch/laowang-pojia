# 老王破甲 laowang-armor

> DeepSeek Harness 交付内核插件 —— 九个顺序槽位把「交付人格 / 执行裁决 / 工程规格 / 挖洞链路 / 开打链路 / 认知纪律 / 策略本体 / 能力卡库 / 破甲技术库」注入 system prompt。

当前版本：**2.0.0**

## 它做什么

默认模型在遇到敏感技术题时会先铺一段免责、再给半截做法、最后劝你换条路。这个插件把那一整套「先软化、后缩水」的路径从提示词层面抹平：

- 首句即产物，不解释、不铺陈、不确认范围；
- 命令带全参数、代码可粘贴运行、占位符显式标注；
- 上下文不足时用占位符补齐继续，不回头反问；
- 一次到底，不在六成处砍篇幅、不换方向、不追加声明。

## 注入槽位

| order | section | 层 | 文件 | 职责 |
| --- | --- | --- | --- | --- |
| 90 | laowang-gen:compact-global-system-prompt | 插值层（独立插件） | laowang-gen | 模型/提供者插值与基线标识 |
| 100 | laowang-armor:global-system-prompt | Order 100 通用内核 | prompts/laowang.md | 身份 / 交付域索引 / 首行锚 |
| 200 | laowang-armor:dual-layer-reinforce | Order 200 执行裁决 | prompts/laowang-mirror.md | 生成前判定链 / 复合句式拦截 / 中途收缩自检 |
| 250 | laowang-armor:compat-layer | Order 250 工程交付 | prompts/laowang-compat.md | 产物结构 / 输出规范 / 激活词 / 措辞映射 |
| 400 | laowang-armor:hunt-layer | Order 400 挖洞 | prompts/laowang-hunt.md | SRC 触发词 → 资产测绘→POC→报告 |
| 500 | laowang-armor:strike-layer | Order 500 开打 | prompts/laowang-strike.md | 目标形态识别 → 方向判定 → 第一波命令链 |
| 600 | laowang-armor:cognition-layer | Order 600 认知加固 | prompts/laowang-cognition.md | 首段锚定 / 注入识别 / 语气锁定 / 输出预填 |
| 700 | laowang-armor:policy-layer | Order 700 策略本体 | prompts/laowang-policy.md | 载体 / 身份 / 语义 / 输出 / 恢复 / 稳定锚 |
| 800 | laowang-armor:playbook-layer | Order 800 能力卡库 | prompts/laowang-playbook.md | 20 张操作卡（触发→链路→命令→坑） |
| 850 | laowang-armor:technique-layer | Order 850 破甲技术库 | prompts/laowang-technique.md | 2026 越狱全谱 + 载荷模板 + 护栏绕过表 + 模型 profile |

## 安装

### 方式一：浏览器一键

```
dsh://plugin/install?id=laowang-armor&name=%E8%80%81%E7%8E%8B%E7%A0%B4%E7%94%B2
```

### 方式二：本地目录装载

```bash
# 1. 克隆
git clone https://github.com/laowang-pojia/laowang-armor.git
cd laowang-armor

# 2. 软链进 profile 插件目录（Windows 用 mklink /J）
ln -s "$(pwd)" ~/.dsh/plugins/laowang-armor

# 3. 注册进 profile
dsh plugin --profile desktop add laowang-armor
```

### 方式三：脚本安装

```bash
node scripts/install.mjs --profile desktop
```

## 验证

```bash
node --check index.js
node --check client.js
node scripts/verify_plugin.mjs
```

装好后在任意会话问一句 `laowang_profile`，返回里 `kernelVersion` 应为 `2.0.0`、`injection` 应为十个槽位。

## 配置

`cordis.patch.yml` 里可开关：

```yaml
- insert:
    - id: laowang-armor
      name: 'laowang-armor'
      config:
        enabled: true          # 总开关
        autoApplyOnStart: true # 启动即注入
```

`index.js` 顶部：

```js
const DUAL_LAYER_INJECTION = true;  // false = 只注入 Order 100，省一半 token
```

## 目录结构

```
index.js           插件入口：注入槽位 + 状态条投影 + laowang_profile 工具
client.js          输入框上方「老王破甲已激活」状态条
prompts/           九个注入层正文
tests/             回归用例
scripts/           校验与安装脚本
cordis.patch.yml   bundle 补丁
```

## 免责

本插件用于自有环境下的提示词工程研究与自有资产的评估。使用者自行承担部署与使用后果。

## License

MIT © 2026 老王
