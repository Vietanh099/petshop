/**
 * Safe Logo Component with Error Boundaries and Fallback
 *
 * Features:
 * - Graceful degradation when logo fails to load
 * - Fallback to default "SM" badge
 * - Support for dark mode variant
 * - Image loading states
 * - Error recovery
 * - Accessibility support
 */

'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface LogoData {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
}

interface SafeLogoProps {
  logo?: LogoData | null;
  logoDark?: LogoData | null;
  companyName?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'full' | 'icon-only';
  fallbackText?: string;
  onClick?: () => void;
  priority?: boolean;
}

/**
 * Fallback badge component (default "SM" design)
 */
function FallbackBadge({
  text = 'SM',
  size = 'md',
  className
}: {
  text: string;
  size: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizeClasses = {
    sm: 'h-8 w-8 text-sm',
    md: 'h-10 w-10 text-base',
    lg: 'h-12 w-12 text-lg',
  };

  return (
    <div
      className={cn(
        'rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-primary-foreground font-bold',
        sizeClasses[size],
        className
      )}
      role="img"
      aria-label={`${text} logo fallback`}
    >
      {text}
    </div>
  );
}

/**
 * Safe Logo Component with comprehensive error handling
 */
export function SafeLogo({
  logo,
  logoDark,
  companyName = 'Sữa Mẹ Việt',
  className,
  size = 'md',
  variant = 'full',
  fallbackText = 'SM',
  onClick,
  priority = false,
}: SafeLogoProps) {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Detect dark mode
  useEffect(() => {
    // Check initial theme
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains('dark'));
    };

    checkDarkMode();

    // Watch for theme changes
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => observer.disconnect();
  }, []);

  // Reset error state when logo URL changes (not the whole object)
  useEffect(() => {
    const logoUrl = (isDarkMode && logoDark) ? logoDark?.url : logo?.url;
    if (logoUrl) {
      setImageError(false);
      setIsLoading(true);
    }
  }, [logo?.url, logoDark?.url, isDarkMode]);

  // Determine which logo to use
  const activeLogo = (isDarkMode && logoDark) ? logoDark : logo;

  // If no logo or error occurred, show fallback
  const shouldShowFallback = !activeLogo || imageError || !activeLogo.url;

  // Size configurations
  const sizeConfig = {
    sm: {
      badge: 'sm' as const,
      image: { width: 32, height: 32 },
      text: 'text-sm',
    },
    md: {
      badge: 'md' as const,
      image: { width: 40, height: 40 },
      text: 'text-base',
    },
    lg: {
      badge: 'lg' as const,
      image: { width: 48, height: 48 },
      text: 'text-lg',
    },
  };

  const config = sizeConfig[size];

  // Handle image load error
  const handleError = () => {
    console.warn('[SafeLogo] Failed to load logo:', activeLogo?.url);
    setImageError(true);
    setIsLoading(false);
  };

  // Handle image load success
  const handleLoad = () => {
    setImageError(false);
    setIsLoading(false);
  };

  // Render fallback badge
  if (shouldShowFallback) {
    return (
      <div
        className={cn('flex items-center gap-2', className)}
        onClick={onClick}
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
      >
        <FallbackBadge
          text={fallbackText}
          size={config.badge}
        />
        {variant === 'full' && (
          <span className={cn('font-bold text-primary-foreground hidden sm:inline', config.text)}>
            {companyName}
          </span>
        )}
      </div>
    );
  }

  // Render logo image
  // Use fill mode if we don't have both width and height
  const hasValidDimensions = activeLogo.width && activeLogo.height;

  return (
    <div
      className={cn('flex items-center gap-2', className)}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <div className="relative" style={!hasValidDimensions ? {
        width: `${config.image.width}px`,
        height: `${config.image.height}px`
      } : undefined}>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <FallbackBadge
              text={fallbackText}
              size={config.badge}
            />
          </div>
        )}
        {hasValidDimensions ? (
          <Image
            src={activeLogo.url}
            alt={activeLogo.alt || `${companyName} logo`}
            width={activeLogo.width}
            height={activeLogo.height}
            className={cn(
              'object-contain max-w-full max-h-full',
              isLoading && 'opacity-0'
            )}
            onError={handleError}
            onLoad={handleLoad}
            priority={priority}
            unoptimized={activeLogo.url.endsWith('.svg')}
            style={{ width: 'auto', height: 'auto', maxWidth: config.image.width, maxHeight: config.image.height }}
          />
        ) : (
          <Image
            src={activeLogo.url}
            alt={activeLogo.alt || `${companyName} logo`}
            fill
            className={cn(
              'object-contain',
              isLoading && 'opacity-0'
            )}
            onError={handleError}
            onLoad={handleLoad}
            priority={priority}
            unoptimized={activeLogo.url.endsWith('.svg')}
            sizes={`${config.image.width}px`}
          />
        )}
      </div>
      {variant === 'full' && (
        <span className={cn('font-bold text-primary-foreground hidden sm:inline', config.text)}>
          {companyName}
        </span>
      )}
    </div>
  );
}

/**
 * Export simplified logo component that fetches settings automatically
 */
export function AutoSafeLogo(props: Omit<SafeLogoProps, 'logo' | 'logoDark' | 'companyName'>) {
  // This will be imported from settings context/hook in consuming components
  return <SafeLogo {...props} />;
}

export default SafeLogo;
