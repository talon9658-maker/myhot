// 这个行业的分类体系：类别、标签词表、公司（主体）名录，以及防止张冠李戴的身份词典。
// 模型按这里的词表打标签，主题页（topics.json）按标签归类，筛选栏按类别分组。
// 换行业时：类别的 key 会出现在网址里（/all?category=…），上线后就不要再改；标签和名录可以随时增减。

/**
 * 网页上的类别（筛选栏、卡片角标、RSS 分类订阅）。key 是网址和接口里的身份，上线后不要改。
 * section 是日报里的分节标题（几个类别可以共用一节，按这里的顺序排）；guide 告诉结构抽取模型这一类收什么、
 * 和相邻类别的边界在哪（总的归类原则写在 prompts/structure.md 里）。
 * commentary 标出评论类（教程、观点）：日报写过的事又有评论类的后续报道，只占一行快讯（报道它的信源够多时除外）。
 * 没归上类的资料在日报里放进第一个 key 为 industry 的类别所在的节（没有就放最后一节）。
 * tagColor 是飞书推送卡片里跟在标题后面的这一类小标签的颜色（飞书 text_tag 的颜色名）。
 * feedLabel 是分类 RSS 标题里的名字（不写就用 label）。公开接口、RSS 和 MCP 里要把一类并进另一类发布，写在站点设置里（site/site.ts 的 PUBLIC_CATEGORIES）。
 */
export const CATEGORIES = [
  { key: "policy-domestic", tagColor: "red", label: "国内监管", feedLabel: "国内政策与监管", section: "政策与监管", guide: "国内已发生的监管事件：游戏版号审批公示、监管处罚与执法、未成年人保护新规、买量广告合规通报。只收**已发生**的政策与执法事实，解读、预测和评论归观点。" },
  { key: "policy-overseas", tagColor: "orange", label: "出海合规", feedLabel: "出海合规与平台规则", section: "政策与监管", guide: "海外平台与监管：苹果、谷歌、Steam 的商店规则与抽成调整，欧美日韩的评级与监管执法，游戏反垄断诉讼进展。评级标准本身变化算这类；某款游戏的具体定级结果归行业动态。" },
  { key: "cn-industry", tagColor: "turquoise", label: "国内产业", feedLabel: "国内行业动态", section: "行业", guide: "国内厂商已发生的经营事实：融资并购、组织与人事、版号获批后的产品动向、买量与数据报告的重要结论。营销软文、盘点水文进噪声，不因此收进来。" },
  { key: "global-media", tagColor: "indigo", label: "海外媒体", feedLabel: "海外动态", section: "行业", guide: "海外游戏市场的已发生事实：3A 大作发布与定档、海外厂商财报与重大人事、海外媒体的深度调查与独家。评测打分和口碑评论归观点。" },
  { key: "data-tech", tagColor: "violet", label: "数据与技术", feedLabel: "数据与技术", section: "数据与技术", guide: "市场数据报告的结论性发现、游戏引擎与 AI 生成技术的实质突破、开源引擎与工具链的重要更新。教程、玩法讲解归观点。" },
  { key: "official", tagColor: "green", label: "官方发布", feedLabel: "厂商官方", section: "官方发布", guide: "厂商官方渠道发布：新闻稿、财报、产品上线公告、主机与平台生态公告。官方账号的营销软文仍按评分压住，不是进了这一类就进精选。" },
] as const satisfies ReadonlyArray<{ key: string; tagColor: string; label: string; feedLabel?: string; section: string; guide: string; commentary?: true }>;

/**
 * 这个行业最受关注的一类发布（AI 行业是新模型）：日报报头的“N 个新模型”、改分类后修订已出的报告都按它数。
 * category 是类别，tag 是标签，两者都对上才算；unit 接在数字后面。
 * 没有这样一类的行业设成 null，报头就不显示这个数。
 */
export const RELEASE: { category: string; tag: string; unit: string } | null = null;

/** 周报月报的总述可以直接写、不必在报道里找到出处的行业通用词（小写）。站名会自动算进去。 */
export const PLAIN_TERMS: readonly string[] = ["gpu", "ip", "arpg", "slg", "mmo", "ir", "ceo", "ipo", "sdk", "live ops"];

/**
 * 内容理解一步给每篇资料判的“内容类型”（写在 prompts/content-understanding.md 里，改了类型要同步改那份提示词）。
 * 评分提示词（prompts/selection-score.md）按类型给五个维度不同的权重。
 */
