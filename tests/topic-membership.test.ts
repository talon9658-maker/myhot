// Failure cases: a single-topic count disagrees with the membership list; a null company pattern
// still depends on titles; a title match bypasses required tags; one subject differs from several;
// an original-title or case-insensitive match is lost; a company name matches inside another word;
// non-selected, withdrawn and unreleased reports change the selected list or pool count incorrectly.
import { tag } from "./setup.ts";
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { closeDb, sql } from "@aihot/backend/db";
import { normalizeTags } from "@aihot/backend/editorial/vocabulary";
import { findTopic, loadTopicPage, topicMembership } from "@aihot/backend/publication/topics";

after(closeDb);

test("topic lists and pool counts share the exact membership predicate", async () => {
  const prefix = `membership-${tag()}`;
  const at = new Date("2026-01-01T00:00:00Z");
  const now = new Date(+at + 1000);
  const cases = [
    { title: "", original: null, tags: ["电竞"], topics: ["esports"] },
    { title: "引擎加入生成式工具", original: null, tags: normalizeTags(["技术/引擎", "AI生成"]), topics: ["ai-games"] },
    { title: "生成式资产进入游戏生产", original: null, tags: ["技术/引擎", "AI 生成"], topics: ["ai-games"] },
    { title: "本批进口网络游戏审批信息", original: null, tags: normalizeTags(["版号"]), topics: ["license-and-minors"] },
    { title: "发布未成年人保护政策", original: null, tags: normalizeTags(["监管", "未成年人保护"]), topics: ["license-and-minors"] },
    { title: "Nintendo esports", original: null, tags: [], topics: [] },
    { title: "", original: null, tags: ["entity:nintendo"], topics: ["nintendo"] },
    { title: "Unrelated", original: null, tags: ["entity:nintendo", "entity:sony"], topics: [] },
    { title: "Unrelated", original: "NINTENDO launches a game", tags: ["entity:nintendo", "entity:sony"], topics: ["nintendo"] },
    { title: "Metadata", original: null, tags: ["entity:meta", "entity:sony"], topics: [] },
    { title: "发布Meta的新模型", original: null, tags: ["entity:meta", "entity:sony"], topics: ["meta"] },
    { title: "Unselected", original: null, tags: ["电竞", "entity:nintendo"], topics: ["esports", "nintendo"], selected: false },
    { title: "Withdrawn", original: null, tags: ["电竞", "entity:nintendo"], topics: ["esports", "nintendo"], visibility: "withdrawn" },
    { title: "Future", original: null, tags: ["电竞", "entity:nintendo"], topics: ["esports", "nintendo"], future: true },
  ];
  await sql`INSERT INTO sources (id, name, kind, tier) VALUES (${prefix}, ${prefix}, 'rss', 'T1')`;
  for (const [i, row] of cases.entries()) {
    const id = `${prefix}-${i}`;
    await sql`INSERT INTO articles (id, source_id, identity_key, url, title, discovered_at, timeline_at)
      VALUES (${id}, ${prefix}, ${id}, ${`https://example.org/${id}`}, ${row.title}, ${at}, ${at})`;
    await sql`INSERT INTO publications (article_id, source_id, title, original_title, url, discovered_at, timeline_at,
      sort_at, visible_after, selected, eligible, visibility, channel, tags)
      VALUES (${id}, ${prefix}, ${row.title}, ${row.original}, ${`https://example.org/${id}`}, ${at}, ${at},
        ${at}, ${row.future ? new Date(+now + 1) : at}, ${row.selected ?? true}, true, ${row.visibility ?? "public"}, 'news', ${row.tags})`;
  }
  const topics = ["nintendo", "meta", "esports", "ai-games", "license-and-minors"].map(slug => findTopic(slug)!);
  const membership = new Map((await sql<{ id: string; topics: string[] }[]>`
    SELECT p.article_id AS id, ${topicMembership(topics)} AS topics FROM publications p WHERE p.source_id = ${prefix}`)
    .map(row => [row.id, row.topics]));
  for (const [i, row] of cases.entries()) assert.deepEqual(new Set(membership.get(`${prefix}-${i}`)), new Set(row.topics));
  for (const topic of topics) {
    const page = await loadTopicPage(topic.slug, 1, now);
    assert.ok(page);
    const visible = cases.map((row, i) => ({ ...row, id: `${prefix}-${i}` }))
      .filter(row => row.topics.includes(topic.slug) && !row.visibility && !row.future);
    assert.equal(page.topic.poolTotal, visible.length, `${topic.slug} pool`);
    assert.deepEqual(page.items.map(row => row.id).sort(), visible.filter(row => row.selected !== false).map(row => row.id).sort(), `${topic.slug} selected`);
  }
});
