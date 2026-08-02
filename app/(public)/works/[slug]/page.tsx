import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { TechBadges } from "@/components/tech-badges";
import { getWorkBySlug } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const work = await getWorkBySlug(slug);
  return { title: work?.title ?? "作品詳細" };
}

type LinkKey =
  | "repoUrl"
  | "liveUrl"
  | "appStoreUrl"
  | "playStoreUrl"
  | "demoUrl"
  | "articleUrl";

const linkLabels: Array<{ key: LinkKey; label: string }> = [
  { key: "liveUrl", label: "サイトを見る" },
  { key: "appStoreUrl", label: "App Store" },
  { key: "playStoreUrl", label: "Google Play" },
  { key: "demoUrl", label: "デモ動画" },
  { key: "articleUrl", label: "紹介記事" },
  { key: "repoUrl", label: "GitHub" },
];

export default async function WorkDetailPage({ params }: Props) {
  const { slug } = await params;
  const work = await getWorkBySlug(slug);
  if (!work || !work.published) notFound();

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link href="/works" className="text-sm text-muted hover:text-accent">
        ← 作品一覧に戻る
      </Link>
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold">{work.title}</h1>
          {work.featured && (
            <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
              ピックアップ
            </span>
          )}
        </div>
        {work.summary && (
          <p className="leading-relaxed text-muted">{work.summary}</p>
        )}
        <TechBadges items={work.techStack} />
        <div className="flex flex-wrap gap-2 pt-1">
          {linkLabels.map(({ key, label }) => {
            const url = work[key];
            if (!url) return null;
            return (
              <a
                key={key}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-border px-4 py-2 text-sm font-medium transition hover:border-accent hover:text-accent"
              >
                {label} ↗
              </a>
            );
          })}
        </div>
      </header>
      {work.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={work.imageUrl}
          alt={work.title}
          className="w-full rounded-xl border border-border"
        />
      )}
      {work.description && <Markdown>{work.description}</Markdown>}
    </article>
  );
}
