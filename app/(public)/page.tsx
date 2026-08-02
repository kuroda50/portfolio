import Link from "next/link";
import { WorkCard } from "@/components/work-card";
import { formatDate } from "@/lib/date";
import { getProfile, getPublishedUpdates, getPublishedWorks } from "@/lib/queries";

export default async function HomePage() {
  const [profile, works, updates] = await Promise.all([
    getProfile(),
    getPublishedWorks(),
    getPublishedUpdates(),
  ]);
  const featured = works.filter((w) => w.featured);
  const others = works.filter((w) => !w.featured).slice(0, 4);
  const latestUpdates = updates.slice(0, 3);

  return (
    <div className="flex flex-col gap-14">
      <section className="flex flex-col gap-4 py-6">
        <h1 className="text-3xl font-bold sm:text-4xl">
          {profile?.name || "Portfolio"}
        </h1>
        {profile?.title && (
          <p className="text-lg text-accent">{profile.title}</p>
        )}
        {profile?.bio && (
          <p className="max-w-2xl whitespace-pre-line leading-relaxed text-muted">
            {profile.bio.length > 200
              ? `${profile.bio.slice(0, 200)}…`
              : profile.bio}
          </p>
        )}
        <div className="flex gap-3">
          <Link
            href="/works"
            className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:bg-accent-hover dark:text-neutral-900"
          >
            作品を見る
          </Link>
          <Link
            href="/contact"
            className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium transition hover:border-accent hover:text-accent"
          >
            連絡する
          </Link>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">ピックアップ作品</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {featured.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">その他の作品</h2>
            <Link href="/works" className="text-sm text-accent hover:underline">
              すべて見る →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {others.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        </section>
      )}

      {latestUpdates.length > 0 && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">近況</h2>
            <Link
              href="/updates"
              className="text-sm text-accent hover:underline"
            >
              更新履歴へ →
            </Link>
          </div>
          <ul className="flex flex-col gap-3">
            {latestUpdates.map((update) => (
              <li
                key={update.id}
                className="rounded-lg border border-border bg-card px-4 py-3"
              >
                <time className="text-xs text-muted">
                  {formatDate(update.date)}
                </time>
                <p className="font-medium">{update.title}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
