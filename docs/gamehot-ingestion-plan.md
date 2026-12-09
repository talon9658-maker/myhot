# GameHot 信源采集覆盖方案

方案日期为 2026 年 12 月 3 日。实施前的基线为 94 个候选，其中 30 个已启用、64 个暂停。接入顺序是先找源站的结构化入口，再用现有网页解析器或 RSSHub 补齐，最后用浏览器采集或人工监测处理仍有价值的缺口。当前启停状态、实际采集方式和分批结果以信源清单为准。 [现有信源清单](gamehot-sources.md)

## 覆盖目标

以「源站的哪个频道、栏目或账号需要监控」为单位管理。每个候选信源记录后台 ID、监控范围、优先级、主采集方式、已验证的备用入口、当前状态和证据。94 个候选都应有明确的处理结论。运营方确认监控名单后，分别统计核心源的自动覆盖率和条目召回率。需要授权、缺少稳定入口或收益较低的信源记录人工核查方式和下次复核日，单独列入覆盖缺口。

## 采集方式匹配

| 顺序 | 适用条件 | GameHot 接入方式 | 上线前核对 |
| --- | --- | --- | --- |
| 1. 官方 RSS / Atom | 官方博客、新闻室、媒体栏目、Substack、视频频道有官方订阅 | `rss`，配置 `feedUrl`，保留原文链接、发布时间和 GUID | 确认订阅覆盖目标栏目，抽查订阅窗口、时间、摘要和正文。只有确认摘要就是完整正文时才配 `summaryIsBody` |
| 1. 官方或已公开的结构化接口 | GitHub Releases、公开公告列表、具有分页的内容 API | `json_list`，映射条目路径、稳定 ID、文章 URL、发布时间和文本 | 核对身份凭据、调用额度、排序、分页和最大返回条数。应对短列表漏抓的方法是按实际产出调整轮询，或由适配器补分页 |
| 2. 已有网页列表采集 | 公开 HTML 已有文章链接、标题和日期，或日期可从详情补齐 | `web_list`，以栏目和文章路径为范围，用 CSS 选择器过滤 | 查看原始 HTTP 响应，验证首批完整窗口。增加日期补读时按实际成本配置 `detail.maxFetches` |
| 2. 私有 RSSHub | 源站缺合适的官方订阅，RSSHub 已有与目标匹配、可稳定运行的路由 | 仍用 `rss`，订阅内网 RSSHub 地址 | 按路由实测凭据要求、返回条数、时间、原文 URL 和缓存延迟。评估路由升级和上游限额 |
| 3. Crawl4AI | 公开页面依赖 JS 渲染，且轻量方式无法获得正文、标题或日期 | 独立采集服务输出标准 JSON 列表，由 GameHot `json_list` 读取 | 用真实页面验证正文区、等待条件、原文地址和日期。菜单、弹窗、推荐区、登录页和空结果不能生成文章 |
| 3. Changedetection.io | 需要发现同页内容的变化，例如政策文档、更新日志和公告栏 | 监测指定区域，Webhook 通知适配器。适配器按需调用 Crawl4AI | 首次快照做比较基线。普通版面变化、排序变化和广告变化过滤掉。只有能独立定位、核对内容及日期的更新才送入编辑流程 |
| 持续暂停或人工核查 | 需要未获批准的付费服务或访问授权，长期抓取不稳定，或目标范围仍待确认 | 保留信源配置和待复查原因。经审核的公开原文可由人工上报 | 复核官方接口、授权或可公开替代来源，并记录覆盖缺口 |

