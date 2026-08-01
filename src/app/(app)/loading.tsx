import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Route-level fallback shown while an app page's bundle streams in. */
export default function Loading() {
  return (
    <>
      <div className="flex flex-col gap-4 border-b border-border px-4 py-6 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:py-7">
        <div className="space-y-2.5">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-28 rounded-lg" />
          <Skeleton className="h-10 w-36 rounded-lg" />
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="p-5">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="mt-4 h-7 w-24" />
              <Skeleton className="mt-4 h-7 w-full" />
            </Card>
          ))}
        </div>

        <Card className="p-4">
          <Skeleton className="h-10 w-full" />
        </Card>

        <Card className="p-6">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="mt-6 h-64 w-full" />
        </Card>
      </div>
    </>
  );
}
