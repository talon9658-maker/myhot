// Topic pages: which articles a topic takes, and their counts.
// Written before the code, from the ways it can go wrong:
// - a company topic takes an article about another company that only mentions it (several subjects,
//   its name nowhere in the title), or drops one about it whose title names it in English, in another
//   case, next to Chinese text, or only by a product (it is the article's only subject);
// - a Latin name matches inside another word ("Metadata" is not a company); a headline naming a company
//   that is not a subject of the article gets in;
// - a technical-direction topic stops taking its tags;
// - withdrawn or not yet released articles appear in a list or a count;
// - an article or story page names a topic its reports do not belong to;
// - an article page cannot tell which of its tags are a topic's own, so they link to filtered lists;
// - a topic without content has no page, or an unknown slug or a page past the end has one.
import { fact, mediaSource as MEDIA, officialSource as OFFICIAL, report, story, topicTag as T } from "./topic-fixtures.ts";
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { closeDb, sql } from "@aihot/backend/db";
import { stopBoss } from "@aihot/backend/jobs/queue";
import { TOPICS, loadTopicPage, listTopicSummaries, topicsOfStory } from "@aihot/backend/publication/topics";
import { buildApp } from "../apps/api/src/app.ts";

const app = await buildApp();

before(async () => {
  await sql`INSERT INTO sources (id, name, kind, tier, participation_mode, next_fetch_at) VALUES
    (${OFFICIAL}, 'Official', 'rss', 'T1', 'editorial', '2100-01-01'),
    (${MEDIA}, 'Media', 'rss', 'T2', 'editorial', '2100-01-01')`;
});
after(async () => {
  await app.close();
  await stopBoss();
  await closeDb();
});

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000);
const ids = (items: Array<{ id: string }>) => items.map((i) => i.id);
const page = async (slug: string, p = 1) => {
  const data = await loadTopicPage(slug, p, new Date());
  assert.ok(data, `${slug} page ${p}`);
  return data;
};
/** Every article of a topic, over all its pages. */
async function members(slug: string): Promise<string[]> {
  const first = await page(slug);
  const out = ids(first.items);
  for (let p = 2; p <= first.pageCount; p++) out.push(...ids((await page(slug, p)).items));
  return out;
}

test("a company topic takes the articles about it, not the ones that only mention it", async () => {
  const about = await report({ at: hoursAgo(30), title: `Pragmatic Play 新 slot《Gates of Fortune》上线 ${T}`, subjects: ["pragmatic"] });
  const product = await report({ at: hoursAgo(31), title: `NetEnt 百人群游戏《Crazy Time Ultimate》更新 ${T}`, subjects: ["netent"] });
  const english = await report({ at: hoursAgo(32), title: `New Drop ${T}`, originalTitle: `Pragmatic Play launches a new slot ${T}`, subjects: ["pragmatic", "evolution"] });
  const subpoena = await report({ at: hoursAgo(33), title: `加州检察长向 Evolution 发出传票 ${T}`, subjects: ["evolution", "microgaming"] });
  const lowerCase = await report({ at: hoursAgo(34), title: `evolution 公布新的合规框架 ${T}`, subjects: ["evolution"] });
  const pact = await report({ at: hoursAgo(35), title: `二十余家游戏公司签署安全协议 ${T}`, subjects: ["evolution", "playtech"] });
  const metadata = await report({ at: hoursAgo(36), title: `Metadata 标准发布，Evolution 与 NetEnt 参与 ${T}`, subjects: ["igt", "evolution"] });
  const adjacent = await report({ at: hoursAgo(37), title: `发布 IGT 的新游戏 ${T}`, subjects: ["igt", "evolution"] });
  const headline = await report({ at: hoursAgo(38), title: `Playtech 被一篇盘点提到 ${T}`, subjects: ["playtech"] });
  const agent = await report({ at: hoursAgo(39), title: `新机制发布 ${T}`, tags: ["slot 机制"] });

  const pragmatic = await members("pragmatic");
  for (const id of [about, english]) assert.ok(pragmatic.includes(id), "about Pragmatic Play");
  for (const id of [subpoena, lowerCase, pact, metadata, headline]) assert.ok(!pragmatic.includes(id), "only mentions Pragmatic Play");
  const evolution = await members("evolution");
  for (const id of [subpoena, lowerCase, metadata]) assert.ok(evolution.includes(id), "about Evolution");
  for (const id of [english, pact]) assert.ok(!evolution.includes(id), "only mentions Evolution");
  const igt = await members("igt");
  assert.ok(igt.includes(adjacent), "IGT next to Chinese text");
  assert.ok(!igt.includes(metadata), "its name is nowhere in the title");
  const netent = await members("netent");
  assert.ok(netent.includes(product), "about NetEnt");
  assert.ok((await members("slots")).includes(agent), "a technical direction takes its tag");

  // The article page names the topics it belongs to.
  const topicsOf = async (id: string) => {
    const res = await app.inject({ method: "GET", url: `/api/site/items/${id}` });
    return (JSON.parse(res.body) as { topics: Array<{ slug: string }> }).topics.map((t) => t.slug);
  };
  assert.deepEqual(await topicsOf(about), ["pragmatic", "new-releases"]);
  assert.deepEqual(await topicsOf(subpoena), ["evolution", "new-releases"]);
  assert.deepEqual(await topicsOf(pact), ["new-releases"]);
  assert.deepEqual(await topicsOf(agent), ["slots", "new-releases"]);
});

