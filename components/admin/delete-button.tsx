"use client";

export function DeleteButton({
  label = "削除",
  confirmMessage = "本当に削除しますか?",
}: {
  label?: string;
  confirmMessage?: string;
}) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!window.confirm(confirmMessage)) e.preventDefault();
      }}
      className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium text-red-500 transition hover:bg-red-500/10 dark:border-red-900"
    >
      {label}
    </button>
  );
}
