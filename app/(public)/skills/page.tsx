import type { Metadata } from "next";
import { getSkillsGrouped } from "@/lib/queries";

export const metadata: Metadata = { title: "スキル" };

function LevelDots({ level }: { level: number }) {
  return (
    <span className="flex gap-1" aria-label={`習熟度 ${level}/5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={`h-2 w-2 rounded-full ${
            i <= level ? "bg-accent" : "bg-border"
          }`}
        />
      ))}
    </span>
  );
}

export default async function SkillsPage() {
  const grouped = await getSkillsGrouped();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <h1 className="text-2xl font-bold">スキル / 技術スタック</h1>
      {grouped.size === 0 ? (
        <p className="text-muted">スキル一覧は準備中です。</p>
      ) : (
        [...grouped.entries()].map(([category, skills]) => (
          <section key={category} className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">{category}</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {skills.map((skill) => (
                <li
                  key={skill.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3"
                >
                  <div>
                    <p className="font-medium">{skill.name}</p>
                    {skill.note && (
                      <p className="text-xs text-muted">{skill.note}</p>
                    )}
                  </div>
                  <LevelDots level={skill.level} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
