import { generateObject } from "ai";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import {
  fetchCommitMessages,
  fetchPublicRepos,
  fetchReadme,
  fetchRepo,
  type RepoMeta,
} from "@/lib/github";
import {
  db,
  proposals,
  repoSnapshots,
  works,
  type Work,
} from "@/lib/db";

const GITHUB_USERNAME = process.env.GITHUB_USERNAME ?? "kuroda50";
/** AI Gateway 経由のモデル ID */
const AI_MODEL = process.env.AI_MODEL ?? "anthropic/claude-opus-4-8";
/** README は先頭部分のみ AI に渡す(機密露出とトークン量の抑制) */
const README_MAX_CHARS = 8000;

const proposalSchema = z.object({
  title: z.string().describe("作品タイトル(日本語、簡潔に)"),
  summary: z
    .string()
    .describe("作品一覧カードに表示する短い説明(日本語、100文字以内)"),
  description: z
    .string()
    .describe(
      "作品詳細ページ用の説明(日本語、Markdown形式。概要・主な機能・技術的な工夫を含める)",
    ),
  techStack: z
    .array(z.string())
    .describe("使用技術のリスト(例: Next.js, TypeScript)"),
  reason: z
    .string()
    .describe(
      "この提案を作成した理由と、既存の内容から何をどう変えたかの説明(日本語、レビュー者向け)",
    ),
});

type ScanTarget = {
  meta: RepoMeta;
  token?: string;
};

