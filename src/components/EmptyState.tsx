import type { ReactNode } from "react";

export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <svg viewBox="0 0 72 72" aria-hidden="true" width={56} height={56}>
        <circle cx="36" cy="36" r="27" fill="none" stroke="var(--line)" strokeWidth="6" strokeDasharray="38 4.4" />
        <circle cx="36" cy="36" r="4" fill="var(--line)" />
      </svg>
      <h2>{title}</h2>
      <div className="empty-body">{children}</div>
      {action}
    </div>
  );
}
