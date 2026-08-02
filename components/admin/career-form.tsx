"use client";

import { useActionState } from "react";
import { saveCareer, type ActionState } from "@/lib/actions/admin";
import { Field, FormError, SubmitButton, inputClass } from "@/components/admin/ui";
import type { CareerEntry } from "@/lib/db";

const initialState: ActionState = { ok: false };

export function CareerForm({ entry }: { entry?: CareerEntry }) {
  const [state, formAction] = useActionState(saveCareer, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={entry?.id ?? 0} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="タイトル *">
          <input
            name="title"
            required
            defaultValue={entry?.title}
            placeholder="〇〇大学 入学 / △△社 入社 など"
            className={inputClass}
          />
        </Field>
        <Field label="組織・会社名">
          <input
            name="organization"
            defaultValue={entry?.organization}
            className={inputClass}
          />
        </Field>
        <Field label="開始(表示用ラベル)">
          <input
            name="startLabel"
            defaultValue={entry?.startLabel}
            placeholder="2023年4月"
            className={inputClass}
          />
        </Field>
        <Field label="終了(空欄なら「現在」/ 開始と同じ値なら単発の出来事)">
          <input
            name="endLabel"
            defaultValue={entry?.endLabel ?? ""}
            placeholder="2027年3月"
            className={inputClass}
          />
        </Field>
        <Field label="表示順(小さいほど先頭)">
          <input
            name="sortOrder"
            type="number"
            defaultValue={entry?.sortOrder ?? 0}
            className={inputClass}
          />
        </Field>
      </div>
      <Field label="説明">
        <textarea
          name="description"
          rows={4}
          defaultValue={entry?.description}
          className={inputClass}
        />
      </Field>
      <FormError error={state.error} />
      <div>
        <SubmitButton>保存する</SubmitButton>
      </div>
    </form>
  );
}
