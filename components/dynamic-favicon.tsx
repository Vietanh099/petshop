/**
 * Dynamic Favicon Component
 *
 * Client component that dynamically updates favicon based on settings
 * Features:
 * - Fetches favicon from settings
 * - Falls back to static icon.tsx if no settings
 * - Handles errors gracefully
 * - Updates on settings change
 */

'use client';

import { useEffect } from 'react';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function DynamicFavicon() {
  const { data: settingsData } = useSWR('/api/settings', fetcher, {
    revalidateOnFocus: true,  // Revalidate when tab gains focus
    revalidateOnReconnect: true,  // Revalidate on reconnect
    refreshInterval: 0,  // Don't auto-refresh
    dedupingInterval: 2000, // Cache for 2 seconds (same as header)
  });

  const settings = settingsData?.data?.settings;

  useEffect(() => {
    // Only update if we have settings with favicon
    if (!settings?.favicon?.url) {
      console.log('[DynamicFavicon] No favicon in settings, using default');
      return;
    }

    let mounted = true;

    const updateFavicon = () => {
      if (!mounted) return;

      try {
        console.log('[DynamicFavicon] Updating favicon to:', settings.favicon.url);

        // Find only dynamic favicon link elements (ones we created)
        const existingDynamicLinks = document.querySelectorAll(
          'link[data-dynamic="true"]'
        );

        // Remove only our dynamic favicon links safely
        existingDynamicLinks.forEach((link) => {
          if (link.parentNode) {
            link.parentNode.removeChild(link);
          }
        });

        if (!mounted) return;

        // Add cache-busting query param to force browser refresh
        const cacheBuster = `?v=${Date.now()}`;
        const faviconUrl = settings.favicon.url + cacheBuster;

        // Create new favicon link with higher priority
        const link = document.createElement('link');
        link.rel = 'icon';
        link.type = settings.favicon.mimeType || 'image/png';
        link.href = faviconUrl;
        link.setAttribute('data-dynamic', 'true'); // Mark as dynamic

        // Add to head
        document.head.appendChild(link);

        // Also add as shortcut icon for better browser support
        const shortcutLink = document.createElement('link');
        shortcutLink.rel = 'shortcut icon';
        shortcutLink.type = settings.favicon.mimeType || 'image/png';
        shortcutLink.href = faviconUrl;
        shortcutLink.setAttribute('data-dynamic', 'true');
        document.head.appendChild(shortcutLink);

        // Also create apple-touch-icon for iOS
        if (settings.favicon.width && settings.favicon.width >= 180) {
          const appleTouchIcon = document.createElement('link');
          appleTouchIcon.rel = 'apple-touch-icon';
          appleTouchIcon.href = faviconUrl;
          appleTouchIcon.setAttribute('data-dynamic', 'true');
          document.head.appendChild(appleTouchIcon);
        }

        console.log('[DynamicFavicon] Favicon updated successfully');
      } catch (error) {
        console.error('[DynamicFavicon] Error updating favicon:', error);
        // Silently fail - browser will use default favicon
      }
    };

    updateFavicon();

    // Cleanup function
    return () => {
      mounted = false;
      // Remove dynamic favicons on unmount
      const dynamicLinks = document.querySelectorAll('link[data-dynamic="true"]');
      dynamicLinks.forEach((link) => {
        if (link.parentNode) {
          link.parentNode.removeChild(link);
        }
      });
    };
  }, [settings?.favicon?.url]);

  // This component doesn't render anything
  return null;
}

export default DynamicFavicon;
