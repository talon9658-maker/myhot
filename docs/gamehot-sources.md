# GameHot 信源清单

2026 年 12 月 2 日核对本地部署和初始化清单。共 94 个信源，已启用 30 个，未启用 64 个。当前部署的启停可在后台「信源」页调整，新安装按初始化清单导入。 [初始化清单](../industry/sources.json)

## 已启用（30 个）

12 个读取 RSS 订阅，18 个直接读取公开网页的 HTML。网页列表用 CSS 选择器提取标题和文章链接，日期从列表或文章原页读取。这 30 个信源的采集配置均可直接读取公开地址。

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
| Hacker News（hnrss） | `rss-hn-frontpage` | RSS，经 HNRSS 读取 Hacker News 首页 | [订阅地址](https://hnrss.org/frontpage) |
| 腾讯新闻中心 | `web-list-tencent-media` | 网页列表，读取新闻中心卡片及列表日期 | [新闻中心](https://www.tencent.com/zh-cn/media.html) |
| SIE 官方博客 | `rss-sie-blog` | RSS，读取 PlayStation 官方博客 | [订阅地址](https://blog.playstation.com/feed/) |
| Xbox Wire | `rss-xbox-wire` | RSS，读取 Xbox 官方新闻 | [订阅地址](https://news.xbox.com/en-us/rss) |
| Take-Two IR | `web-list-taketwo-ir` | 网页列表，读取投资者关系新闻稿及列表日期 | [新闻稿](https://www.take2games.com/ir/press-releases) |

## 未启用（64 个）

以下原因来自本轮对当前采集入口的验证。访问失败反映验证时的响应。这个列表保留了仍待确认的候选信源，便于在后台按 ID 查找。

| 信源 | 后台 ID | 当前采集方式 | 暂停原因 |
| --- | --- | --- | --- |
| 中国音数协 | `web-list-cadpa` | 网页列表 | 当前栏目包含通用出版和印刷动态，游戏行业范围和文章日期都需要补规则 |
| 游戏工委·游戏产业网 | `web-list-cgigc` | JSON 接口 | 列表能读到标题及日期，详情页需要前端加载正文，列表接口也未提供摘要 |
| 市场监管总局 | `web-list-gov-samr` | 网页列表 | 当前匹配的是综合新闻，需要缩到游戏相关监管栏目 |
| 国家版权局 | `web-list-gov-ncac` | 网页列表 | 当前匹配的是综合时政和版权资讯，需要缩小栏目范围并补日期 |
| 中国消费者协会 | `web-list-cca` | 网页列表 | 当前样本主要是综合消费信息，需明确游戏相关的监控范围 |
| 中国信通院 | `web-list-caict` | 网页列表 | 本轮返回 HTTP 412 |
| 中国广告协会 | `web-list-china-caa` | 网页列表 | 样本主要是协会公告，需限定广告合规相关范围并补日期 |
| Google Play 开发者政策 | `web-list-google-play-policy` | 网页列表 | 当前混入帮助中心导航和常设政策链接，需定位带日期的更新条目 |
| Steamworks 开发者新闻 | `web-list-steamworks` | 网页列表 | 当前抓到了文档库导航，需定位公告列表 |
| Epic Games Newsroom | `web-list-epic-news` | 网页列表 | 本轮返回 HTTP 403 |
| Meta Quest 开发者博客 | `web-list-meta-quest-dev` | 网页列表 | 当前混入开发者站导航，需定位博客文章 |
| 欧盟委员会 | `web-list-eu-commission` | 网页列表 | 当前混入语言切换和导航，需定位游戏相关公告 |
| ESA 娱乐软件协会 | `web-list-esa` | 网页列表 | 本轮入口返回 HTTP 404 |
| PEGI | `web-list-pegi` | 网页列表 | 本轮入口返回 HTTP 404 |
| CERO | `web-list-cero` | 网页列表 | 当前匹配到语言切换和机构导航，未验证到新闻条目 |
| 韩国游戏物管理委员会 | `web-list-grac` | 网页列表 | 当前只匹配到返回首页的链接 |
| 英国 CMA | `web-list-cma-uk` | 网页列表 | 能取到文章和日期，当前入口以英国政府综合新闻为主，需换成 CMA 专项入口 |
| Apple 隐私清单文档 | `web-list-apple-privacy-manifest` | 网页列表 | 当前文档入口未匹配到更新条目 |
| Google Play 开发者支持 | `web-list-google-play-support` | 网页列表 | 当前匹配到帮助导航，样本之一重定向至登录 |
| Appfigures Insights | `web-list-appfigures` | 网页列表 | 当前混入招聘、产品和导航链接，需要文章级选择器 |
| 游戏葡萄 | `web-list-youxiputao` | 网页列表 | 当前只匹配到备案信息和「了解更多」 |
| 竞核（公众号） | `mp-jinghe` | 公众号历史消息 | 依赖付费的极致了 API，当前未配置 |
| 陀螺科技 | `web-list-tuoluo` | 网页列表 | 样本正文可读，标题混入栏目名，日期提取规则仍需验证 |
| DataEye 游戏观察 | `web-list-dataeye` | 网页列表 | 本轮发生过多次重定向 |
| 手游那点事 | `web-list-shouyou` | 网页列表 | 本轮网络请求失败 |
| 上方网 | `web-list-sfw` | 网页列表 | 本轮返回 HTTP 403 |
| 游戏干线（公众号） | `mp-yxqx` | 公众号历史消息 | 依赖付费的极致了 API，当前未配置 |
| 犀牛娱乐（公众号） | `mp-xiniu` | 公众号历史消息 | 依赖付费的极致了 API，当前未配置 |
| 剁椒Spicy（公众号） | `mp-duojiao` | 公众号历史消息 | 依赖付费的极致了 API，当前未配置 |
| 骨朵网络影视 | `web-list-guduodata` | 网页列表 | 本轮返回 HTTP 502 |
| 新浪游戏 | `web-list-sina-games` | 网页列表 | 抽查的前三篇可读，但发布于 2 月或 6 月，尚未验证该入口的近期更新 |
| Game Developer | `web-list-gamedeveloper` | 网页列表 | 当前混入企业介绍和导航，需要文章级选择器 |
| Polygon | `web-list-polygon` | 网页列表 | 当前混入专题和攻略导航，需要缩小到新闻卡片 |
| IGN | `web-list-ign` | 网页列表 | 当前混入短视频、娱乐等频道导航，需要新闻文章规则 |
| Kotaku | `web-list-kotaku` | 网页列表 | 当前混入频道链接，需要文章级选择器 |
| 4Gamer | `web-list-4gamer` | 网页列表 | 当前混入搜索、历史记录、榜单等导航 |
| Inven Global | `web-list-invinglobal` | 网页列表 | 当前匹配到新闻、访谈、评测等栏目入口，需提取具体文章 |
| VentureBeat Games | `web-list-venturebeat` | 网页列表 | 本轮返回 HTTP 429 |
| PCGamesN | `web-list-pcgamesn` | 网页列表 | 当前混入新闻、攻略和观点导航，需要文章级选择器 |
| Destructoid | `web-list-destructoid` | 网页列表 | 本轮返回 HTTP 403 |
| DualShockers | `web-list-dualshockers` | 网页列表 | 当前混入菜单和频道链接，需要文章级选择器 |
| GameSpot | `web-list-gamespot` | 网页列表 | 本轮返回 HTTP 403 |
| CBR Gaming | `web-list-cbr` | 网页列表 | 当前混入关注按钮和影视栏目，需要限定游戏文章链接 |
| Sensor Tower Blog | `web-list-sensortower` | 网页列表 | 当前匹配到销售、扩展程序和介绍链接，需要收紧博客列表规则 |
| AppMagic Blog | `web-list-appmagic` | 网页列表 | 当前解析规则未匹配到条目 |
| Newzoo Insights | `web-list-newzoo` | 网页列表 | 本轮返回 HTTP 403 |
| 伽马数据 | `web-list-cngama` | 网页列表 | 本轮配置域名无法解析 |
| 艾瑞咨询 | `web-list-iresearch` | 网页列表 | 当前只匹配到备案链接 |
| 七麦数据 | `web-list-qimai` | 网页列表 | 本轮返回 HTTP 502 |
| GitHub Trending | `web-list-github-trending` | 网页列表 | 能列出仓库，但缺少文章发布日期，当前入口也未限定游戏项目 |
| A16z Games | `web-list-a16z` | 网页列表 | 当前混入投资组合、团队和其他栏目链接，需要限定游戏文章 |
| Naavik | `web-list-naavik` | 网页列表 | 本轮入口返回 HTTP 404 |
| GameDiscoverCo | `web-list-gamediscover` | 网页列表 | 当前抓到产品入口和预约演示链接，需要独立的文章源 |
| 网易游戏 | `web-list-netease-games` | 网页列表 | 当前混入充值和客服导航，需要定位官方新闻列表 |
| 米哈游新闻 | `web-list-mihoyo-news` | 网页列表 | 当前解析规则未匹配到条目 |
| 莉莉丝游戏 | `web-list-lilith` | 网页列表 | 当前主要匹配到会员和产品页，需要定位公司新闻 |
| 悠星网络 | `web-list-yostar` | 网页列表 | 当前解析规则未匹配到条目 |
| 任天堂 IR/新闻 | `web-list-nintendo-ir` | 网页列表 | 当前混入常设投资者栏目，需限定带日期的公告和财报 |
| EA Newsroom | `web-list-ea-news` | 网页列表 | 本轮返回 HTTP 403 |
| 育碧新闻 | `web-list-ubisoft-news` | 网页列表 | 当前只匹配到首页、新闻入口和归档导航 |
| Square Enix 新闻 | `web-list-square-enix-news` | 网页列表 | 当前混入社交媒体链接，需定位新闻卡片 |
| 卡普空 IR | `web-list-capcom-ir` | 网页列表 | 本轮返回 HTTP 202，未得到可解析的列表 |
| 万代南梦宫 | `web-list-bandai-namco` | 网页列表 | 当前混入集团和业务板块导航，需要定位新闻稿 |
| Nexon IR | `web-list-nexon-ir` | 网页列表 | 当前抓到公司、产品和投资者导航，需要定位带日期的公告 |
