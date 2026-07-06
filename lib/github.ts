/**
 * GitHub API クライアント。
 * AI に渡す情報は README・説明文・コミットメッセージ程度に絞り、
 * ソースコード全体は取得しない(private リポジトリの機密情報保護のため)。
 */

const API_BASE = "https://api.github.com";

export type RepoMeta = {
  fullName: string;
  name: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  pushedAt: Date;
  isPrivate: boolean;
  fork: boolean;
};

function headers(token?: string): HeadersInit {
  return {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio-scanner",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function ghFetch(path: string, token?: string): Promise<Response> {
  return fetch(`${API_BASE}${path}`, {
    headers: headers(token),
    cache: "no-store",
  });
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function toRepoMeta(repo: any): RepoMeta {
  return {
    fullName: repo.full_name,
    name: repo.name,
    description: repo.description ?? null,
    htmlUrl: repo.html_url,
    homepage: repo.homepage || null,
    language: repo.language ?? null,
    topics: repo.topics ?? [],
    pushedAt: new Date(repo.pushed_at),
    isPrivate: Boolean(repo.private),
    fork: Boolean(repo.fork),
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** 指定ユーザーの公開リポジトリ一覧(fork は除外) */
export async function fetchPublicRepos(
  username: string,
  token?: string,
): Promise<RepoMeta[]> {
  const res = await ghFetch(
    `/users/${username}/repos?per_page=100&sort=pushed`,
    token,
  );
  if (!res.ok) {
    throw new Error(`GitHub API エラー (${res.status}): 公開リポジトリの取得に失敗`);
  }
  const repos = (await res.json()) as unknown[];
  return repos.map(toRepoMeta).filter((r) => !r.fork);
}

/** 単一リポジトリのメタデータ(private リポジトリは専用 PAT が必要) */
export async function fetchRepo(
  fullName: string,
  token?: string,
): Promise<RepoMeta | null> {
  const res = await ghFetch(`/repos/${fullName}`, token);
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`GitHub API エラー (${res.status}): ${fullName} の取得に失敗`);
  }
  return toRepoMeta(await res.json());
}

/** README の本文と blob SHA。存在しない場合は null。 */
export async function fetchReadme(
  fullName: string,
  token?: string,
): Promise<{ content: string; sha: string } | null> {
  const res = await ghFetch(`/repos/${fullName}/readme`, token);
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`GitHub API エラー (${res.status}): ${fullName} の README 取得に失敗`);
  }
  const data = (await res.json()) as { content: string; sha: string };
  const content = Buffer.from(data.content, "base64").toString("utf-8");
  return { content, sha: data.sha };
}

/** 指定日時以降のコミットメッセージ(1行目のみ・最大20件) */
export async function fetchCommitMessages(
  fullName: string,
  since: Date | null,
  token?: string,
): Promise<string[]> {
  const sinceParam = since ? `&since=${since.toISOString()}` : "";
  const res = await ghFetch(
    `/repos/${fullName}/commits?per_page=20${sinceParam}`,
    token,
  );
  if (!res.ok) return [];
  const commits = (await res.json()) as Array<{
    commit: { message: string };
  }>;
  return commits.map((c) => c.commit.message.split("\n")[0]);
}
