import { desc } from "drizzle-orm";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteMessage, toggleMessageRead } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/date";
import { contactMessages, db } from "@/lib/db";

export default async function AdminMessagesPage() {
  await requireAdmin();
  const messages = await db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.createdAt));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">お問い合わせメッセージ</h1>
      {messages.length === 0 ? (
        <p className="text-muted">メッセージはまだありません。</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {messages.map((msg) => (
            <li
              key={msg.id}
              className={`flex flex-col gap-2 rounded-xl border bg-card p-4 ${
                msg.read ? "border-border opacity-70" : "border-accent/40"
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                {!msg.read && (
                  <span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">
                    未読
                  </span>
                )}
                <span className="font-medium">{msg.name}</span>
                <a
                  href={`mailto:${msg.email}`}
                  className="text-sm text-muted hover:text-accent"
                >
                  {msg.email}
                </a>
                <span className="ml-auto text-xs text-muted">
                  {formatDateTime(msg.createdAt)}
                </span>
              </div>
              <p className="whitespace-pre-line text-sm">{msg.message}</p>
              <div className="flex gap-2">
                <form action={toggleMessageRead}>
                  <input type="hidden" name="id" value={msg.id} />
                  <button className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:border-accent hover:text-accent">
                    {msg.read ? "未読に戻す" : "既読にする"}
                  </button>
                </form>
                <form action={deleteMessage}>
                  <input type="hidden" name="id" value={msg.id} />
                  <DeleteButton confirmMessage="このメッセージを削除しますか?" />
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
