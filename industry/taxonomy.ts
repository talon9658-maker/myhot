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
  { key: "new-releases", tagColor: "indigo", label: "新游", feedLabel: "新游发布", section: "新游发布", guide: "新 slot 或新 live 游戏的发布、既有游戏的大版本更新与新功能开放。普通小修补、单一地区上架不算发布。" },
  { key: "features", tagColor: "turquoise", label: "功能", feedLabel: "功能与机制", section: "功能与机制", guide: "游戏机制、bonus 特性、RTP 与参数调整，以及厂商平台、B2B 工具的发布更新。厂商发布的工具组件仍是功能，不能因为厂商名归成新游。" },
  { key: "industry", tagColor: "orange", label: "行业", feedLabel: "行业动态", section: "行业动态", guide: "已发生的厂商经营、融资并购、人事、合作、市场数据、诉讼。新闻由当事人发帖、带有态度，也不因此变成观点。" },
  { key: "regulation", tagColor: "violet", label: "监管", feedLabel: "政策与监管", section: "政策与监管", guide: "牌照、辖区新规、处罚与执法、合规认证，以及真实事故与安全事件的调查进展。监管话题的评论归观点，执法事实归这里。" },
  { key: "tip", tagColor: "green", label: "教程", section: "策略与观点", guide: "读者可以照做的策略、RTP 讲解、上手体验、平台对比。重点是可复用的做法；单纯发布游戏归新游，只有态度没有做法归观点。", commentary: true },
  { key: "opinion", tagColor: "purple", label: "观点", section: "策略与观点", guide: "重点是作者的市场判断、行业复盘、评论或访谈观点。讨论市场不自动归行业，作者是名人不自动归观点。", commentary: true },
] as const satisfies ReadonlyArray<{ key: string; tagColor: string; label: string; feedLabel?: string; section: string; guide: string; commentary?: true }>;

/**
 * 这个行业最受关注的一类发布（线上游戏行业是新游戏）：日报报头的“N 个新游戏”、改分类后修订已出的报告都按它数。
 * category 是类别，tag 是标签，两者都对上才算；unit 接在数字后面。
 * 没有这样一类的行业设成 null，报头就不显示这个数。
 */
export const RELEASE: { category: string; tag: string; unit: string } | null = { category: "new-releases", tag: "新游发布", unit: "个新游戏" };

/** 周报月报的总述可以直接写、不必在报道里找到出处的行业通用词（小写）。站名会自动算进去。 */
export const PLAIN_TERMS: readonly string[] = ["slot", "igaming", "rtp", "jackpot", "b2b", "b2c", "mga", "ukgc", "ceo", "ipo"];

/**
 * 内容理解一步给每篇资料判的“内容类型”（写在 prompts/content-understanding.md 里，改了类型要同步改那份提示词）。
 * 评分提示词（prompts/selection-score.md）按类型给五个维度不同的权重。
 */
export const ITEM_TYPES = ["game_release", "feature_update", "strategy_tips", "review_test", "industry_event", "regulatory_action", "opinion_analysis"] as const;

// ── 标签词表 ────────────────────────────────────────────────────────────────────────────

/** 每篇资料的第一个标签必须是这些“分类标签”之一。 */
export const CATEGORY_TAGS = [
  "新游发布", "功能更新", "RTP/机制", "评测/RTP", "策略/上手", "大佬观点", "现象/趋势", "行业动态", "政策/监管",
  "锦标赛与促销", "其他",
] as const;

/** 可选的主题标签。 */
export const TOPIC_TAGS = [
  "slot 机制", "live 游戏", "RTP", "jackpot", "锦标赛", "促销", "牌照与合规", "亚洲市场", "加密支付", "移动端",
] as const;

/** 可选的实体标签（厂商、机构、平台）。 */
export const ENTITY_TAGS = ["Evolution", "Pragmatic Play", "Playtech", "NetEnt", "EGT", "NoLimit City", "Relax Gaming", "IGT", "Aristocrat", "SBTech", "Microgaming", "Big Time Gaming"] as const;

/** 模型常写的近义词，统一成词表里的写法。 */
export const TAG_SYNONYMS: Readonly<Record<string, string>> = {
  发布: "新游发布", 上线: "新游发布", 新游: "新游发布", 新作: "新游发布", "新游戏": "新游发布", launch: "新游发布",
  功能: "功能更新", 更新: "功能更新", 特性: "功能更新", feature: "功能更新", 机制: "RTP/机制",
  rtp: "RTP/机制", 返奖: "RTP/机制", 波动率: "RTP/机制", volatility: "RTP/机制",
  评测: "评测/RTP", 测评: "评测/RTP", 实测: "评测/RTP", 验证: "评测/RTP",
  策略: "策略/上手", 攻略: "策略/上手", 玩法: "策略/上手", 教程: "策略/上手", 上手: "策略/上手", 对比: "策略/上手",
  观点: "大佬观点", 评论: "大佬观点", 访谈: "大佬观点", 判断: "大佬观点",
  趋势: "现象/趋势", 现象: "现象/趋势",
  行业: "行业动态", 动态: "行业动态", 融资: "行业动态", 收购: "行业动态", 合作: "行业动态", 并购: "行业动态",
  监管: "政策/监管", 牌照: "政策/监管", 法规: "政策/监管", 合规: "政策/监管", 处罚: "政策/监管",
  锦标赛: "锦标赛与促销", 促销: "锦标赛与促销", 返奖活动: "锦标赛与促销", 活动: "锦标赛与促销",
};

