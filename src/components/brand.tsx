import { cn } from "@/lib/utils";

/**
 * Brand mark: an abstract roofline that doubles as a rising bar chart —
 * property + growth in one glyph. Drawn inline so it inherits currentColor
 * and needs no network request.
 */
export function Logomark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("size-8", className)}
    >
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <path
        d="M6.5 16.2 16 8.6l9.5 7.6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-primary-foreground"
      />
      <rect x="10" y="17.5" width="2.6" height="5.5" rx="1.1" className="fill-primary-foreground/60" />
      <rect x="14.7" y="15" width="2.6" height="8" rx="1.1" className="fill-primary-foreground/80" />
      <rect x="19.4" y="12.4" width="2.6" height="10.6" rx="1.1" className="fill-primary-foreground" />
    </svg>
  );
}

export function Logo({
  className,
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Logomark />
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-foreground">
            Estate Growth
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            System
          </span>
        </span>
      )}
    </span>
  );
}
