# 全球情报平台信源方案

> 2026-12-08。按「国内／国际」入口和九个二级栏目汇总旧源留用与新增建议。新增信源为产品与运营方案，入口探测来自当前工作站的公开请求，正式接入前还需从实际部署环境验收。

## 1. 优化后的信源组合

首批从第 7 节的候选入口补齐新闻发现、国家与地方政策、税贸、宏观数据、平台规则和企业披露。第 8 节用于按目标辖区和专业问题扩展。旧源继续按第 2–5 节的用途沿用或留档。同一家机构可同时提供新闻列表、政策档案和数据查询，各入口按实际用途验收。

**首轮建议先试抓**国内的中国政府网政策、北京和上海政策、商务部政策、国家统计局及中国人民银行，国际的联合国新闻、WTO、美国 Federal Register、EUR-Lex、英国官方立法库及美联储。这批入口可先验证两边的新闻、政策、税贸和宏观覆盖。微信、TikTok、国税法规库和世界银行指标可同时验证按需查证。旧 Apple、Google Play 和 Steam 的留用方案已在下文列出。

本地部署共有 **94 个信源，启用 59 个、停用 35 个**。仓库初始化清单同样有 94 个，默认启用 47 个。下文的启停和采集表现以本地库为准。采集表现统计最近 7 天入库数据，包含历史回填。同一条目同时具有可信发布日期和 `ok` 正文状态，计为「日期和正文齐全」。抓取成功率无法单独证明内容属于目标栏目，尤其是首页、导航页和旧文章也可能被抓入。[初始化清单](../industry/sources.json)

| 保留建议 | 数量 | 用途 |
| --- | ---: | --- |
| 主站建议保留 | 13 | 国内与国际各自的政策、合规、平台、科技与企业情报。部分源需要更换栏目或补齐日期。 |
| 作为资料来源保留 | 7 | 政策版本、专业知识和研究报告。当前均停用，先验收目标栏目或文档变更表现。 |
| 游戏专题限范围保留 | 7 | 继续覆盖游戏监管、产业数据和企业动作。按事实适用市场决定国内或国际归属。 |
| 保留发现信号 | 1 | 沿用 Hacker News 的现有热度信号用途。 |
| 暂存旧信源库 | 66 | 用于后续专题备选或历史查证。首批主站覆盖从上面四组挑选。 |

这里的「保留」指保留信源及其既有 ID、历史资料，并确认下一版用途。本文为范围草案，启停和采集设置以现有部署为准。[产品方向](intelligence-consulting-platform-design.md)

## 2. 主站建议保留的 13 个

全部已在本地启用。`12/20` 形式表示最近 7 天「日期和正文齐全条数／入库条数」。入口按具体情报适用范围判断，表中给出该信源的主要用途。

