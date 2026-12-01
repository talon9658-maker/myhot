// 给被反爬挡住、原本走 Jina 的源找免费 RSS 替代。逐个探候选 feed，能解析出条目且带最新时间的算可用。
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:132.0) Gecko/20100101 Firefox/132.0";
const cands = [
  ["IGN", "https://feeds.content.partners.spotify.com/shows/ign-podcast"],
  ["IGN(alt)", "https://www.ign.com/rss.xml"],
  ["Kotaku", "https://kotaku.com/rss"],
  ["Kotaku(alt)", "https://kotaku.com/feed"],
  ["PocketGamer", "https://www.pocketgamer.com/rss/news"],
  ["PocketGamer(alt)", "https://www.pocketgamer.biz/rss.xml"],
  ["Polygon", "https://www.polygon.com/rss/index.xml"],
  ["Destructoid", "https://www.destructoid.com/rss.xml"],
  ["DualShockers", "https://www.dualshockers.com/feed"],
  ["DualShockers(alt)", "https://www.dualshockers.com/feed/"],
  ["GameSpot", "https://www.gamespot.com/feeds/rss/news"],
  ["CBR", "https://www.cbr.com/feed"],
  ["CBR Gaming", "https://www.cbr.com/gaming/feed/"],
  ["VentureBeat", "https://venturebeat.com/feed/"],
  ["PCGamesN", "https://www.pcgamesn.com/feed"],
  ["4Gamer", "https://www.4gamer.net/rss/"],
  ["Newzoo", "https://newzoo.com/feed"],
  ["SensorTower", "https://sensortower.com/feed"],
  ["AppMagic", "https://appmagic.rocks/blog/feed"],
  ["a16z", "https://a16z.com/feed/"],
  ["GameDev", "https://gamedeveloper.com/rss.xml"],
  ["Epic", "https://www.epicgames.com/site/en-US/press/rss.xml"],
  ["Nintendo IR", "https://www.nintendo.co.jp/rss/news.xml"],
  ["Nexon IR", "https://ir.nexon.co.jp/rss/news"],
  ["Ubisoft", "https://news.ubisoft.com/rss/en-US/news"],
  ["EA", "https://news.ea.com/rss"],
  ["Take2", "https://www.take2games.com/ir/pressreleases/rss"],
  ["SquareEnix", "https://www.square-enix.com/rss/news.xml"],
  ["BandaiNamco", "https://www.bandainamcoent.com/rss/news.xml"],
];

function looksRss(t) { t = t.toLowerCase(); return t.includes("<rss") || t.includes("<feed") || t.startsWith("<?xml"); }
function sample(xml) {
  const items = (xml.match(/<(?:item|entry)[\s>]/gi) || []).length;
  const m = xml.match(/<(?:pubDate|published|updated|dc:date)>([^<]+)</i);
  return { items, newest: m?.[1]?.trim().slice(0, 25) };
}

for (const [name, url] of cands) {
  try {
    const r = await fetch(url, { headers: { "user-agent": UA, accept: "application/rss+xml, application/xml" }, redirect: "follow", signal: AbortSignal.timeout(18000) });
    const ct = r.headers.get("content-type") || "";
    const body = await r.text();
    if (r.status === 200 && (ct.includes("xml") || looksRss(body))) {
      const s = sample(body);
      console.log(`OK   ${name.padEnd(14)} items=${s.items} newest=${s.newest ?? "?"}  ${url}`);
    } else if (r.status === 403 || r.status === 429) {
      console.log(`BLK  ${name.padEnd(14)} HTTP-${r.status}  ${url}`);
    } else {
      console.log(`MISS ${name.padEnd(14)} HTTP-${r.status} ct=${ct.split(";")[0].slice(0, 20)}  ${url}`);
    }
  } catch (e) {
    console.log(`ERR  ${name.padEnd(14)} ${e.name === "TimeoutError" ? "timeout" : "net"}  ${url}`);
  }
}
