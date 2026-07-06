import { runScan } from "@/lib/scan";

/** Fluid Compute 前提で長めの実行時間を確保(AI 生成を含むため) */
export const maxDuration = 300;

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (
    !process.env.CRON_SECRET ||
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await runScan();
  return Response.json(result);
}
