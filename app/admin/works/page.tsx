import { asc, desc } from "drizzle-orm";
import Link from "next/link";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteWork, toggleWorkFlag } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { db, works } from "@/lib/db";

export default async function AdminWorksPage() {
  await requireAdmin();
  const allWorks = await db
    .select()
    .from(works)
    .orderBy(desc(works.featured), asc(works.sortOrder), desc(works.createdAt));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">作品管理</h1>
        <Link
          href="/admin/works/new"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover dark:text-neutral-900"
        >
          + 新規作成
        </Link>
      </div>
      {allWorks.length === 0 ? (
        <p className="text-muted">
          作品はまだありません。手動で追加するか、GitHub スキャンを実行してください。
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {allWorks.map((work) => (
            <li
              key={work.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/admin/works/${work.id}`}
                  className="text-lg font-semibold hover:text-accent"
                >
                  {work.title}
                </Link>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    work.published
                      ? "bg-accent/10 text-accent"
                      : "bg-border text-muted"
                  }`}
                >
                  {work.published ? "公開中" : "非公開"}
                </span>
                {work.featured && (
                  <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                    ★ ピックアップ
                  </span>
                )}
                {work.githubRepo && (
                  <span className="text-xs text-muted">{work.githubRepo}</span>
                )}
              </div>
              {work.summary && (
                <p className="text-sm text-muted">{work.summary}</p>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/admin/works/${work.id}`}
                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:border-accent hover:text-accent"
                >
                  編集
                </Link>
                <form action={toggleWorkFlag}>
                  <input type="hidden" name="id" value={work.id} />
                  <input type="hidden" name="flag" value="published" />
                  <button className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:border-accent hover:text-accent">
                    {work.published ? "非公開にする" : "公開する"}
                  </button>
                </form>
                <form action={toggleWorkFlag}>
                  <input type="hidden" name="id" value={work.id} />
                  <input type="hidden" name="flag" value="featured" />
                  <button className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:border-accent hover:text-accent">
                    {work.featured ? "ピックアップ解除" : "ピックアップにする"}
                  </button>
                </form>
                <form action={deleteWork}>
                  <input type="hidden" name="id" value={work.id} />
                  <DeleteButton
                    confirmMessage={`「${work.title}」を削除しますか?この操作は取り消せません。`}
                  />
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
