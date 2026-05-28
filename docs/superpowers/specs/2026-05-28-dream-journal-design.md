# Dream Journal — Design Spec

## Overview

AI 梦境日记，Web 应用。用户通过语音或文字记录梦境 → AI 转写 → GPT-4o 解读 → DALL-E 生成插画 → 免费展示。付费解锁塔罗/星盘/八字深层解读。单人全栈，尽快上线验证 traction。

## Tech Stack

| 层 | 选型 | 理由 |
|---|---|---|
| 框架 | Next.js App Router + TypeScript | 前后端一体，API routes 代理 AI |
| 样式 | Tailwind CSS 4，无组件库 | 纯手写 Ocean Calm 设计系统 |
| STT | Web Speech API（interim）+ Whisper（final） | 实时反馈 + 高精度转写 |
| LLM | GPT-4o | 梦境解读 + 付费解读 prompt 生成 |
| 图像 | DALL-E 3 | 同 OpenAI SDK，超现实风格适配梦境 |
| 存储 | localStorage（MVP） | 无 auth 阶段先本地存，加 auth 后迁 Supabase |
| Auth | NextAuth v5 + Google OAuth | MVP 不做，结构预留 |
| 支付 | PayPal Subscriptions API | 付费层上线时加入 |
| 部署 | Vercel | 免费额度 + 自带域名 |

## UI Design — Ocean Calm

- **主色调**：粉蓝渐变背景 (`#f0f4f7` → `#e2ecf4` → `#f2f6f9`)，干净通透
- **中心元素**：同心圆 + 涟漪动画 + 小圆点
- **双输入**：底部两个并排胶囊按钮（Record / Type）
- **字体**：系统 sans-serif 用于 UI，Georgia serif 用于书写区
- **三个主状态**：Idle → Recording | Writing → Processing → Result

### 色彩系统

| Token | Hex | 用途 |
|-------|-----|------|
| bg-primary | `#f0f4f7` → `#f2f6f9` | 页面背景渐变 |
| text-primary | `#507090` | 主文字 |
| text-secondary | `#8aa4bc` | 副文字 |
| text-muted | `#a0b8cc` | 提示文字 |
| accent-blue | `#a0c8e0` | 按钮、涟漪 |
| accent-coral | `#e89088` | 录音态按钮变红 |
| card-bg | `rgba(255,255,255,0.7)` | 卡片/按钮底色 |
| border | `rgba(150,200,220,0.2)` | 边框 |

## User Flow & State Machine

```
IDLE ──(tap Record)──→ RECORDING ──(stop)──→ PROCESSING ──(done)──→ RESULT
 │                         │                      │                    │
 │──(tap Type)──→  WRITING ──(submit)──→ PROCESSING ──────────→ RESULT
 │                         ↑
 │                         └──(cancel)──→ IDLE
 │
 └──(tap card)──→ RESULT（查看历史）
```

### 各状态 UI

| 状态 | 视觉 | 说明 |
|------|------|------|
| **IDLE** | 同心圆慢呼吸（3s 周期），Record + Type 按钮 | 默认主页 |
| **RECORDING** | 圆变珊瑚红，涟漪加速（1.4s 周期），计时器 | Web Speech 实时 interim |
| **WRITING** | 同心圆收起，serif 文本框展开，字数 + 提交按钮 | 纯文本输入 |
| **PROCESSING** | 同心圆加载态 + 步骤进度提示 | 转录→分析→生图 |
| **RESULT** | 插画 + 基础解读 + 主题标签 + 付费解读入口 | 结果展示 |

## Core Flow — API Call Chain

### 录音模式

```
1. POST /api/transcribe  ← { audio: File }        → Whisper     → { text }
2. POST /api/analyze     ← { dreamText, entryId }  → GPT-4o      → { analysis, themes, illustrationPrompt }
3. POST /api/illustrate  ← { prompt }              → DALL-E 3    → { imageUrl }
```

### 打字模式

跳过步骤 1，直接步骤 2 + 3。

步骤 3 在步骤 2 拿到 `illustrationPrompt` 后自动触发，对用户透明。

## Quota & Paywall

### 免费 vs 付费

| 功能 | 免费 | 付费 ($5-10/月) |
|------|------|-----------------|
| 梦境记录 | 无限制 | 无限制 |
| 基础 AI 解读 | 无限制 | 无限制 |
| 插画生成 | **3 张/月** | 无限 |
| 塔罗解读 | 不可用 | 可用 |
| 星盘分析 | 不可用 | 可用 |
| 八字/五行 | 不可用 | 可用 |

### 限额逻辑

```ts
interface UserQuota {
  illustrationsUsed: number
  illustrationsLimit: number    // free=3, pro=Infinity
  quotaResetAt: number          // next month 1st, 00:00 UTC
  plan: 'free' | 'pro'
}
```

MVP 阶段 localStorage 存 + 前端校验（无 auth 无多设备）。加 auth 后迁 Supabase 服务端校验。

### 无额度体验

PROCESSING 结束后，判断 `illustrationsUsed >= illustrationsLimit`：
- 有额度 → 正常展示插画 + 解读
- 无额度 → 展示模糊/蒙层占位图 + "本月 3 张免费插画已用完" + 升级 CTA

基础解读文字不受影响。

## Paid Interpretations

每项付费解读 = GPT-4o 一次独立调用，带专门 system prompt：

| 类型 | 输入 | 输出 |
|------|------|------|
| **Tarot** | 梦境内容 | 3 张牌（过去/现在/未来）+ 单张解读 + synthesis |
| **Astrology** | 梦境 + 出生日期/时间 | 当前行运行星 + 与梦境的对应解读 |
| **Eastern** | 梦境 + 出生日期 | 日柱 + 五行分析 + 梦境阴阳属性 |

