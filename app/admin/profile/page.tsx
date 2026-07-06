import { ProfileForm } from "@/components/admin/profile-form";
import { getProfile } from "@/lib/queries";

export default async function AdminProfilePage() {
  const profile = await getProfile();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">プロフィール編集</h1>
      <ProfileForm profile={profile} />
    </div>
  );
}