export const ITEM_TYPES = ["game_release", "platform_policy", "regulation", "financial_report", "market_data", "tech_research", "opinion_analysis"] as const;

// ── 标签词表 ────────────────────────────────────────────────────────────────────────────

/** 每篇资料的第一个标签必须是这些“分类标签”之一。 */
export const CATEGORY_TAGS = [
  "新品发布", "版号/审批", "监管/执法", "平台规则", "财报/融资", "市场数据", "技术/引擎", "AI 游戏", "出海", "电竞", "深度调查", "行业动态", "政策/监管", "非游戏/通用", "其他",
] as const;

/** 可选的主题标签。 */
export const TOPIC_TAGS = [
  "手游", "主机", "PC/单机", "独立游戏", "二次元", "SLG", "MMO", "电竞", "VR/AR", "AI 生成", "出海东南亚", "出海北美", "版号", "未成年人保护", "引擎/技术",
] as const;

/** 可选的实体标签（公司、机构、平台）。 */
export const ENTITY_TAGS = [
  "腾讯", "网易", "米哈游", "莉莉丝", "悠星", "任天堂", "索尼", "微软", "EA", "育碧", "Take-Two", "Square Enix", "卡普空", "万代南梦宫", "Nexon", "Valve", "Epic", "Meta",
] as const;

/** 模型常写的近义词，统一成词表里的写法。 */
export const TAG_SYNONYMS: Readonly<Record<string, string>> = {
  版号: "版号/审批", 审批: "版号/审批", 进口游戏审批: "版号/审批",
  监管: "监管/执法", 执法: "监管/执法", 处罚: "监管/执法", 通报: "监管/执法",
  商店规则: "平台规则", 抽成: "平台规则", 退款政策: "平台规则", 平台政策: "平台规则",
  融资: "财报/融资", 并购: "财报/融资", 收购: "财报/融资", 投资: "财报/融资", 财报: "财报/融资",
  数据报告: "市场数据", 营收数据: "市场数据", 行业报告: "市场数据",
  引擎: "技术/引擎", 引擎更新: "技术/引擎",
  ai生成: "AI 游戏", "ai 游戏": "AI 游戏", 生成式游戏: "AI 游戏",
  出海: "出海", 海外发行: "出海", 全球化: "出海",
  电竞: "电竞",
  调查: "深度调查", 深度: "深度调查", 专访: "深度调查",
  行业动态: "行业动态", 公司动态: "行业动态", 组织调整: "行业动态", 人事变动: "行业动态",
  政策: "政策/监管", 法规: "政策/监管",
  新品: "新品发布", 定档: "新品发布", 发售: "新品发布", 新作: "新品发布",
  非游戏: "非游戏/通用",
};

/** 网页前端展示的标签名：把内部斜杠写法换成自然短词，null 表示不对读者展示（存储、接口与后台仍保留原标签）。 */
export const TAG_DISPLAY: Readonly<Record<string, string | null>> = {
  "版号/审批": "版号",
  "监管/执法": "监管",
  "财报/融资": "财报",
  "市场数据": "数据",
  "技术/引擎": "技术",
  "深度调查": "调查",
  "政策/监管": "政策",
  "非游戏/通用": null,
};

// ── 公司与主体 ──────────────────────────────────────────────────────────────────────────

/**
 * 公司主题：id → 显示名、卡片上显示的标签（null 表示只用 entity:<id> 归类）、别名。
 * aliases 给结构抽取模型看；orgNames 是这家公司发消息时开头用的组织名（公司、实验室、团队），
 * 在它自己的主题页上读者知道说的是谁，可以省去；otherNames 是公司的其他称呼（官方账号名、子品牌）。
 * 所有这些名字都用来认出说的是哪家公司，比如把事实的主体对到发布方。
 */