/** 网页前端展示的标签名：把内部斜杠写法换成自然短词，null 表示不对读者展示（存储、接口与后台仍保留原标签）。 */
export const TAG_DISPLAY: Readonly<Record<string, string | null>> = {
  "RTP/机制": "RTP 与机制",
  "评测/RTP": "评测",
  "策略/上手": "策略",
  "现象/趋势": "趋势",
};

// ── 公司与主体 ──────────────────────────────────────────────────────────────────────────

/**
 * 公司主题：id → 显示名、卡片上显示的标签（null 表示只用 entity:<id> 归类）、别名。
 * aliases 给结构抽取模型看；orgNames 是这家公司发消息时开头用的组织名（公司、实验室、团队），
 * 在它自己的主题页上读者知道说的是谁，可以省去；otherNames 是公司的其他称呼（官方账号名、子品牌）。
 * 所有这些名字都用来认出说的是哪家公司，比如把事实的主体对到发布方。
 */
export const ENTITIES: Record<string, { name: string; displayTag: string | null; aliases: string[]; orgNames?: string[]; otherNames?: string[] }> = {
  evolution: { name: "Evolution", displayTag: "Evolution", aliases: ["Evolution", "Evolution Gaming"], orgNames: ["Evolution", "Evolution Gaming"] },
  pragmatic: { name: "Pragmatic Play", displayTag: "Pragmatic Play", aliases: ["Pragmatic Play", "Pragmatic"], orgNames: ["Pragmatic Play"] },
  playtech: { name: "Playtech", displayTag: null, aliases: ["Playtech"], orgNames: ["Playtech"] },
  netent: { name: "NetEnt", displayTag: null, aliases: ["NetEnt", "Net Entertainment", "NetEnt / Net Entertainment"], orgNames: ["NetEnt"] },
  egt: { name: "EGT", displayTag: null, aliases: ["EGT", "EG Gaming"], orgNames: ["EGT"] },
  nolimit: { name: "NoLimit City", displayTag: null, aliases: ["NoLimit City", "NoLimit"], orgNames: ["NoLimit City"] },
  relax: { name: "Relax Gaming", displayTag: null, aliases: ["Relax Gaming", "Relax"], orgNames: ["Relax Gaming"] },
  igt: { name: "IGT", displayTag: null, aliases: ["IGT", "International Games Technology"], orgNames: ["IGT"] },
  aristocrat: { name: "Aristocrat", displayTag: null, aliases: ["Aristocrat"], orgNames: ["Aristocrat"] },
  sbtech: { name: "SBTech", displayTag: null, aliases: ["SBTech"], orgNames: ["SBTech"] },
  microgaming: { name: "Microgaming", displayTag: null, aliases: ["Microgaming"], orgNames: ["Microgaming"] },
  btg: { name: "Big Time Gaming", displayTag: null, aliases: ["Big Time Gaming", "BTG", "Big Time Gaming / BTG"], orgNames: ["Big Time Gaming"] },
};

/**
 * 身份词典：摘要和标题里出现的公司，必须在原文里也出现过，否则退回原标题、丢掉摘要（防止模型张冠李戴）。
 * 行业没有这个问题时可以留空数组。
 */
export const IDENTITY_LEXICON: ReadonlyArray<{ id: string; name: string; patterns: RegExp[] }> = [
  { id: "evolution", name: "Evolution", patterns: [/\bevolution\b(?! of)/i, /evolution\s?gaming/i] },
  { id: "pragmatic", name: "Pragmatic Play", patterns: [/\bpragmatic\b/i] },
  { id: "playtech", name: "Playtech", patterns: [/\bplaytech\b/i] },
  { id: "netent", name: "NetEnt", patterns: [/\bnetent(ertainment)?\b/i] },
  { id: "egt", name: "EGT", patterns: [/\begt\b/i] },
  { id: "nolimit", name: "NoLimit City", patterns: [/nolimit\s?city/i] },
  { id: "relax", name: "Relax Gaming", patterns: [/relax\s?gaming/i] },
  { id: "igt", name: "IGT", patterns: [/\bigt\b/i] },
  { id: "aristocrat", name: "Aristocrat", patterns: [/aristocrat/i] },
  { id: "sbtech", name: "SBTech", patterns: [/\bsbtech\b/i] },
  { id: "microgaming", name: "Microgaming", patterns: [/microgaming/i] },
  { id: "btg", name: "Big Time Gaming", patterns: [/big\s?time\s?gaming/i, /\bbtg\b/i] },
];

/** 这些域名上的文章，发布方就是对应的公司（托管平台不算）。 */
export const PUBLISHER_DOMAINS: ReadonlyArray<{ entityId: string; domains: readonly string[] }> = [
  { entityId: "evolution", domains: ["evolution.com"] },
  { entityId: "pragmatic", domains: ["pragmaticplay.com"] },
  { entityId: "playtech", domains: ["playtech.com"] },
  { entityId: "netent", domains: ["netent.com"] },
  { entityId: "egt", domains: ["egt.com"] },
  { entityId: "igt", domains: ["igt.com"] },
  { entityId: "aristocrat", domains: ["aristocrat.com"] },
  { entityId: "sbtech", domains: ["sbtech.co.th"] },
];

/** 原文里的这些写法也算提到了对应公司。 */
export const IDENTITY_CONTEXT_ALIASES: ReadonlyArray<{ entityId: string; pattern: RegExp }> = [];
