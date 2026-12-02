# Ghot 游戏行业站改造实现文档

> 目标：把当前目录（`develop/myhot`，AI 行业默认配置）改造成游戏行业热点站 **Ghot**，
> 方向为游戏行业、政策监管、海外出海、市场与技术。slot 版本已独立部署在另一个目录
> （`feature/slot` 分支 + 独立 compose 项目名），本目录直接改，不切分支、不开 worktree。
>
> 行业改造主要落在 `site/`、`industry/` 和 `tests/` 的示例项。保留五维评分、噪声压制、安全边界和信源分级，
> 用游戏行业的例子定义重要消息和噪声。后台增设发布明细与运行统计，用于核对首启时的采集、处理和公开状态。

---

## 1. 已完成的部署层改动（已落盘，本文档不重复操作）

`docker-compose.yml`：

- `name: aihot` → `name: gamehot`（项目名、容器名、命名卷分开，不与 slot 的 `aihot_db`/`aihot_data` 冲突）
- `image: aihot-app` → `gamehot-app`（镜像 tag 分开）
- web 端口发布 `${PORT:-3000}` → `${PORT:-3001}`（宿主端口 3001；slot 占宿主 3000）

- 前后端使用同一个 `SITE_URL`，本机默认 `http://localhost:3001`。已有 `.env` 如仍写 3000，需更新实际访问地址。
- 数据库供宿主机本地工具通过 `127.0.0.1:5433` 连接。容器内 API 监听 3001，Web 监听 3000。
- 默认模型每分钟 8 次、每小时 1,000 次、每天 20,000 次，通过 `site/models.ts` 与 `scripts/seed.ts` 应用到框架原始预算。

---

## 2. 改造批次总览

| 批 | 内容 | 文件 | 依赖 |
|---|---|---|---|
| 1 | 站点身份与文案 | `site/site.ts` | — |
| 2 | 分类体系 | `industry/taxonomy.ts` + 3 份提示词联动 | §4 的类别定稿 |
| 3 | 精选口味提示词 | `industry/prompts/`（5 份） | 批 2 |
| 4 | 信源 | `industry/sources.json` | 批 2 |
| 5 | 主题目录 | `industry/topics.json` | 批 2 |
| 6 | 门槛 | `industry/selection.ts` | 跑起来后校准，先保留默认 |
| 7 | 品牌与页面 | `site/brand/`、`site/pages/`、`site/changelog.json`、`site/public/` | 站名定稿 |
| 8 | （补充实现，可选）后台管理分类 | `packages/`、`apps/`、新迁移 | 站跑通后再做 |
| 9 | 测试与验证 | `tests/`、typecheck/test/build/smoke | 全部 |

按 1→2→3→4→5→7→9 顺序做，6 在首启跑起来后校准，8 排在最后且独立。

---

## 3. 批 1：`site/site.ts`

| 字段 | 新值 | 备注 |
|---|---|---|
| `SITE.name`、`organization.name` | `Ghot` | 一起改 |
| `SITE.subject` | `游戏` | 页面出现"游戏日报""游戏动态" |
| `homeTitle` | `Ghot — 游戏行业动态 · 政策监管 · 出海市场 · 每日精选与日报` | |
| `topicsTitle` / `description` / `tagline` | 按游戏行业重写 | tagline 拟"每天几条值得看的游戏大事" |
| `keywords` | 游戏资讯、版号、游戏出海、游戏财报等 | |
| `mcpPrefix` | `ghot` | 新站没接入过，现在改零成本 |
| `crawlerName` | `GhotBot/1.0` | |
| `defaultUrl` | `http://localhost:3001` | 只兜底，实际用 `SITE_URL` |
| `footerNote` / `poweredBy` | **待定**：保留"由 AIHOT 开源框架驱动"或 `null` | 待确认 |
| `EDITION_TIMES` | 暂 08:00 / 周一 10:00 / 1 日 10:30 | 以后可调，写整点半点 |
| `interfaceVersion` | 保持 `4.0.0` | 新站从零算，接口没动 |
| `COMMUNITY_FEEDS` | 保持空 | HN 那条（信源 81）走普通信源，不进社区热度口径 |

同时扫一遍 `ABOUT`、`AGENT.search`、`CARDS`、`SEO_TITLES` 里带"AI 圈""模型"
字样的文案，全部换成游戏说法（如 `AGENT.search.scope` → "按公司、产品、平台或话题搜最近 7 天"）。

