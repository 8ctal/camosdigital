import type { ReactNode } from "react";

type SceneFrameProps = {
  /** short handle shown in the browser-chrome strip */
  tag: string;
  children: ReactNode;
  className?: string;
};

/**
 * Shared browser-chrome shell for the service scenes — same visual
 * language as the portfolio mockup frames, so scenes read as product
 * surfaces, not illustrations.
 */
export function SceneFrame({ tag, children, className = "" }: SceneFrameProps) {
  return (
    <figure
      className={`relative overflow-hidden rounded-xl border border-line-dark bg-paper2 shadow-[0_1px_2px_rgba(12,12,18,0.06),0_32px_64px_-32px_rgba(12,12,18,0.4)] ${className}`}
    >
      <figcaption className="flex items-center gap-1.5 border-b border-line-dark bg-paper1 px-4 py-2.5">
        <span className="h-2 w-2 rounded-full bg-ink0/15" />
        <span className="h-2 w-2 rounded-full bg-ink0/15" />
        <span className="h-2 w-2 rounded-full bg-ink0/15" />
        <span className="annotation ml-2 truncate">{tag}</span>
      </figcaption>
      {children}
    </figure>
  );
}
