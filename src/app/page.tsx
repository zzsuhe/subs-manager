import Link from "next/link";
import DeleteButton from "@/components/DeleteButton";
import service from "@/service";
import {
  CYCLE_LABELS,
  daysUntilRenewal,
  monthlyEquivalent,
} from "@/lib/utils";

// 每次请求都读最新数据，不做静态预渲染（构建时也不连数据库）
export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Next.js 在构建时会导入每个路由模块（没有运行时环境），
  // 因此 service.load() 只能在请求内调用；它自带缓存，按请求调用是安全的。
  const { db } = service.load();
  const subs = await db.client.orm.public.Subscription
    .orderBy((s) => s.nextRenewalDate.asc())
    .all();

  const totalMonthly = subs.reduce(
    (sum, s) => sum + monthlyEquivalent(Number(s.price), s.cycle),
    0,
  );

  return (
    <>
      <section className="summary">
        <div className="summary-card">
          <div className="label">订阅总数</div>
          <div className="value">{subs.length}</div>
        </div>
        <div className="summary-card">
          <div className="label">本月预计支出（按周期折算月均）</div>
          <div className="value">{totalMonthly.toFixed(2)}</div>
          <div className="summary-note">
            年付 ÷12、周付 ×52÷12 折算；一次性订阅不计入；不同币种简单相加，仅供参考。
          </div>
        </div>
      </section>

      {subs.length === 0 ? (
        <div className="empty">
          还没有订阅。<Link href="/subscriptions/new">添加第一个订阅</Link>
        </div>
      ) : (
        <div className="sub-list">
          {subs.map((s) => {
            const days = daysUntilRenewal(s.nextRenewalDate);
            const overdue = days < 0;
            const dueSoon = !overdue && days <= s.reminderDays;
            return (
              <article
                key={s.id}
                className={`sub-item${overdue ? " is-overdue" : ""}${dueSoon ? " is-due-soon" : ""}`}
              >
                <div className="sub-main">
                  <div className="name">{s.name}</div>
                  <div className="meta">
                    {s.provider ? `${s.provider} · ` : ""}
                    {CYCLE_LABELS[s.cycle]}
                    {s.category ? ` · ${s.category}` : ""}
                    {" · "}下次续费{" "}
                    {s.nextRenewalDate.toISOString().slice(0, 10)}
                  </div>
                  {s.notes ? <div className="meta">{s.notes}</div> : null}
                </div>
                <div className="sub-side">
                  <div className="price">
                    {s.currency} {Number(s.price).toFixed(2)}
                  </div>
                  {overdue ? (
                    <span className="badge badge-danger">
                      已过期 {Math.abs(days)} 天
                    </span>
                  ) : dueSoon ? (
                    <span className="badge badge-warn">
                      {days === 0 ? "今天续费" : `${days} 天后续费`}
                    </span>
                  ) : (
                    <span className="badge">{days} 天后续费</span>
                  )}
                </div>
                <div className="row-actions">
                  <Link
                    href={`/subscriptions/${s.id}/edit`}
                    className="btn"
                  >
                    编辑
                  </Link>
                  <DeleteButton id={s.id} name={s.name} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
