import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { WorkForm } from "@/components/admin/work-form";
import { requireAdmin } from "@/lib/auth";
import { db, works } from "@/lib/db";

export default async function EditWorkPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const workId = Number(id);
  if (!Number.isFinite(workId)) notFound();

  const [work] = await db
    .select()
    .from(works)
    .where(eq(works.id, workId))
    .limit(1);
  if (!work) notFound();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">作品を編集</h1>
      <WorkForm work={work} />
    </div>
  );
}
