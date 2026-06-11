import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Zyrak SectionHeader (design system §3 overline).
 * The ALL-CAPS letter-spaced overline that leads a content section
 * (e.g. FOYDALANUVCHILAR O'SISHI). Optional trailing action (a link / count).
 *
 *   <SectionHeader title="So'nggi faollik" action={<a>Barchasi</a>} />
 */
interface SectionHeaderProps {
  title: string;
  /** Trailing element, right-aligned — e.g. a "Barchasi →" link or count. */
  action?: ReactNode;
  className?: string;
}

export function SectionHeader({ title, action, className }: SectionHeaderProps) {
  return (
    <div className={cn("flex items-center justify-between gap-3 mb-3", className)}>
      <h2 className="zk-overline text-zk-tertiary">{title}</h2>
      {action && <div className="shrink-0 text-zk-caption">{action}</div>}
    </div>
  );
}
