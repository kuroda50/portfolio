"use server";

import { checkBotId } from "botid/server";
import { z } from "zod";
import { contactMessages, db } from "@/lib/db";

const contactSchema = z.object({
  name: z.string().trim().min(1, "お名前を入力してください").max(100),
  email: z.string().trim().email("メールアドレスの形式が正しくありません"),
  message: z
    .string()
    .trim()
    .min(1, "メッセージを入力してください")
    .max(5000, "メッセージが長すぎます"),
});

export type ContactFormState = {
  ok: boolean;
  error?: string;
};

export async function submitContact(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const verification = await checkBotId();
  if (verification.isBot) {
    return { ok: false, error: "送信を受け付けられませんでした。" };
  }

  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "入力内容を確認してください",
    };
  }

  await db.insert(contactMessages).values(parsed.data);
  return { ok: true };
}
