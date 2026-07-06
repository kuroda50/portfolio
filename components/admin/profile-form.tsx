"use client";

import { useActionState } from "react";
import { saveProfile, type ActionState } from "@/lib/actions/admin";
import { Field, FormError, SubmitButton, inputClass } from "@/components/admin/ui";
import type { Profile } from "@/lib/db";

const initialState: ActionState = { ok: false };

export function ProfileForm({ profile }: { profile: Profile | null }) {
  const [state, formAction] = useActionState(saveProfile, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="名前 *">
          <input
            name="name"
            required
            defaultValue={profile?.name}
            className={inputClass}
          />
        </Field>
        <Field label="肩書き">
          <input
            name="title"
            defaultValue={profile?.title}
            placeholder="モバイルアプリ開発者"
            className={inputClass}
          />
        </Field>
      </div>
      <Field label="自己紹介(Markdown 可)">
        <textarea
          name="bio"
          rows={10}
          defaultValue={profile?.bio}
          className={inputClass}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="アバター画像 URL">
          <input
            name="avatarUrl"
            type="url"
            defaultValue={profile?.avatarUrl ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="所在地">
          <input
            name="location"
            defaultValue={profile?.location ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="公開メールアドレス">
          <input
            name="email"
            type="email"
            defaultValue={profile?.email ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="GitHub URL">
          <input
            name="githubUrl"
            type="url"
            defaultValue={profile?.githubUrl ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="X (Twitter) URL">
          <input
            name="xUrl"
            type="url"
            defaultValue={profile?.xUrl ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="LinkedIn URL">
          <input
            name="linkedinUrl"
            type="url"
            defaultValue={profile?.linkedinUrl ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="Web サイト URL">
          <input
            name="websiteUrl"
            type="url"
            defaultValue={profile?.websiteUrl ?? ""}
            className={inputClass}
          />
        </Field>
      </div>
      <FormError error={state.error} />
      {state.ok && <p className="text-sm text-accent">保存しました。</p>}
      <div>
        <SubmitButton>保存する</SubmitButton>
      </div>
    </form>
  );
}
