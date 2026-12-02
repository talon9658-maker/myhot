import { SITE } from "@aihot/site";
import type { Route } from "./+types/publications";
import type { AdminPublications } from "@aihot/contracts/admin";
import { adminGet } from "../../lib/admin.server";
import { num } from "../../features/admin/format";
import { Badge, ButtonLink, Card, DataTable, Pager, Stat, Time } from "../../features/admin/ui";
import { Link } from "../../lib/link";

export async function loader({ request }: Route.LoaderArgs) {
  const page = new URL(request.url).searchParams.get("page") ?? "1";
  return adminGet<AdminPublications>(request, `/api/admin/publications?${new URLSearchParams({ page })}`);
}

export const meta: Route.MetaFunction = () => [{ title: `发布明细 · ${SITE.name} 后台` }];

const state = (r: AdminPublications["rows"][number], floor: number) => {
  if (!r.released) return { label: "待发布", tone: "muted" as const };
  if (r.selected) return { label: "精选", tone: "accent" as const };
  if (!r.eligible) return { label: "不可入池", tone: "warn" as const };
  if (r.score == null) return { label: "未评分", tone: "muted" as const };
  if (r.score < floor) return { label: "低于门槛", tone: "warn" as const };
  return { label: "可见", tone: "ok" as const };
};

export default function Publications({ loaderData: r }: Route.ComponentProps) {
  const c = r.counts;
  return (
    <Card
      title="发布明细"
      right={<Link to="/admin/runs">运行</Link>}
      pad={false}
      scrollable
      fill
    >
      <div className="grid grid-cols-2 gap-3 border-b border-line p-3 lg:grid-cols-4 xl:grid-cols-8">
        <Stat label="公开范围" value={num(c.total)} hint="包含待发布与不可入池的报道" />
        <Stat label="读者可见" value={num(c.visible)} hint="当前可在全部动态中浏览" tone={c.visible ? "ok" : "warn"} />
        <Stat label="精选" value={num(c.selected)} hint="首页时间轴展示" />
        <Stat label="待发布" value={num(c.unreleased)} hint="尚未对读者开放" />
        <Stat label="不可入池" value={num(c.ineligible)} tone={c.ineligible ? "warn" : undefined} hint="正文未确认或信源限制，不进全部动态" />
        <Stat label="低于门槛" value={num(c.belowFloor)} tone={c.belowFloor ? "warn" : undefined} hint={`有分但 < ${c.browseFloor}`} />
        <Stat label="未评分" value={num(c.noScore)} hint="模型没给分，保留可见" />
        <Stat label="浏览门槛" value={c.browseFloor} hint="全部动态的分数下限（industry/selection.ts）" />
      </div>
      <p className="border-b border-line px-4 py-2.5 text-ui-label text-ink-3">
        「全部动态」展示已发布、可入池且达到浏览门槛的报道，未评分的可入池报道也会展示。点开报道可查看处理链路。
      </p>
      <DataTable
        dense
        rows={r.rows}
        rowKey={(x) => x.id}
        empty="还没有公开的报道"
        columns={[
          { key: "t", label: "报道", render: (x) => (
            <Link to={`/admin/content/${x.id}`} className="text-accent">{x.title || x.id}</Link>
          ) },
          { key: "src", label: "信源", render: (x) => <span className="whitespace-nowrap">{x.source}</span> },
          { key: "st", label: "状态", render: (x) => { const s = state(x, c.browseFloor); return <Badge tone={s.tone}>{s.label}</Badge>; } },
          { key: "sc", label: "分数", align: "right", render: (x) => x.score ?? "—" },
          { key: "seat", label: "座位", align: "right", render: (x) => (x.released && x.seat ? "首条" : "—") },
          { key: "at", label: "时间线", render: (x) => <Time at={x.timeline_at} /> },
          { key: "go", label: "", render: (x) => <ButtonLink to={`/admin/content/${x.id}`} size="sm" tone="secondary">链路</ButtonLink> },
        ]}
      />
      <Pager page={r.page} hasMore={r.page < r.pageCount} pages={r.pageCount} />
    </Card>
  );
}
