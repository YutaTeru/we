# English Learning MVP (Next.js + Supabase)

Minimal, secure-by-default skeleton focused on audio playback, file viewing, and exercises.

## Quickstart (Local)

```bash
pnpm i
npx supabase db push
npx supabase db query < scripts/seed.sql
pnpm dev
```

Create a `.env.local` (we included an example). Required values:
```env
NEXT_PUBLIC_SUPABASE_URL=...   # e.g. https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Deploy to Vercel

1. Pushこのリポジトリを GitHub へ。
2. Vercel で「New Project」→ このリポジトリを選択。
3. **Environment Variables** に以下を設定（Production/Preview すべて）:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL`（例: `https://<your-vercel-domain>`）
4. Deploy を実行。

> Supabase 側の DB は、Vercel のDeploy後も **Supabase CLI** で `db push` を流すか、ダッシュボードのSQL Editorで `supabase/migrations/*.sql` を順に適用してください（0001→0002→0003）。

## GitHub Actions (CI)

`.github/workflows/ci.yml` を同梱。`lint` / `typecheck` / `build` を実行します。
Playwright の E2E はデフォルト無効（`if: false`）。環境が整ったら有効に切替えてください。

## Notes

- Demo audio uses public URLs. For private storage, upload files to `audio` bucket and set `media_assets.bucket/path` then the app will use signed URLs via `/api/media/authorize`.
- RLS: Courses public or owner/enrolled users can read related lessons/media/exercises/transcripts.
- Submissions & Progress are user-scoped by RLS.
