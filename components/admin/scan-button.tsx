"use client";

import { useActionState } from "react";
import { runScanAction, type ScanState } from "@/lib/actions/scan";

const initialState: ScanState = { ok: false };

export function ScanButton() {
  const [state, formAction, pending] = useActionState(
    runScanAction,
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:bg-accent-hover disabled:opacity-60 dark:text-neutral-900"
      >
        {pending ? "スキャン中…(1分ほどかかることがあります)" : "GitHub を今すぐスキャン"}
      </button>
      {state.message && <p className="text-sm text-accent">{state.message}</p>}
      {state.error && <p className="text-sm text-red-500">{state.error}</p>}
    </form>
  );
}