test("an article page says which of its tags are a topic's own", async () => {
  // A direction's or a form's tags, and the tag cards show for a company (its subject tag is never shown).
  const id = await report({ at: hoursAgo(3), title: `Pragmatic Play 新 slot 上线 ${T}`, subjects: ["pragmatic"], tags: ["slot 机制", "政策/监管", "促销"] });
  const res = await app.inject({ method: "GET", url: `/api/site/items/${id}` });
  const body = JSON.parse(res.body) as { tags: string[]; tagTopics: Record<string, string>; topics: Array<{ slug: string }> };
  assert.deepEqual(body.tags, ["新游发布", "slot 机制", "政策/监管", "促销", "Pragmatic Play"]);
  assert.deepEqual(body.tagTopics, { "新游发布": "new-releases", "slot 机制": "slots", "政策/监管": "policy", "Pragmatic Play": "pragmatic" });
  // The company its title does not name is a topic of the tag, not of the article.
  assert.deepEqual(body.topics.map((t) => t.slug), ["pragmatic", "slots", "policy", "new-releases"]);
});

test("renaming a company topic keeps its old full name usable for search", async () => {
  const id = await report({ at: hoursAgo(2), title: `SBTech 新平台上线 ${T}`, subjects: ['sbtech'], selected: false });
  for (const query of ['SBTech / 泰雅科技', '泰雅科技 / SBTech']) {
    const res = await app.inject({ method: 'GET', url: `/api/site/pool?q=${encodeURIComponent(query)}` });
    assert.equal(res.statusCode, 200);
    assert.ok(ids(JSON.parse(res.body).items).includes(id), 'full company names must still find subject-tagged reports');
  }
});

test("a story page names the topics of its reports", async () => {
  const launch = await story(`百人群游戏 V2 发布 ${T}`);
  await report({ source: OFFICIAL, at: hoursAgo(26), title: `百人群游戏 V2 发布 ${T}`, tags: ["slot 机制"], fact: await fact(launch.id, "发布 V2") });
  assert.deepEqual(await topicsOfStory(launch.id), [{ slug: "slots", name: "老虎机机制" }, { slug: "new-releases", name: "新游发布" }]);
});

test("withdrawn articles stay out of lists and counts", async () => {
  const kept = await report({ at: hoursAgo(5), title: `SBTech 发布新平台 ${T}`, subjects: ["sbtech"] });
  const withdrawn = await report({ at: hoursAgo(4), title: `SBTech 撤回的消息 ${T}`, subjects: ["sbtech"] });
  await sql`UPDATE publications SET visibility = 'withdrawn' WHERE article_id = ${withdrawn}`;

  const data = await page("sbtech");
  assert.deepEqual(ids(data.items), [kept]);
  assert.equal(data.topic.total, 1);
  const summary = (await listTopicSummaries()).topics.find((t) => t.slug === "sbtech")!;
  assert.equal(summary.latest?.title, `SBTech 发布新平台 ${T}`, "the index shows the newest public article");
});

test("every topic has a page; unknown topics and pages past the end have none", async () => {
  const empty = await page("relax");
  assert.equal(empty.topic.indexable, false, "a topic without content is not indexed");
  assert.deepEqual(empty.items, []);
  assert.equal(await loadTopicPage("not-a-topic", 1, new Date()), null);
  assert.equal(await loadTopicPage("relax", 2, new Date()), null);
  const index = await app.inject({ method: "GET", url: "/api/site/topics" });
  const body = JSON.parse(index.body) as { groups: Array<{ key: string }>; topics: Array<{ slug: string }> };
  assert.deepEqual(body.groups.map((g) => g.key), ["company", "field", "genre"]);
  assert.deepEqual(body.topics.map((t) => t.slug).sort(), TOPICS.map((t) => t.slug).sort(), "the index lists every topic");
});
