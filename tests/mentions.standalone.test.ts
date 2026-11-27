// Names in the site's own text (a summary, an event's overview, a report's paragraphs) link to the page
// about them: a game's page, a company's topic. Only the first mention on a page links, a longer name
// wins over a name inside it, and a Latin name must stand as a whole word.
import assert from "node:assert/strict";
import { test } from "node:test";
import { linkMentions, prepareMentionLookup, withoutSharedNames, type MentionRun, type MentionTarget } from "@aihot/contracts/mentions";

const targets: MentionTarget[] = [
  { href: "/models/gates", names: ["Gates of Fortune"] },
  { href: "/topics/evolution", names: ["Evolution", "Evolution Gaming"] },
  { href: "/models/bonanza", names: ["Bonanza Megaways"] },
  { href: "/topics/pragmatic", names: ["Pragmatic Play"] },
  { href: "/models/flash", names: ["Evolution V4.1 Flash"] },
  { href: "/models/m27", names: ["Big Time M 2.7"] },
  { href: "/models/oss", names: ["gpt-oss-120b"] },
  { href: "/models/command", names: ["Command A"] },
  { href: "/topics/playtech", names: ["Playtech", "Playtech AI"] },
  { href: "/topics/sbtech", names: ["SBTech"] },
  { href: "/models/k3", names: ["SBTech K3"] },
];

/** The linked runs of each text as "[name→href]" between plain strings. */
const show = (runs: MentionRun[][]) => runs.map((r) => r.map((x) => (typeof x === "string" ? x : `[${x.text}→${x.href}]`)).join(""));

test("the longest name wins, and only the first mention of each page links", () => {
  assert.deepEqual(show(linkMentions(["Evolution 发布 Gates of Fortune，Evolution Gaming 用户可以直接玩。", "Gates of Fortune 比 Bonanza Megaways 便宜。"], targets)), [
    "[Evolution→/topics/evolution] 发布 [Gates of Fortune→/models/gates]，Evolution Gaming 用户可以直接玩。",
    "Gates of Fortune 比 [Bonanza Megaways→/models/bonanza] 便宜。",
  ]);
});

test("a Latin name stands as a whole word; a Chinese one needs no boundary", () => {
  assert.deepEqual(show(linkMentions(["Bonanza Megaways55 和 Bonanza-Megaways-mini 不是 Playtechverse 里的 Playtech，SBTech K3.1 也不是。SBTech 发布新平台。"], targets)), [
    "Bonanza Megaways55 和 Bonanza-Megaways-mini 不是 Playtechverse 里的 [Playtech→/topics/playtech]，SBTech K3.1 也不是。[SBTech→/topics/sbtech] 发布新平台。",
  ]);
});

test("a name followed by a Latin word is the start of a longer name and does not link", () => {
  assert.deepEqual(show(linkMentions(["Evolution Code 和 Gates of Fortune Pro 更新，Gates of Fortune 和 Evolution 都在"], targets)), [
    "Evolution Code 和 Gates of Fortune Pro 更新，[Gates of Fortune→/models/gates] 和 [Evolution→/topics/evolution] 都在",
  ]);
  assert.deepEqual(show(linkMentions(["SBTech SBTech K3 合作，SBTechK3"], targets)), ["SBTech [SBTech K3→/models/k3] 合作，SBTechK3"]);
  // A shorter name inside the longer one is part of it too, and its page still links at its next mention.
  const ali = [{ href: "/topics/netent", names: ["NetEnt", "Net Entertainment", "NetEnt / Net Entertainment"] }, { href: "/models/q", names: ["NetEnt3.8-27B"] }];
  assert.deepEqual(show(linkMentions(["NetEnt NetEnt3.8-27B 上线，Net Entertainment NetEnt3.8-27B 上线，NetEnt 说"], ali)), [
    "NetEnt [NetEnt3.8-27B→/models/q] 上线，Net Entertainment NetEnt3.8-27B 上线，[NetEnt→/topics/netent] 说",
  ]);
});

test("spaces and hyphens inside a name may differ from how the text writes it", () => {
  assert.deepEqual(show(linkMentions(["Evolution-V4.1-Flash 对比 Big Time M2.7 和 GPT-OSS-120B"], targets)), [
    "[Evolution-V4.1-Flash→/models/flash] 对比 [Big Time M2.7→/models/m27] 和 [GPT-OSS-120B→/models/oss]",
  ]);
});

