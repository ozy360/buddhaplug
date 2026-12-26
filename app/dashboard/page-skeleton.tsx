import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder shown by every dashboard loading.tsx while the page checks the session and loads data. */
export function PageSkeleton() {
  return (
    <div className="space-y-6 sm:space-y-8" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-11 w-40" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-26 rounded-2xl sm:h-34" />
        ))}
      </div>
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
}
