import { asc } from "drizzle-orm";
import Link from "next/link";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteSkill } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { db, skills } from "@/lib/db";

export default async function AdminSkillsPage() {
  await requireAdmin();
  const allSkills = await db
    .select()
    .from(skills)
    .orderBy(asc(skills.category), asc(skills.sortOrder), asc(skills.id));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">スキル管理</h1>
        <Link
          href="/admin/skills/new"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover dark:text-neutral-900"
        >
          + 新規作成
        </Link>
      </div>
      {allSkills.length === 0 ? (
        <p className="text-muted">スキルはまだ登録されていません。</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {allSkills.map((skill) => (
            <li
              key={skill.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3"
            >
              <div className="min-w-0">
                <p className="font-medium">
                  {skill.name}
                  <span className="ml-2 text-xs text-muted">
                    {skill.category} / Lv.{skill.level}
                  </span>
                </p>
                {skill.note && (
                  <p className="truncate text-xs text-muted">{skill.note}</p>
                )}
              </div>
              <div className="flex shrink-0 gap-2">
                <Link
                  href={`/admin/skills/${skill.id}`}
                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:border-accent hover:text-accent"
                >
                  編集
                </Link>
                <form action={deleteSkill}>
                  <input type="hidden" name="id" value={skill.id} />
                  <DeleteButton
                    confirmMessage={`「${skill.name}」を削除しますか?`}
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
