import type { ReactNode } from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Timeline — ported from design-ideas/timeline.txt onto the project's tokens.
 *
 * The status system (pending → active → completed) drives each node and the
 * connector between steps; whoever owns the scroll decides which step is
 * active. Rendered as an <ol> because the order is the meaning.
 *
 * Two layouts in one, by breakpoint: on phones the rail runs down a left spine
 * with every step to its right; from `lg` the spine moves to the centre and
 * each step splits — the phase title on the left of the line, its detail on the
 * right — so the section reads across instead of filling the whole column.
 */

export type TimelineStatus = "pending" | "active" | "completed";

export type TimelineStep = {
  id: string;
  title: string;
  description?: string;
  /** short cadence label — "48 horas" */
  meta?: string;
  icon?: ReactNode;
  /** accent for this step's node, connector and numeral */
  color?: string;
  /** anything extra under the description — a link, a note */
  content?: ReactNode;
  status?: TimelineStatus;
};

/* left rail on phones (centre 18px), central spine from lg (centre 50%) */
const connectorVariants = cva(
  "absolute left-[18px] top-9 bottom-0 w-[2px] -translate-x-1/2 rounded-full transition-colors duration-500 lg:left-1/2",
  {
    variants: {
      status: {
        pending: "bg-line-dark-strong",
        active: "bg-line-dark-strong",
        completed: "",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

const nodeVariants = cva(
  "absolute left-[18px] top-0 z-10 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border-2 transition-all duration-400 lg:left-1/2",
  {
    variants: {
      status: {
        pending: "border-line-dark-strong bg-paper1 text-ink2",
        active: "bg-paper0",
        completed: "text-white",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

type TimelineProps = {
  steps: readonly TimelineStep[];
  /** show 01 / 02 / 03 numerals beside each title */
  numbered?: boolean;
  className?: string;
};

export function Timeline({ steps, numbered = false, className }: TimelineProps) {
  return (
    <ol className={cn("relative text-left", className)}>
      {steps.map((step, i) => {
        const status = step.status ?? "pending";
        const color = step.color ?? "var(--color-accent)";
        const isLit = status !== "pending";

        return (
          <li key={step.id} className="relative pb-12 last:pb-0 lg:pb-16">
            {i < steps.length - 1 ? (
              <span
                aria-hidden="true"
                className={cn(connectorVariants({ status }))}
                style={
                  status === "completed" ? { backgroundColor: color } : undefined
                }
              />
            ) : null}

            <span
              aria-hidden="true"
              className={cn(nodeVariants({ status }))}
              style={
                status === "completed"
                  ? { backgroundColor: color, borderColor: color }
                  : status === "active"
                    ? {
                        borderColor: color,
                        color,
                        boxShadow: `0 0 0 6px ${color}1f`,
                      }
                    : undefined
              }
            >
              {step.icon}
            </span>

            <div className="pl-14 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-16 lg:pl-0">
              {/* phase title — left of the spine, hugging it on desktop */}
              <div className="lg:pr-14 lg:text-right">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 lg:justify-end">
                  {numbered ? (
                    <span
                      aria-hidden="true"
                      className="annotation transition-colors duration-500"
                      style={{ color: isLit ? color : undefined }}
                    >
                      {`0${i + 1}`}
                    </span>
                  ) : null}
                  <h3 className="text-h3 font-bold text-ink0">{step.title}</h3>
                </div>
                {step.meta ? (
                  <span className="mt-3 inline-block rounded-full border border-line-dark bg-paper0 px-3 py-1 text-[0.6875rem] tracking-[0.08em] text-ink2">
                    {step.meta}
                  </span>
                ) : null}
              </div>

              {/* detail — right of the spine */}
              <div className="mt-3 lg:mt-0 lg:pl-14">
                <div className="rounded-2xl border border-line-dark bg-paper2 p-6 shadow-[0_20px_50px_-38px_rgba(12,12,18,0.6)] sm:p-7">
                  {step.description ? (
                    <p className="text-[0.9rem] leading-relaxed text-ink1">
                      {step.description}
                    </p>
                  ) : null}
                  {step.content}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
