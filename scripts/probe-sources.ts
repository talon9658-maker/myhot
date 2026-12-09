// 探测信源地址：检查 industry/sources.json 里每个信源的实际可达性和格式。
// 用法：
//   node scripts/probe-sources.ts [信源文件.json] [--concurrency 8] [--timeout-ms 20000]
// 默认读 industry/sources.json。逐个信源按 kind 判断：
//   rss        → 要能解析出 <item>/<entry>，并取最新一条的发布时间
//   json_list  → 要能解析出条目数组（按 itemsPath/jsonKey 取），并看 keys
//   web_list   → 只测列表页可达性（选择器要对着活的页面写，探测只报状态码）
//   x_search / mp_account / external → 跳过（要付费服务或推送，不探）
// 输出每个信源一行：verdict（OK / REACHABLE / NOT-RSS / NOT-JSON / BLOCKED / HTTP-n / NET-ERR）、
// 状态码、条目数、最新条目时间。改完 sources.json 跑一遍，不可用的去后台修或停掉。

import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

interface ProbeTarget {
  id: string;
  name: string;
  kind: string;
  url: string;
  itemsPath?: string;
  jsonKey?: string;
  enabled?: boolean;
}

interface ProbeResult extends ProbeTarget {
  verdict: string;
  status?: number;
  items?: number;
  newest?: string;
  detail?: string;
}

const SKIP_KINDS = new Set(["x_search", "mp_account", "external"]);

function looksRss(text: string): boolean {
  const t = text.toLowerCase();
  return t.includes("<rss") || t.includes("<feed") || t.startsWith("<?xml");
}

function rssSample(xml: string): { items: number; newest?: string } {
  const items = xml.match(/<(?:item|entry)[\s>]/gi);
  // 取倒数第一个日期（订阅通常是新的在前，RSS 旧的在前，两种都取最后出现的有效时间）
  const dates = [...xml.matchAll(/<(?:pubDate|published|updated|dc:date)>([^<]+)</gi)].map((m) => m[1].trim());
  const newest = dates.length ? dates[dates.length > 1 ? 0 : dates.length - 1].slice(0, 30) : undefined;
  return { items: items?.length ?? 0, newest: dates.length ? dates[0].slice(0, 30) : newest };
}

/** 沿点路径取数组，路径为空取整个响应体。 */
function getPath(data: unknown, path: string): unknown {
  let cur = data;
  for (const part of path.split(".")) {
    if (cur && typeof cur === "object") cur = (cur as Record<string, unknown>)[part];
    else return undefined;
  }
  return cur;
}

