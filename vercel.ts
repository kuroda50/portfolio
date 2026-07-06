import type { VercelConfig } from "@vercel/config/v1";

export const config: VercelConfig = {
  // 毎日 21:00 UTC (= 日本時間 6:00) に GitHub スキャンを実行
  crons: [{ path: "/api/cron/scan", schedule: "0 21 * * *" }],
};
