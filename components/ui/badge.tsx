import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center justify-center rounded-lg border px-2.5 py-1 text-xs font-semibold w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1.5 [&>svg]:pointer-events-none transition-all duration-200 overflow-hidden',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-primary text-primary-foreground shadow-sm [a&]:hover:bg-primary/90',
        secondary:
          'border-transparent bg-secondary text-secondary-foreground shadow-sm [a&]:hover:bg-secondary/90',
        destructive:
          'border-transparent bg-destructive text-destructive-foreground shadow-sm [a&]:hover:bg-destructive/90',
        outline:
          'border-primary/20 text-foreground [a&]:hover:bg-primary/5 [a&]:hover:border-primary/40',
        soft: 'border-transparent bg-primary/10 text-primary [a&]:hover:bg-primary/20',
        dot: 'border-transparent bg-muted text-foreground gap-2 before:content-[""] before:size-2 before:rounded-full before:bg-primary',
        // Order status variants using theme colors
        pending:
          'border-warning/20 bg-warning/10 text-warning shadow-sm',
        confirmed:
          'border-info/20 bg-info/10 text-info shadow-sm',
        processing:
          'border-primary/20 bg-primary/10 text-primary shadow-sm',
        shipping:
          'border-secondary/20 bg-secondary/10 text-secondary shadow-sm',
        delivered:
          'border-success/20 bg-success/10 text-success shadow-sm',
        cancelled:
          'border-destructive/20 bg-destructive/10 text-destructive shadow-sm',
        // General status variants
        success:
          'border-success/20 bg-success/10 text-success shadow-sm',
        warning:
          'border-warning/20 bg-warning/10 text-warning shadow-sm',
        error:
          'border-destructive/20 bg-destructive/10 text-destructive shadow-sm',
        info:
          'border-info/20 bg-info/10 text-info shadow-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'span'

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
