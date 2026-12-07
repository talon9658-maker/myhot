# GameHot 信源清单

初始化清单共 94 个信源，默认启用 47 个。当前部署的启停可在后台「信源」页调整，新安装按初始化清单导入。 [初始化清单](../industry/sources.json) · [采集覆盖方案](gamehot-ingestion-plan.md)

## 默认启用（47 个）

23 个读取 RSS，21 个直接读取公开网页，3 个读取公开 JSON 接口。网页列表通过 CSS 选择器提取标题和文章链接，日期由列表或文章原页提供。

12 月 3 日恢复了 15 个暂停信源，使用后台信源更新逻辑保留原 ID。为控制首轮入库量，本地部署对当批新启用源设置了 `publishedAfter`。首轮 15 个均采集成功，新增 36 条，都有发布日期和可供编辑判断的文本。 [存量部署更新](deploy.md#更新)

| 信源 | 后台 ID | 采集方式 | 采集入口 |
| --- | --- | --- | --- |
| 国家新闻出版署·游戏审批公示 | `web-list-nppa-approval` | 网页列表，读取游戏审批公示及列表日期 | [审批公示](https://www.nppa.gov.cn/bsfw/jggs/yxspjg/) |
| 国家网信办 | `web-list-gov-cac` | 网页列表，读取首页新闻，按地址范围过滤 | [官网首页](https://www.cac.gov.cn/) |
| 工信部 | `web-list-gov-miit` | 网页列表，读取首页新闻及列表日期 | [官网首页](https://www.miit.gov.cn/) |
| 最高人民法院 | `web-list-court` | 网页列表，筛选首页资讯详情链接 | [官网首页](https://www.court.gov.cn/) |
| Apple Developer News | `web-list-apple-dev-news` | 网页列表，读取开发者新闻卡片及 `time` 日期 | [开发者新闻](https://developer.apple.com/news/) |
| 美国 FTC | `web-list-ftc` | 网页列表，读取新闻稿标题及 `time` 日期 | [新闻稿](https://www.ftc.gov/news-events/news/press-releases) |
| GameLook | `web-list-gamelook` | 网页列表，筛选首页文章链接 | [官网首页](http://www.gamelook.com.cn/) |
| 游戏茶馆 | `web-list-chaguan` | 网页列表，筛选 `/archives/` 文章，正文提取时读取原页日期 | [官网首页](https://www.youxichaguan.com/) |
| 触乐 | `web-list-chuapp` | 网页列表，读取文章标题，详情页用 `span.friendly_time` 取日期 | [官网首页](https://www.chuapp.com/) |
| 游民星空 | `web-list-gamersky` | 网页列表，读取新闻标题及列表时间 | [新闻频道](https://www.gamersky.com/news/) |
| 游戏日报 | `web-list-yxrb` | 网页列表，列表和详情用 HTTPS，详情页用 `p.publish-time` 取日期 | [新闻频道](https://news.yxrb.net/) |
| GameRes 游资网 | `web-list-gameres` | 网页列表，读取首页文章区 | [官网首页](https://www.gameres.com/) |
| 17173 产业频道 | `web-list-17173` | 网页列表，读取新闻卡片中的文章链接 | [新闻频道](https://news.17173.com/) |
| GamesIndustry.biz | `web-list-gamesindustry` | RSS，读取订阅条目 | [订阅地址](https://www.gamesindustry.biz/feed) |
| PocketGamer.biz | `web-list-pocketgamer` | 网页列表，从新闻卡片标题获取文章，正文提取时读取原页日期 | [官网首页](https://www.pocketgamer.biz/) |
| Eurogamer | `rss-eurogamer` | RSS，读取订阅条目 | [订阅地址](https://www.eurogamer.net/feed) |
| PC Gamer | `rss-pc-gamer` | RSS，读取订阅条目 | [订阅地址](https://www.pcgamer.com/rss/) |
| Gematsu | `rss-gematsu` | RSS，读取订阅条目 | [订阅地址](https://gematsu.com/feed) |
| MCV/Develop | `web-list-mcv` | 网页列表，读取 `article` 标题，正文提取时读取原页日期 | [官网首页](https://www.mcvuk.com/) |
| Rock Paper Shotgun | `rss-rockpapershotgun` | RSS，读取订阅条目 | [订阅地址](https://www.rockpapershotgun.com/feed) |
| UploadVR | `rss-uploadvr` | RSS，读取订阅条目 | [订阅地址](https://uploadvr.com/feed/) |
| 点点数据 | `web-list-diandian` | 网页列表，读取 `/news/` 文章，详情页用 `.date > span.text` 取日期 | [资讯列表](https://www.diandian.com/news) |
| MIT Technology Review | `rss-mit-tr` | RSS，读取人工智能栏目 | [订阅地址](https://www.technologyreview.com/topic/artificial-intelligence/feed) |
| The Verge | `rss-the-verge` | RSS，读取订阅条目 | [订阅地址](https://www.theverge.com/rss/index.xml) |
| Ars Technica | `rss-ars-gaming` | RSS，读取游戏栏目 | [订阅地址](https://arstechnica.com/gaming/feed/) |
| Hacker News（hnrss） | `rss-hn-frontpage` | RSS，经 HNRSS 读取 Hacker News 首页，初始化配置走编辑预筛和评分 | [订阅地址](https://hnrss.org/frontpage) · [存量部署更新](deploy.md#更新) |
| 腾讯新闻中心 | `web-list-tencent-media` | 网页列表，读取新闻中心卡片及列表日期 | [新闻中心](https://www.tencent.com/zh-cn/media.html) |
| SIE 官方博客 | `rss-sie-blog` | RSS，读取 PlayStation 官方博客 | [订阅地址](https://blog.playstation.com/feed/) |
| Xbox Wire | `rss-xbox-wire` | RSS，读取 Xbox 官方新闻 | [订阅地址](https://news.xbox.com/en-us/rss) |
| Take-Two IR | `web-list-taketwo-ir` | 网页列表，读取投资者关系新闻稿及列表日期 | [新闻稿](https://www.take2games.com/ir/press-releases) |
| Steamworks 开发者新闻 | `web-list-steamworks` | RSS，读取官方 Steamworks Development 组公告、首发日期和 Feed 正文 | [订阅地址](https://steamcommunity.com/groups/steamworks/rss/) |
| PEGI | `web-list-pegi` | RSS，仅收新闻路径并按首发日期排序，避免旧置顶条目挤占窗口 | [订阅地址](https://pegi.info/rss.xml) |
| Game Developer | `web-list-gamedeveloper` | RSS 提供标题和日期，读取原页补正文 | [订阅地址](https://www.gamedeveloper.com/rss.xml) |
| Kotaku | `web-list-kotaku` | RSS，排除娱乐、动画和攻略分类，读取原页补正文 | [订阅地址](https://kotaku.com/feed) |
| 4Gamer | `web-list-4gamer` | RSS 提供日文标题和日期，读取原页补正文 | [订阅地址](https://www.4gamer.net/rss/index.xml) |
| PCGamesN | `web-list-pcgamesn` | RSS，覆盖 PC 游戏新闻、评测和攻略，读取原页补正文 | [订阅地址](https://www.pcgamesn.com/mainrss.xml) |
| DualShockers | `web-list-dualshockers` | RSS，限定 `News` 分类。该分类也收少量泛娱乐，由编辑预筛判断 | [订阅地址](https://www.dualshockers.com/feed/) |
| GameSpot | `web-list-gamespot` | RSS，仅收新闻订阅的文章地址。用 Feed 提供的正文，详情页在本次试抓无法直接读取 | [订阅地址](https://www.gamespot.com/feeds/news/) |
| CBR Gaming | `web-list-cbr` | RSS，读取游戏新闻分类；部分供稿为节选，读者可打开原文 | [订阅地址](https://www.cbr.com/feed/category/game-news/) |
| Naavik | `web-list-naavik` | RSS，排除播客分类，采集行业周报和分析 | [订阅地址](https://naavik.co/feed/) |
| GameDiscoverCo | `web-list-gamediscover` | RSS，读取官方 Substack 公开供稿 | [订阅地址](https://newsletter.gamediscover.co/feed) |
| ESA 娱乐软件协会 | `web-list-esa` | JSON，使用官网 WordPress REST API，读取稳定 ID、UTC 首发时间、标题和正文 | [公开接口](https://www.theesa.com/wp-json/wp/v2/posts?per_page=20&_fields=id,date_gmt,link,title,content) |
| 米哈游新闻 | `web-list-mihoyo-news` | JSON，读取官网新闻动态列表的标题、北京时间、官方摘要和 HTML 正文，保留图片报告 | [官网新闻](https://www.mihoyo.com/news) |
| 悠星网络 | `web-list-yostar` | JSON，读取集团官网英文新闻的标题、毫秒发布时间、摘要和 HTML 正文 | [集团官网](https://www.yo-star.com/) |
| 网易游戏 | `web-list-netease-games` | 网页列表，读取海外官网 All News 的标题和日期 | [海外官方新闻](https://www.neteasegames.com/news/game/) |
| EA Newsroom | `web-list-ea-news` | 网页列表，读取官网新闻卡片，按日期排序，应对置顶条目 | [官网新闻](https://www.ea.com/news) |
| Inven Global | `web-list-invinglobal` | 网页列表，筛选首页 News 卡片，排除玩家攻略标题，从原页首发元数据补日期 | [官网首页](https://www.invenglobal.com/) |

## 默认停用（47 个）

以下是仍停用信源的首轮排查记录。12 月 3 日第二轮核验补查了公开入口、样本字段和启用条件。 [历史核验](gamehot-paused-source-research.md)

### 一、公开订阅、结构化接口或静态网页

| 信源 | 后台 ID | 计划采集方式与启用条件 |
| --- | --- | --- |
| IGN | `web-list-ign` | `rss`。官网新闻页声明 [新闻 Feed](https://www.ign.com/rss/v2/articles/feed?categories=news)。全文章 Feed 的 20 条均有日期，含影视和促销。用新闻 Feed 对照游戏频道，确认有稳定的游戏限定条件。 |
| Polygon | `web-list-polygon` | `rss`。全站 Feed 10 条都有日期，含电影、攻略和推荐，两个尝试的游戏 Feed 地址返回 404。下一步从新闻卡片或 Feed 分类划出游戏新闻，逐条对照。 |
| Appfigures Insights | `web-list-appfigures` | `rss` 加详情补日期。[官方 Insights Feed](https://appfigures.com/resources/rss/insights) 25 条缺首发字段；月榜样本原页有 `article:published_time`。先验证游戏市场报道如何稳定分流，再验证原页日期覆盖。 |
| 英国 CMA | `web-list-cma-uk` | `web_list`。用 [CMA 案件查询](https://www.gov.uk/cma-cases) 限定移动平台和游戏相关案件，通过详情区分首次立案与后续进展。当前 Atom 使用更新时间，案件列表也包含多行业。 |
| 欧盟委员会 | `web-list-eu-commission` | `web_list`。先用 [Press Corner](https://ec.europa.eu/commission/presscorner/home/en) 限定竞争、平台监管或游戏公告。验证语言版本、原文地址和日期。 |
| 中国音数协 | `web-list-cadpa` | `web_list`。保留协会一手通知，选择游戏出版栏目，并从详情读取日期。先去除印刷和通用出版动态。 |
| 市场监管总局 | `web-list-gov-samr` | `web_list`。从反垄断、网络交易监管和游戏相关处罚公告建立列表；先验证游戏主题或案由过滤。 |
| 国家版权局 | `web-list-gov-ncac` | `web_list`。监控版权执法、通知及游戏相关典型案例；核对公告首发日期，排除综合时政。 |
| 中国消费者协会 | `web-list-cca` | `web_list`。从消费警示、案例和投诉报告中验证网络游戏、充值和未成年人相关条目。 |
| 中国广告协会 | `web-list-china-caa` | `web_list`。监控合规指引与治理通知。先找到稳定栏目，核对游戏买量相关性和发布日期。 |
| Meta Quest 开发者博客 | `web-list-meta-quest-dev` | `web_list`。[新博客](https://developers.meta.com/vr/blog/) 的公开 HTML 有条目日期和链接。先验证标题、正文及 Games/Quest 范围，选择语义结构，避免依赖混淆类名。 |
| CERO | `web-list-cero` | `web_list`。重新定位日文评级公告区。现有选择器命中语言和机构导航，需用原文链接及日期验收。 |
| 韩国游戏物管理委员会 | `web-list-grac` | `web_list`。从韩文公告栏目找带编号的详情链接、列表日期；现入口只得到返回首页的链接。 |
| 陀螺科技 | `web-list-tuoluo` | `web_list`。原页可读，先限定新闻列表并验证正文前的发布日期，去掉标题中的栏目名。 |
| 新浪游戏 | `web-list-sina-games` | `web_list`。选择仍有更新的新闻栏目，先对照最新报道。旧入口样本集中在 2 月和 6 月。 |
| A16z Games | `web-list-a16z` | `rss` 或 `web_list`。旧页跳至 [Speedrun](https://a16z.com/speedrun/)，先找到能区分游戏投资、研究与招募的文章栏目。 |
| 任天堂 IR/新闻 | `web-list-nintendo-ir` | `web_list`。从官方 [IR News](https://www.nintendo.co.jp/ir/en/news/index.html) 补查动态列表与财报说明页。列表目前未直接读到新闻；仅提供 PDF 的公告需有可读且带日期的发布说明，或另做文档提取。 |

### 二、需动态渲染、变更监测或内容范围映射

| 信源 | 后台 ID | 计划采集方式与启用条件 |
| --- | --- | --- |
| 游戏工委·游戏产业网 | `web-list-cgigc` | 现有 `json_list` 能提供 ID、日期、标题。优先找公开详情接口；详情依赖 JS 时用 Crawl4AI 读取后输出带正文的 JSON。 |
| Google Play 开发者政策 | `web-list-google-play-policy` | Changedetection.io 监测 [官方政策日期表](https://support.google.com/googleplay/android-developer/answer/9934569)；策略生效日单独记录，编辑条目用独立公告的首发日期。 |
| Apple 隐私清单文档 | `web-list-apple-privacy-manifest` | Changedetection.io 监测正文关键章节，将明确更新与 Apple Developer News 对照；同页无首发日期的变更供人工核对。 |
| Google Play 开发者支持 | `web-list-google-play-support` | 限定公开帮助公告和支持范围。动态文档可分章节监测，登录后的支持流程继续由维护人员查看。 |
| 游戏葡萄 | `web-list-youxiputao` | 先验证公开文章列表或源站公开网页数据；当前抓到备案和行动按钮，有公开 JS 列表时交浏览器渲染。 |
| Sensor Tower Blog | `web-list-sensortower` | 优先找公开的游戏市场栏目与页面数据；列表若依赖 JS，用 Crawl4AI 输出公开文章 JSON。付费报告单独登记。 |
| AppMagic Blog | `web-list-appmagic` | 博客入口可达，但原始页未解析出条目。先确认公开博客正文及首发信息，再接浏览器渲染或公开接口。 |
| GitHub Trending | `web-list-github-trending` | 现页提供仓库热度及排序，缺文章日期。需要游戏项目发布时，先确定项目名单，再用官方 Releases JSON 作发布新闻。需要趋势时，单独记录观测时间与榜单。 |
| 莉莉丝游戏 | `web-list-lilith` | 从会员和产品入口换到公司新闻或选定产品公告；可先核对公开的数据接口与官号，按同一公司归属入库。 |
| 育碧新闻 | `web-list-ubisoft-news` | 官方新闻页及归档可达，原始 HTML 只得到导航。核对前端加载的公开列表及正文，首次恢复前比对已有入库的 3 条。 |
| Square Enix 新闻 | `web-list-square-enix-news` | 英文列表可达，原始 HTML 主要提供导航。验证渲染后的新闻卡片或源站公开数据。 |
| Nexon IR | `web-list-nexon-ir` | [新 IR News](https://www.nexon.co.jp/en/ir/news/) 可达，原始 HTML 未见新闻链接。先核对公开公告数据，再决定用 JSON 还是浏览器。 |

### 三、需稳定公开入口、访问授权或付费服务

| 信源 | 后台 ID | 计划采集方式与启用条件 |
| --- | --- | --- |
| 中国信通院 | `web-list-caict` | 配置入口返回 412。优先查官方可公开读取的报告与公告目录，再验证 `web_list`。 |
| Epic Games Newsroom | `web-list-epic-news` | Newsroom 返回 403。找可公开读取的正式 Newsroom/官方发布渠道；Unreal Engine 博客按单独频道核实。 |
| DataEye 游戏观察 | `web-list-dataeye` | 旧入口多次重定向。先核验官方游戏观察栏目与公开文章地址，再用网页列表或订阅。 |
| 手游那点事 | `web-list-shouyou` | 本轮网络请求失败。核实官方可用域名或公开发布渠道，优先免费直连。 |
| 上方网 | `web-list-sfw` | 入口返回 403。核实官方当前仍更新的公开栏目，先保留人工核查。 |
| 骨朵网络影视 | `web-list-guduodata` | 入口返回 502。确认官方公开资讯恢复，再限定游戏与影视联动范围。 |
| VentureBeat Games | `web-list-venturebeat` | 样本返回 429。等源站恢复后按低频核对 GamesBeat 官方订阅或公开栏目。 |
| Destructoid | `web-list-destructoid` | 首页及候选 RSS 返回 403。优先使用可公开读取的官方订阅或获授权入口。 |
| Newzoo Insights | `web-list-newzoo` | 资源页返回 403。仅按公开资讯入口验证，完整报告按订阅权限处理。 |
| 伽马数据 | `web-list-cngama` | 配置域名无法解析。核验官方域名或授权发布渠道，再确定公开报告列表。 |
| 艾瑞咨询 | `web-list-iresearch` | 当前仅匹配备案信息。先核验公开报告栏目并限定游戏方向，单独判断正文是否可读。 |
| 七麦数据 | `web-list-qimai` | 入口返回 502。验证公开报告站或官方数据接口，付费字段待授权。 |
| 卡普空 IR | `web-list-capcom-ir` | 英文 IR 入口返回 202 且无可解析列表。先查可稳定访问的官方财报与带日期新闻稿入口。 |
| 万代南梦宫 | `web-list-bandai-namco` | 英文集团官网有导航，候选新闻入口在本轮返回 403。优先验证集团公开新闻稿列表，并保留发行主体。 |
| 竞核（公众号） | `mp-jinghe` | 需要极致了接口及账号身份核验。获批前可人工核对公开原文。 |
| 游戏干线（公众号） | `mp-yxqx` | 需要极致了接口及账号身份核验。获批前可人工核对公开原文。 |
| 犀牛娱乐（公众号） | `mp-xiniu` | 需要极致了接口及账号身份核验；接入时再限定游戏及相关文娱内容。 |
| 剁椒Spicy（公众号） | `mp-duojiao` | 需要极致了接口及账号身份核验；接入时再限定游戏与平台交叉报道。 |
