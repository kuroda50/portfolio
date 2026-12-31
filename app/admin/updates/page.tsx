import { desc } from "drizzle-orm";
import Link from "next/link";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteUpdate } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/date";
import { db, updates } from "@/lib/db";

export default async function AdminUpdatesPage() {
  await requireAdmin();
  const allUpdates = await db
    .select()
    .from(updates)
    .orderBy(desc(updates.date));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">更新履歴・近況の管理</h1>
        <Link
          href="/admin/updates/new"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover dark:text-neutral-900"
        >
          + 新規投稿
        </Link>
      </div>
      {allUpdates.length === 0 ? (
        <p className="text-muted">投稿はまだありません。</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {allUpdates.map((update) => (
            <li
              key={update.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-xs text-muted">
                  {formatDate(update.date)}
                </p>
                <p className="truncate font-medium">
                  {update.title}
                  {!update.published && (
                    <span className="ml-2 rounded-full bg-border px-2 py-0.5 text-xs text-muted">
                      非公開
                    </span>
                  )}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link
                  href={`/admin/updates/${update.id}`}
                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:border-accent hover:text-accent"
                >
                  編集
                </Link>
                <form action={deleteUpdate}>
                  <input type="hidden" name="id" value={update.id} />
                  <DeleteButton
                    confirmMessage={`「${update.title}」を削除しますか?`}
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
