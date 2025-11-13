/**
 * Progress Bar Component
 * For operations > 10 seconds - shows definite progress
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0-100
  showLabel?: boolean;
  size?: 'sm' | 'default' | 'lg';
  variant?: 'default' | 'success' | 'warning' | 'destructive';
}

export function ProgressBar({
  value,
  showLabel = false,
  size = 'default',
  variant = 'default',
  className,
  ...props
}: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, value));

  const sizeClasses = {
    sm: 'h-1',
    default: 'h-2',
    lg: 'h-3',
  };

  const variantClasses = {
    default: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    destructive: 'bg-destructive',
  };

  return (
    <div className={cn('w-full space-y-2', className)} {...props}>
      {showLabel && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-medium text-foreground">{percentage}%</span>
        </div>
      )}
      <div
        className={cn(
          'w-full overflow-hidden rounded-full bg-muted',
          sizeClasses[size]
        )}
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn(
            'h-full transition-all duration-300 ease-out rounded-full',
            variantClasses[variant]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Indeterminate Progress Bar
 * For when you don't know the exact progress
 */
export function IndeterminateProgressBar({
  size = 'default',
  variant = 'default',
  className,
  ...props
}: Omit<ProgressBarProps, 'value'>) {
  const sizeClasses = {
    sm: 'h-1',
    default: 'h-2',
    lg: 'h-3',
  };

  const variantClasses = {
    default: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    destructive: 'bg-destructive',
  };

  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-full bg-muted',
        sizeClasses[size],
        className
      )}
      role="progressbar"
      {...props}
    >
      <div
        className={cn(
          'h-full w-1/3 animate-[progress_1.5s_ease-in-out_infinite] rounded-full',
          variantClasses[variant]
        )}
      />
    </div>
  );
}
