import type { ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Timeline — ported from design-ideas/timeline.txt onto the project's tokens.
 *
 * What came across: the status system (pending → active → completed) driving
 * the node and the connector between steps, the icon-in-node rail, and the
 * spacing variants. What did not: the horizontal orientation and its
 * ScrollArea dependency (@radix-ui/react-scroll-area is not installed and no
 * surface asks for it) and the Date formatting — our steps carry a written
 * cadence ("día 1", "semana 6"), not timestamps.
 *
 * Presentational and status-driven: whoever owns the scroll decides which step
 * is active. Rendered as an <ol> because the order is the meaning.
 */

export type TimelineStatus = "pending" | "active" | "completed";

export type TimelineStep = {
  id: string;
  title: string;
  description?: string;
  /** short cadence label, right-aligned in the header — "48 horas" */
  meta?: string;
  icon?: ReactNode;
  /** accent for this step's node, connector and numeral */
  color?: string;
  /** anything extra under the description — deliverables, a link */
  content?: ReactNode;
  status?: TimelineStatus;
};

const listVariants = cva("relative text-left", {
  variants: {
    variant: { default: "", compact: "", spacious: "" },
  },
  defaultVariants: { variant: "default" },
});

const itemVariants = cva("relative flex gap-5 last:pb-0", {
  variants: {
    variant: {
      default: "pb-10",
      compact: "pb-6",
      spacious: "pb-16",
    },
  },
  defaultVariants: { variant: "default" },
});

/** the segment linking this node to the next one; it inherits this step's status */
const connectorVariants = cva(
  "absolute left-[17px] top-10 bottom-0 w-[2px] rounded-full transition-colors duration-500",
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
  "relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-400",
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

type TimelineProps = VariantProps<typeof itemVariants> & {
  steps: readonly TimelineStep[];
  /** show 01 / 02 / 03 numerals in each header */
  numbered?: boolean;
  className?: string;
};

export function Timeline({
  steps,
  variant,
  numbered = false,
  className,
}: TimelineProps) {
  return (
    <ol className={cn(listVariants({ variant }), className)}>
      {steps.map((step, i) => {
        const status = step.status ?? "pending";
        const color = step.color ?? "var(--color-accent)";
        const isLit = status !== "pending";

        return (
          <li key={step.id} className={cn(itemVariants({ variant }))}>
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

            <div className="min-w-0 flex-1">
              <div className="rounded-2xl border border-line-dark bg-paper2 p-6 shadow-[0_20px_50px_-38px_rgba(12,12,18,0.6)] sm:p-7">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  {numbered ? (
                    <span
                      aria-hidden="true"
                      className="annotation transition-colors duration-500"
                      style={{ color: isLit ? color : undefined }}
                    >
                      {`0${i + 1}`}
                    </span>
                  ) : null}
                  <h3 className="text-lg font-bold text-ink0">{step.title}</h3>
                  {step.meta ? (
                    <span className="ml-auto rounded-full border border-line-dark bg-paper0 px-3 py-1 text-[0.6875rem] tracking-[0.08em] text-ink2">
                      {step.meta}
                    </span>
                  ) : null}
                </div>

                {step.description ? (
                  <p className="mt-4 max-w-2xl text-[0.9rem] leading-relaxed text-ink1">
                    {step.description}
                  </p>
                ) : null}

                {step.content}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
