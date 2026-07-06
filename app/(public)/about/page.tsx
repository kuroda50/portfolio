import type { Metadata } from "next";
import { Markdown } from "@/components/markdown";
import { getProfile } from "@/lib/queries";

export const metadata: Metadata = { title: "自己紹介" };

export default async function AboutPage() {
  const profile = await getProfile();

  const socials = [
    { url: profile?.githubUrl, label: "GitHub" },
    { url: profile?.xUrl, label: "X (Twitter)" },
    { url: profile?.linkedinUrl, label: "LinkedIn" },
    { url: profile?.websiteUrl, label: "Webサイト" },
  ].filter((s): s is { url: string; label: string } => Boolean(s.url));

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        {profile?.avatarUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            className="h-24 w-24 rounded-full border border-border object-cover"
          />
        )}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">{profile?.name || "自己紹介"}</h1>
          {profile?.title && <p className="text-accent">{profile.title}</p>}
          {profile?.location && (
            <p className="text-sm text-muted">📍 {profile.location}</p>
          )}
        </div>
      </div>
      {profile?.bio ? (
        <Markdown>{profile.bio}</Markdown>
      ) : (
        <p className="text-muted">プロフィールは準備中です。</p>
      )}
      {socials.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">リンク</h2>
          <div className="flex flex-wrap gap-2">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-border px-4 py-2 text-sm transition hover:border-accent hover:text-accent"
              >
                {s.label} ↗
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
