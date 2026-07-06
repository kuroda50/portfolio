"use client";

import { useActionState } from "react";
import { submitContact, type ContactFormState } from "@/lib/actions/contact";

const initialState: ContactFormState = { ok: false };

const inputClass =
  "w-full rounded-lg border border-border bg-card px-4 py-2.5 text-sm outline-none transition focus:border-accent";

export function ContactForm() {
  const [state, formAction, pending] = useActionState(
    submitContact,
    initialState,
  );

  if (state.ok) {
    return (
      <div className="rounded-xl border border-accent/40 bg-accent/10 p-6 text-center">
        <p className="font-medium text-accent">送信しました。</p>
        <p className="mt-1 text-sm text-muted">
          お問い合わせありがとうございます。内容を確認のうえご連絡します。
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-medium">
          お名前
        </label>
        <input
          id="name"
          name="name"
          required
          maxLength={100}
          className={inputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          メールアドレス
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className={inputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="message" className="text-sm font-medium">
          メッセージ
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          maxLength={5000}
          className={inputClass}
        />
      </div>
      {state.error && (
        <p className="text-sm text-red-500" role="alert">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:bg-accent-hover disabled:opacity-60 dark:text-neutral-900"
      >
        {pending ? "送信中…" : "送信する"}
      </button>
    </form>
  );
}
