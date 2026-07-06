"use client";

import { useActionState } from "react";
import { saveUpdate, type ActionState } from "@/lib/actions/admin";
import {
  CheckboxField,
  Field,
  FormError,
  SubmitButton,
  inputClass,
} from "@/components/admin/ui";
import type { Update } from "@/lib/db";

const initialState: ActionState = { ok: false };

function toDateInputValue(date: Date | undefined): string {
  const d = date ?? new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 10);
}

export function UpdateForm({ update }: { update?: Update }) {
  const [state, formAction] = useActionState(saveUpdate, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={update?.id ?? 0} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="タイトル *">
          <input
            name="title"
            required
            defaultValue={update?.title}
            className={inputClass}
          />
        </Field>
        <Field label="日付">
          <input
            name="date"
            type="date"
            defaultValue={toDateInputValue(update?.date)}
            className={inputClass}
          />
        </Field>
      </div>
      <Field label="本文(Markdown 可)">
        <textarea
          name="body"
          rows={6}
          defaultValue={update?.body}
          className={inputClass}
        />
      </Field>
      <CheckboxField
        label="公開する"
        name="published"
        defaultChecked={update?.published ?? true}
      />
      <FormError error={state.error} />
      <div>
        <SubmitButton>保存する</SubmitButton>
      </div>
    </form>
  );
}
