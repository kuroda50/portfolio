import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProposalReviewForm } from "@/components/admin/proposal-review-form";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/date";
import { db, proposals, works } from "@/lib/db";

const typeLabels = {
  new_work: "新しい作品の追加提案",
  work_update: "説明文の更新提案",
  news: "近況の投稿提案",
} as const;

export default async function ProposalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const proposalId = Number(id);
  if (!Number.isFinite(proposalId)) notFound();

  const [proposal] = await db
    .select()
    .from(proposals)
    .where(eq(proposals.id, proposalId))
    .limit(1);
  if (!proposal) notFound();

  const targetWork = proposal.workId
    ? ((
        await db
          .select()
          .from(works)
          .where(eq(works.id, proposal.workId))
          .limit(1)
      )[0] ?? null)
    : null;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <Link href="/admin/proposals" className="text-sm text-muted hover:text-accent">
        ← 提案一覧に戻る
      </Link>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-accent">
          {typeLabels[proposal.type]}
        </p>
        <h1 className="text-2xl font-bold">{proposal.title}</h1>
        {proposal.githubRepo && (
          <p className="text-sm text-muted">
            対象リポジトリ:{" "}
            <a
              href={`https://github.com/${proposal.githubRepo}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-accent"
            >
              {proposal.githubRepo} ↗
            </a>
          </p>
        )}
      </div>
      {proposal.reason && (
        <div className="rounded-xl border border-accent/30 bg-accent/5 p-4">
          <h2 className="mb-1 text-sm font-semibold text-accent">提案理由</h2>
          <p className="whitespace-pre-line text-sm">{proposal.reason}</p>
        </div>
      )}
      {proposal.status === "pending" ? (
        <ProposalReviewForm proposal={proposal} targetWork={targetWork} />
      ) : (
        <p className="text-muted">
          この提案は処理済みです(
          {proposal.status === "approved" ? "承認" : "却下"}:{" "}
          {proposal.reviewedAt && formatDateTime(proposal.reviewedAt)})。
        </p>
      )}
    </div>
  );
}
