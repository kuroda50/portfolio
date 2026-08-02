"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import {
  careerEntries,
  contactMessages,
  db,
  profile,
  proposals,
  skills,
  updates,
  works,
  type ProposalPayload,
} from "@/lib/db";

export type ActionState = { ok: boolean; error?: string };

const str = (v: FormDataEntryValue | null) => String(v ?? "").trim();
const strOrNull = (v: FormDataEntryValue | null) => str(v) || null;
const num = (v: FormDataEntryValue | null, fallback = 0) => {
  const n = Number(str(v));
  return Number.isFinite(n) ? n : fallback;
};
const splitList = (v: FormDataEntryValue | null) =>
  str(v)
    .split(/[,、]/)
    .map((s) => s.trim())
    .filter(Boolean);

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s._-]/g, "")
    .replace(/[\s._]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function revalidatePublic() {
  revalidatePath("/", "layout");
}

/* ---------------- プロフィール ---------------- */

export async function saveProfile(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const values = {
    name: str(formData.get("name")),
    title: str(formData.get("title")),
    bio: str(formData.get("bio")),
    avatarUrl: strOrNull(formData.get("avatarUrl")),
    location: strOrNull(formData.get("location")),
    email: strOrNull(formData.get("email")),
    githubUrl: strOrNull(formData.get("githubUrl")),
    xUrl: strOrNull(formData.get("xUrl")),
    linkedinUrl: strOrNull(formData.get("linkedinUrl")),
    websiteUrl: strOrNull(formData.get("websiteUrl")),
    updatedAt: new Date(),
  };
  await db
    .insert(profile)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: profile.id, set: values });
  revalidatePublic();
  return { ok: true };
}

/* ---------------- 作品 ---------------- */

export async function saveWork(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const id = num(formData.get("id"), 0);
  const title = str(formData.get("title"));
  if (!title) return { ok: false, error: "タイトルを入力してください" };

  let slug = slugify(str(formData.get("slug")) || title);
  if (!slug) slug = `work-${Date.now()}`;

  const existing = await db
    .select({ id: works.id })
    .from(works)
    .where(eq(works.slug, slug))
    .limit(1);
  if (existing[0] && existing[0].id !== id) {
    return { ok: false, error: `スラッグ「${slug}」は既に使われています` };
  }

  const values = {
    slug,
    title,
    summary: str(formData.get("summary")),
    description: str(formData.get("description")),
    techStack: splitList(formData.get("techStack")),
    repoUrl: strOrNull(formData.get("repoUrl")),
    liveUrl: strOrNull(formData.get("liveUrl")),
    appStoreUrl: strOrNull(formData.get("appStoreUrl")),
    playStoreUrl: strOrNull(formData.get("playStoreUrl")),
    demoUrl: strOrNull(formData.get("demoUrl")),
    articleUrl: strOrNull(formData.get("articleUrl")),
    imageUrl: strOrNull(formData.get("imageUrl")),
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on",
    sortOrder: num(formData.get("sortOrder")),
    githubRepo: strOrNull(formData.get("githubRepo")),
    updatedAt: new Date(),
  };

  if (id > 0) {
    await db.update(works).set(values).where(eq(works.id, id));
  } else {
    await db.insert(works).values(values);
  }
  revalidatePublic();
  redirect("/admin/works");
}

export async function deleteWork(formData: FormData): Promise<void> {
  await requireAdmin();
  await db.delete(works).where(eq(works.id, num(formData.get("id"))));
  revalidatePublic();
  revalidatePath("/admin/works");
}

export async function toggleWorkFlag(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = num(formData.get("id"));
  const flag = str(formData.get("flag"));
  const [work] = await db.select().from(works).where(eq(works.id, id)).limit(1);
  if (!work) return;
  if (flag === "published") {
    await db
      .update(works)
      .set({ published: !work.published, updatedAt: new Date() })
      .where(eq(works.id, id));
  } else if (flag === "featured") {
    await db
      .update(works)
      .set({ featured: !work.featured, updatedAt: new Date() })
      .where(eq(works.id, id));
  }
  revalidatePublic();
  revalidatePath("/admin/works");
}

/* ---------------- スキル ---------------- */

export async function saveSkill(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const id = num(formData.get("id"), 0);
  const name = str(formData.get("name"));
  if (!name) return { ok: false, error: "スキル名を入力してください" };
  const values = {
    name,
    category: str(formData.get("category")) || "その他",
    level: Math.min(5, Math.max(1, num(formData.get("level"), 3))),
    note: strOrNull(formData.get("note")),
    sortOrder: num(formData.get("sortOrder")),
  };
  if (id > 0) {
    await db.update(skills).set(values).where(eq(skills.id, id));
  } else {
    await db.insert(skills).values(values);
  }
  revalidatePublic();
  redirect("/admin/skills");
}

export async function deleteSkill(formData: FormData): Promise<void> {
  await requireAdmin();
  await db.delete(skills).where(eq(skills.id, num(formData.get("id"))));
  revalidatePublic();
  revalidatePath("/admin/skills");
}

/* ---------------- 経歴 ---------------- */

