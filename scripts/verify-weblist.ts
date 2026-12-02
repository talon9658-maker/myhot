// Checks the site pack's web lists with the same parser as collection.
//   node scripts/verify-weblist.ts [source-id ...]
//   node scripts/verify-weblist.ts --html saved-page.html source-id
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { assertSupportedConfig } from "@aihot/backend/sources/config-keys";
import type { SourceRow } from "@aihot/backend/sources/types";
import { fetchWebList, fromHtml } from "@aihot/backend/sources/web-list";

const { values, positionals } = parseArgs({ allowPositionals: true, options: { html: { type: "string" } } });
if (values.html && positionals.length !== 1) throw new Error("--html requires exactly one source id");
const { sources } = JSON.parse(readFileSync(new URL("../industry/sources.json", import.meta.url), "utf8")) as { sources: SourceRow[] };
const webLists = sources.filter(source => source.kind === "web_list");
const targets = positionals.length ? positionals.map(id => {
  const source = webLists.find(source => source.id === id);
  if (!source) throw new Error(`unknown web_list source: ${id}`);
  return source;
}) : webLists.filter(source => source.enabled !== false);
const html = values.html ? readFileSync(values.html, "utf8") : null;

for (const source of targets) {
  try {
    assertSupportedConfig(source.kind, source.config);
    const items = html === null
      ? await fetchWebList(source)
      : fromHtml(html, source.config.baseUrl ?? source.config.url, source);
    console.log(`${source.id} (${source.name}): ${items.length} 条`);
    for (const { title, url, publishedAt } of items.slice(0, 3)) {
      console.log(`  ${publishedAt?.toISOString() ?? "无日期"} ${title} · ${url}`);
    }
    if (items.length === 0) process.exitCode = 1;
  } catch (error) {
    console.error(`${source.id}: ${(error as Error).message}`);
    process.exitCode = 1;
  }
}
