# Portfolio

個人ポートフォリオサイト。Next.js (App Router) + Vercel で動作し、GitHub リポジトリの自動スキャンと AI による更新提案機能を備える。

## 構成

| 要素 | 技術 |
|---|---|
| フレームワーク | Next.js 16 (App Router) / Fluid Compute |
| DB | Neon Postgres (Vercel Marketplace) + Drizzle ORM |
| 認証 | Clerk (Vercel Marketplace) — 管理画面のみ |
| AI | Vercel AI Gateway 経由の Claude (`anthropic/claude-opus-4-8`) |
| スパム対策 | Vercel BotID (連絡先フォーム) |
| 定期実行 | Vercel Cron (毎日 6:00 JST に GitHub スキャン) |

## ページ

- 公開: ホーム `/`・作品一覧 `/works`・作品詳細 `/works/[slug]`・自己紹介 `/about`・経歴 `/career`・スキル `/skills`・連絡先 `/contact`
- 管理画面: `/admin` 以下(Clerk サインイン + `ADMIN_EMAILS` のメールアドレスのみアクセス可。スマホ対応)

## 編集フロー

1. **自動提案**: Cron (または管理画面の「今すぐスキャン」) が GitHub をスキャン
   - `GITHUB_USERNAME` の公開リポジトリに新規リポジトリ → 「新しい作品」の追加提案
   - 掲載済み作品のリポジトリが更新 (README 変更等) → 「説明文の更新案」
   - private リポジトリ (`PRIVATE_REPOS`) も専用 read-only PAT で監視。AI に渡すのは README・説明・コミットメッセージのみ
2. 提案は即公開されず **pending** として保存され、`/admin/proposals` に一覧表示
3. 管理画面で内容を確認・編集し「承認して公開に反映」した時点で初めて公開コンテンツに反映(却下も可)
4. 手動編集: 作品・プロフィール・スキル・経歴・更新履歴はすべて `/admin` から直接 CRUD 可能(更新履歴は公開ページを廃止しており、データのみ残っている)

## セットアップ

```bash
npm install
# Vercel 統合 (Neon / Clerk) を接続して環境変数を取得
vercel link && vercel env pull .env.local
# スキーマ反映と初期データ投入
npm run db:push
npm run db:seed
npm run dev
```

環境変数の一覧は [.env.example](.env.example) を参照。

### private リポジトリ「貯金彼女」の監視設定

1. GitHub → Settings → Developer settings → Fine-grained personal access tokens で、対象リポジトリのみ・Contents: Read-only の PAT を発行
2. Vercel の環境変数に `GITHUB_PRIVATE_TOKEN`(発行した PAT)と `PRIVATE_REPOS`(`owner/repo-name`)を設定
3. `/admin/works` で「貯金彼女」の「監視対象 GitHub リポジトリ」に同じ `owner/repo-name` を設定

## スクリプト

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバー |
| `npm run build` | 本番ビルド |
| `npm run check` | lint + 本番ビルド(型検査を含む) |
| `npm run typecheck` | 型検査のみ |
| `npm run db:backup` | 公開コンテンツを `.content-backup/` に JSON で保存(読み取りのみ) |
| `npm run db:push` | Drizzle スキーマを DB に反映 |
| `npm run db:seed` | 初期データ投入(冪等) |