test("a name without a version number must match its case exactly", () => {
  assert.deepEqual(show(linkMentions(["use the command a；Command A 上线"], targets)), ["use the command a；[Command A→/models/command] 上线"]);
});

test("a text links at most `perText` names; a name it has no room for links at its next mention", () => {
  assert.deepEqual(show(linkMentions(["Pragmatic Play、Evolution、Playtech 和 SBTech", "Pragmatic Play 和SBTech"], targets, 2)), [
    "[Pragmatic Play→/topics/pragmatic]、[Evolution→/topics/evolution]、Playtech 和 SBTech",
    "Pragmatic Play 和[SBTech→/topics/sbtech]",
  ]);
});

test("an address in the text is one link, short as X shows it, and no name inside it links", () => {
  const withZai = [...targets, { href: "/models/glm", names: ["Z.ai"] }];
  assert.deepEqual(show(linkMentions(["过去 6 个月，https://Z.ai 的用量增长 20 倍，Z.ai 领先。", "见 https://www.pragmaticplay.com/news/components-of-agent-memory。"], withZai)), [
    "过去 6 个月，[Z.ai→https://Z.ai] 的用量增长 20 倍，[Z.ai→/models/glm] 领先。",
    "见 [pragmaticplay.com/news/compon…→https://www.pragmaticplay.com/news/components-of-agent-memory]。",
  ]);
});

test("missing texts keep their place", () => {
  assert.deepEqual(show(linkMentions([null, "Pragmatic Play", undefined], targets)), ["", "[Pragmatic Play→/topics/pragmatic]", ""]);
});

test("a name two pages claim links to neither, but a shorter name inside it does not link there either", () => {
  const shared = withoutSharedNames([
    { href: "/models/a", names: ["Muse", "Muse Spark 1.3"] },
    { href: "/topics/playtech", names: ["Playtech", "muse"] },
  ]);
  assert.deepEqual(shared, [
    { href: "/models/a", names: ["Muse Spark 1.3"] },
    { href: "/topics/playtech", names: ["Playtech"] },
    { href: null, names: ["Muse", "muse"] },
  ]);
  const ali = withoutSharedNames([{ href: "/a", names: ["Big Time Gaming"] }, { href: "/b", names: ["Big Time Gaming"] }, { href: "/c", names: ["Big Time"] }]);
  assert.deepEqual(show(linkMentions(["Big Time Gaming发布，Big Time说"], ali)), ["Big Time Gaming发布，[Big Time→/c]说"]);
});

test("a page is sent only the targets its texts name, with the names it found", () => {
  assert.deepEqual(prepareMentionLookup(targets)(["Gates of Fortune 发布，Evolution 说"]), [
    { href: "/models/gates", names: ["Gates of Fortune"] },
    { href: "/topics/evolution", names: ["Evolution"] },
  ]);
});

// The api sends a page only the targets its texts name (prepareMentionLookup); the page links with those.
// A name that holds its place without linking ("NetEnt" before an English name) must reach the page too,
// or the page links the shorter name inside it.
test("a page linking with the targets sent for it links exactly as with the whole list", () => {
  const all = [...targets, { href: "/topics/netent", names: ["NetEnt", "Net Entertainment", "NetEnt / Net Entertainment"] }, { href: "/models/q", names: ["NetEnt3.8-27B"] }];
  const pages = [
    ["NetEnt NetEnt3.8-27B 上线，NetEnt 说"],
    ["Net Entertainment NetEnt3.8-27B 上线", "NetEnt 说 Evolution Code 和 Gates of Fortune Pro 更新，Gates of Fortune 和 Evolution 都在"],
    ["Bonanza Megaways55 和 Bonanza-Megaways-mini 不是 Playtechverse 里的 Playtech，SBTech K3.1 也不是。"],
  ];
  const lookup = prepareMentionLookup(all);
  for (const texts of pages) assert.deepEqual(show(linkMentions(texts, lookup(texts))), show(linkMentions(texts, all)), texts[0]);
  assert.deepEqual(show(linkMentions(pages[0], lookup(pages[0]))), ["NetEnt [NetEnt3.8-27B→/models/q] 上线，[NetEnt→/topics/netent] 说"]);
});
