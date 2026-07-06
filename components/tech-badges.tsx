export function TechBadges({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((tech) => (
        <span
          key={tech}
          className="rounded-full border border-border bg-background px-2.5 py-0.5 text-xs text-muted"
        >
          {tech}
        </span>
      ))}
    </div>
  );
}
