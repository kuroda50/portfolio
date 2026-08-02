"use client";

import { useActionState } from "react";
import { saveWork, type ActionState } from "@/lib/actions/admin";
import {
  CheckboxField,
  Field,
  FormError,
  SubmitButton,
  inputClass,
} from "@/components/admin/ui";
import type { Work } from "@/lib/db";

const initialState: ActionState = { ok: false };

export function WorkForm({ work }: { work?: Work }) {
  const [state, formAction] = useActionState(saveWork, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={work?.id ?? 0} />
      <Field label="タイトル *">
        <input
          name="title"
          required
          defaultValue={work?.title}
          className={inputClass}
        />
      </Field>
      <Field label="スラッグ(URL 用・空欄なら自動生成)">
        <input name="slug" defaultValue={work?.slug} className={inputClass} />
      </Field>
      <Field label="概要(一覧カードに表示)">
        <textarea
          name="summary"
          rows={2}
          defaultValue={work?.summary}
          className={inputClass}
        />
      </Field>
      <Field label="詳細説明(Markdown 可)">
        <textarea
          name="description"
          rows={10}
          defaultValue={work?.description}
          className={inputClass}
        />
      </Field>
      <Field label="技術スタック(カンマ区切り)">
        <input
          name="techStack"
          defaultValue={work?.techStack.join(", ")}
          placeholder="Next.js, TypeScript, PostgreSQL"
          className={inputClass}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="GitHub リポジトリ URL">
          <input
            name="repoUrl"
            type="url"
            defaultValue={work?.repoUrl ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="公開サイト URL">
          <input
            name="liveUrl"
            type="url"
            defaultValue={work?.liveUrl ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="App Store URL">
          <input
            name="appStoreUrl"
            type="url"
            defaultValue={work?.appStoreUrl ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="Google Play URL">
          <input
            name="playStoreUrl"
            type="url"
            defaultValue={work?.playStoreUrl ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="デモ動画 URL">
          <input
            name="demoUrl"
            type="url"
            defaultValue={work?.demoUrl ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="紹介記事 URL">
          <input
            name="articleUrl"
            type="url"
            defaultValue={work?.articleUrl ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="画像 URL">
          <input
            name="imageUrl"
            type="url"
            defaultValue={work?.imageUrl ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="監視対象 GitHub リポジトリ (owner/name)">
          <input
            name="githubRepo"
            defaultValue={work?.githubRepo ?? ""}
            placeholder="kuroda50/example-repo"
            className={inputClass}
          />
        </Field>
        <Field label="表示順(小さいほど先頭)">
          <input
            name="sortOrder"
            type="number"
            defaultValue={work?.sortOrder ?? 0}
            className={inputClass}
          />
        </Field>
      </div>
      <div className="flex gap-6">
        <CheckboxField
          label="公開する"
          name="published"
          defaultChecked={work?.published}
        />
        <CheckboxField
          label="ピックアップ(代表作)"
          name="featured"
          defaultChecked={work?.featured}
        />
      </div>
      <FormError error={state.error} />
      <div>
        <SubmitButton>保存する</SubmitButton>
      </div>
    </form>
  );
}