async function probe(t: ProbeTarget, timeoutMs: number, ua: string): Promise<ProbeResult> {
  const base: ProbeResult = { ...t, verdict: "SKIP" };
  if (SKIP_KINDS.has(t.kind)) {
    base.detail = "需要付费服务或外部推送，跳过探测";
    return base;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(t.url, {
      redirect: "follow",
      signal: controller.signal,
      headers: { "user-agent": ua, accept: t.kind === "json_list" ? "application/json" : "*/*" },
    });
    base.status = res.status;
    const body = await res.text();
    const ct = res.headers.get("content-type")?.split(";")[0] ?? "";

    if (t.kind === "rss") {
      if (res.status === 200 && (ct.includes("xml") || looksRss(body))) {
        const s = rssSample(body);
        if (s.items > 0) {
          base.verdict = "OK";
          base.items = s.items;
          base.newest = s.newest;
        } else {
          base.verdict = "NOT-RSS";
          base.detail = "解析不出条目，feed 可能已失效或地址不对";
        }
      } else if (res.status === 200 && ct.includes("html")) {
        base.verdict = "NOT-RSS";
        base.detail = "返回 HTML，feed 地址可能已变";
      } else if (res.status === 403 || res.status === 429) {
        base.verdict = "BLOCKED";
        base.detail = `HTTP ${res.status}`;
      } else {
        base.verdict = `HTTP-${res.status}`;
      }
    } else if (t.kind === "json_list") {
      if (res.status === 200 && (ct.includes("json") || body.trimStart().startsWith("{") || body.trimStart().startsWith("["))) {
        try {
          const j = JSON.parse(body);
          const items = t.itemsPath ? getPath(j, t.itemsPath) : t.jsonKey ? getPath(j, t.jsonKey) : j;
          if (Array.isArray(items) && items.length > 0) {
            base.verdict = "OK";
            base.items = items.length;
            const first = items[0];
            const keys = first && typeof first === "object" ? Object.keys(first).slice(0, 6).join(",") : "(非对象条目)";
            base.detail = `itemsPath=${t.itemsPath ?? t.jsonKey ?? "(根)"} keys: ${keys}`;
          } else {
            base.verdict = "NOT-JSON";
            const top = Array.isArray(j) ? `array(${j.length})` : Object.keys(j).slice(0, 6).join(",");
            base.detail = `按 ${t.itemsPath ?? t.jsonKey ?? "(根)"} 取不到非空数组；响应 keys: ${top}`;
          }
        } catch {
          base.verdict = "NOT-JSON";
          base.detail = "JSON 解析失败";
        }
      } else if (res.status === 403 || res.status === 429) {
        base.verdict = "BLOCKED";
        base.detail = `HTTP ${res.status}`;
      } else {
        base.verdict = `HTTP-${res.status}`;
        base.detail = ct || undefined;
      }
    } else {
      // web_list: reachability only; the selectors are written against the live page later
      if (res.status === 200) {
        base.verdict = "REACHABLE";
        base.detail = "列表页可达，需对着页面写 web_list 选择器";
      } else if (res.status === 403 || res.status === 429) {
        base.verdict = "BLOCKED";
        base.detail = `HTTP ${res.status}`;
      } else {
        base.verdict = `HTTP-${res.status}`;
      }
    }
  } catch (e) {
    base.verdict = "NET-ERR";
    const err = e as Error & { cause?: Error };
    base.detail =
      e instanceof Error && e.name === "AbortError"
        ? `timeout ${timeoutMs}ms`
        : [err?.message, err?.cause?.message ?? err?.cause?.code].filter(Boolean).join(" / ");
  } finally {
    clearTimeout(timer);
  }
  return base;
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      out: { type: "string" },
      concurrency: { type: "string", default: "8" },
      "timeout-ms": { type: "string", default: "20000" },
      ua: { type: "string" },
    },
  });
  const file = positionals[0] ?? "industry/sources.json";
  const raw = JSON.parse(readFileSync(file, "utf8"));
  const sources: Array<ProbeTarget & { config: Record<string, unknown> }> = raw.sources ?? raw;
  const concurrency = Number(values.concurrency ?? 8);
  const timeoutMs = Number(values["timeout-ms"] ?? 20000);
  const ua = values.ua ?? "Mozilla/5.0 (Windows NT 10.0; Win64; x64) GhotBot/1.0";

  const targets: ProbeTarget[] = sources.map((s) => ({
    id: s.id,
    name: s.name,
    kind: s.kind,
    url: String(s.config?.feedUrl ?? s.config?.url ?? s.config?.query ?? s.config?.wxid ?? "(无地址)"),
    itemsPath: (s.config?.itemsPath as string) ?? undefined,
    jsonKey: (s.config?.jsonKey as string) ?? undefined,
    enabled: s.enabled,
  }));

  const queue = [...targets];
  const results: ProbeResult[] = [];
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      for (;;) {
        const c = queue.shift();
        if (!c) return;
        const r = await probe(c, timeoutMs, ua);
        results.push(r);
        console.log(
          `${r.name.padEnd(24).slice(0, 24)}  ${r.verdict.padEnd(12)} ` +
            `${(r.status ? String(r.status).padStart(3) : "   ").slice(0, 3)}  ${r.url.slice(0, 60)}  ` +
            `${r.items ? `items=${r.items} ` : ""}${r.newest ?? ""}${r.detail ? `  ${r.detail}` : ""}`,
        );
      }
    }),
  );

  if (values.out) {
    writeFileSync(values.out, JSON.stringify(results, null, 2));
    console.log(`\n报告已写入 ${values.out}`);
  }
  const bad = results.filter((r) => !["OK", "REACHABLE", "SKIP"].includes(r.verdict));
  console.log(`\n共 ${results.length} 个，OK ${results.filter((r) => r.verdict === "OK").length}，` +
    `可达(web_list 需写选择器) ${results.filter((r) => r.verdict === "REACHABLE").length}，` +
    `跳过 ${results.filter((r) => r.verdict === "SKIP").length}，不可用 ${bad.length}：`);
  for (const r of bad) console.log(`  - ${r.id}（${r.name}）: ${r.verdict}${r.detail ? `（${r.detail}）` : ""}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
