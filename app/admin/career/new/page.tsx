import { CareerForm } from "@/components/admin/career-form";

export default function NewCareerPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">経歴を追加</h1>
      <CareerForm />
    </div>
  );
}
