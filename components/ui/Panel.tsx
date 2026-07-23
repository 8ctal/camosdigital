import type { ReactNode } from "react";

type PanelProps = {
  title: string;
  children: ReactNode;
  className?: string;
  /** dims the chrome for "dead software" moments (chapter 01) */
  muted?: boolean;
};

/**
 * Software panel chrome — every product surface on the page lives inside one
 * of these so the whole site reads as software, not marketing.
 */
export function Panel({ title, children, className = "", muted = false }: PanelProps) {
  return (
    <div className={`panel ${className}`}>
      <div
        className={`flex items-center gap-3 border-b border-line px-4 py-2.5 ${
          muted ? "opacity-60" : ""
        }`}
      >
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="size-2 rounded-full bg-[#2a2a33]" />
          <i className="size-2 rounded-full bg-[#2a2a33]" />
          <i className="size-2 rounded-full bg-[#2a2a33]" />
        </span>
        <span className="annotation truncate">{title}</span>
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </div>
  );
}