export const ENTITIES: Record<string, { name: string; displayTag: string | null; aliases: string[]; orgNames?: string[]; otherNames?: string[] }> = {
  tencent: { name: "腾讯", displayTag: "腾讯", aliases: ["腾讯", "Tencent"], orgNames: ["腾讯", "腾讯游戏", "Tencent Games", "Tencent"], otherNames: ["天美", "光子", "Level Infinite", "天美工作室群", "光子工作室群"] },
  netease: { name: "网易游戏", displayTag: "网易", aliases: ["网易", "网易游戏", "NetEase"], orgNames: ["网易游戏", "网易", "NetEase Games", "NetEase"], otherNames: ["雷火", "雷火工作室", "网易雷火"] },
  mihoyo: { name: "米哈游", displayTag: "米哈游", aliases: ["米哈游", "miHoYo"], orgNames: ["米哈游", "miHoYo", "HoYoverse", "黑曜"], otherNames: ["黑曜神谕", "HoYoLAB"] },
  lilith: { name: "莉莉丝", displayTag: "莉莉丝", aliases: ["莉莉丝", "Lilith"], orgNames: ["莉莉丝游戏", "Lilith Game"] },
  yostar: { name: "悠星网络", displayTag: "悠星", aliases: ["悠星", "Yostar", "悠星网络"], orgNames: ["悠星网络", "Yostar"] },
  nintendo: { name: "任天堂", displayTag: "任天堂", aliases: ["任天堂", "Nintendo"], orgNames: ["任天堂", "Nintendo", "第一方", "第一方工作室"] },
  sony: { name: "索尼互动娱乐", displayTag: "索尼", aliases: ["索尼", "SIE", "PlayStation", "PS5", "PS4"], orgNames: ["索尼互动娱乐", "Sony Interactive Entertainment", "SIE", "PlayStation"] },
  microsoft: { name: "微软游戏", displayTag: "微软", aliases: ["微软", "Xbox", "Xbox Wire", "动视暴雪", "Activision Blizzard"], orgNames: ["微软", "Microsoft Gaming", "Xbox", "Xbox Wire", "动视暴雪", "Activision Blizzard", "Bungie"] },
  ea: { name: "EA", displayTag: "EA", aliases: ["EA", "艺电", "Electronic Arts"], orgNames: ["EA", "Electronic Arts", "艺电"] },
  ubisoft: { name: "育碧", displayTag: "育碧", aliases: ["育碧", "Ubisoft"], orgNames: ["育碧", "Ubisoft"] },
  "take-two": { name: "Take-Two", displayTag: "Take-Two", aliases: ["Take-Two", "Rockstar", "2K Games", "Zynga"], orgNames: ["Take-Two Interactive", "Rockstar Games", "2K Games", "Zynga"] },
  "square-enix": { name: "Square Enix", displayTag: "Square Enix", aliases: ["Square Enix", "史克威尔艾尼克斯"], orgNames: ["Square Enix", "スクウェア・エニックス", "Eidos"] },
  capcom: { name: "卡普空", displayTag: "卡普空", aliases: ["卡普空", "Capcom"], orgNames: ["卡普空", "Capcom"] },
  "bandai-namco": { name: "万代南梦宫", displayTag: "万代南梦宫", aliases: ["万代南梦宫", "Bandai Namco"], orgNames: ["万代南梦宫", "Bandai Namco"] },
  nexon: { name: "Nexon", displayTag: "Nexon", aliases: ["Nexon", "恩星"], orgNames: ["Nexon", "넥슨"] },
  valve: { name: "Valve", displayTag: "Valve", aliases: ["Valve", "V社", "Steam"], orgNames: ["Valve", "Steam"] },
  epic: { name: "Epic Games", displayTag: "Epic", aliases: ["Epic", "Epic Games"], orgNames: ["Epic Games"] },
  meta: { name: "Meta / Quest", displayTag: "Meta", aliases: ["Meta", "Quest", "Oculus"], orgNames: ["Meta", "Meta Quest", "Oculus"] },
};

/**
 * 身份词典：摘要和标题里出现的公司，必须在原文里也出现过，否则退回原标题、丢掉摘要（防止模型张冠李戴）。
 * 游戏新闻里“某大厂”张冠李戴高发，这项保留。
 */
