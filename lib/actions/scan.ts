"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { runScan } from "@/lib/scan";

export type ScanState = { ok: boolean; message?: string; error?: string };

export async function runScanAction(
  _prev: ScanState,
  _formData: FormData,
): Promise<ScanState> {
  await requireAdmin();
  try {
    const result = await runScan();
    revalidatePath("/admin");
    revalidatePath("/admin/proposals");
    const message = `${result.scanned} 件のリポジトリを確認し、${result.proposalsCreated} 件の提案を作成しました`;
    return {
      ok: true,
      message:
        result.errors.length > 0
          ? `${message}(警告: ${result.errors.join(" / ")})`
          : message,
    };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "スキャンに失敗しました",
    };
  }
}
