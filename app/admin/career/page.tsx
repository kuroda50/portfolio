import { asc, desc } from "drizzle-orm";
import Link from "next/link";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteCareer } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { careerEntries, db } from "@/lib/db";

export default async function AdminCareerPage() {
  await requireAdmin();
  const entries = await db
    .select()
    .from(careerEntries)
    .orderBy(asc(careerEntries.sortOrder), desc(careerEntries.id));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">経歴管理</h1>
        <Link
          href="/admin/career/new"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover dark:text-neutral-900"
        >
          + 新規作成
        </Link>
      </div>
      {entries.length === 0 ? (
        <p className="text-muted">経歴はまだ登録されていません。</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-xs text-muted">
                  {entry.startLabel}
                  {entry.endLabel ? ` 〜 ${entry.endLabel}` : " 〜 現在"}
                </p>
                <p className="font-medium">{entry.title}</p>
                {entry.organization && (
                  <p className="text-xs text-accent">{entry.organization}</p>
                )}
              </div>
              <div className="flex shrink-0 gap-2">
                <Link
                  href={`/admin/career/${entry.id}`}
                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:border-accent hover:text-accent"
                >
                  編集
                </Link>
                <form action={deleteCareer}>
                  <input type="hidden" name="id" value={entry.id} />
                  <DeleteButton
                    confirmMessage={`「${entry.title}」を削除しますか?`}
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
