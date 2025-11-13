/**
 * Skeleton Product Card
 * Loading placeholder specifically for product cards
 */

import { Skeleton } from '@/components/ui/skeleton';

export function SkeletonProduct() {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card transition-all hover:shadow-medium">
      {/* Image skeleton */}
      <div className="relative aspect-square overflow-hidden">
        <Skeleton className="h-full w-full" />
      </div>

      {/* Content skeleton */}
      <div className="p-4 space-y-3">
        {/* Badge skeleton */}
        <Skeleton className="h-5 w-16 rounded-full" />

        {/* Title skeleton */}
        <Skeleton className="h-5 w-full" />

        {/* Description skeleton */}
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>

        {/* Price and button skeleton */}
        <div className="flex items-center justify-between pt-2">
          <div className="space-y-1">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-16" />
          </div>
          <Skeleton className="h-10 w-10 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton Product Grid
 * Show multiple product skeletons
 */
export function SkeletonProductGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonProduct key={i} />
      ))}
    </div>
  );
}