export async function saveCareer(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const id = num(formData.get("id"), 0);
  const title = str(formData.get("title"));
  if (!title) return { ok: false, error: "タイトルを入力してください" };
  const values = {
    title,
    organization: str(formData.get("organization")),
    startLabel: str(formData.get("startLabel")),
    endLabel: strOrNull(formData.get("endLabel")),
    description: str(formData.get("description")),
    sortOrder: num(formData.get("sortOrder")),
  };
  if (id > 0) {
    await db.update(careerEntries).set(values).where(eq(careerEntries.id, id));
  } else {
    await db.insert(careerEntries).values(values);
  }
  revalidatePublic();
  redirect("/admin/career");
}

export async function deleteCareer(formData: FormData): Promise<void> {
  await requireAdmin();
  await db
    .delete(careerEntries)
    .where(eq(careerEntries.id, num(formData.get("id"))));
  revalidatePublic();
  revalidatePath("/admin/career");
}

/* ---------------- 更新履歴 ---------------- */

export async function saveUpdate(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const id = num(formData.get("id"), 0);
  const title = str(formData.get("title"));
  if (!title) return { ok: false, error: "タイトルを入力してください" };
  const dateStr = str(formData.get("date"));
  const values = {
    title,
    body: str(formData.get("body")),
    date: dateStr ? new Date(dateStr) : new Date(),
    published: formData.get("published") === "on",
  };
  if (id > 0) {
    await db.update(updates).set(values).where(eq(updates.id, id));
  } else {
    await db.insert(updates).values(values);
  }
  revalidatePublic();
  redirect("/admin/updates");
}

export async function deleteUpdate(formData: FormData): Promise<void> {
  await requireAdmin();
  await db.delete(updates).where(eq(updates.id, num(formData.get("id"))));
  revalidatePublic();
  revalidatePath("/admin/updates");
}

/* ---------------- 提案 ---------------- */

export async function approveProposal(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const id = num(formData.get("id"));
  const [proposal] = await db
    .select()
    .from(proposals)
    .where(eq(proposals.id, id))
    .limit(1);
  if (!proposal || proposal.status !== "pending") {
    return { ok: false, error: "この提案はすでに処理されています" };
  }

  // フォームで編集された内容を優先して反映する
  const payload: ProposalPayload = {
    title: str(formData.get("title")) || proposal.payload.title,
    summary: str(formData.get("summary")),
    description: str(formData.get("description")),
    techStack: splitList(formData.get("techStack")),
    repoUrl: strOrNull(formData.get("repoUrl")) ?? proposal.payload.repoUrl,
    liveUrl: strOrNull(formData.get("liveUrl")) ?? undefined,
    newsTitle: str(formData.get("newsTitle")),
    newsBody: str(formData.get("newsBody")),
  };

  if (proposal.type === "new_work") {
    const title = payload.title || proposal.githubRepo || "無題の作品";
    let slug = slugify(proposal.githubRepo?.split("/")[1] ?? title);
    if (!slug) slug = `work-${Date.now()}`;
    const dup = await db
      .select({ id: works.id })
      .from(works)
      .where(eq(works.slug, slug))
      .limit(1);
    if (dup[0]) slug = `${slug}-${Date.now()}`;
    await db.insert(works).values({
      slug,
      title,
      summary: payload.summary ?? "",
      description: payload.description ?? "",
      techStack: payload.techStack ?? [],
      repoUrl: payload.repoUrl ?? null,
      liveUrl: payload.liveUrl ?? null,
      published: true,
      source: "github",
      githubRepo: proposal.githubRepo,
    });
  } else if (proposal.type === "work_update" && proposal.workId) {
    await db
      .update(works)
      .set({
        ...(payload.title ? { title: payload.title } : {}),
        ...(payload.summary ? { summary: payload.summary } : {}),
        ...(payload.description ? { description: payload.description } : {}),
        ...(payload.techStack && payload.techStack.length > 0
          ? { techStack: payload.techStack }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(works.id, proposal.workId));
  } else if (proposal.type === "news") {
    await db.insert(updates).values({
      title: payload.newsTitle || proposal.title,
      body: payload.newsBody ?? "",
      published: true,
    });
  }

  await db
    .update(proposals)
    .set({ status: "approved", reviewedAt: new Date() })
    .where(eq(proposals.id, id));
  revalidatePublic();
  redirect("/admin/proposals");
}

export async function rejectProposal(formData: FormData): Promise<void> {
  await requireAdmin();
  await db
    .update(proposals)
    .set({ status: "rejected", reviewedAt: new Date() })
    .where(eq(proposals.id, num(formData.get("id"))));
  revalidatePath("/admin/proposals");
  redirect("/admin/proposals");
}

export async function deleteProposal(formData: FormData): Promise<void> {
  await requireAdmin();
  await db.delete(proposals).where(eq(proposals.id, num(formData.get("id"))));
  revalidatePath("/admin/proposals");
}

/* ---------------- メッセージ ---------------- */

export async function toggleMessageRead(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = num(formData.get("id"));
  const [msg] = await db
    .select()
    .from(contactMessages)
    .where(eq(contactMessages.id, id))
    .limit(1);
  if (!msg) return;
  await db
    .update(contactMessages)
    .set({ read: !msg.read })
    .where(eq(contactMessages.id, id));
  revalidatePath("/admin/messages");
}

export async function deleteMessage(formData: FormData): Promise<void> {
  await requireAdmin();
  await db
    .delete(contactMessages)
    .where(eq(contactMessages.id, num(formData.get("id"))));
  revalidatePath("/admin/messages");
}
