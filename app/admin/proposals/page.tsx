import { desc } from "drizzle-orm";
import Link from "next/link";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteProposal } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/date";
import { db, proposals, type Proposal } from "@/lib/db";

const typeLabels: Record<Proposal["type"], string> = {
  new_work: "新しい作品",
  work_update: "説明文の更新",
  news: "近況",
};

const statusLabels: Record<Proposal["status"], { label: string; cls: string }> =
  {
    pending: { label: "未処理", cls: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
    approved: { label: "承認済み", cls: "bg-accent/10 text-accent" },
    rejected: { label: "却下", cls: "bg-border text-muted" },
  };

export default async function AdminProposalsPage() {
  await requireAdmin();
  const allProposals = await db
    .select()
    .from(proposals)
    .orderBy(desc(proposals.createdAt));

  const pending = allProposals.filter((p) => p.status === "pending");
  const processed = allProposals.filter((p) => p.status !== "pending");

  const renderItem = (proposal: Proposal) => {
    const status = statusLabels[proposal.status];
    return (
      <li
        key={proposal.id}
        className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.cls}`}>
            {status.label}
          </span>
          <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted">
            {typeLabels[proposal.type]}
          </span>
          {proposal.githubRepo && (
            <span className="text-xs text-muted">{proposal.githubRepo}</span>
          )}
          <span className="ml-auto text-xs text-muted">
            {formatDate(proposal.createdAt)}
          </span>
        </div>
        <p className="font-medium">{proposal.title}</p>
        {proposal.reason && (
          <p className="line-clamp-2 text-sm text-muted">{proposal.reason}</p>
        )}
        <div className="flex gap-2">
          {proposal.status === "pending" ? (
            <Link
              href={`/admin/proposals/${proposal.id}`}
              className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover dark:text-neutral-900"
            >
              確認・承認する
            </Link>
          ) : (
            <form action={deleteProposal}>
              <input type="hidden" name="id" value={proposal.id} />
              <DeleteButton label="履歴から削除" confirmMessage="この提案履歴を削除しますか?" />
            </form>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-bold">提案一覧</h1>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">
          未処理 <span className="text-accent">{pending.length}</span> 件
        </h2>
        {pending.length === 0 ? (
          <p className="text-sm text-muted">
            未処理の提案はありません。GitHub スキャンは毎日自動実行されます。
          </p>
        ) : (
          <ul className="flex flex-col gap-3">{pending.map(renderItem)}</ul>
        )}
      </section>
      {processed.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">処理済み</h2>
          <ul className="flex flex-col gap-3">
            {processed.slice(0, 20).map(renderItem)}
          </ul>
        </section>
      )}
    </div>
  );
}
