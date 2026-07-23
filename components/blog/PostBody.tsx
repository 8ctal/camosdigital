import type { BlogBlock } from "@/lib/blog/posts";

/**
 * Renders a post body from typed blocks — never from an HTML string, so
 * there's no injection surface. Server component: pure markup, no hooks.
 */
export function PostBody({ blocks }: { blocks: readonly BlogBlock[] }) {
  return (
    <div className="mt-10 space-y-6">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "h2":
            return (
              <h2
                key={i}
                className="text-h3 mt-12 font-bold text-ink0 first:mt-0"
              >
                {block.text}
              </h2>
            );
          case "p":
            return (
              <p key={i} className="text-[1.02rem] leading-relaxed text-ink1">
                {block.text}
              </p>
            );
          case "ul":
            return (
              <ul key={i} className="space-y-2.5 pl-1">
                {block.items.map((item, j) => (
                  <li
                    key={j}
                    className="relative pl-6 text-[1.02rem] leading-relaxed text-ink1"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-[0.62em] h-1.5 w-1.5 rounded-full bg-accent"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            );
          case "quote":
            return (
              <blockquote
                key={i}
                className="border-l-2 border-accent pl-5 text-[1.15rem] font-medium leading-relaxed text-ink0"
              >
                {block.text}
              </blockquote>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
