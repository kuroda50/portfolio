import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { UpdateForm } from "@/components/admin/update-form";
import { requireAdmin } from "@/lib/auth";
import { db, updates } from "@/lib/db";

export default async function EditUpdatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const updateId = Number(id);
  if (!Number.isFinite(updateId)) notFound();

  const [update] = await db
    .select()
    .from(updates)
    .where(eq(updates.id, updateId))
    .limit(1);
  if (!update) notFound();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">投稿を編集</h1>
      <UpdateForm update={update} />
    </div>
  );
}
