import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from "react";

/*
 * CAMOS site button (solid/ghost, polymorphic <a>/<button>). NOTE: shadcn's
 * CLI once overwrote this file — on Windows its generated "button.tsx"
 * collides with "Button.tsx" (case-insensitive fs). If a shadcn button is
 * ever needed, add it under a different name (e.g. shadcn-button.tsx).
 */

type Variant = "solid" | "ghost";

/* Tonal pill buttons (YouTube-style): rounded, soft fill, an icon-leading
   layout and a light "wash" that blooms from the top on hover — added by the
   shared `.btn-glow` device in globals.css. The magnetic hover the callers
   wire via data-magnetic still rides on top. */
const base =
  "btn-glow group relative inline-flex items-center justify-center gap-2.5 " +
  "rounded-full font-medium text-sm tracking-wide cursor-pointer select-none " +
  "whitespace-nowrap px-6 h-11 isolate " +
  "transition-[background-color,color,box-shadow,transform] duration-200 " +
  "ease-[var(--ease-soft)] active:scale-[0.97] " +
  "focus-visible:outline-2 focus-visible:outline-accent2 focus-visible:outline-offset-3";

const variants: Record<Variant, string> = {
  solid:
    "bg-accent text-white hover:bg-accent2 active:bg-accent " +
    "shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_26px_-12px_rgba(82,62,237,0.7)]",
  // tonal: soft translucent fill, no hard border — reads on dark surfaces
  // (its only current home); a light-surface override lives in globals.css
  ghost:
    "btn-tonal bg-white/[0.08] text-txt1 hover:text-txt0 " +
    "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] hover:bg-white/[0.14]",
};

type CommonProps = {
  variant?: Variant;
  children: ReactNode;
  className?: string;
};

type ButtonAsButton = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

type ButtonAsAnchor = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

type ButtonProps = ButtonAsButton | ButtonAsAnchor;

export function Button({ variant = "ghost", children, className = "", ...rest }: ButtonProps) {
  const classes = `${base} ${variants[variant]} ${className}`;

  if ("href" in rest && rest.href !== undefined) {
    const anchorProps = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a className={classes} {...anchorProps}>
        {children}
      </a>
    );
  }

  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type="button" className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
