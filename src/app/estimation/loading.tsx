import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="min-h-dvh bg-background">
      <div className="h-16 border-b border-border" />

      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14">
          <div>
            <Skeleton className="h-11 w-4/5" />
            <Skeleton className="mt-3 h-11 w-3/5" />
            <Skeleton className="mt-5 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-11/12" />

            <div className="mt-8 rounded-2xl border border-border bg-card">
              <div className="border-b border-border px-6 pb-5 pt-6 sm:px-8">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="mt-3 h-1.5 w-full" />
                <div className="mt-4 flex gap-5">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-3.5 w-24" />
                  ))}
                </div>
              </div>

              <div className="space-y-3 px-6 py-7 sm:px-8">
                <Skeleton className="h-7 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <div className="grid gap-2.5 pt-3 sm:grid-cols-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-[74px] rounded-xl" />
                  ))}
                </div>
              </div>

              <div className="flex justify-end border-t border-border px-6 py-5 sm:px-8">
                <Skeleton className="h-12 w-40 rounded-lg" />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <Skeleton className="h-48 rounded-2xl" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-3.5">
                <Skeleton className="size-9 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3.5 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