export const IDENTITY_LEXICON: ReadonlyArray<{ id: string; name: string; patterns: RegExp[] }> = [
  { id: "tencent", name: "腾讯", patterns: [/腾讯|tencent|天美|光子|level\s?infinity/i] },
  { id: "netease", name: "网易", patterns: [/网易|netease|雷火/i] },
  { id: "mihoyo", name: "米哈游", patterns: [/米哈游|mihoyo|ho?yoverse|黑曜/i] },
  { id: "lilith", name: "莉莉丝", patterns: [/莉莉丝|lilith/i] },
  { id: "yostar", name: "悠星", patterns: [/悠星|yostar/i] },
  { id: "nintendo", name: "任天堂", patterns: [/任天堂|nintendo|\bfirst\s?party/i] },
  { id: "sony", name: "索尼", patterns: [/索尼|sony|playstation|ps[45]|sie/i] },
  { id: "microsoft", name: "微软", patterns: [/微软|microsoft|\bxbox\b|动视暴雪|activision\s?blizzard|bungie/i] },
  { id: "ea", name: "EA", patterns: [/\bea\b|艺电|electronic\s?arts/i] },
  { id: "ubisoft", name: "育碧", patterns: [/育碧|ubisoft/i] },
  { id: "take-two", name: "Take-Two", patterns: [/take[ -]?two|rockstar|\b2k\s?games\b|zynga/i] },
  { id: "square-enix", name: "Square Enix", patterns: [/square\s?enix|史克威尔|スクウェア・エニックス|eidos/i] },
  { id: "capcom", name: "卡普空", patterns: [/卡普空|capcom/i] },
  { id: "bandai-namco", name: "万代南梦宫", patterns: [/万代南梦宫|bandai\s?namco/i] },
  { id: "nexon", name: "Nexon", patterns: [/nexon|넥슨/i] },
  { id: "valve", name: "Valve / Steam", patterns: [/valve|\bv社\b|\bsteam\b/i] },
  { id: "epic", name: "Epic Games", patterns: [/\bepic\b(?!\s*(games\s?(store|games\b))?)/i, /epic\s?games/i, /虚幻引擎|unreal\s?(engine)?\s*\b/i] },
  { id: "meta", name: "Meta / Quest", patterns: [/\bmeta\b(?!\s*ai|superintelligence|platforms?\b)|\bquest\b|\boculus\b/i] },
];

/** 这些域名上的文章，发布方就是对应的公司（托管平台如 GitHub、arXiv 不算）。 */
export const PUBLISHER_DOMAINS: ReadonlyArray<{ entityId: string; domains: readonly string[] }> = [
  { entityId: "tencent", domains: ["www.tencent.com", "game.qq.com"] },
  { entityId: "netease", domains: ["game.163.com"] },
  { entityId: "mihoyo", domains: ["mihoyo.com", "mihoyogame.com"] },
  { entityId: "lilith", domains: ["lilith.com", "lilithgames.com"] },
  { entityId: "yostar", domains: ["yo-star.com", "yostar.com"] },
  { entityId: "nintendo", domains: ["www.nintendo.co.jp", "nintendo.com"] },
  { entityId: "sony", domains: ["blog.playstation.com", "www.sonyinteractive.com"] },
  { entityId: "microsoft", domains: ["news.xbox.com", "www.xbox.com"] },
  { entityId: "ea", domains: ["news.ea.com"] },
  { entityId: "ubisoft", domains: ["news.ubisoft.com", "www.ubisoft.com"] },
  { entityId: "take-two", domains: ["www.take2games.com"] },
  { entityId: "square-enix", domains: ["www.square-enix-games.com", "www.square-enix.com"] },
  { entityId: "capcom", domains: ["www.capcom.co.jp", "www.capcom.com"] },
  { entityId: "bandai-namco", domains: ["www.bandainamco.co.jp", "www.bandainamcoent.com"] },
  { entityId: "nexon", domains: ["ir.nexon.co.jp", "www.nexon.com"] },
  { entityId: "valve", domains: ["partner.steamgames.com", "store.steampowered.com"] },
  { entityId: "epic", domains: ["www.epicgames.com"] },
  { entityId: "meta", domains: ["developer.oculus.com", "www.meta.com"] },
];

/** 原文里的这些写法也算提到了对应公司。 */
export const IDENTITY_CONTEXT_ALIASES: ReadonlyArray<{ entityId: string; pattern: RegExp }> = [
  { entityId: "sony", pattern: /PlayStation\s?(Blog|Newsroom)/i },
  { entityId: "microsoft", pattern: /Xbox\s?Wire/i },
  { entityId: "ea", pattern: /EA\s?Sports/i },
  { entityId: "take-two", pattern: /Rockstar\s?Games|Take[ -]Two\s?Interactive/i },
  { entityId: "valve", pattern: /Steam\s?(News|Store)/i },
];
