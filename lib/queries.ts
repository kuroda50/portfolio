import { asc, desc, eq } from "drizzle-orm";
import {
  careerEntries,
  db,
  profile,
  skills,
  updates,
  works,
  type Skill,
} from "@/lib/db";

export async function getProfile() {
  const rows = await db.select().from(profile).limit(1);
  return rows[0] ?? null;
}

export async function getPublishedWorks() {
  return db
    .select()
    .from(works)
    .where(eq(works.published, true))
    .orderBy(desc(works.featured), asc(works.sortOrder), desc(works.createdAt));
}

export async function getWorkBySlug(slug: string) {
  const rows = await db
    .select()
    .from(works)
    .where(eq(works.slug, slug))
    .limit(1);
  return rows[0] ?? null;
}

export async function getSkillsGrouped() {
  const rows = await db
    .select()
    .from(skills)
    .orderBy(asc(skills.sortOrder), asc(skills.id));
  const grouped = new Map<string, Skill[]>();
  for (const skill of rows) {
    const list = grouped.get(skill.category) ?? [];
    list.push(skill);
    grouped.set(skill.category, list);
  }
  return grouped;
}

export async function getCareerEntries() {
  return db
    .select()
    .from(careerEntries)
    .orderBy(asc(careerEntries.sortOrder), desc(careerEntries.id));
}

export async function getPublishedUpdates() {
  return db
    .select()
    .from(updates)
    .where(eq(updates.published, true))
    .orderBy(desc(updates.date));
}
