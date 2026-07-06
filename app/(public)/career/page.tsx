import type { Metadata } from "next";
import { getCareerEntries } from "@/lib/queries";

export const metadata: Metadata = { title: "経歴" };

export default async function CareerPage() {
  const entries = await getCareerEntries();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <h1 className="text-2xl font-bold">経歴</h1>
      {entries.length === 0 ? (
        <p className="text-muted">経歴は準備中です。</p>
      ) : (
        <ol className="relative flex flex-col gap-8 border-l border-border pl-6">
          {entries.map((entry) => (
            <li key={entry.id} className="relative">
              <span className="absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent" />
              <p className="text-sm text-muted">
                {entry.startLabel}
                {entry.endLabel ? ` 〜 ${entry.endLabel}` : " 〜 現在"}
              </p>
              <h2 className="mt-1 text-lg font-semibold">{entry.title}</h2>
              {entry.organization && (
                <p className="text-sm text-accent">{entry.organization}</p>
              )}
              {entry.description && (
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">
                  {entry.description}
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
