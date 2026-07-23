type SectionLabelProps = {
  index?: string;
  children: string;
  className?: string;
};

/**
 * Terminal-style chapter marker: [ 01 — problem ]
 * Index is only passed for the story chapters, where order is the story.
 */
export function SectionLabel({ index, children, className = "" }: SectionLabelProps) {
  return (
    <p className={`eyebrow ${className}`} data-reveal>
      <span aria-hidden="true">[ </span>
      {index ? <b>{index}</b> : null}
      {index ? " — " : null}
      {children}
      <span aria-hidden="true"> ]</span>
    </p>
  );
}