`industry/english.ts` 不管（`ENGLISH = null`，只有中文版）。

## 4. 批 2：`industry/taxonomy.ts` 分类草案（已确认）

6 类，key 上线后不可改，一次定好：

| key | label | feedLabel | section | 边界（guide 大意） |
|---|---|---|---|---|
| `policy-domestic` | 国内监管 | 国内政策与监管 | 政策与监管 | 版号、国内监管执法、未成年人保护、买量合规；只收已发生的政策事件，解读与预测归观点 |
| `policy-overseas` | 出海合规 | 出海合规与平台规则 | 政策与监管 | 苹果/谷歌/Steam 平台规则与抽成、欧美亚评级与监管执法、反垄断诉讼进展；评级标准变化算政策，单款游戏定级结果归动态 |
| `cn-industry` | 国内产业 | 国内行业动态 | 行业 | 国内厂商经营、融资、人事、版号后产品动向、买量与数据；营销软文、盘点水文进噪声 |
| `global-media` | 海外媒体 | 海外动态 | 行业 | 海外 3A 发布定档、海外厂商财报人事、深度调查；评测打分归观点 |
| `data-tech` | 数据与技术 | 数据与技术 | 数据与技术 | 数据报告的结论性发现、引擎与 AI 生成技术实质突破、开源引擎动态；教程玩法归教程 |
| `official` | 官方发布 | 厂商官方 | 官方发布 | 大厂新闻稿、财报、产品上线、主机生态公告；官方账号的营销软文仍按评分压 |

- 两个监管类共用"政策与监管"一节，日报按上表顺序排。
- **是否加第 7 类"观点/深度"（`commentary: true`）待确认**；不加则深度调查归行业类。
- `RELEASE`：设 `null`（游戏没有"新模型"式单一发布事件，报头不显示那个数）。
- `PLAIN_TERMS`：`["gpu", "ip", "arpg", "slg", "mmo", "ir", "ceo", "ipo", "sdk"]`。
- `ITEM_TYPES`（7 种，改 `content-understanding.md`、`selection-score.md` 时同步）：
  `game_release`、`platform_policy`、`regulation`、`financial_report`、`market_data`、`tech_research`、`opinion_analysis`。
- `CATEGORY_TAGS`：新品发布、版号/审批、监管/执法、平台规则、财报/融资、市场数据、技术/引擎、AI 游戏、出海、电竞、深度调查、行业动态、政策/监管、非游戏/通用、其他。
- `TOPIC_TAGS`：手游、主机、PC/单机、独立游戏、二次元、SLG、MMO、电竞、VR/AR、AI 生成、出海东南亚、出海北美、版号、未成年人保护、引擎/技术。
- `ENTITIES`（约 18 家）：腾讯（天美/光子）、网易（雷火）、米哈游（HoYoverse/黑曜）、莉莉丝、悠星、
  任天堂、索尼、微软（含动视暴雪）、EA、育碧、Take-Two、Square Enix、卡普空、万代南梦宫、Nexon、
  Valve、Epic、Meta（Quest）。每家配 `displayTag`、`orgNames`、`otherNames`。
- `IDENTITY_LEXICON`：上面公司写正则（游戏新闻"某大厂"张冠李戴高发，这项保留）。
- `PUBLISHER_DOMAINS`：nintendo.co.jp、sony.jp、capcom.co.jp、xbox.com、ea.com 等官方新闻稿域名。

**联动（必做）**：`CATEGORIES`、标签词表、`ITEM_TYPES` 改完，同步改
`industry/prompts/structure.md`（归类原则与标签规则）、`content-understanding.md`（内容类型枚举）、
`selection-score.md`（五维权重按新类型重配表）。`vocabulary.ts` 的 `CATEGORY_GUIDE` 从
`CATEGORIES` 自动生成，提示词渲染时自动跟上，不用手改。

## 5. 批 3：`industry/prompts/`（只重写 5 份）