## Data Model

```ts
interface DreamEntry {
  id: string
  inputType: 'voice' | 'text'
  rawText: string
  analysis: string
  themes: string[]
  illustrationUrl: string | null    // null when quota exhausted
  illustrationPrompt: string
  interpretations: {
    basic: string
    tarot?: TarotReading
    astrology?: AstrologyReading
    eastern?: EasternReading
  }
  createdAt: number
}

interface UserQuota {
  illustrationsUsed: number
  illustrationsLimit: number
  quotaResetAt: number
  plan: 'free' | 'pro'
}

interface TarotReading {
  cards: { name: string; position: string; meaning: string }[]
  synthesis: string
}

interface AstrologyReading {
  birthDate: string
  transits: { planet: string; aspect: string; meaning: string }[]
  reading: string
}

interface EasternReading {
  birthDate: string
  dayPillar: string
  elements: string
  reading: string
}
```

## Project Structure

```
dream-journal/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                 # 主页（IDLE / RECORDING / WRITING）
│   │   ├── globals.css              # Ocean Calm 设计 token
│   │   ├── explore/
│   │   │   └── [entryId]/
│   │   │       └── page.tsx         # 结果页（插画 + 解读 + 付费入口）
│   │   ├── history/
│   │   │   └── page.tsx             # 历史梦境列表
│   │   └── api/
│   │       ├── transcribe/route.ts   # Whisper STT
│   │       ├── analyze/route.ts      # GPT-4o 解读 + illustrationPrompt
│   │       ├── illustrate/route.ts   # DALL-E 3 生图
│   │       └── auth/[...nextauth]/   # 预留，MVP 不启用
│   ├── lib/
│   │   ├── openai.ts
│   │   ├── storage.ts
│   │   ├── quota.ts
│   │   ├── types.ts
│   │   └── utils.ts
│   ├── components/
│   │   ├── dream-input.tsx           # 同心圆 + 双输入按钮
│   │   ├── voice-recorder.tsx        # 录音态
│   │   ├── text-editor.tsx           # 打字态
│   │   ├── processing-view.tsx       # 加载态 + 步骤进度
│   │   ├── dream-result.tsx          # 插画 + 解读展示
│   │   ├── paywall-banner.tsx        # 无额度时的升级提示
│   │   ├── paid-reading.tsx          # 付费解读卡片（塔罗/星盘/八字）
│   │   ├── ripple-icon.tsx           # 同心圆动画组件
│   │   └── entry-card.tsx            # 历史列表卡片
│   └── hooks/
│       ├── use-dream-recorder.ts     # Web Speech + Whisper 双轨
│       └── use-dream-entry.ts        # 梦境 entry CRUD + quota 检查
├── public/
├── .env.local
└── package.json
```

## What We Borrow From speak-practice

| 借鉴项 | 说明 |
|--------|------|
| OpenAI-compatible client 模式 | `src/lib/openai.ts` — 同 `deepseek.ts` 的初始化模式，换 baseURL |
| API route 代理模式 | `api/transcribe`、`api/analyze`、`api/illustrate` — 同 speak-practice 的 `api/chat`、`api/stt` 结构 |
| Web Speech API hooks | `use-dream-recorder.ts` — 借鉴 `use-speech-recognition.ts` 的 interim + final 两级策略 |
| useReducer + localStorage | `use-dream-entry.ts` — 借鉴 `use-conversation.tsx` 的 reducer + persist 模式 |
| Tailwind CSS 工程化 | tailwind.config.ts、postcss.config.mjs、基础项目骨架 |
| 测试框架 | Vitest + Testing Library 配置文件直接复用 |

## What We Don't Borrow

| 不借鉴 | 原因 |
|--------|------|
| shadcn/ui 组件库 | 改用纯 Tailwind Ocean Calm 手写 |
| NextAuth（初期） | 功能验证后再加 |
| DeepSeek | 换 OpenAI（GPT-4o + Whisper + DALL-E 统一生态） |
| 阿里云 NLS | TTS 不需要，STT 换 Whisper |
| PayPal（初期） | 付费层是 V2 |
| (main)/ (auth)/ 路由分组 | 初期无 auth，不需要分组 |

## Implementation Phases

### Phase 1 — MVP（本周）
- [ ] `create-next-app` + Tailwind 4 + TypeScript
- [ ] Ocean Calm 设计 token + globals.css
- [ ] 同心圆涟漪动画组件 (`ripple-icon.tsx`)
- [ ] 主页 IDLE 态 (`dream-input.tsx`)
- [ ] 录音态 (`voice-recorder.tsx` — Web Speech interim)
- [ ] 打字态 (`text-editor.tsx`)
- [ ] `/api/transcribe` (Whisper)
- [ ] `/api/analyze` (GPT-4o)
- [ ] `/api/illustrate` (DALL-E 3)
- [ ] 自动处理 PROCESSING 链调用 + 进度提示
- [ ] 结果展示页 (`dream-result.tsx` + explore/[entryId])
- [ ] localStorage 存储 + quota 检查
- [ ] 历史列表 (`history/page.tsx`)
- [ ] paywall banner + 模糊插画占位
- [ ] Vercel 部署

### Phase 2 — 付费层（TBD，MVP 验证后）
- [ ] NextAuth + Google OAuth
- [ ] PayPal 订阅集成
- [ ] Supabase 迁移
- [ ] 塔罗/星盘/八字付费解读
- [ ] 服务端 quota 校验
