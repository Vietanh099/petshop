/**
 * Skeleton List
 * Loading placeholder for list items
 */

import { Skeleton } from '@/components/ui/skeleton';

export function SkeletonListItem() {
  return (
    <div className="flex items-center gap-4 p-4 border-b border-border">
      <Skeleton className="size-12 rounded-lg flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <Skeleton className="h-8 w-20 rounded-md" />
    </div>
  );
}

export function SkeletonList({ count = 5 }: { count?: number }) {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonListItem key={i} />
      ))}
    </div>
  );
}