1. `prefilter.md`：宽召回。拦：体育、影视综艺、非游戏主机数码硬件、纯游戏攻略、二创。
2. `selection-score.md`（最核心）：
   - 必须正常评价：版号公示与审批、监管处罚与执法、平台政策/抽成/退款规则变化、反垄断诉讼里程碑、
     大厂财报与重大组织人事、重磅作品发布/定档/取消、AI 对研发管线的实质改变、数据报告重大结论。
   - 必须压住：买量软文与投放教程、营销号盘点（"XX 强推"）、二创攻略搬运、情绪化口碑文、
     财报数字复读（同一财报第二次报道）。
   - 五维权重表按 7 个 `ITEM_TYPES` 重配。
3. `content-understanding.md`：内容类型枚举换成 7 种；"答案先行"摘要的例子换游戏场景。
4. `rules-domain.md`：术语规则——SLG、买量、版号、loot box、live ops 的保留/译法；英文厂牌名保留。
5. `structure.md`：按 6 类边界写归类原则；实体识别按新 `ENTITIES`。

不动的：`group-*.md`（归组逻辑与行业无关）、`story-digest.md`、`report-period*.md`、
`summarize-*.md`、`translate-*.md`、`safety.md`、`mend-wording.md`。
`industry/wording.ts` 词表留空（空词表不额外调模型）。

## 6. 批 4：`industry/sources.json`（第一批约 40 个）

| 档 | 数量 | 内容 | tier / kind |
|---|---|---|---|
| A 大厂官方 | ~15 | 任天堂 IR、SIE、Xbox Wire、EA、育碧、Take-Two、卡普空、Square Enix、万代南梦宫、Nexon、Valve（Steam News）、Epic Newsroom、腾讯游戏、网易游戏 | T1，rss（没有 RSS 的官方 IR 用 web_list） |
| B 监管与平台 | ~8 | 国家新闻出版署审批公示、音数协、FTC、欧盟委员会新闻、ESA、KGRAC 公告 | T1/T2，web_list 为主 |
| C 头部媒体 | ~17 | GamesIndustry.biz、PocketGamer.biz、PC Gamer、Eurogamer、Gematsu、Rock Paper Shotgun、UploadVR、VentureBeat Gaming、游戏葡萄、GameLook、陀螺科技、DataEye 游戏观察、手游那点事、触乐、游民星空、4Gamer、Newzoo | T2，rss |

不进第一批的：
- **数据月报站**（Sensor Tower、伽马、点点等）：更新慢篇幅长，等校准时挑 2–3 个进
  `selection.ts` 的 `classes`（抬高门槛）再上。
- **公众号系**（竞核、游戏茶馆、游戏干线、米哈游/莉莉丝/悠星动态）：依赖极致了 key，
  **待确认 key 是否可用**；没有则第一批全免费路线，走 RSS/web_list。
- 政府站（B 档）选择器坏的概率高，接受"坏了去后台修"；每信源 `initialBackfillLimit`
  设小（如 8），控制首启导入量。

每个信源按 `docs/customize.md` §3 的字段表写：`kind`、`config`、`tier`、`owner_entity_id`
（A 档全填，官方账号当代表报道）、`participation_mode: "editorial"`、`interval_minutes`
（监管站 720、媒体 60–120、大厂 120）、`site_fulltext: false` 默认。

当前清单有 94 个信源，默认启用 30 个。存量部署中的信源配置和启用状态由后台管理。采集方式、入口和暂停原因见 [GameHot 信源清单](gamehot-sources.md)。

## 7. 批 5：`industry/topics.json`

- **company 组**（18 个）：`entityId` 对应新 `ENTITIES` 的 18 家；
- **field 组**（~8 个）：出海、电竞、独立游戏、二次元、AI 游戏、VR/AR、版号与未成年人保护、市场数据；
- **genre 组**（4 个）：新品发布、财报与融资、深度调查、平台规则。
- 组名和 blurb 换成游戏说法；`slug` 一次定好（上线后不可改）。

## 8. 补充实现（可选，独立排期）：后台管理分类（数据库版）

> **状态：设计先行，实现后置。** 本轮 Ghot 改造按文件方案（批 2）走，让站先跑起来；
> 本节的数据库版在站跑通、确认"站长要自助改类别"这个需求真实存在后单独做。
> 它动 `packages/`、`apps/` 和新迁移，等于 fork 了框架，与主改造完全解耦。

### 8.1 现状：分类为什么是文件

分类词表贯穿全管线，框架把它当"行业词表"而非"数据"管理：

