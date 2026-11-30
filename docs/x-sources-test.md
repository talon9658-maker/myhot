# X 账号信源：配置与测试清单

本文是**本站自己的操作清单**，不是框架文档：列出要添加的 X 账号、每个账号在后台建源的参数、预览和验收步骤。框架层面的字段说明见 [sources.md](sources.md#x_search)。

## 0. 前提（只做一次）

1. 后端 `.env` 里有 `SOCIALDATA_API_KEY`，改完重启 API（预览用）和 worker（定时采集）。没配的话预览报 `SOCIALDATA_API_KEY is not configured`。
2. 后台“设置 → 付费请求上限”看一眼 SocialData 的额度。X 预览和采集都走付费回执，超预算会熔断。
3. 注意：带 ⚠️ 的 handle 没有在线核实过，**预览时抓不到内容就跳过该账号**，不要凭名字硬建。

## 1. 建源通用步骤

后台“信源 → 新建”：

1. 填 **ID**（下表的 `id`，全局唯一）、**名称**（下表的 `name`；写成 `X：显示名 (@handle)` 格式的，读者端只看到显示名）。
2. 类型选 **X（`x_search`）**。
3. “采集配置（JSON）”粘贴下表的 `config` 对象（只贴配置对象本身，不包 `kind` / `config` 外层）。
4. 分级、参与方式、间隔、标签按表填；`owner_entity_id`、`publisherRole` 有值的照填。
5. 点**“预览抓取”**：看条目总数和前 20 条，确认抓到的确实是该账号的帖子、日期正常、不是导航垃圾。预览会发请求、可能产生费用。
6. 预览合格再点**“创建”**。

抓取节奏不用手调：每天 04:20 会按近 7 天产出自动调整，X 账号上限 120 分钟；进精选的合并搜索约半小时一次，只作热度证据的约一小时一次。

## 2. 账号清单

### 第一组：厂商官方账号（T1_5，`publisherRole: organization`，进精选）

发的新闻主体是这家公司的，可直接当代表报道（排在 T1 一手之后）。`owner_entity_id` 对应 `industry/taxonomy.ts` 的 `ENTITIES`。

| id | name | config | tier | owner_entity_id | interval | 标签 |
|---|---|---|---|---|---|---|
| `x-evolution-live` | X：Evolution Gaming (@EvolutionLive) ⚠️ 也可能是 @EvolutionGaming，两个都预览选活跃的那个 | `{ "query": "from:EvolutionLive -filter:replies", "searchType": "Latest", "publisherRole": "organization" }` | T1_5 | `evolution` | 120 | 官方 |
| `x-pragmatic-x` | X：Pragmatic Play (@PragmaticPlay) | 同上，handle 换 `PragmaticPlay` | T1_5 | `pragmatic` | 120 | 官方 |
| `x-playtech` | X：Playtech (@Playtech) | 同上，handle 换 `Playtech` | T1_5 | `playtech` | 120 | 官方 |
| `x-igt` | X：IGT (@IGTglobal) ⚠️ | 同上，handle 换 `IGTglobal` | T1_5 | `igt` | 120 | 官方 |
| `x-aristocrat` | X：Aristocrat (@Aristocrat) ⚠️ | 同上 | T1_5 | `aristocrat` | 120 | 官方 |
| `x-nolimit` | X：NoLimit City (@NoLimitCity) ⚠️ | 同上 | T1_5 | `nolimit` | 120 | 官方 |
| `x-relax` | X：Relax Gaming (@RelaxGaming) ⚠️ | 同上 | T1_5 | `relax` | 120 | 官方 |
| `x-btg` | X：Big Time Gaming (@BigTimeGaming) ⚠️ | 同上 | T1_5 | `btg` | 120 | 官方 |

第一组里活跃度存疑的（建议排在后面测，预览没内容就跳过）：

| id | name | tier | owner_entity_id | 说明 |
|---|---|---|---|---|
| `x-microgaming` | X：Microgaming (@Microgaming) ⚠️ | T2 | `microgaming` | 可能已不活跃 |
| `x-egt` | X：EGT (@EGT) ⚠️ | T2 | `egt` | handle 不确定 |
| `x-sbtech` | X：SBTech ⚠️ | T2 | `sbtech` | 先搜到官方号再建 |

### 第二组：行业媒体（T2，`editorial`，进精选）

和现有 RSS/网页媒体互为补充，X 上首发更快。

| id | name | handle | interval | 标签 |
|---|---|---|---|---|
| `x-sbcnews` | X：SBC News (@SBCNews) | `SBCNews` | 120 | 媒体 |
| `x-igamingtimes` | X：iGaming Times (@iGamingTimes) ⚠️ | `iGamingTimes` | 180 | 媒体 |
| `x-igamingbusiness` | X：iGaming Business ⚠️ | 待核实 | 120 | 媒体 |
| `x-igb` | X：iGB Magazine ⚠️ | 待核实 | 180 | 媒体 |
| `x-ggrasia` | X：GGR Asia ⚠️ | 待核实 | 180 | 媒体, 亚洲市场 |
| `x-casinoorg` | X：Casino.org (@CasinoOrg) ⚠️ | `CasinoOrg` | 180 | 媒体 |

媒体组 config 同第一组，但**去掉** `publisherRole`，`owner_entity_id` 留空：

```json
{ "query": "from:SBCNews -filter:replies", "searchType": "Latest" }
```

### 第三组：监管机构（T1，`editorial`，进精选）

监管动态是这个行业最高价值的一手信息。

| id | name | handle | 说明 |
|---|---|---|---|
| `x-ukgc` | X：UK Gambling Commission (@UKGC) | `UKGC` | 首选，最活跃 |
| `x-mga` | X：Malta Gaming Authority ⚠️ | 待核实 | 马耳他监管，行业注册地 |
| `x-ecogra` | X：eCOGRA ⚠️ | 待核实 | 合规认证机构，可选 |
| `x-gli` | X：GLI ⚠️ | 待核实 | 实验室，可选 |

机构账号 `owner_entity_id`、`publisherRole` 都留空（不在 `ENTITIES` 里）。

### 第四组：高管与 KOL（T2，`hot_signal`，只作热度证据）

这类不单独进精选，只作为“大家在讨论什么”的信号，节奏自动放到约一小时一次，比进精选的省请求。人选你定，把你在盯的个人号报给我补进这张表。config 同媒体组。

## 3. 验收标准（每个账号过一遍）

- [ ] 预览抓到的是该账号自己的帖子，不是搜索里蹭进来的别人的。
- [ ] 发布时间与帖子一致；没有抓到导航、机器人垃圾。
- [ ] 后台能看到该信源的健康状态为“正常”或“未检查”（不是“失败”）。
- [ ] 付费回执里能看到对应的 SocialData 请求（额度在预期内）。
- [ ] 第一次导入只收前 `initialBackfillLimit`（默认 30）条、12 个月以内的存量，不会把账号历史全刷进来。
- [ ] 48 小时前的旧帖按原文时间归档，不进“今天”。

## 4. 常见问题

- **预览 0 条或账号不存在**：handle 猜错了。回 X 上搜显示名找对的 handle，改 config 里的 `from:` 再预览。注意带 `_` 后缀的仿冒号。
- **账号改名**：不用管，worker 每天会用存过的帖子自动查现名并改写信源（`x-renames.ts`），改名当天只读不写，后台审计里能看到。
- **预算熔断 / 服务拒绝**：后台看信源错误原因，去“设置 → 付费请求上限”调额度或等恢复；`SOCIALDATA_API_KEY` 没生效是 API 和 worker 都没重启。
- **请求量顾虑**：正式采集时普通 X 账号自动合并成一次搜索（一批最多二十几个号），第一、二、三组几十个号的实际请求数远小于账号数。
