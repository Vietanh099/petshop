/**
 * Dynamic Favicon API Route
 *
 * Serves favicon from settings or fallback to generated icon
 * Endpoint: GET /api/favicon
 *
 * Safety features:
 * - Falls back to generated icon if no favicon uploaded
 * - Caching headers for performance
 * - Error handling
 */

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Settings from '@/lib/models/Settings';

/**
 * GET /api/favicon
 * Serve dynamic favicon from settings or redirect to default
 */
export async function GET(request: NextRequest) {
  try {
    // Try to get favicon from settings
    await dbConnect();
    const settings = await (Settings as any).getSettings();

    // If no favicon in settings, redirect to default icon
    if (!settings.favicon || !settings.favicon.url) {
      return NextResponse.redirect(new URL('/icon?v=' + Date.now(), request.url), {
        status: 302,
        headers: {
          'Cache-Control': 'public, max-age=300, s-maxage=300',
        },
      });
    }

    // If favicon is uploaded, redirect to it
    const faviconUrl = settings.favicon.url;

    // For absolute URLs, redirect directly
    if (faviconUrl.startsWith('http')) {
      return NextResponse.redirect(faviconUrl, {
        status: 302,
        headers: {
          'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
        },
      });
    }

    // For relative URLs, redirect to the static file
    const fullUrl = new URL(faviconUrl, request.url);
    return NextResponse.redirect(fullUrl.toString(), {
      status: 302,
      headers: {
        'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
      },
    });

  } catch (error) {
    console.error('[GET /api/favicon] Error:', error);

    // On any error, redirect to default icon
    return NextResponse.redirect(new URL('/icon?v=' + Date.now(), request.url), {
      status: 302,
      headers: {
        'Cache-Control': 'public, max-age=60',
      },
    });
  }
}