- `packages/contracts/src/taxonomy.ts`：类别 key 是编译期类型（`CategoryKey`），
  也是公开接口/RSS/MCP 的过滤值；`CATEGORY_GUIDE` 由 `CATEGORIES` 拼进 `structure.md` 提示词；
- `packages/backend` 16 个文件 import `CATEGORIES`（预筛、评分、日报分节 `SECTION_OF`、
  飞书卡片、Agent 回答等）；
- `site/public/openapi-v1.json` 的 enum、`{{categoryList}}` 占位是静态文件；
- `apps/web` 筛选栏与 RSS 订阅链接 `/feed/category/<key>.xml` 在 SSR 时读词表；
- `tests/` 大量测试拿类别 key 当例子。

"以后加一类"在文件方案下 = 改 `taxonomy.ts` + 3 份提示词 + 重建，半天工作量，
**新增 key 安全**（网址里没出现过），改 key 才危险。

### 8.2 数据库版设计

**范围**：只动态化**类别**（`CATEGORIES` 的 key/label/feedLabel/section/guide/tagColor/
commentary/position/active）；标签词表（`CATEGORY_TAGS` 等）和实体名录留在文件里，
否则改动规模翻倍。

1. **迁移**（新文件，一条在线可执行语句）：
   `database/migrations/0194_categories.sql`
   ```sql
   CREATE TABLE categories (
     key TEXT PRIMARY KEY,               -- 建后不可改
     label TEXT NOT NULL,
     feed_label TEXT,
     section TEXT NOT NULL,
     guide TEXT NOT NULL,
     tag_color TEXT NOT NULL,
     commentary BOOLEAN NOT NULL DEFAULT false,
     position INT NOT NULL,
     active BOOLEAN NOT NULL DEFAULT true,
     updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
   );
   ```
   seed 阶段（`scripts/seed.ts` 或 setup 内逻辑）把当前 `industry/taxonomy.ts` 的
   `CATEGORIES` 灌入表里；已有部署升级时只插表里没有的 key，不覆盖已有（与信源导入同语义）。
2. **registry**：`packages/backend` 新增 `categories.ts` 注册表模块——启动读库，
   后台改动后失效缓存；把 16 处 `import { CATEGORIES }` 换成本模块的 `listCategories()`。
   提示词渲染读 registry，`CATEGORY_GUIDE` 自动跟上 DB 值（主要红利）。
3. **contracts**：`CategoryKey` 从编译期联合退化为 `string` + 运行期
   `isCategoryKey`（已有该函数，改为查 registry）；`CATEGORY_KEYS`、
   `PUBLIC_API_CATEGORY_KEYS` 改运行期计算。
4. **网页**：`apps/web` 筛选栏、RSS 链接改从 API 动态读类别列表（SSR 走 HTTP，做得到）。
5. **公开接口**：`openapi-v1.json` 的 enum 与 `{{categoryList}}` 二选一：
   (a) 保持静态，加类别时手动重发文件；(b) 改成 API 动态生成。选 (a) 更简单，
   文档写明"加类别要重新生成 openapi 文件"。`interfaceVersion` 不动。
6. **后台 UI**：`apps/web` admin 加"分类"页；`packages/backend/src/admin` 加 `categories.ts`
   模块（参照 `settings.ts` 的写法：查询 GET、创建 POST、编辑 PATCH，全走
   `adminHandler` 会话 + CSRF，每次写操作 `audit(actor, ...)` 留审计记录）：
   - 新增：key（小写短横线、建后锁死）、label、section、guide、position；
   - 编辑：只允许 label/feedLabel/section/guide/tagColor/commentary/position；
   - **删除 = 置 `active: false`**（只从展示隐藏，不迁已有条目数据），页面显示"已停用"；
   - 停用/启用的副作用要在页面上写明白：停用后这类不再出现在提示词里，评分标准漂移，
     需重新跑 `scripts/eval-selection.ts`。
7. **测试**：新增 registry CRUD、停用语义、提示词渲染含停用类别过滤的用例；
   现有拿类别 key 当例子的测试不受影响（key 没变）。

**工作量估计**：1–1.5 人周（迁移 1 天，registry + contracts 2–3 天，admin UI 2 天，
测试与验证 2 天）。**维护代价**：每次上游引擎同步要手工合并这些 `packages/`、`apps/`
改动；上线前走完整"改完检查"（typecheck、npm test、web 构建、smoke）。

