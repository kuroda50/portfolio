import Link from "next/link";
import type { Work } from "@/lib/db";
import { TechBadges } from "@/components/tech-badges";

export function WorkCard({ work }: { work: Work }) {
  return (
    <Link
      href={`/works/${work.slug}`}
      className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-5 transition hover:border-accent"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-lg font-semibold group-hover:text-accent">
          {work.title}
        </h3>
        {work.featured && (
          <span className="shrink-0 rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-accent">
            ピックアップ
          </span>
        )}
      </div>
      {work.summary && (
        <p className="text-sm leading-relaxed text-muted">{work.summary}</p>
      )}
      <div className="mt-auto">
        <TechBadges items={work.techStack.slice(0, 6)} />
      </div>
    </Link>
  );
}
