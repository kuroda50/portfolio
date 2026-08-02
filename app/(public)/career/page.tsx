import type { Metadata } from "next";
import { getCareerEntries } from "@/lib/queries";
import type { CareerEntry } from "@/lib/db";

export const metadata: Metadata = { title: "経歴" };

/** 開始と終了が同じ場合は単発の出来事として日付を1つだけ表示する */
function periodLabel(entry: CareerEntry) {
  if (!entry.endLabel) return `${entry.startLabel} 〜 現在`;
  if (entry.endLabel === entry.startLabel) return entry.startLabel;
  return `${entry.startLabel} 〜 ${entry.endLabel}`;
}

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
              <p className="text-sm text-muted">{periodLabel(entry)}</p>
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
