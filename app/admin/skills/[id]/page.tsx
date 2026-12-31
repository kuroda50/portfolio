import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { SkillForm } from "@/components/admin/skill-form";
import { requireAdmin } from "@/lib/auth";
import { db, skills } from "@/lib/db";

export default async function EditSkillPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const skillId = Number(id);
  if (!Number.isFinite(skillId)) notFound();

  const [skill] = await db
    .select()
    .from(skills)
    .where(eq(skills.id, skillId))
    .limit(1);
  if (!skill) notFound();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">スキルを編集</h1>
      <SkillForm skill={skill} />
    </div>
  );
}
