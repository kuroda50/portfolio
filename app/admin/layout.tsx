import { ClerkProvider, SignOutButton, UserButton } from "@clerk/nextjs";
import { count, eq } from "drizzle-orm";
import { AdminNav } from "@/components/admin/admin-nav";
import { isAdmin } from "@/lib/auth";
import { db, proposals } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // サインイン自体は middleware (auth.protect) が保証している
  const admin = await isAdmin();

  if (!admin) {
    return (
      <ClerkProvider>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
          <h1 className="text-2xl font-bold">アクセス権がありません</h1>
          <p className="text-sm text-muted">
            このアカウントには管理画面へのアクセス権がありません。
          </p>
          <SignOutButton>
            <button className="rounded-lg border border-border px-4 py-2 text-sm hover:border-accent hover:text-accent">
              サインアウト
            </button>
          </SignOutButton>
        </div>
      </ClerkProvider>
    );
  }

  const [{ value: pendingCount }] = await db
    .select({ value: count() })
    .from(proposals)
    .where(eq(proposals.status, "pending"));

  return (
    <ClerkProvider>
      <AdminNav pendingCount={pendingCount} userButton={<UserButton />} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        {children}
      </main>
    </ClerkProvider>
  );
}
