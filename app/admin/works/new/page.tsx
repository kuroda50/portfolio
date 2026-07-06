import { WorkForm } from "@/components/admin/work-form";

export default function NewWorkPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">作品を追加</h1>
      <WorkForm />
    </div>
  );
}
