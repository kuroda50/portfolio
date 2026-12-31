<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# このリポジトリ

就活・転職向けの個人ポートフォリオ。Next.js 16 (App Router) + Neon Postgres (Drizzle) + Clerk + Vercel。構成とセットアップは [README.md](README.md)。

**リポジトリは public。** 非公開の作品情報・未公開の数値・個人の連絡先・バックアップをコミットしない。

## 変更の種類

- **掲載内容**(作品・経歴・スキル・自己紹介)は DB にある。更新履歴 (`updates`) は公開ページを廃止しており、データと管理画面だけが残っている。コードを探さず、`update-content` skill の手順で更新する。デプロイは不要。
- **見た目・機能**はコードを変更する。`main` への push で本番、他ブランチへの push で preview がデプロイされる。

## 本番 DB の扱い

`DATABASE_URL` は Production / Preview / Development で共通。**ローカルの管理画面・連絡先フォーム・スクリプトからの書き込みも本番に反映される。**

- 動作確認で管理画面の保存や連絡先フォームの送信をしない。
- 書き込みの前に `npm run db:backup` を実行する。
- `db:push`・`db:seed`・データの書き込みは、内容を示してユーザーの承認を得てから行う。
- スキーマ変更は、稼働中のコードが壊れない順に反映する(列の追加は push の前、削除は後)。
- `db:push` と `db:seed` は `.env.local` を読まない。`DATABASE_URL` を環境変数で渡す。

## 規約

- 日付の表示は `lib/date.ts` の関数を使う。`toLocaleDateString` を直接呼ぶと Vercel (UTC) で日付がずれる。
- 公開ページの取得処理は `lib/queries.ts`、管理画面の更新処理は `lib/actions/admin.ts` に置く。
- `/admin` のページと管理用の Server Action は、それぞれ先頭で `requireAdmin()` を呼ぶ。layout の判定は表示用で保護にならず、`middleware.ts` はサインインの有無しか見ない。
- 作品などに列を足すときは、`lib/db/schema.ts`・管理画面のフォーム・`lib/actions/admin.ts`・公開ページの4か所を揃える。

## 検証

1. `npm run lint` と `npm run build`(型検査を含む)は互いに独立なので並列に実行する。まとめて回すなら `npm run check`。
2. 見た目を変えたら `npm run dev` で起動し、対象ページを幅 375px と 1280px で表示して確認する。