| 信源与现有 ID | 主要栏目 | 留用范围及实测发现 |
| --- | --- | --- |
| 国家网信办 `web-list-gov-cac` | 国内 · 法律合规 | 保留网信法规、数据治理、公开征求意见和执法。`0/84`，84 条均缺可信发布日期，抽到的首页稿有综合宣传与转载。改用政策、征求意见及执法栏目后复验。 |
| 工信部 `web-list-gov-miit` | 国内 · 市场准入与产业政策、科技产业 | 保留产业政策、许可、信息通信监管和可引用统计。`41/48`，首页样本混有会议传达和综合报道。优先以正式文件、公开数据及公告栏目取稿。 |
| 市场监管总局 `web-list-gov-samr` | 国内 · 法律合规、市场准入与产业政策 | 保留反垄断、网络交易、广告及消费者权益监管。`0/8`，样本主要是综合时政转载。改用总局原始公告、规则与执法栏目。 |
| 国家版权局 `web-list-gov-ncac` | 国内 · 法律合规 | 保留版权规范、版权执法、案例和预警。`0/8`，样本已有版权预警和知识产权案例，但 8 条都缺可信发布日期。先修订详情页日期识别。 |
| 最高人民法院 `web-list-court` | 国内 · 法律合规 | 保留司法解释、指导性案例和与目标议题有关的典型案例。`0/71`，71 条均缺可信发布日期，样本混有司法宣传和会议活动。按文件与案例栏目取稿。 |
| 中国消费者协会 `web-list-cca` | 国内 · 法律合规、商业环境 | 保留消费警示、投诉统计和研究报告。`0/8`，样本中有消费者权益保护年度报告，但日期缺失。协会材料用于证明其自身发布和调查结果，法定义务回查主管机关原文。 |
| 腾讯新闻中心 `web-list-tencent-media` | 国内 · 企业经营、科技产业 | 保留腾讯自己的重大经营动作与可核对的技术、业务披露。`11/11`，抽样也有活动与企业宣传，按动作和实际影响选稿。 |
| 欧盟委员会 `web-list-eu-commission` | 国际 · 市场准入与产业政策、法律合规、税务与贸易 | 保留委员会正式提案、决定及相关公告。`154/174`，173 条为回填，抽样抓到了 `Accessibility`、`Legal notice` 和 `Privacy policy`。定向收正式发布，法规结论回到法令原文和官方公报。 |
| 美国 FTC `web-list-ftc` | 国际 · 法律合规 | 保留竞争执法、消费者保护、平台与广告执法。`13/13`，样本包括阻止并购的行动和消费者赔付。个案的程序阶段以案件文件为准。 |
| 英国 CMA `web-list-cma-uk` | 国际 · 法律合规 | 保留竞争、并购审查、数字市场和消费者执法。`8/8`，但抽样混入养老金、其他部门服务和外交表态，说明当前入口的机构筛选未达到目标。改用 CMA 专属案件与公告入口。 |
| Apple Developer News `web-list-apple-dev-news` | 国际为主 · 平台政策 | 保留审核、评级、支付、分发及合规规则变更，按实际适用市场分流。`7/9`，样本包括商店年龄评级说明，也有奖项和常规测试版。选出规则变更后核对政策正文与执行日。 |
| MIT Technology Review `rss-mit-tr` | 国际 · 科技产业 | 保留有实证的 AI 技术与产业报道，给研究问题提供背景和独立报道线索。`12/12`，实际订阅的是 AI 栏目。 |
| The Verge `rss-the-verge` | 国际 · 科技产业、平台政策 | 保留有实际影响的规则、技术和产业报道。`75/75`，样本混有产品价格和普通资讯。按议题精选，并为政策结论回查平台或监管原文。 |

最快可复用的采集入口是 FTC、Apple Developer News、MIT Technology Review，腾讯新闻中心和 The Verge 则按上述范围选稿。当前最需要重验的是欧盟委员会、英国 CMA、市场监管总局和网信办，抽样已经出现导航页、其他部门新闻、时政转载或可信日期全部缺失等问题。[旧信源清单](gamehot-sources.md) · [历史公开入口核验](gamehot-paused-source-research.md)

## 3. 作为政策或专业资料保留的 7 个

以下在本地均停用。表中的公开入口与访问情况来自历史核验，用于指导下一轮验收。

| 信源与现有 ID | 下一版保留方式 |
| --- | --- |
| Google Play 开发者政策 `web-list-google-play-policy` | 作为平台规则档案来源，监测官方政策日期表、条款变更与分批适用范围；将政策观察日和生效日分别记录。 |
| Google Play 开发者支持 `web-list-google-play-support` | 作为政策解释和执行指南，限定本地测试、账号、隐私等实际跟踪的公开页面，与正式规则及公告关联。 |
| Apple 隐私清单文档 `web-list-apple-privacy-manifest` | 作为开发者合规资料，监测目标章节；页面未给首发日期时，关联带时间的独立发布公告。 |
| 中国信通院 `web-list-caict` | 保留白皮书、统计口径和产业研究资料。此前直接读取目录返回 412，待找到可读取的一手发布入口后复验。 |
| 中国广告协会 `web-list-china-caa` | 保留行业标准、自律指引和广告审查参考，限定治理与合规栏目。文件性质和法律效力按原文标明。 |
| Appfigures Insights `web-list-appfigures` | 保留应用市场估算、榜单和方法说明，补验条目首发时间，记录覆盖市场和估算口径。 |
| 艾瑞咨询 `web-list-iresearch` | 保留指定议题的公开行业报告。先验收报告栏目、首发日期、摘要可读范围与数据口径。 |

