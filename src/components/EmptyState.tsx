import Link from "next/link";

export function EmptyState({
  text,
  icon = "📭",
  action,
  compact,
}: {
  text: string;
  icon?: string;
  action?: { href: string; label: string };
  compact?: boolean;
}) {
  return (
    <div className={`empty-state ${compact ? "empty-state-compact" : ""}`}>
      <span className="empty-state-icon" aria-hidden>{icon}</span>
      <p>{text}</p>
      {action && <Link href={action.href} className="btn-ghost">{action.label}</Link>}
    </div>
  );
}
