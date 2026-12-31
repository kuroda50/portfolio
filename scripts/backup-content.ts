/**
 * 公開コンテンツのバックアップ(DB は読み取りのみ)。
 * 使い方: `npm run db:backup`
 * 第三者の個人情報を含む contact_messages は対象外。
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { careerEntries, db, profile, skills, updates, works } from "../lib/db";

async function main() {
  const [profileRows, workRows, skillRows, careerRows, updateRows] =
    await Promise.all([
      db.select().from(profile),
      db.select().from(works),
      db.select().from(skills),
      db.select().from(careerEntries),
      db.select().from(updates),
    ]);
  const content = {
    profile: profileRows,
    works: workRows,
    skills: skillRows,
    careerEntries: careerRows,
    updates: updateRows,
  };

  mkdirSync(".content-backup", { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const path = `.content-backup/${stamp}.json`;
  writeFileSync(path, JSON.stringify(content, null, 2), { flag: "wx" });

  console.log(`保存しました: ${path}`);
  for (const [table, rows] of Object.entries(content)) {
    console.log(`  ${table}: ${rows.length} 件`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