export type ScanResult = {
  scanned: number;
  proposalsCreated: number;
  errors: string[];
};

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max)}\n…(以下省略)` : text;
}

function repoContext(meta: RepoMeta, readme: string | null): string {
  return [
    `リポジトリ名: ${meta.fullName}`,
    `説明: ${meta.description ?? "(なし)"}`,
    `主要言語: ${meta.language ?? "(不明)"}`,
    `トピック: ${meta.topics.join(", ") || "(なし)"}`,
    `ホームページ: ${meta.homepage ?? "(なし)"}`,
    "",
    "--- README ---",
    readme ? truncate(readme, README_MAX_CHARS) : "(README なし)",
  ].join("\n");
}

async function generateNewWorkProposal(meta: RepoMeta, readme: string | null) {
  const { object } = await generateObject({
    model: AI_MODEL,
    schema: proposalSchema,
    prompt: [
      "あなたは個人開発者のポートフォリオサイトの編集アシスタントです。",
      "以下の GitHub リポジトリ情報から、ポートフォリオの「作品」として掲載するための紹介文を日本語で作成してください。",
      "事実に基づき、README に書かれていないことを推測で盛らないでください。",
      "",
      repoContext(meta, readme),
    ].join("\n"),
  });
  return object;
}

async function generateUpdateProposal(
  meta: RepoMeta,
  readme: string | null,
  work: Work,
  commitMessages: string[],
) {
  const { object } = await generateObject({
    model: AI_MODEL,
    schema: proposalSchema,
    prompt: [
      "あなたは個人開発者のポートフォリオサイトの編集アシスタントです。",
      "GitHub リポジトリが更新されました。最新の README とコミットメッセージを踏まえ、ポートフォリオ掲載中の作品紹介文の更新案を日本語で作成してください。",
      "変更が軽微な場合は既存の文章を尊重し、必要な箇所だけ改善してください。事実に基づき、推測で盛らないでください。",
      "",
      "--- 現在の掲載内容 ---",
      `タイトル: ${work.title}`,
      `概要: ${work.summary}`,
      `詳細説明:\n${work.description}`,
      `技術スタック: ${work.techStack.join(", ")}`,
      "",
      "--- 最近のコミットメッセージ ---",
      commitMessages.length > 0 ? commitMessages.join("\n") : "(取得なし)",
      "",
      repoContext(meta, readme),
    ].join("\n"),
  });
  return object;
}

async function hasPendingProposal(repo: string): Promise<boolean> {
  const rows = await db
    .select({ id: proposals.id })
    .from(proposals)
    .where(
      and(eq(proposals.githubRepo, repo), eq(proposals.status, "pending")),
    )
    .limit(1);
  return rows.length > 0;
}

async function upsertSnapshot(
  meta: RepoMeta,
  readmeSha: string | null,
): Promise<void> {
  const values = {
    isPrivate: meta.isPrivate,
    description: meta.description,
    pushedAt: meta.pushedAt,
    readmeSha,
    lastScannedAt: new Date(),
  };
  await db
    .insert(repoSnapshots)
    .values({ repo: meta.fullName, ...values })
    .onConflictDoUpdate({ target: repoSnapshots.repo, set: values });
}

async function scanTarget(target: ScanTarget): Promise<number> {
  const { meta, token } = target;
  const repo = meta.fullName;

  const [snapshot] = await db
    .select()
    .from(repoSnapshots)
    .where(eq(repoSnapshots.repo, repo))
    .limit(1);
  const [work] = await db
    .select()
    .from(works)
    .where(eq(works.githubRepo, repo))
    .limit(1);

  // 前回スキャンから push がなければ README も変わっていないとみなし、
  // API 呼び出しを節約して終了する
  const pushedSincelastScan =
    !snapshot || !snapshot.pushedAt || meta.pushedAt > snapshot.pushedAt;
  if (!pushedSincelastScan) {
    await upsertSnapshot(meta, snapshot?.readmeSha ?? null);
    return 0;
  }

  // 同じリポジトリに未処理の提案が残っている間は重複提案を作らない
  if (await hasPendingProposal(repo)) {
    return 0;
  }

  const readme = await fetchReadme(repo, token);
  const readmeChanged = readme?.sha !== snapshot?.readmeSha;

  let created = 0;

  if (!work) {
    // 未掲載のリポジトリ → 新しい作品として追加提案
    const generated = await generateNewWorkProposal(meta, readme?.content ?? null);
    await db.insert(proposals).values({
      type: "new_work",
      githubRepo: repo,
      title: `新しい作品: ${generated.title}`,
      reason: generated.reason,
      payload: {
        title: generated.title,
        summary: generated.summary,
        description: generated.description,
        techStack: generated.techStack,
        repoUrl: meta.isPrivate ? undefined : meta.htmlUrl,
        liveUrl: meta.homepage ?? undefined,
      },
    });
    created = 1;
  } else if (readmeChanged || !snapshot) {
    // 掲載済み作品のリポジトリが更新された → 説明文の更新案
    const commitMessages = await fetchCommitMessages(
      repo,
      snapshot?.pushedAt ?? null,
      token,
    );
    const generated = await generateUpdateProposal(
      meta,
      readme?.content ?? null,
      work,
      commitMessages,
    );
    await db.insert(proposals).values({
      type: "work_update",
      workId: work.id,
      githubRepo: repo,
      title: `説明文の更新案: ${work.title}`,
      reason: generated.reason,
      payload: {
        title: generated.title,
        summary: generated.summary,
        description: generated.description,
        techStack: generated.techStack,
      },
    });
    created = 1;
  }

  await upsertSnapshot(meta, readme?.sha ?? null);
  return created;
}

/**
 * GitHub をスキャンして提案を生成する。
 * - 公開リポジトリ: GITHUB_USERNAME のもの全件(fork 除く)
 * - private リポジトリ: PRIVATE_REPOS (カンマ区切り owner/name) を
 *   GITHUB_PRIVATE_TOKEN(read-only fine-grained PAT)で取得
 */
export async function runScan(): Promise<ScanResult> {
  const errors: string[] = [];
  const targets: ScanTarget[] = [];

  const publicToken = process.env.GITHUB_TOKEN || undefined;
  try {
    const publicRepos = await fetchPublicRepos(GITHUB_USERNAME, publicToken);
    targets.push(...publicRepos.map((meta) => ({ meta, token: publicToken })));
  } catch (e) {
    errors.push(e instanceof Error ? e.message : "公開リポジトリの取得に失敗");
  }

  const privateRepoNames = (process.env.PRIVATE_REPOS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const privateToken = process.env.GITHUB_PRIVATE_TOKEN || undefined;
  for (const name of privateRepoNames) {
    if (!privateToken) {
      errors.push(`GITHUB_PRIVATE_TOKEN 未設定のため ${name} をスキップ`);
      continue;
    }
    try {
      const meta = await fetchRepo(name, privateToken);
      if (meta) {
        targets.push({ meta, token: privateToken });
      } else {
        errors.push(`リポジトリ ${name} が見つかりません(PAT のスコープを確認)`);
      }
    } catch (e) {
      errors.push(e instanceof Error ? e.message : `${name} の取得に失敗`);
    }
  }

  let proposalsCreated = 0;
  for (const target of targets) {
    try {
      proposalsCreated += await scanTarget(target);
    } catch (e) {
      errors.push(
        `${target.meta.fullName}: ${e instanceof Error ? e.message : "スキャン失敗"}`,
      );
    }
  }

  return { scanned: targets.length, proposalsCreated, errors };
}