### 8.3 文件版加类的固定清单（不做 8.2 时的操作 SOP）

以后要加第 7 类（如"观点/深度"）：

1. `industry/taxonomy.ts` 的 `CATEGORIES` 加一项（key 定好就锁死）；
2. 同步 `prompts/structure.md`、`content-understanding.md`、`selection-score.md`；
3. `industry/topics.json` 需要时加 genre 主题；
4. `npm run typecheck` + `npm test`（拿旧类别当例子的测试不动，新增类别无影响）；
5. `docker compose up -d --build` 重建；已出的日报/报告不追溯，新一期起生效。

---

## 9. 批 6：`industry/selection.ts`

- `thresholds` 先保持 `{ T1: 60, T1_5: 65, T2: 76 }` 起步；
- `classes` 换成游戏版：`{ data_report: { label: "数据报告", threshold: 70 }, tutorial: { label: "教程与买量", threshold: 76 } }`，
  对应进 `classes` 的信源在后台"信源"页标注类别；
- **数字不凭感觉**：首启跑起来后，标 100–200 条样本（`.data/gold.jsonl`，格式见
  `industry/gold.example.jsonl`），跑 `node --env-file=.env scripts/eval-selection.ts --gold .data/gold.jsonl`，
  看准/查全再调门槛。

## 10. 批 7：品牌与页面

- `site/brand/`：换 logo.svg、icon.png/icon-192.png/apple-icon.png/favicon.ico
  （**不能用 AIHOT 的**）；`Logo.tsx` 用站名文字版；
- 报头字 `site/brand/nameplates/`："游戏日报"等重新生成
  （`npm pack @fontsource/noto-sans-sc@5.3.0` → `node scripts/nameplates.ts package`）；
- `site/pages/terms.md`、`privacy.md`：按框架模板改 Ghot 说法——**上线前需站主本人过目**；
- `site/changelog.json`：示例条目日期改成 Ghot 上线时间，框架署名可留可删；
- `site/public/`：占位符自动替换，构建后人工查一遍 robots/manifest 里的站名。

## 11. 批 9：测试与验证

1. `tests/` 里引用 AI 行业例子的文件（`ai-models`、"模型发布"、Anthropic 等，约 20 个）：
   把例子换成游戏对应项（`policy-domestic`、"版号/审批"、任天堂），**测的规则不动**；
2. 验证顺序（`docs/customize.md` 的"改完以后检查"）：
   ```bash
   npm run typecheck
   DATABASE_URL=postgres://…/ghot_test npm test      # 库名 _test 结尾，账号要能建库
   npm run build -w @aihot/web && npm run test:web
   docker compose up -d --build
   node scripts/smoke.ts --base http://localhost:3001
   ```
   Windows 本地：`tests/analyze.test.ts` 里 3 个 SIGTERM 排水测试（`child.kill("SIGTERM")`
   在 Windows 上是硬终止而非信号，worker 无法排水）会自动跳过（`POSIX_ONLY`，
   非 win32 平台照常跑）；完整验证交给 Linux CI 或 Docker 里的 Linux 环境。
3. 人工过一遍：首页、全部动态、日报、主题页、关于页；后台"信源"页看抓取成功情况；
4. 首启 `COLLECT_ENABLED=true`、`MODEL_CALLS_ENABLED=true`（开发时其他安全阀保持关）。

---

## 12. 待确认事项清单

| # | 事项 | 默认倾向 | 影响 |
|---|---|---|---|
| 1 | `footerNote`/`poweredBy` 留不留 AIHOT 署名 | 留（框架署名） | 批 1 |
| 2 | 出刊时间维持 08:00/周一 10:00/1 日 10:30？ | 维持 | 批 1 |
| 3 | 加不加第 7 类"观点/深度"（`commentary: true`） | 先不加，站跑起来再说 | 批 2/3 |
| 4 | 付费 key：极致了（公众号）、SocialData（X）、Jina 有没有 | 没有 → 第一批全免费路线 | 批 4 |
| 5 | A/B/C 三档信源增删（有把握的 RSS 地址、不想维护的政府站） | 按 §6 名单 | 批 4 |
| 6 | §8 后台管理分类是否立项 | 不立项，先按文件版 + §8.3 SOP | 独立排期 |
| 7 | `terms.md`/`privacy.md` 站主本人审 | 上线前必须 | 批 7 |
