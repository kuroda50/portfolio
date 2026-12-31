import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { CareerForm } from "@/components/admin/career-form";
import { requireAdmin } from "@/lib/auth";
import { careerEntries, db } from "@/lib/db";

export default async function EditCareerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const entryId = Number(id);
  if (!Number.isFinite(entryId)) notFound();

  const [entry] = await db
    .select()
    .from(careerEntries)
    .where(eq(careerEntries.id, entryId))
    .limit(1);
  if (!entry) notFound();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">経歴を編集</h1>
      <CareerForm entry={entry} />
    </div>
  );
}
