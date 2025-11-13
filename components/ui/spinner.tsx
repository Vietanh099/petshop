/**
 * Spinner Component
 * For quick loading states (< 2 seconds) or button actions
 */

import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';

const spinnerVariants = cva(
  'inline-block animate-spin rounded-full border-solid border-current border-r-transparent',
  {
    variants: {
      size: {
        sm: 'size-4 border-2',
        default: 'size-6 border-2',
        lg: 'size-8 border-[3px]',
        xl: 'size-12 border-4',
      },
      variant: {
        default: 'text-primary',
        primary: 'text-primary',
        secondary: 'text-secondary',
        destructive: 'text-destructive',
        muted: 'text-muted-foreground',
        white: 'text-white',
      },
    },
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
  }
);

export interface SpinnerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof spinnerVariants> {
  label?: string;
}

function Spinner({ className, size, variant, label, ...props }: SpinnerProps) {
  return (
    <div
      role="status"
      className={cn('inline-flex flex-col items-center gap-2', className)}
      {...props}
    >
      <div
        className={cn(spinnerVariants({ size, variant }))}
        aria-label={label || 'Loading'}
      />
      {label && (
        <span className="text-sm text-muted-foreground">{label}</span>
      )}
    </div>
  );
}

export { Spinner, spinnerVariants };
