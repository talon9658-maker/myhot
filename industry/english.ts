// 英文版用的行业词：类别、标签、主题和公司的英文名。键是 taxonomy.ts、topics.json 里的中文写法或 key；
// 换行业时和它们一起改。网页英文页和英文的公开接口都读这里，没写到的词照原样显示；tests/industry-english.standalone.test.ts 检查都写到了。
import type { CATEGORIES } from "./taxonomy.ts";

type CategoryKey = (typeof CATEGORIES)[number]["key"];

/** 类别：筛选标签、分类 RSS 标题、日报栏目。 */
export const CATEGORY_EN: Record<CategoryKey, { label: string; feedLabel: string; section: string }> = {
  "new-releases": { label: "New Games", feedLabel: "New Game Releases", section: "New game releases" },
  features: { label: "Features", feedLabel: "Features & Mechanics", section: "Features & mechanics" },
  industry: { label: "Industry", feedLabel: "Industry News", section: "Industry news" },
  regulation: { label: "Regulation", feedLabel: "Policy & Regulation", section: "Policy & regulation" },
  tip: { label: "Tutorials", feedLabel: "Tutorials", section: "Tips & opinions" },
  opinion: { label: "Opinion", feedLabel: "Opinion", section: "Tips & opinions" },
};

/** 标签（含 TAG_DISPLAY 里给读者看的短词）。 */
export const TAG_EN: Record<string, string> = {
  新游发布: "New game releases", 功能更新: "Feature updates", "RTP/机制": "RTP & mechanics", RTP: "RTP", 机制: "Mechanics",
  "评测/RTP": "Reviews & RTP", 评测: "Reviews", "策略/上手": "Strategy & how-tos", 策略: "Strategy", 上手: "How-tos",
  "大佬观点": "Opinion", 大佬: "Opinion", "现象/趋势": "Trends", 现象: "Trends", 趋势: "Trends",
  行业动态: "Industry", 行业: "Industry", "政策/监管": "Policy & regulation", 政策: "Policy", 监管: "Regulation",
  "锦标赛与促销": "Tournaments & promos", 锦标赛: "Tournaments", 促销: "Promos",
  其他: "Other",
  "slot 机制": "Slot mechanics", "live 游戏": "Live games", jackpot: "Jackpots", "RTP 与机制": "RTP & mechanics",
  "牌照与合规": "Licensing & compliance", 牌照: "Licensing", 合规: "Compliance",
  "亚洲市场": "Asian markets", "加密支付": "Crypto payments", 移动端: "Mobile",
  Evolution: "Evolution", "Pragmatic Play": "Pragmatic Play", Playtech: "Playtech", NetEnt: "NetEnt",
  EGT: "EGT", "NoLimit City": "NoLimit City", "Relax Gaming": "Relax Gaming", IGT: "IGT",
  Aristocrat: "Aristocrat", SBTech: "SBTech", Microgaming: "Microgaming", "Big Time Gaming": "Big Time Gaming",
};

/** 主题（topics.json 的 slug）：名字和一句话介绍。 */
export const TOPIC_EN: Record<string, { name: string; definition: string }> = {
  evolution: { name: "Evolution", definition: "Evolution's live game and slot releases, platform tools, plus company and earnings news." },
  pragmatic: { name: "Pragmatic Play", definition: "Pragmatic Play's new slots and live games, platform updates, partnerships and company news." },
  playtech: { name: "Playtech", definition: "Playtech's new games, platform and B2B tool progress, plus major company news." },
  netent: { name: "NetEnt", definition: "NetEnt's new slots, jackpot network and live game progress, plus company news." },
  igt: { name: "IGT", definition: "IGT's online and land-based product progress, platform tools, and company moves." },
  sbtech: { name: "SBTech", definition: "SBTech's platform, game and compliance moves in Southeast Asia and the wider Asian market." },
  btg: { name: "Big Time Gaming", definition: "New Megaways titles from Big Time Gaming and company news." },
  nolimit: { name: "NoLimit City", definition: "NoLimit City's high-volatility slot releases and company news." },
  relax: { name: "Relax Gaming", definition: "Relax Gaming's new slots, live games and jackpot network news." },
  slots: { name: "Slot Mechanics", definition: "Slot mechanics and gameplay innovation: new Megaways, cluster, bonus buy and cascade releases and breakdowns." },
  live: { name: "Live Games", definition: "Live dealer casino and live slots: 100-seat live games, new launches, platform tools and experience changes." },
  rtp: { name: "RTP & Volatility", definition: "RTP, volatility and max-win settings: parameter changes and their impact on players and platforms." },
  jackpots: { name: "Jackpots", definition: "Jackpot network wins, network changes and new progressive titles: big wins and accumulation mechanics." },
  tournaments: { name: "Tournaments", definition: "Online tournaments and prize competitions: organizers, prize pools, formats and results." },
  promotions: { name: "Promotions", definition: "Platform and provider promotions, cashback mechanics and big events players can actually join." },
  regulation: { name: "Licensing & Compliance", definition: "Licenses, new rules and enforcement across jurisdictions: MGA, UKGC and Asian market compliance progress." },
  asia: { name: "Asian Markets", definition: "Regulation, expansion and localisation in Asian online gambling and slot markets." },
  crypto: { name: "Crypto Payments", definition: "Crypto payments, on-chain gaming and permissionless platform news and risks." },
  mobile: { name: "Mobile", definition: "Mobile slot and live game adaptation, native apps and performance changes." },
  "new-releases": { name: "New Game Releases", definition: "New slot and live game releases: first launches, exclusive availability and major updates." },
  "feature-updates": { name: "Feature Updates", definition: "Platform and tool feature launches, revamps and price changes — which tools get better." },
  reviews: { name: "Reviews & Tests", definition: "Independent RTP tests, volatility verification and game reviews." },
  strategies: { name: "Strategy & How-tos", definition: "Hands-on, reusable content: gameplay walkthroughs, RTP explanations, platform comparisons and real experiences." },
  opinions: { name: "Opinion", definition: "Judgements from key industry figures: founder interviews, market forecasts and regulatory debates." },
  trends: { name: "Trends", definition: "What's changing in online gaming: new gameplay, market structure and player behaviour." },
  industry: { name: "Industry News", definition: "Big commercial moves from providers: funding, M&A, leadership, partnerships and the competitive landscape." },
  policy: { name: "Policy & Regulation", definition: "Jurisdiction laws, licenses and enforcement actions, plus the compliance direction of the industry." },
};

/** 主题分组（topics.json 的 groups）。 */
export const TOPIC_GROUP_EN: Record<string, { name: string; blurb: string }> = {
  company: { name: "Providers & Bodies", blurb: "Follow the key providers: new game releases, platform tools and company moves" },
  field: { name: "Game Areas", blurb: "Go deep by area: slot mechanics, live games, RTP, tournaments, regulation and the Asian market…" },
  genre: { name: "Content Types", blurb: "Browse by kind: new releases, feature updates, reviews, strategy, opinion…" },
};

/** 日报报头“N 个新游戏”。 */
export const RELEASE_UNIT_EN = { one: "new game", many: "new games" };
