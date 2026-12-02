// 英文版用的行业词：类别、标签、主题和公司的英文名。键是 taxonomy.ts、topics.json 里的中文写法或 key；
// 换行业时和它们一起改。网页英文页和英文的公开接口都读这里，没写到的词照原样显示；tests/industry-english.standalone.test.ts 检查都写到了。
import type { CATEGORIES } from "./taxonomy.ts";

type CategoryKey = (typeof CATEGORIES)[number]["key"];

/** 类别：筛选标签、分类 RSS 标题、日报栏目。 */
export const CATEGORY_EN: Record<CategoryKey, { label: string; feedLabel: string; section: string }> = {
  "policy-domestic": { label: "CN Regulation", feedLabel: "CN Policy & Regulation", section: "Policy & regulation" },
  "policy-overseas": { label: "Overseas Compliance", feedLabel: "Overseas Compliance & Platform Rules", section: "Policy & regulation" },
  "cn-industry": { label: "CN Industry", feedLabel: "CN Industry News", section: "Industry" },
  "global-media": { label: "Global Media", feedLabel: "Overseas News", section: "Industry" },
  "data-tech": { label: "Data & Tech", feedLabel: "Data & Tech", section: "Data & technology" },
  official: { label: "Official", feedLabel: "Official Announcements", section: "Official releases" },
};

/** 标签（含 TAG_DISPLAY 里给读者看的短词）。 */
export const TAG_EN: Record<string, string> = {
  新品发布: "New releases", "版号/审批": "License & approvals", 版号: "Licenses", "监管/执法": "Enforcement", 监管: "Enforcement",
  平台规则: "Platform rules", 财报: "Earnings", "财报/融资": "Earnings & funding", "市场数据": "Market data", 数据: "Data",
  技术: "Tech", "技术/引擎": "Tech & engines", "AI 游戏": "AI in games", 出海: "Going global", 电竞: "Esports",
  调查: "In-depth", 深度调查: "In-depth", 行业动态: "Industry news", 政策: "Policy", "政策/监管": "Policy & regulation", 其他: "Other",
  "手游": "Mobile", "主机": "Console", "PC/单机": "PC & single-player", 独立游戏: "Indie", 二次元: "Anime games",
  SLG: "SLG", MMO: "MMO", "VR/AR": "VR/AR", "AI 生成": "AI generation", "出海东南亚": "SE Asia", "出海北美": "North America",
  未成年人保护: "Minor protection", "引擎/技术": "Engines & tech",
};

/** 主题（topics.json 的 slug）：名字和一句话介绍。 */
export const TOPIC_EN: Record<string, { name: string; definition: string }> = {
  // 公司组
  tencent: { name: "Tencent", definition: "Tencent games: releases, financials, studios and overseas moves." },
  netease: { name: "NetEase Games", definition: "NetEase's game releases, financials and studio news." },
  mihoyo: { name: "miHoYo", definition: "miHoYo/HoYoverse titles, updates and studio news." },
  lilith: { name: "Lilith Games", definition: "Lilith's SLG and card games, and its overseas releases." },
  yostar: { name: "Yostar", definition: "Yostar's anime-game publishing across China, Japan and Korea." },
  nintendo: { name: "Nintendo", definition: "Nintendo's financials, first-party titles and hardware ecosystem." },
  sony: { name: "Sony (SIE)", definition: "PlayStation platform news, first-party studios and SIE moves." },
  microsoft: { name: "Microsoft / Xbox", definition: "Xbox subscriptions, cloud gaming and Activision Blizzard integration." },
  ea: { name: "EA", definition: "EA Sports, its big IPs and financials." },
  ubisoft: { name: "Ubisoft", definition: "Ubisoft's open-world titles, reorgs and financials." },
  "take-two": { name: "Take-Two", definition: "Rockstar's parent: financials and its big franchise slate." },
  "square-enix": { name: "Square Enix", definition: "Square Enix's transformation, IPs and digital releases." },
  capcom: { name: "Capcom", definition: "Capcom's digital sales and RE engine updates." },
  "bandai-namco": { name: "Bandai Namco", definition: "Bandai Namco's IP strategy and global publishing." },
  nexon: { name: "Nexon", definition: "Nexon's long-running MMO operations and financials." },
  valve: { name: "Valve / Steam", definition: "Steam platform rules, fee changes and VR hardware." },
  epic: { name: "Epic Games", definition: "Epic's cross-platform distribution, Unreal updates and legal fights." },
  meta: { name: "Meta / Quest", definition: "Meta's VR/AR game ecosystem and Quest platform rules." },
  // 方向组
  "going-global": { name: "Going Global", definition: "Overseas publishing, localization and region-specific compliance." },
  esports: { name: "Esports", definition: "Esports events, teams, policies and the competitive market." },
  indie: { name: "Indie Games", definition: "Indie studios, distribution and the indie market." },
  "anime-games": { name: "Anime Games", definition: "Anime-styled games and their market." },
  "ai-games": { name: "AI in Games", definition: "AI reshaping game development pipelines and products." },
  "vr-ar": { name: "VR / AR", definition: "VR/AR games, hardware and platforms." },
  "license-and-minors": { name: "Licenses & Minors", definition: "Game licenses, approvals and minor-protection rules." },
  "market-data": { name: "Market Data", definition: "Market-size forecasts, revenue data and player behavior." },
  // 形态组
  "new-releases": { name: "New Releases", definition: "Game launches, announcements and release dates." },
  financials: { name: "Financials & Funding", definition: "Earnings, funding rounds and M&A." },
  "in-depth": { name: "In-Depth", definition: "Long-form investigations and analysis." },
  "platform-rules": { name: "Platform Rules", definition: "Store policies, fee changes and platform enforcement." },
};

/** 主题分组（topics.json 的 groups）。 */
export const TOPIC_GROUP_EN: Record<string, { name: string; blurb: string }> = {
  company: { name: "Companies", blurb: "Track the key publishers and platforms: releases, financials and moves" },
  field: { name: "Areas", blurb: "Go deep by area: going global, esports, indie, AI in games…" },
  genre: { name: "Content Types", blurb: "Browse by kind: new releases, financials, in-depth, platform rules…" },
};

/** 日报报头“N 个新模型”。游戏行业没有单一发布事件，RELEASE 为 null，此处不再使用。 */
export const RELEASE_UNIT_EN = { one: "new title", many: "new titles" };
