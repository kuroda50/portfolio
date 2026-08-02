/**
 * 日付の表示ユーティリティ。
 * サーバーのタイムゾーン (Vercel は UTC) で解釈すると JST の日付が1日ずれるため、
 * 表示は必ず Asia/Tokyo に固定する。
 */
const TIME_ZONE = "Asia/Tokyo";

/** 例: 2026/6/3 */
export function formatDate(date: Date) {
  return date.toLocaleDateString("ja-JP", { timeZone: TIME_ZONE });
}

/** 例: 2026/6/3 9:00:00 */
export function formatDateTime(date: Date) {
  return date.toLocaleString("ja-JP", { timeZone: TIME_ZONE });
}

/**
 * <input type="date"> 用の YYYY-MM-DD。
 * sv-SE ロケールがこの形式を返す。サーバー (UTC) とブラウザ (JST) で
 * 同じ値になるよう、こちらもタイムゾーンを固定する。
 */
export function toDateInputValue(date: Date) {
  return date.toLocaleDateString("sv-SE", { timeZone: TIME_ZONE });
}
