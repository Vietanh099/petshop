/**
 * Stat Card Component
 * Display statistics, metrics, or key numbers with optional trend indicators
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { TrendingUp, TrendingDown, Minus, LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Card } from './card';
import { Badge } from './badge';

const statCardVariants = cva('relative overflow-hidden', {
  variants: {
    trend: {
      up: 'border-l-4 border-l-success',
      down: 'border-l-4 border-l-destructive',
      neutral: 'border-l-4 border-l-muted',
      none: '',
    },
  },
  defaultVariants: {
    trend: 'none',
  },
});

interface StatCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof statCardVariants> {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  change?: number; // Percentage change
  changeLabel?: string;
  description?: string;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  change,
  changeLabel,
  description,
  trend,
  className,
  ...props
}: StatCardProps) {
  // Auto-determine trend from change if not provided
  const autoTrend =
    trend ||
    (change !== undefined
      ? change > 0
        ? 'up'
        : change < 0
        ? 'down'
        : 'neutral'
      : 'none');

  const TrendIcon =
    autoTrend === 'up'
      ? TrendingUp
      : autoTrend === 'down'
      ? TrendingDown
      : Minus;

  return (
    <Card
      variant="default"
      className={cn(statCardVariants({ trend: autoTrend }), className)}
      {...props}
    >
      <div className="flex flex-col gap-4 px-6">
        {/* Header with label and icon */}
        <div className="flex items-start justify-between">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          {Icon && (
            <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Icon className="size-5 text-primary" />
            </div>
          )}
        </div>

        {/* Value */}
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-foreground tracking-tight">
            {value}
          </h2>

          {/* Change indicator */}
          {change !== undefined && (
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  autoTrend === 'up'
                    ? 'success'
                    : autoTrend === 'down'
                    ? 'error'
                    : 'outline'
                }
                className="gap-1"
              >
                <TrendIcon className="size-3" />
                {Math.abs(change)}%
              </Badge>
              {changeLabel && (
                <span className="text-xs text-muted-foreground">
                  {changeLabel}
                </span>
              )}
            </div>
          )}

          {/* Description */}
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
      </div>
    </Card>
  );
}
