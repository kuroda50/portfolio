import { count, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { ScanButton } from "@/components/admin/scan-button";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/date";
import {
  contactMessages,
  db,
  proposals,
  repoSnapshots,
  works,
} from "@/lib/db";

async function countWhere(query: Promise<Array<{ value: number }>>) {
  const [row] = await query;
  return row?.value ?? 0;
}

export default async function AdminDashboardPage() {
  await requireAdmin();
  const [pendingProposals, publishedWorks, totalWorks, unreadMessages, lastScan] =
    await Promise.all([
      countWhere(
        db
          .select({ value: count() })
          .from(proposals)
          .where(eq(proposals.status, "pending")),
      ),
      countWhere(
        db
          .select({ value: count() })
          .from(works)
          .where(eq(works.published, true)),
      ),
      countWhere(db.select({ value: count() }).from(works)),
      countWhere(
        db
          .select({ value: count() })
          .from(contactMessages)
          .where(eq(contactMessages.read, false)),
      ),
      db
        .select()
        .from(repoSnapshots)
        .orderBy(desc(repoSnapshots.lastScannedAt))
        .limit(1),
    ]);

  const stats = [
    {
      label: "未処理の提案",
      value: pendingProposals,
      href: "/admin/proposals",
    },
    {
      label: "公開中の作品",
      value: `${publishedWorks} / ${totalWorks}`,
      href: "/admin/works",
    },
    { label: "未読メッセージ", value: unreadMessages, href: "/admin/messages" },
  ];

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-bold">ダッシュボード</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-xl border border-border bg-card p-5 transition hover:border-accent"
          >
            <p className="text-sm text-muted">{stat.label}</p>
            <p className="mt-1 text-3xl font-bold">{stat.value}</p>
          </Link>
        ))}
      </div>
      <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg font-semibold">GitHub スキャン</h2>
        <p className="text-sm text-muted">
          GitHub リポジトリの新規作成・更新を確認し、作品の追加・更新提案を生成します。毎日自動実行されますが、ここから手動でも実行できます。
        </p>
        {lastScan[0] && (
          <p className="text-xs text-muted">
            最終スキャン: {formatDateTime(lastScan[0].lastScannedAt)}
          </p>
        )}
        <ScanButton />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">クイックリンク</h2>
        <div className="flex flex-wrap gap-2">
          {[
            { href: "/admin/works/new", label: "+ 作品を追加" },
            { href: "/admin/updates/new", label: "+ 近況を投稿" },
            { href: "/admin/profile", label: "プロフィール編集" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg border border-border px-4 py-2 text-sm transition hover:border-accent hover:text-accent"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
