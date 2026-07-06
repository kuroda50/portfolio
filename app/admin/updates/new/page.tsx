import { UpdateForm } from "@/components/admin/update-form";

export default function NewUpdatePage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">近況を投稿</h1>
      <UpdateForm />
    </div>
  );
}
