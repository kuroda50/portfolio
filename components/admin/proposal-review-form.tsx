"use client";

import { useActionState } from "react";
import {
  approveProposal,
  rejectProposal,
  type ActionState,
} from "@/lib/actions/admin";
import { Field, FormError, inputClass } from "@/components/admin/ui";
import type { Proposal, Work } from "@/lib/db";

const initialState: ActionState = { ok: false };

export function ProposalReviewForm({
  proposal,
  targetWork,
}: {
  proposal: Proposal;
  targetWork: Work | null;
}) {
  const [state, formAction, pending] = useActionState(
    approveProposal,
    initialState,
  );
  const payload = proposal.payload;

  return (
    <div className="flex flex-col gap-6">
      {targetWork && (
        <section className="rounded-xl border border-border bg-card p-4">
          <h2 className="mb-2 text-sm font-semibold text-muted">
            現在の公開内容
          </h2>
          <p className="font-medium">{targetWork.title}</p>
          <p className="mt-1 text-sm text-muted">{targetWork.summary}</p>
          {targetWork.description && (
            <p className="mt-2 line-clamp-4 whitespace-pre-line text-xs text-muted">
              {targetWork.description}
            </p>
          )}
        </section>
      )}

      <form action={formAction} className="flex flex-col gap-4">
        <input type="hidden" name="id" value={proposal.id} />
        <h2 className="text-sm font-semibold text-accent">
          提案内容(承認前に自由に編集できます)
        </h2>

        {proposal.type === "news" ? (
          <>
            <Field label="タイトル">
              <input
                name="newsTitle"
                defaultValue={payload.newsTitle ?? proposal.title}
                className={inputClass}
              />
            </Field>
            <Field label="本文(Markdown 可)">
              <textarea
                name="newsBody"
                rows={6}
                defaultValue={payload.newsBody ?? ""}
                className={inputClass}
              />
            </Field>
          </>
        ) : (
          <>
            <Field label="作品タイトル">
              <input
                name="title"
                defaultValue={payload.title ?? targetWork?.title ?? ""}
                className={inputClass}
              />
            </Field>
            <Field label="概要">
              <textarea
                name="summary"
                rows={2}
                defaultValue={payload.summary ?? targetWork?.summary ?? ""}
                className={inputClass}
              />
            </Field>
            <Field label="詳細説明(Markdown 可)">
              <textarea
                name="description"
                rows={10}
                defaultValue={
                  payload.description ?? targetWork?.description ?? ""
                }
                className={inputClass}
              />
            </Field>
            <Field label="技術スタック(カンマ区切り)">
              <input
                name="techStack"
                defaultValue={(payload.techStack ?? targetWork?.techStack ?? []).join(", ")}
                className={inputClass}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="リポジトリ URL">
                <input
                  name="repoUrl"
                  type="url"
                  defaultValue={payload.repoUrl ?? targetWork?.repoUrl ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label="公開サイト URL">
                <input
                  name="liveUrl"
                  type="url"
                  defaultValue={payload.liveUrl ?? targetWork?.liveUrl ?? ""}
                  className={inputClass}
                />
              </Field>
            </div>
          </>
        )}

        <FormError error={state.error} />
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:bg-accent-hover disabled:opacity-60 dark:text-neutral-900"
          >
            {pending ? "反映中…" : "承認して公開に反映"}
          </button>
        </div>
      </form>

      <form action={rejectProposal}>
        <input type="hidden" name="id" value={proposal.id} />
        <button
          type="submit"
          className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-muted transition hover:border-red-400 hover:text-red-500"
        >
          却下する
        </button>
      </form>
    </div>
  );
}
