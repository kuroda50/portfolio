import type { Metadata } from "next";
import { WorkCard } from "@/components/work-card";
import { getPublishedWorks } from "@/lib/queries";

export const metadata: Metadata = { title: "作品一覧" };

export default async function WorksPage() {
  const works = await getPublishedWorks();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">作品一覧</h1>
      {works.length === 0 ? (
        <p className="text-muted">公開中の作品はまだありません。</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {works.map((work) => (
            <WorkCard key={work.id} work={work} />
          ))}
        </div>
      )}
    </div>
  );
}
