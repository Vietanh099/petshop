/**
 * Feature Card Component
 * Specialized card for displaying features, benefits, or service highlights
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Card } from './card';

const featureCardVariants = cva('group relative overflow-hidden', {
  variants: {
    variant: {
      default: '',
      gradient: 'bg-gradient-to-br from-primary/5 to-secondary/5',
      bordered: 'border-2 border-primary/20 hover:border-primary/40',
    },
    align: {
      left: 'text-left items-start',
      center: 'text-center items-center',
    },
  },
  defaultVariants: {
    variant: 'default',
    align: 'center',
  },
});

interface FeatureCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof featureCardVariants> {
  icon?: LucideIcon;
  iconColor?: string;
  title: string;
  description: string;
  badge?: React.ReactNode;
}

export function FeatureCard({
  icon: Icon,
  iconColor = 'text-primary',
  title,
  description,
  badge,
  variant,
  align,
  className,
  ...props
}: FeatureCardProps) {
  return (
    <Card
      variant="elevated"
      hover="lift"
      className={cn(featureCardVariants({ variant, align }), className)}
      {...props}
    >
      <div className="flex flex-col gap-4 px-6">
        {/* Icon Container */}
        {Icon && (
          <div
            className={cn(
              'size-12 rounded-xl bg-primary/10 flex items-center justify-center',
              'group-hover:bg-primary/20 transition-colors duration-200',
              align === 'center' && 'mx-auto'
            )}
          >
            <Icon className={cn('size-6', iconColor)} strokeWidth={2.5} />
          </div>
        )}

        {/* Content */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-lg text-foreground">{title}</h3>
            {badge}
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </Card>
  );
}
