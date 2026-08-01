import { cn } from "@/lib/utils";

/**
 * Skeletons mirror the *shape* of the content they replace so the layout
 * never shifts on hydration. `shimmer` adds a single travelling highlight
 * rather than a pulsing opacity — calmer at large surface counts.
 */
function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden
      className={cn("shimmer rounded-md bg-muted", className)}
      {...props}
    />
  );
}

function SkeletonText({
  lines = 3,
  className,
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className="h-3.5"
          style={{ width: i === lines - 1 ? "62%" : "100%" }}
        />
      ))}
    </div>
  );
}

export { Skeleton, SkeletonText };
