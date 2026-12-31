import { currentUser } from "@clerk/nextjs/server";
import { cache } from "react";

/**
 * 管理画面へのアクセスを許可するメールアドレス。
 * ADMIN_EMAILS 環境変数(カンマ区切り)で上書きできる。
 */
const DEFAULT_ADMIN_EMAILS = "ichinisanshi4@gmail.com";

/** layout とページの両方で呼ばれるため、同一リクエスト内の結果を共有する */
export const isAdmin = cache(async (): Promise<boolean> => {
  const user = await currentUser();
  if (!user) return false;
  const allowed = (process.env.ADMIN_EMAILS ?? DEFAULT_ADMIN_EMAILS)
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return user.emailAddresses.some((e) =>
    allowed.includes(e.emailAddress.toLowerCase()),
  );
});

/** サーバーアクション/管理ページの先頭で呼ぶ。管理者以外は例外を投げる。 */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) {
    throw new Error("管理者権限がありません");
  }
}
