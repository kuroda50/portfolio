import { SkillForm } from "@/components/admin/skill-form";
import { requireAdmin } from "@/lib/auth";

export default async function NewSkillPage() {
  await requireAdmin();
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">スキルを追加</h1>
      <SkillForm />
    </div>
  );
}
