// Topic pages: which articles a topic takes, and their counts.
// Written before the code, from the ways it can go wrong:
// - a company topic takes an article about another company that only mentions it (several subjects,
//   its name nowhere in the title), or drops one about it whose title names it in English, in another
//   case, next to Chinese text, or only by a product (it is the article's only subject);
// - a Latin name matches inside another word ("Metadata" is not Meta); a headline naming a company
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
  const about = await report({ at: hoursAgo(30), title: `Switch 推出更新 ${T}`, subjects: ["nintendo"] });
  const product = await report({ at: hoursAgo(31), title: `新作上线 ${T}`, subjects: ["nintendo"] });
  const english = await report({ at: hoursAgo(32), title: `新新品发布 ${T}`, originalTitle: `Nintendo launches a game ${T}`, subjects: ["nintendo", "ubisoft"] });
  const subpoena = await report({ at: hoursAgo(33), title: `加州检察长向 Ubisoft 发出传票 ${T}`, subjects: ["ubisoft", "nintendo", "capcom"] });
  const lowerCase = await report({ at: hoursAgo(34), title: `ubisoft 公布新的安全框架 ${T}`, subjects: ["ubisoft", "nintendo"] });
  const pact = await report({ at: hoursAgo(35), title: `二十余家科技公司签署安全协议 ${T}`, subjects: ["ubisoft", "nintendo", "sony"] });
  const metadata = await report({ at: hoursAgo(36), title: `Metadata 标准发布，Ubisoft 参与 ${T}`, subjects: ["meta", "ubisoft"] });
  const adjacent = await report({ at: hoursAgo(37), title: `发布Meta的新模型 ${T}`, subjects: ["meta", "ubisoft"] });
  const headline = await report({ at: hoursAgo(38), title: `Nintendo 被一篇盘点提到 ${T}`, subjects: ["sony"] });
  const agent = await report({ at: hoursAgo(39), title: `智能体框架发布 ${T}`, tags: ["电竞"] });

  const nintendo = await members("nintendo");
  for (const id of [about, product, english]) assert.ok(nintendo.includes(id), "about Nintendo");
  for (const id of [subpoena, lowerCase, pact, headline]) assert.ok(!nintendo.includes(id), "only mentions Nintendo");
  const ubisoft = await members("ubisoft");
  for (const id of [subpoena, lowerCase, metadata]) assert.ok(ubisoft.includes(id), "about Ubisoft");
  for (const id of [english, pact]) assert.ok(!ubisoft.includes(id), "only mentions Ubisoft");
  const meta = await members("meta");
  assert.ok(meta.includes(adjacent), "Meta next to Chinese text");
  assert.ok(!meta.includes(metadata), "Metadata is not Meta");
  assert.ok((await members("esports")).includes(agent), "a technical direction takes its tag");

  // The article page names the topics it belongs to.
  const topicsOf = async (id: string) => {
    const res = await app.inject({ method: "GET", url: `/api/site/items/${id}` });
    return (JSON.parse(res.body) as { topics: Array<{ slug: string }> }).topics.map((t) => t.slug);
  };
  assert.deepEqual(await topicsOf(about), ["nintendo", "new-releases"]);
  assert.deepEqual(await topicsOf(subpoena), ["ubisoft", "new-releases"]);
  assert.deepEqual(await topicsOf(pact), ["new-releases"]);
  assert.deepEqual(await topicsOf(agent), ["esports", "new-releases"]);
});

test("an article page says which of its tags are a topic's own", async () => {
  // A direction's or a form's tags, and the tag cards show for a company (its subject tag is never shown).
  const id = await report({ at: hoursAgo(3), title: `任天堂公布电竞计划 ${T}`, subjects: ["nintendo", "ubisoft"], tags: ["电竞", "独立游戏", "任天堂", "育碧", "SLG"] });
  const res = await app.inject({ method: "GET", url: `/api/site/items/${id}` });
  const body = JSON.parse(res.body) as { tags: string[]; tagTopics: Record<string, string>; topics: Array<{ slug: string }> };
  assert.deepEqual(body.tags, ["新品发布", "电竞", "独立游戏", "任天堂", "育碧", "SLG"]);
  assert.deepEqual(body.tagTopics, { "新品发布": "new-releases", 电竞: "esports", "独立游戏": "indie", 任天堂: "nintendo", 育碧: "ubisoft" });
  // The company its title does not name is a topic of the tag, not of the article.
  assert.deepEqual(body.topics.map((t) => t.slug), ["nintendo", "esports", "indie", "new-releases"]);
});

test("a company's full topic name and configured alias both find subject-tagged reports", async () => {
  const id = await report({at: hoursAgo(2), title: `商店规则更新 ${T}`, subjects: ['valve'], selected: false});
  for (const query of ['Valve / Steam', 'V社']) {
    const res = await app.inject({method: 'GET', url: `/api/site/pool?q=${encodeURIComponent(query)}`});
    assert.equal(res.statusCode, 200);
    assert.ok(ids(JSON.parse(res.body).items).includes(id), `${query} finds the subject without appearing in the text`);
  }
});

test("a story page names the topics of its reports", async () => {
  const launch = await story(`智能体框架 V2 发布 ${T}`);
  await report({ source: OFFICIAL, at: hoursAgo(26), title: `智能体框架 V2 发布 ${T}`, tags: ["电竞"], fact: await fact(launch.id, "发布 V2") });
  assert.deepEqual(await topicsOfStory(launch.id), [{ slug: "esports", name: "电竞" }, { slug: "new-releases", name: "新品发布" }]);
});

test("withdrawn articles stay out of lists and counts", async () => {
  const kept = await report({ at: hoursAgo(5), title: `Valve 发布新游戏 ${T}`, subjects: ["valve"] });
  const withdrawn = await report({ at: hoursAgo(4), title: `Valve 撤回的消息 ${T}`, subjects: ["valve"] });
  await sql`UPDATE publications SET visibility = 'withdrawn' WHERE article_id = ${withdrawn}`;

  const data = await page("valve");
  assert.deepEqual(ids(data.items), [kept]);
  assert.equal(data.topic.total, 1);
  const summary = (await listTopicSummaries()).topics.find((t) => t.slug === "valve")!;
  assert.equal(summary.latest?.title, `Valve 发布新游戏 ${T}`, "the index shows the newest public article");
});

test("every topic has a page; unknown topics and pages past the end have none", async () => {
  const empty = await page("nexon");
  assert.equal(empty.topic.indexable, false, "a topic without content is not indexed");
  assert.deepEqual(empty.items, []);
  assert.equal(await loadTopicPage("not-a-topic", 1, new Date()), null);
  assert.equal(await loadTopicPage("nexon", 2, new Date()), null);
  const index = await app.inject({ method: "GET", url: "/api/site/topics" });
  const body = JSON.parse(index.body) as { groups: Array<{ key: string }>; topics: Array<{ slug: string }> };
  assert.deepEqual(body.groups.map((g) => g.key), ["company", "field", "genre"]);
  assert.deepEqual(body.topics.map((t) => t.slug).sort(), TOPICS.map((t) => t.slug).sort(), "the index lists every topic");
});
