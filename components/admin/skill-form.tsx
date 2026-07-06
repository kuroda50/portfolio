"use client";

import { useActionState } from "react";
import { saveSkill, type ActionState } from "@/lib/actions/admin";
import { Field, FormError, SubmitButton, inputClass } from "@/components/admin/ui";
import type { Skill } from "@/lib/db";

const initialState: ActionState = { ok: false };

export function SkillForm({ skill }: { skill?: Skill }) {
  const [state, formAction] = useActionState(saveSkill, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={skill?.id ?? 0} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="スキル名 *">
          <input
            name="name"
            required
            defaultValue={skill?.name}
            placeholder="TypeScript"
            className={inputClass}
          />
        </Field>
        <Field label="カテゴリ">
          <input
            name="category"
            defaultValue={skill?.category ?? ""}
            placeholder="言語 / フレームワーク / ツール など"
            className={inputClass}
          />
        </Field>
        <Field label="習熟度 (1〜5)">
          <input
            name="level"
            type="number"
            min={1}
            max={5}
            defaultValue={skill?.level ?? 3}
            className={inputClass}
          />
        </Field>
        <Field label="表示順">
          <input
            name="sortOrder"
            type="number"
            defaultValue={skill?.sortOrder ?? 0}
            className={inputClass}
          />
        </Field>
      </div>
      <Field label="補足メモ">
        <input
          name="note"
          defaultValue={skill?.note ?? ""}
          placeholder="実務3年 など"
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
