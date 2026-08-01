"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

export function Toaster() {
  const { theme } = useTheme();

  return (
    <Sonner
      theme={(theme as "light" | "dark" | "system") ?? "system"}
      position="bottom-right"
      offset={16}
      toastOptions={{
        classNames: {
          toast:
            "group rounded-xl border border-border bg-popover text-popover-foreground shadow-elevated",
          title: "text-sm font-medium",
          description: "text-sm text-muted-foreground",
          actionButton: "rounded-md bg-primary text-primary-foreground text-xs px-2.5 py-1",
          cancelButton: "rounded-md bg-muted text-muted-foreground text-xs px-2.5 py-1",
        },
      }}
    />
  );
}

export { toast } from "sonner";
