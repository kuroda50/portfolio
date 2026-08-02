import type { Metadata } from "next";
import { Markdown } from "@/components/markdown";
import { formatDate } from "@/lib/date";
import { getPublishedUpdates } from "@/lib/queries";

export const metadata: Metadata = { title: "更新履歴・近況" };

export default async function UpdatesPage() {
  const updates = await getPublishedUpdates();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <h1 className="text-2xl font-bold">更新履歴・近況</h1>
      {updates.length === 0 ? (
        <p className="text-muted">更新情報はまだありません。</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {updates.map((update) => (
            <li
              key={update.id}
              className="rounded-xl border border-border bg-card p-5"
            >
              <time className="text-xs text-muted">
                {formatDate(update.date)}
              </time>
              <h2 className="mt-1 text-lg font-semibold">{update.title}</h2>
              {update.body && (
                <div className="mt-2 text-sm">
                  <Markdown>{update.body}</Markdown>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