政策和帮助页优先用于确认规则及其适用条件。研究与行业资料用于补充方法和市场证据。它们是否形成一条新情报，要看有没有可核对的更新。[历史公开入口核验](gamehot-paused-source-research.md)

## 4. 游戏专题和发现信号

保留一手规则、产业报道、数据和企业披露的最小组合。游戏放在科技产业、企业经营等栏目的专题下，也能关联法律合规和平台政策。

| 信源与现有 ID | 保留范围 |
| --- | --- |
| 国家新闻出版署·游戏审批公示 `web-list-nppa-approval` | 国内 · 市场准入与产业政策。保留有明确公告日期的版号审批记录。 |
| Steamworks 开发者新闻 `web-list-steamworks` | 国际为主 · 平台政策。保留分发、审核、费用和重要工具规则变化。 |
| PEGI `web-list-pegi` | 国际 · 平台政策或法律合规。保留评级体系自身的更新，并标注其制度性质和适用市场。 |
| GamesIndustry.biz `web-list-gamesindustry` | 国际为主 · 商业环境、企业经营。保留产业政策调查、工作室关闭、并购及市场专题。 |
| GameLook `web-list-gamelook` | 国内为主 · 商业环境、企业经营。保留能追溯到数据或企业披露的产业报道；近期 `0/63`，需补可信发布日期。 |
| 点点数据 `web-list-diandian` | 商业环境。保留有明确地区、统计方法和时期的应用市场数据；近期样本也有快讯汇总，按栏目分流。 |
| Take-Two IR `web-list-taketwo-ir` | 国际 · 企业经营。保留财报、重大并购和企业正式披露的经营变化。 |
| Hacker News `rss-hn-frontpage` | 保持本地的 `hot_signal` 用途。发现技术议题后回到项目、公司或研究的原始材料核验。 |

## 5. 其余 66 个旧源的处置建议

保留库内记录与可公开的历史内容。以下来源先放在专题备选清单，本地当前启用的有 38 个。下一版实际切换时，可依所选专题逐组复审。

| 组别 | 旧信源 ID | 复用条件 |
| --- | --- | --- |
| 游戏协会和地区评级 | `web-list-cadpa`、`web-list-cgigc`、`web-list-esa`、`web-list-cero`、`web-list-grac` | 确认需要行业标准、地区评级或协会统计时接入对应的原始栏目，标明机构角色。 |
| 游戏开发、XR、技术趋势 | `web-list-epic-news`、`web-list-meta-quest-dev`、`rss-ars-gaming`、`rss-uploadvr`、`web-list-gamedeveloper`、`web-list-github-trending`、`web-list-a16z` | 用于已选专题。Quest 博客、Ars Gaming、A16z Games 等旧入口覆盖的是特定子领域。 |
| 游戏商业媒体和数据备选 | `web-list-pocketgamer`、`web-list-mcv`、`web-list-naavik`、`web-list-gamediscover`、`web-list-dataeye`、`web-list-sensortower`、`web-list-appmagic`、`web-list-newzoo`、`web-list-cngama`、`web-list-qimai` | 按细分数据需求择优。需要对照同一市场的多家估算时，再引入 Sensor Tower、Newzoo 等公开资料并记录口径。 |
| 国内游戏与泛娱乐媒体 | `web-list-youxiputao`、`mp-jinghe`、`web-list-tuoluo`、`web-list-shouyou`、`web-list-chaguan`、`web-list-chuapp`、`web-list-gamersky`、`web-list-yxrb`、`web-list-gameres`、`web-list-sfw`、`mp-yxqx`、`mp-xiniu`、`mp-duojiao`、`web-list-guduodata`、`web-list-sina-games`、`web-list-17173` | 仅在选定主题中补采访、独家或地方市场资料。逐源抽样确认原创度和取稿范围。 |
| 海外游戏媒体 | `web-list-polygon`、`web-list-ign`、`web-list-kotaku`、`rss-eurogamer`、`rss-pc-gamer`、`rss-gematsu`、`web-list-4gamer`、`web-list-invinglobal`、`web-list-venturebeat`、`web-list-pcgamesn`、`rss-rockpapershotgun`、`web-list-destructoid`、`web-list-dualshockers`、`web-list-gamespot`、`web-list-cbr` | 仅在需要特定地区、品类或独家报道时挑选。避免把发售、评测和攻略流量带入主站。 |
| 游戏公司和产品公告 | `web-list-netease-games`、`web-list-mihoyo-news`、`web-list-lilith`、`web-list-yostar`、`web-list-nintendo-ir`、`rss-sie-blog`、`rss-xbox-wire`、`web-list-ea-news`、`web-list-ubisoft-news`、`web-list-square-enix-news`、`web-list-capcom-ir`、`web-list-bandai-namco`、`web-list-nexon-ir` | 按关注公司启用相应的投资者关系、公司级公告和平台规则，限定重大经营动作与实际规则变化。 |

