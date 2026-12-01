// 复刻框架 fromHtml 的解析逻辑（packages/backend/src/sources/web-list.ts），
// 用缓存或现场抓取的页面验证 sources.json 里 web_list 的选择器能否提出正确条目。
// 用法：
//   node scripts/verify-weblist.ts                  # 跑 sources.json 里所有 web_list（含 enabled 的）
//   node scripts/verify-weblist.ts <id …>            # 指定信源
// 页面优先读 C:/Users/tongyuan/AppData/Local/Temp/ghot-html/<id>.html 缓存，没有就现场抓。
// 输出：每个信源提出多少条、前 3 条的标题/日期/链接。日期读取复刻 elementDate：
// 依次试 datetime、content、title 属性和文字，再试相对时间（"2天前"等）。
import { readFileSync } from "node:fs";
import * as cheerio from "cheerio";

const CACHE = "C:/Users/tongyuan/AppData/Local/Temp/ghot-html";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:132.0) Gecko/20100101 Firefox/132.0";
const ids = process.argv.slice(2);

const raw = JSON.parse(readFileSync("industry/sources.json", "utf8")) as {
  sources: Array<{ id: string; name: string; kind: string; enabled?: boolean; config: Record<string, unknown> }>;
};
const targets = raw.sources.filter((s) => s.kind === "web_list" && (ids.length ? ids.includes(s.id) : true));

/** 复刻 dates.ts 的宽松读法：ISO/年-月-日/月/日/英文月 都认；都取成 +08:00 的一天。够用即可，精确解析交给框架。 */
function looseDate(text: string | undefined | null): string | null {
  if (!text) return null;
  const t = text.trim();
  const iso = t.match(/\d{4}[/-]\d{1,2}[/-]\d{1,2}/);
  if (iso) return iso[0];
  const rel = t.match(/(\d+)\s*(小时前|分钟前|天前)/) ?? t.match(/\b(\d+)\s*(?:hours?|days?)\s+ago\b/i);
  if (rel) return `相对:${rel[1]}${rel[2]}`;
  return null;
}

function elementDate(el: cheerio.Cheerio<Element>, offset: string | undefined): string | null {
  // elementDate 读 datetime、content、title 属性，再读文字；再读相对时间
  for (const v of [el.attr("datetime"), el.attr("content"), el.attr("title"), el.text()]) {
    const d = looseDate(v);
    if (d) return d;
  }
  return null;
}

for (const s of targets) {
  const c = s.config;
  const url = String(c.url ?? "");
  const itemSel = (c.itemSelector as string) ?? null;
  const linkSel = (c.linkSelector as string) ?? null;
  const titleSel = (c.titleSelector as string) ?? null;
  const dateSel = (c.publishedAtSelector as string) ?? null;
  const allow = (c.allowUrlPrefixes as string[] | undefined) ?? [];

  process.stdout.write(`== ${s.id}  ${url}\n`);
  let html: string;
  let fromCache = false;
  try {
    html = readFileSync(`${CACHE}/${s.id}.html`, "utf8");
    fromCache = true;
  } catch {
    try {
      const res = await fetch(url, { headers: { "user-agent": UA, accept: "text/html" }, redirect: "follow" });
      if (!res.ok) {
        console.log(`   HTTP-${res.status}（${fromCache ? "缓存" : "现场"}）\n`);
        continue;
      }
      html = await res.text();
    } catch (e) {
      console.log(`   NET-ERR ${(e as Error).message?.slice(0, 90)}（无缓存也抓不到）\n`);
      continue;
    }
  }
  const $ = cheerio.load(html);
  const nodes = itemSel ? $(itemSel).get() : $("a[href]").get();
  const seen = new Set<string>();
  const out: Array<{ title: string; url: string; date: string | null }> = [];
  for (const node of nodes) {
    const el = $(node);
    const linkEl = linkSel ? (el.is(linkSel) ? el : el.find(linkSel).first()) : el.is("a") ? el : el.find("a[href]").first();
    const href = linkEl.attr("href");
    if (!href) continue;
    let u: URL;
    try {
      u = new URL(href, url);
    } catch {
      continue;
    }
    const target = u.toString().replace(/^http:\/\//, "https://");
    if (allow.length && !allow.some((p) => target.startsWith(p.replace(/^http:\/\//, "https://")))) continue;
    if (seen.has(u.toString())) continue;
    const tEl = titleSel ? (el.is(titleSel) ? el : el.find(titleSel).first()) : linkEl;
    const title = (tEl.text() || linkEl.attr("title") || "").replace(/\s+/g, " ").trim();
    if (!title || title.length < 6) continue;
    let date: string | null = null;
    if (dateSel) date = elementDate(el.find(dateSel).first(), undefined);
    seen.add(u.toString());
    out.push({ title, url: u.toString(), date });
  }
  const good = out.filter((o) => o.title.length >= 6);
  console.log(`   [${fromCache ? "缓存" : "现场"}] itemSelector=${itemSel ?? "(全部 a)"} → ${good.length} 条`);
  for (const o of good.slice(0, 3)) {
    console.log(`     ${o.date ? `[${o.date}] ` : "[无日期] "}${o.title.slice(0, 42)}  ←  ${o.url.slice(0, 58)}`);
  }
  if (good.length === 0) console.log("     （一条没提出：选择器没对上或页面 JS 渲染/反爬，看诊断）");
  console.log();
}
