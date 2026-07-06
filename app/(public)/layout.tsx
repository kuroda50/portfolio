import { SiteNav } from "@/components/site-nav";
import { getProfile } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getProfile();
  const siteName = profile?.name || "Portfolio";

  return (
    <>
      <SiteNav siteName={siteName} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        {children}
      </main>
      <footer className="border-t border-border py-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-2 px-4 text-sm text-muted">
          <p>
            © {new Date().getFullYear()} {siteName}
          </p>
          {profile?.githubUrl && (
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-accent"
            >
              GitHub
            </a>
          )}
        </div>
      </footer>
    </>
  );
}