每个信源只启用一条主路径。已正常运行的信源在迁移到 RSS 或接口前，先用同一时间窗的样本对照原路径。对 AI 行业站，OpenAI、Anthropic、Google DeepMind 等团队按具体博客栏目验证官方 Feed 或接口，技术媒体和 Substack 优先查原站订阅。对 GameHot 则从厂商、平台、监管、媒体实际需要监控的栏目出发。YouTube 先验证官方的频道更新入口。Reddit 和 X 先核实平台的访问规则、许可和具体路由能力，满足条件再接入。Hacker News 按目标是首页还是热榜选入口，社区信号可以按用途作为热度证据。 [引擎信源配置](sources.md) · [信源参与方式](sources.md#分级参与方式与全文)

## 连接方式与数据流

```mermaid
flowchart LR
  Source["公开信源"] --> Native["官方 Feed / JSON"]
  Source --> HTML["公开网页列表"]
  Source --> RSSHub["RSSHub 路由"]
  Source --> Watch["Changedetection.io 页面监测"]
  Watch -->|Webhook| Collector["采集适配器 / Crawl4AI"]
  Source --> Collector
  Native --> Reader["GameHot Worker 采集"]
  HTML --> Reader
  RSSHub --> Reader
  Collector -->|内网 JSON 列表| Reader
  Collector -->|仅需发现链接| Metadata["GameHot 推送入口"]
  Reader --> Material["判重与入库"]
  Metadata --> Material
  Material --> Pipeline["补正文 · 预筛 · 评分 · 归组"]
```

- RSSHub 和采集适配器通过 Docker 的专用采集网络供 API 与 Worker 访问，服务端口通过容器网络提供。RSSHub 和浏览器需要各自的出网能力。测试环境用本地替身。GameHot 仅在 `PRIVATE_FEED_HOSTS` 中列出所需的完整内网主机名，例如 `rsshub,collector`。Feed 或列表的条目 URL 仍使用公开原文地址。 [内网信源规则](sources.md) · [当前 Compose 网络入口](../docker-compose.yml)
- 以每个信源一份 JSON 列表为例，`itemsPath: "items"`，`titlePaths: ["title"]`，`urlTemplate: "{raw:url}"`，`externalIdPath: "id"`，`publishedAtPath: "publishedAt"`，`summaryPaths: ["bodyText"]`。适配器校验 `url` 属于对应源站的公开文章范围。完整正文源可设 `summaryIsBody: true`，使 `bodyText` 成为模型可读材料。只拿到摘要的源沿用摘要和原页补全流程。Crawl4AI 的 Markdown 可用于清洗、留样和审核，JSON 接入时将可用正文整理为文本。采集器保留最近一段可重放的结果，窗口至少覆盖允许的停机恢复时长，按发布时间稳定排序。GameHot 暂时不可用时，采集器可继续收集并在恢复后供其读取。超过保留窗口的补采按独立的历史批次处理。 [JSON 列表读取器](../packages/backend/src/sources/json-list.ts)
- 原文日期优先使用源站明确提供的原始发布时间，保留日级精度或带时区的时间。观测时间另记，避免把旧文、页面变动时间或采集时间当作发布日期。监测抓到无可靠发布日期的同页修改时，可先发内部提示，待找到可信日期或独立公告后再进入正常新闻流程。 [时间和归档规则](sources.md#规则旧文不刷屏)
- `POST /api/ingest/items` 适合在原文页可由 GameHot 读取时推送元数据。每次最多 50 条，使用 `Authorization: Bearer <INGEST_TOKEN>`。Compose 默认限制每个客户端每分钟 10 次推送。当前实现读取标题、URL、日期、作者和 `raw` 元数据。正文由 Worker 后续读取，可复用现有抽取与评分链路。新自动创建的外部源默认 `isolated`，验收后由运营方调整参与方式。 [外部推送说明](sources.md#外部推送接口) · [入库实现](../packages/backend/src/ingest/items.ts)
- Webhook 先进入适配器，由适配器校验来源和映射允许的 `sourceId`。`INGEST_TOKEN` 只交给负责推送的受信服务，当前它是站点级凭据。推送端按规范化 URL 排重，保存待发批次。`429` 遵循 `Retry-After`，临时网络或 `5xx` 有限重试，`401` 通知核对凭据，`409` 停止向该暂停信源发数据。成功响应的 `created` 为新增数，遇到重复投递可以是 0。 [接收、鉴权与限流实现](../apps/api/src/routes/ingest.ts) · [推送接口契约](sources.md#外部推送接口)

## 用现有信源落地

以下是候选试点，优先级按实际监控需求确认。已验证可用的主路保留，暂停源通过相应阶段的验收后再启用。 [94 个信源的当前方式和暂停原因](gamehot-sources.md)

| 批次 | 试点 | 落地方法 |
| --- | --- | --- |
| 1. 结构化入口与轻量补齐 | 当前 12 个 RSS 和 18 个网页列表。可补查任天堂 IR、英国 CMA、Steamworks、陀螺科技 | 先找官方订阅、公告接口和目标栏目的真实列表。任天堂、CMA 按财报、监管案件等具体栏目验证，Steamworks 针对开发者公告。陀螺科技先校正标题和日期，继续用 HTML 列表 |
| 2. RSSHub 小范围验证 | 运营方确认需要监控的海外社区、厂商频道或账号 | 只为找不到合格原生入口的目标试路由，先选两三个信源，比较与源站可见条目的重合度。Hacker News 当前已有 HNRSS，是否添加热榜由需要监控的范围决定 |
| 3. 动态详情与页面更新 | 游戏工委·游戏产业网、Google Play 开发者政策等确有覆盖缺口的候选 | 游戏工委的列表接口已能给标题、日期和 ID。先确认是否有公开详情接口，必要时用 Crawl4AI 读取渲染后的正文，统一交给 JSON 接入。政策文档可先监测关键区域，变更经核对后生成条目 |
| 4. 持续缺口 | 4 个待接入公众号、返回 403/429 的站点、找不到有效新闻栏目的候选 | 有正式接口或公开替代入口时走前面的路径。保留按栏目和来源记录的缺口，付费依赖按已确认授权与预算评估 |

迁移时先复用后台的采集方式切换能力。`rss`、`web_list`、`json_list` 之间可保留同一后台 ID，预览新配置后再切换，保留来源分级、原文地址、发布时间范围和既有文章。对照新旧路径的原文 URL 和条目 ID，检查转载或别名链接的归属。观察首轮结果，失败时恢复上一份已验证配置。 [采集方式修改实现](../packages/backend/src/admin/sources.ts) · [条目身份与判重](../packages/backend/src/content/materials.ts)

## 调度、预算与观测

- 同站点的抓取错峰，按源站更新频率和列表可容纳时间窗设置采集间隔。RSSHub 的缓存时长和 GameHot 轮询间隔都计入延迟。浏览器任务试点从并发 1 开始，同一来源同一时刻只跑一轮。以首次 8 条为现有小批量基线，确认正文、日期和重复率后再扩大。明确需要回灌的推送打 `raw._aihot.backfill: true`。 [采集及调度](sources.md) · [默认信源配置](../industry/sources.json)
- 将「源站发布到入库」与「入库到判断完成」分别测量。12 月 3 日只读核对的运行库模型预算为每分钟 3 次，初始化文件默认每分钟 8 次。每批按实际后台预算安排。通过预筛并完成两次评分、结构化、写作的一条普通稿件约用 5 次模型请求，启用 6 个源每源首采 8 条时，若 48 条都走完整流程，在 3 次/分钟下仅此约需 80 分钟，归组、翻译、重试和已有排队另计。用后台队列与回执数据决定放行批次。 [默认模型预算](../site/models.ts) · [判断步骤](selection.md) · [预算熔断](architecture.md#几条不变的规则)
- 监控最近成功时间、最近新增时间、抓取结果分类、输出条数、缺日期比例、缺正文比例、重复率、发布到入库延迟和入库到判断完成延迟。`HTTP 200` 但只收到导航、登录页或空外壳应计解析失败。低频源按更新频率判断静默。用现有后台信源与运行记录检查 GameHot 一侧，独立记录 RSSHub 路由、浏览器任务与 Webhook 的失败阶段，日志里保护凭据。 [信源健康与静默规则](sources.md#抓取频率)
- 采集范围和展示权限跟随源站授权。继续用摘要和原文链接作为公开默认，全文按站内展示和对外分发两项权利单独设置。付费的 X、公众号、Jina 走现有回执和预算机制。外部采集服务遇到需授权内容时记录待确认，候选可以保留人工核对项。 [付费与公开范围](architecture.md#几条不变的规则) · [信源全文规则](sources.md)

## 上线验收

| 检查项 | 定义与建议门槛 |
| --- | --- |
| 清单覆盖 | 94/94 个候选都有后台 ID、范围、状态、路线或暂停原因、核验记录。新增信源按同一字段登记 |
| 核心自动覆盖 | 已通过验收且在约定频率内健康的核心信源数 ÷ 运营方确认的核心信源数。以 100% 为目标。暂停和待授权项保留在已确认核心范围内的分母，并说明缺口 |
| 条目召回率 | 在目标栏目取独立样本，按稳定 ID 或原文 URL 对账。在范围内且观察窗口内实际入库的条目数 ÷ 源站样本条目数。常更新源试运行 14 天，低频源用更长的窗口或真实历史样本补验。初始目标 ≥ 95% |
| 可处理率 | 日期真实、原文链接正确且有可用正文或足够摘要的样本数 ÷ 应进入编辑链路的入库样本数。首批抽查至少 8 条，少于 8 条时全查，目标为 100%。仅作为热度信号的条目单独统计 |
| 端到端 | 演练原文真实更新、重复抓取、延期、空页、`429`、禁用信源、已知旧文和采集器回退。重跑同一批不会新增重复条目，旧文归档，暂停源拒绝推送。主要新闻源可先验证 P95 入库时延 ≤ 60 分钟，低频和浏览器源按各自轮询周期验收 |

验收分两次进行。先用现有探测脚本和后台预览做准入，抽样对照源站的文章链接、标题、日期和正文。`probe-sources.ts` 的网页结果只用于判断可达性，`verify-weblist.ts` 用于检查选择器。再用独立 Docker 测试库和本地样本回放完整流程。通过后逐批启用生产源，检查后台处理链路、实际入库延迟及模型排队。最终按信源交付已覆盖、人工监测和待解决缺口。 [信源探测脚本](../scripts/probe-sources.ts) · [网页验证脚本](../scripts/verify-weblist.ts) · [隔离测试](deploy.md#用-docker-一次运行测试)

## 工具能力核对

- **原生 RSS / Atom。** RSS 2.0 的 `pubDate` 和 Atom 的 `published` 都可以缺省。Atom 的 `updated` 表示更新时间，现有引擎分别读取 `published` 和 `updated`。采样时检查原文链接、稳定标识和发布日期，缺日期的条目交给现有补日期与公开规则。 [GameHot 订阅读取器](../packages/backend/src/sources/rss.ts) · [RSS 2.0 规范](https://www.rssboard.org/rss-specification#elementsOfLtitemgt) · [Atom RFC 4287](https://www.rfc-editor.org/rfc/rfc4287)
- **Steam 与 GitHub Releases。** Steamworks 的 `ISteamNews/GetNewsForApp/v2` 按 App ID 取新闻，支持 `count`、`enddate`、`feeds`，App 570 的公开样例返回 `appnews.newsitems`，其中 `gid` 可作稳定标识，`date` 是 Unix 秒。接入时核对供稿源和原文归属。GitHub 可订阅仓库的 `releases.atom`，Godot 样例首条只有 `updated`。需要可信发布日期时优先用 `GET /repos/{owner}/{repo}/releases` 的 `published_at`，并按需排除预发布版本。单独的 Git tag 走 Tags API。`release` Webhook 适用于有配置权限的仓库或组织，以及装有相应权限 GitHub App 的仓库。 [Steamworks API](https://partner.steamgames.com/doc/webapi/ISteamNews#GetNewsForApp) · [Steam App 570 JSON 样例](https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=570&count=1) · [Godot Releases Atom 样例](https://github.com/godotengine/godot/releases.atom) · [GitHub Releases API](https://docs.github.com/en/rest/releases/releases#list-releases) · [GitHub release Webhook](https://docs.github.com/en/webhooks/webhook-events-and-payloads#release)
- **YouTube 与 Hacker News。** YouTube 频道 Atom 按 `channel_id` 接入，官方推送通知覆盖视频上传、标题修改和描述修改。官方字幕下载要求视频编辑权限。Hacker News 官方 JSON API 的 `newstories` 和 `topstories` 最多列出 500 个 ID，详情按 `/v0/item/{id}.json` 逐条读取。需要分数、评论数及详情时，先用脚本补齐字段再入库。 [YouTube Atom 推送](https://developers.google.com/youtube/data/guides/push_notifications) · [YouTube 字幕下载](https://developers.google.com/youtube/data/reference/rest/v3/captions/download) · [Hacker News API](https://github.com/HackerNews/API#new-top-and-best-stories)
- **Reddit。** 官方公告给出的原生 RSS 停止支持日期是 2026 年 11 月 13 日。旧公共 Data API 于 2026 年 10 月 31 日停止接收新访问申请，2027 年 1 月起分批撤销访问，2027 年 3 月结束剩余公共访问。按获批的数据用途和允许范围接入，使用 Data API 的接入方案还需处理用户内容删除。 [Reddit 原生 RSS 停用通知](https://support.reddithelp.com/hc/en-us/articles/55472297340308-Changelog-November-10-2026) · [Reddit Data API 迁移安排](https://support.reddithelp.com/hc/en-us/articles/54353370049684-Changelog-October-8-2026) · [Reddit Responsible Builder Policy](https://support.reddithelp.com/hc/en-us/articles/42728983564564-Responsible-Builder-Policy) · [Reddit Data API Wiki](https://support.reddithelp.com/hc/en-us/articles/16160319875092-Reddit-Data-API-Wiki)
- **X。** 官方账号时间线按用户 ID 取帖，支持 `since_id` 增量和排除回复、转发，读取按返回资源计费。RSSHub 账号路由在未配置凭据时只读取 X 对未登录访客展示的最新原创帖，显式要求回复、转发或条数时需要相应的凭据。把账号和所需内容类型列入试抓条件。 [X 账号时间线](https://docs.x.com/x-api/users/get-posts) · [X API 计费](https://docs.x.com/x-api/getting-started/pricing) · [RSSHub X 路由源码](https://github.com/DIYgod/RSSHub/blob/master/lib/routes/twitter/user.ts)
- **私有 RSSHub。** 官方 Compose 提供 Redis 和 Browserless。可设 `ACCESS_KEY` 做全局访问控制，启用后同时更新健康检查认证。`CACHE_EXPIRE` 可设路由缓存时长。默认输出 RSS 2.0，支持 `format=atom` 和 `format=json`。经确认有维护需要时，自托管实例可用 `USER_ROUTES_PATH` 加载私有路由。 [RSSHub 部署文档](https://github.com/RSSNext/rsshub-docs/blob/main/src/deploy/index.md) · [RSSHub 配置文档](https://github.com/RSSNext/rsshub-docs/blob/main/src/deploy/config.md) · [RSSHub 输出格式](https://github.com/RSSNext/rsshub-docs/blob/main/src/guide/parameters.md)
- **RSSHub 路由依赖。** B 站 UP 主投稿和动态是不同路由。投稿路由标记为需要浏览器，动态路由配置说明要求在没有对应 Cookie 时启用 Playwright。微博博主路由有可选 Cookie，部分仅登录可见的博主需要登录态。上线逐个验证账号、路由、权限、出网和条目日期。 [B 站投稿路由](https://github.com/DIYgod/RSSHub/blob/master/lib/routes/bilibili/video.ts) · [B 站动态路由](https://github.com/DIYgod/RSSHub/blob/master/lib/routes/bilibili/dynamic.ts) · [微博博主路由](https://github.com/DIYgod/RSSHub/blob/master/lib/routes/weibo/user.ts)
- **Crawl4AI。** 可用 Docker 自托管，支持同步 `/crawl` 及带可选完成通知的 `/crawl/job`。可以等待 CSS 或 JavaScript 条件、执行页面交互，返回原始与清洗后 HTML、Markdown，或按 CSS 规则抽取结构化数据。列表和详情分别定义选择器，标题、原文链接和发布日期由适配器校验后再交给 GameHot。 [Crawl4AI 自托管](https://docs.crawl4ai.com/core/self-hosting/) · [浏览器参数](https://docs.crawl4ai.com/api/parameters/) · [抓取输出](https://docs.crawl4ai.com/core/crawler-result/)
- **Changedetection.io。** 支持普通 HTTP 和 Playwright/Puppeteer 监测，可设检查间隔、浏览器步骤、CSS/XPath 范围及排除项，并通过 API 读取差异或快照。`json://` 通知的默认载荷使用 Apprise 字段，本站要求带 Bearer 鉴权的 `sourceId` 和 `items` 对象。若监控能直接提供有效条目，可配置 `post://` 或 `posts://`、自定义请求头和 JSON 通知模板，逐源验证后直推。一般监控发 Webhook 给适配器，由适配器确认正文或版本，再按数据需求输出 JSON 列表或推送元数据。保留监测时间供排查，`publishedAt` 取可验证的原文发布时间。 [Changedetection.io API](https://changedetection.io/docs/api_v1/) · [自定义 POST 通知](https://github.com/dgtlmoon/changedetection.io/wiki/Notification-configuration-notes) · [Apprise JSON 通知](https://github.com/caronc/apprise/wiki/Notify_Custom_JSON) · [本站外部推送](sources.md#外部推送接口)