## 6. 旧清单能覆盖到哪里

- **国内**已有网信、产业、市场监管、版权和司法入口，适合做政策与合规专题起点。旧清单缺少能稳定支撑税务、海关、宏观金融、地方政策和国内公共事务的专门入口。
- **国际**已有欧盟委员会、美国 FTC、英国 CMA、Apple 和 Google Play 的入口，较适合数字平台和竞争合规。国际局势、各国央行与统计、各国及地方的税贸和准入覆盖仍有缺口。
- **专业咨询**能先从平台条款、数据保护、竞争监管和游戏产业等现有资料查起。能回答哪些具体问题，取决于首批辖区、规则版本和人工验收的证据范围。

## 7. 首批新增入口

首批按议题补缺口。地方政策先选北京、上海作样本，国际政策先覆盖已有旧源基础的美国、欧盟、英国。平台规则优先补国内电商和国际广告、电商规则。地区与平台优先级是试点建议，可按实际用户需求调整。

### 国内

| 信源 | 补齐栏目与采集范围 | 本轮证据与接入方式 |
| --- | --- | --- |
| 中国政府网 · 政策、要闻 | **国内时事、市场准入与产业政策。** 发现中央部门正式文件和重要公共事务 | 两个站点前端 JSON 均返回带标题、链接和日期的条目。样本分别为中央发布的政策和会议报道。聚合条目回查原发机关。内页接口用于试接，稳定性随页面维护验证。[最新政策](https://www.gov.cn/zhengce/zuixin/) · [政策数据](https://www.gov.cn/zhengce/zuixin/ZUIXINZHENGCE.json) · [要闻数据](https://www.gov.cn/yaowen/liebiao/YAOWENLIEBIAO.json) |
| 新华网时政 | **国内时事。** 选重大公共事务、应急和社会治理进展，为同一事件补背景 | 读取到时政列表和气象预警原文样本。只采有独立信息的条目，同一通稿与政府网转载合并。法规回查发文原件。[时政栏目](https://www.news.cn/politics/) |
| 国家发展改革委、商务部 | **市场准入与产业政策、商业环境、税务与贸易。** 补产业项目、投资、外贸和市场准入政策 | 发改委通知栏目和商务部政策发布栏均读取到有效详情链接。按发文机关、文号和正文分流，关注准入、投资和外贸相关文件。[发改委通知](https://www.ndrc.gov.cn/xxgk/zcfb/tz/) · [商务部政策发布](https://www.mofcom.gov.cn/zcfb/) |
| 北京市政府、上海市政府 | **国内地方政策。** 补地方产业扶持、申报资格和营商规则 | 可从原始 HTML 读取标题、链接和日期。样本为平谷软件服务业项目申报、上海优化营商网络环境规定。标注实际适用市区、主体和申报期限。[北京政策文件](https://www.beijing.gov.cn/zhengce/zhengcefagui/) · [上海近期信息公开](https://www.shanghai.gov.cn/nw12344/index.html) |
| 国家统计局、中国人民银行、财政部国库司 | **经济金融、商业环境。** 补经济、物价、产业、金融和财政收支数据 | 三个官方栏目均可读取带日期的条目。统计局样本的文章路径日期与明示发布日期差一天。采用明示日期，同时保留观测期和修订口径。[统计局数据发布](https://www.stats.gov.cn/sj/zxfb/) · [央行金融统计](https://www.pbc.gov.cn/diaochatongjisi/116219/116225/index.html) · [财政统计数据](https://gks.mof.gov.cn/tongjishuju/) |
| 国家税务总局税费法规库 | **税务与贸易。** 补税费政策、执行口径与历史版本 | 列表的公开表单请求返回 10 条。增值税申报样本成文于 12 月 1 日，详情页注明 12 月 2 日发布，效力标示尚未生效。先做按需查证，正式接入须支持该表单和三个日期或状态字段。[税费法规库](https://fgk.chinatax.gov.cn/zcfgk/c100006/listflfg.html) · [增值税公告样本](https://fgk.chinatax.gov.cn/zcfgk/c100012/c5254020/content.html) |
| 海关总署 | **税务与贸易。** 补通关程序、监管公告和贸易制度变化 | HTTP 列表曾读到进口药品通关试点，复查返回 412，HTTPS 证书验证失败。保留为高优先级待接入口，在部署环境验证可读性和公告原件。[海关最新文件](http://www.customs.gov.cn/customs/302249/2480148/index.html) |
| 微信小程序运营规范与更新日志 | **平台政策、科技产业。** 补小程序经营、内容治理和接口版本变更 | 运营规范正文和带日期的基础库日志均可读。规范用于条款核验，日志按版本跟踪。技术例行更新按实际影响选题。[小程序运营规范](https://developers.weixin.qq.com/miniprogram/product/) · [基础库更新日志](https://developers.weixin.qq.com/miniprogram/dev/framework/release/) |
| 抖店学习中心新规速递 | **平台政策。** 补国内电商商品、投放和商家经营规则 | 首页原始 HTML 读到新规标题和月日，包含《商品数量限制规范》。详情页仅返回动态页面外壳。先作为变化发现入口，正式自动引用前核对全年份日期、正文和生效时间。[抖店学习中心](https://school.jinritemai.com/doudian/web/home) · [抖店规则中心](https://school.jinritemai.com/doudian/web/rules) |
| 上交所、深交所、巨潮资讯 | **企业经营。** 跟踪选定上市公司的并购、财报与经营变化 | 三个官方查询均返回公告元数据，深交所与巨潮样本读到 PDF 原件，上交所抽样详情需继续验收。深交所与巨潮出现同一公告 ID，按发行人和公告原件去重。[上交所上市公司公告](https://www.sse.com.cn/disclosure/listedinfo/announcement/) · [深交所上市公司公告](https://www.szse.cn/disclosure/listed/notice/index.html) · [巨潮资讯](https://www.cninfo.com.cn/new/index) |

### 国际

| 信源 | 补齐栏目与采集范围 | 本轮证据与接入方式 |
| --- | --- | --- |
| 联合国新闻、联合国正式文件库 | **国际局势。** 跟踪联合国体系的外交、人道与地区事态，精选有后续可追踪的事件 | 英文 RSS 返回 30 个条目，含安理会动态。涉及正式决议时，按文件编号和日期回查原件。[联合国新闻 RSS](https://news.un.org/feed/subscribe/en/news/all/rss.xml) · [联合国正式文件库](https://documents.un.org/) |
| WTO 新闻与 ePing | **税务与贸易。** 新闻跟踪 WTO 会议、争端与多边贸易进展。ePing 发现成员提交的技术性贸易措施和卫生与植物卫生措施通报 | WTO 官方 RSS 读到 10 条，ePing 网页可读。查通报时按成员和措施定位原文，分别记录通报与生效日期。[WTO 新闻 RSS](https://www.wto.org/library/rss/latest_news_e.xml) · [ePing](https://eping.wto.org/en) |
| 美联储 | **经济金融。** 跟踪货币政策声明、利率决定和有宏观影响的措施 | 官方综合 RSS 返回 20 个条目，样本见支付体系规则和银行审批。接入时优先跟踪货币政策主题，保留决定日和实施日。[美联储 RSS](https://www.federalreserve.gov/feeds/press_all.xml) · [新闻稿目录](https://www.federalreserve.gov/newsevents/pressreleases.htm) |
| 世界银行指标 | **经济金融、商业环境。** 提供 GDP 等跨国指标供比较和咨询引用 | 指标 API 实际返回中国 GDP 观测期、单位定义及更新时间。以指标、经济体和观测期组织，保留修订信息与统计口径。[指标 API 文档](https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api-documentation) · [实际查询](https://api.worldbank.org/v2/country/CHN/indicator/NY.GDP.MKTP.CD?format=json&per_page=2) |
| Meta Newsroom | **平台政策。** 补 Meta 产品和业务对法规、平台治理的正式公告。后续按广告、隐私等议题关联规则原文 | 官方 RSS 有 10 条，样本含澳大利亚社交媒体规则的企业应对，也混有 Threads 和 AI 产品稿。只收有实质影响的公告。执行细节查 Meta 对应正式条款。[Meta 官方 RSS](https://about.fb.com/news/feed/) |
| TikTok 政策中心与开发者更新 | **平台政策。** 补社区规范、开发者权限、能力和接口规则 | 两个官方页面均读取到带日期版本。规则的发布和执行时间分列。电商条款另按国家和卖家角色确定适用范围。[TikTok 社区规范](https://www.tiktok.com/safety/en/policies-and-engagement/overview) · [开发者变更日志](https://developers.tiktok.com/docs/en/changelog) |
| 美国 SEC EDGAR | **企业经营。** 跟踪指定发行人的定期报告、重大事项和并购披露 | 官方 JSON 返回发行人申报记录，8-K 原件样本可读。按发行人、表单类型和申报编号选取，分别记录申报日与事件发生日。接入遵循 SEC 的访问规范。[SEC API 说明](https://www.sec.gov/search-filings/edgar-application-programming-interfaces) · [发行人数据样本](https://data.sec.gov/submissions/CIK0001326801.json) · [8-K 原件样本](https://www.sec.gov/Archives/edgar/data/1326801/000162828026075541/meta-20261118.htm) |

| 美国 Federal Register、eCFR | **市场准入与产业政策、法律合规、税务与贸易。** 跟踪联邦机构规则，核对现行编纂文本 | API 读取到正式规则样本和 eCFR 法规标题元数据。区分公告、拟议规则与正式规则，按需要核对 GovInfo 正式文本和现行版本。[Federal Register API](https://www.federalregister.gov/api/v1/documents.json?per_page=2&order=newest&conditions%5Btype%5D%5B%5D=RULE) · [eCFR 版本数据](https://www.ecfr.gov/api/versioner/v1/titles.json) · [官方发布样本](https://www.govinfo.gov/content/pkg/FR-2026-12-07/pdf/2026-24804.pdf) |
| 欧盟 EUR-Lex | **市场准入与产业政策、税务与贸易、法律合规。** 补欧盟官方公报、提案与判例 | 官方预设 RSS 可读到分栏条目。按正式立法、公告、提案拆分，再按文号与条文核验日期及文件性质。与旧欧委会新闻源共用政策档案。[EUR-Lex 订阅目录](https://eur-lex.europa.eu/content/help/search/predefined-rss.html?locale=en) · [立法公报 RSS](https://eur-lex.europa.eu/EN/display-feed.rss?rssId=222) |
| 英国官方立法库 | **市场准入与产业政策、法律合规。** 补法案成法后的正式文本、法定文书及地区立法 | 最新立法与苏格兰、威尔士法定文书 Atom 均读到 20 条，含更正条。按文书类型和适用辖区归档，同一规则的变更关联版本。[英国最新立法](https://www.legislation.gov.uk/new/data.feed) · [苏格兰法定文书](https://www.legislation.gov.uk/new/ssi/data.feed) · [威尔士法定文书](https://www.legislation.gov.uk/new/wsi/data.feed) |
| 美国 USTR 与 USITC、欧盟 Access2Markets、英国 Trade Tariff | **税务与贸易、市场准入。** 补贸易行动与税则、市场准入查询 | USTR 新闻读取到贸易行动征求意见，美国税则官网接口和英国 API 返回商品查询结果，欧盟查询门户可读。记录商品编码、原产地、辖区和时点。[USTR 新闻](https://ustr.gov/about-us/policy-offices/press-office/press-releases) · [美国税则](https://hts.usitc.gov/) · [Access2Markets](https://trade.ec.europa.eu/access-to-markets/en/home) · [英国关税 API](https://docs.trade-tariff.service.gov.uk/) |

## 8. 按需求扩展与留待验收的入口

| 信源 | 何时使用 | 本轮证据与建议用途 |
| --- | --- | --- |
| AP World、Reuters World | 国际局势需要独立报道与后续背景时 | 本次直接访问分别返回 403、401。列为媒体备选，先确认可用入口和授权。对同一原始报道的转载按同一来源识别。[AP World](https://apnews.com/world-news) · [Reuters World](https://www.reuters.com/world/) |
| ASEAN Trade Repository | 首批纳入东南亚某个具体市场时 | 主页可读，提供各成员国贸易资料入口。作为查找入口，实际税率、许可和生效时间回查成员国原始文件。[东盟贸易资料库](https://atr.asean.org/) |
| 日本 e-Gov 法令检索、日本 e-Stat | 日本进入覆盖范围时，补法规与官方统计 | e-Gov 的查询样本返回法律标识、法令号、公布日期和修订信息，e-Stat 公开门户可读。法令可作咨询证据，统计保留指标口径。[法令 API](https://laws.e-gov.go.jp/api/2/swagger-ui) · [统计门户](https://www.e-stat.go.jp/en) |
| 香港电子版政府宪报、香港交易所披露易 | 需要香港辖区法规与上市公司披露时 | 宪报首页可读。披露易前端 JSON 返回公告 ID、标题、港时发布日期、股票代码及原件路径。先按公司过滤，核对分页完整性。[香港政府宪报](https://egazette.gld.gov.hk/) · [披露易](https://www1.hkexnews.hk/search/titlesearch.xhtml?lang=en) · [主板当日披露数据](https://www1.hkexnews.hk/ncms/json/eds/lcisehk1relsdc_1.json) |
| 阿里巴巴投资者关系、淘宝和微信小店规则中心 | 重点跟踪企业经营和国内商家政策时 | 阿里巴巴 IR 页可读公告标题、日期和 PDF。淘宝规则和微信小店规则的公开入口仅返回动态外壳，先作人工查证入口，待验证正文与日期后再自动接入。[阿里巴巴证券公告](https://www.alibabagroup.com/zh-CN/ir-filings-hkex) · [淘宝规则中心](https://rulechannel.taobao.com/) · [微信小店规则变更](https://store.weixin.qq.com/chengzhang/rule/shop/home/1) |
| 加州隐私保护局、欧洲数据保护委员会 | 跟踪州级隐私义务、欧盟数据保护指南与跨境执法时 | 两个官方入口可读。加州资料区分法案、规则制定和生效，欧盟资料区分指引、意见与具有约束力的决定，并按实际适用范围引用。[加州法律与法规](https://cppa.ca.gov/regulations/) · [EDPB 新闻](https://www.edpb.europa.eu/news_en) |
| 国家法律法规数据库、国家外汇管理局 | 国内咨询需要核对法律原文，或追踪跨境收支与外汇统计时 | 法规库首页为动态外壳，先做人工查证入口。外汇局统计目录可读到数据详情链接，按指标和时期取数。[国家法律法规数据库](https://flk.npc.gov.cn/) · [外汇局统计数据](https://www.safe.gov.cn/safe/tjsj1/index.html) |
| 国家标准全文公开系统、NIST AI RMF、WIPO Lex | 专业咨询需要标准、AI 风险管理框架或知识产权规则时 | 三个官方入口可读。以标准编号、版本、文件性质和适用辖区引用。标准与框架进入专业资料库，法规回查正式发布机关。[国家标准全文公开](https://openstd.samr.gov.cn/bzgk/std/index) · [NIST AI 风险管理框架](https://www.nist.gov/itl/ai-risk-management-framework) · [WIPO Lex](https://www.wipo.int/en/web/wipolex/index) |
| OECD AI Policy Observatory、arXiv AI | 需要跨国 AI 政策比较和研究发现时 | OECD 门户可读。arXiv AI 订阅读到大量条目，按研究问题检索，标明预印本状态并优先查同行评审或独立复核材料。[OECD.AI](https://oecd.ai/en/) · [arXiv AI RSS](https://rss.arxiv.org/rss/cs.AI) |
| 英国 FCDO、欧盟对外行动署 | 需要核对外交行动、官方回应时 | 英国官方 Atom 可读到 20 条，欧盟新闻页可读取实际内容。两者证明发布方立场，报道同一事态时可与联合国文件和独立报道交叉核验。[FCDO Atom](https://www.gov.uk/government/organisations/foreign-commonwealth-development-office.atom) · [EEAS 新闻](https://www.eeas.europa.eu/eeas/press-material_en) |
| 美国华盛顿州公报、纽约市公报 | 美国语料需要补州、市两级政策时 | 华盛顿州公报索引及行政法规库可读。纽约市政府数据接口读到规则类公告和拟议规则听证，单独标记公告日期、程序阶段和适用范围。[华盛顿州公报](https://leg.wa.gov/state-laws-and-rules/washington-state-register/) · [纽约市公报](https://data.cityofnewyork.us/City-Government/City-Record-Online/dg92-zbpx) |
| 德国联邦公告、巴伐利亚州法律公报 | 需要把欧盟立法与德国全国、州级规则衔接时 | 联邦和州法律公报 RSS 均可读。记录公告编号、适用层级和 PDF 内页，保留欧盟法对应关系。[德国联邦公告 RSS](https://www.recht.bund.de/rss/feeds/rss_bgbl-1-2.xml?nn=211452) · [巴伐利亚州法律公报 RSS](https://www.verkuendung-bayern.de/service/rss-feed/gvbl-rss/list/) |
| 世界银行 Business Ready | 比较各经济体营商条件、监管框架和公共服务时 | 官方页面提供整套数据下载。用作专题和咨询基线，核对评估年份、指标定义与样本范围，具体新规回查政策原文。[Business Ready](https://www.worldbank.org/en/businessready) |
| 日本 JPX TDnet | 企业经营栏目需要日本上市公司披露时 | 当日列表读取到 34 项公告及其证券代码、日期与 PDF 链接，一条企业合作公告 PDF 可读。官网公开列表有滚动窗口，历史资料另查。[TDnet 公开列表](https://www.release.tdnet.info/inbs/I_main_00.html) · [JPX 说明](https://www.jpx.co.jp/english/equities/listing/disclosure/tdnet/index.html) |
| 美国 BEA、BLS、欧洲央行、英国央行 | 需要对照美欧英细分经济指标时 | BEA RSS 读到县级经济数据，BLS 公共查询返回 CPI 期别与指数。欧洲央行汇率数据通过 Windows 原生 TLS 读取，当前 Python 证书链失败。英国央行利率史页面可读。部署时校验观测期、单位、季调和修订。[BEA RSS](https://apps.bea.gov/rss/rss.xml) · [BLS CPI 样本](https://api.bls.gov/publicAPI/v1/timeseries/data/CUUR0000SA0) · [欧洲央行汇率样本](https://data-api.ecb.europa.eu/service/data/EXR/D.USD.EUR.SP00.A?lastNObservations=2&format=csvdata) · [英国央行利率](https://www.bankofengland.co.uk/monetary-policy/the-interest-rate-bank-rate) |

## 9. 接入顺序与验收

1. **保住可用旧源并收紧入口。** 优先沿用 FTC、Apple Developer News、MIT Technology Review。并行复验网信办、市场监管总局、欧盟委员会和 CMA 的定向栏目。保留旧 ID，按原文统一识别中央与地方转载、同一规则的多语言版本。
2. **先补可核验的高缺口。** 优先试抓带日期和原文的公开列表、订阅与查询入口。政策库、平台帮助页、研究资料按文号、版本或章节更新来管理。低频法规全量索引和指标查询优先供检索与咨询使用。
3. **用目标场景验收。** 国内样本核对国家与地方原发机关，国际样本核对国家、州省或跨国层级。每个入口至少覆盖近期正常条目、一次更新或更正、一个应排除的导航或转载样本。检查原文、有效日期、栏目范围、访问许可和故障后的恢复表现。
4. **用产出决定运营优先级。** 记录有效条目率、缺日期率、独家或权威出处覆盖、重复率和首次发现延迟。重点政策用历史样本验证漏收。正式启用时明确每个入口提供的是新闻发现、原文证据、专业资料还是热度信号。[信源配置与验证](sources.md)

