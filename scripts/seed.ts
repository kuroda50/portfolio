/**
 * 初期データ投入スクリプト。
 * 使い方: DATABASE_URL を設定した上で `npm run db:seed`
 * 既存データがある場合は上書きしない(冪等)。
 */
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { profile, works } from "../lib/db/schema";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL が設定されていません");
  process.exit(1);
}

const db = drizzle(neon(connectionString));

async function main() {
  await db
    .insert(profile)
    .values({
      id: 1,
      name: "kuroda50",
      title: "アプリ開発者",
      bio: "個人開発でモバイルアプリや Web サービスを作っています。\n\n(このプロフィールは管理画面から編集できます)",
      githubUrl: "https://github.com/kuroda50",
    })
    .onConflictDoNothing();

  await db
    .insert(works)
    .values({
      slug: "chokin-kanojo",
      title: "貯金彼女",
      summary:
        "貯金を楽しく続けられるアプリ。iOS / Android 両プラットフォームで公開中の代表作。",
      description:
        "## 貯金彼女\n\n貯金を楽しく続けられるモバイルアプリです。\n\n(この説明は管理画面から編集できます。App Store / Google Play の URL や、監視対象リポジトリ owner/name の設定もお忘れなく)",
      techStack: [],
      featured: true,
      published: true,
      source: "manual",
    })
    .onConflictDoNothing();

  console.log("シード完了: プロフィールと代表作「貯金彼女」を投入しました");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
