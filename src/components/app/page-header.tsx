import * as React from "react";

import { DemoChip } from "@/components/demo-banner";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  actions,
  demo = true,
  className,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  demo?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 border-b border-border px-4 py-6 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:py-7",
        className,
      )}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <h2 className="text-2xl tracking-[-0.025em]">{title}</h2>
          {demo ? <DemoChip /> : null}
        </div>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>

      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function PageBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("space-y-5 p-4 sm:p-6", className)} {...props} />;
}
