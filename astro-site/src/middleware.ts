import { defineMiddleware } from 'astro:middleware';
import { get, run } from './lib/db';
import { encodeLocation, hasLegacyPage, hasMappedEntity, isRemovedPath } from './lib/legacy';
import { handleAiChat } from './lib/api/aiChat';
import { handleAppointmentStore, handleComplaintStore, handleFeaturedImageView } from './lib/api/forms';
import { guardAdmin, guardAuth } from './lib/admin/http';
import { handleAdminRoute } from './lib/admin/router';
import { authUserFromRequest } from './lib/auth';
import { isAdminPath, isAuthPath, isGuestPath } from './lib/admin/paths';
import { filamentTarget } from './lib/admin/filament';
import { IMAGE_REDIRECTS } from './lib/imageRedirects';
import { notFoundResponse } from './lib/notFound';

/**
 * Mirrors app/Http/Middleware/TrailingSlashAndRedirectMiddleware.php and serves
 * the public POST endpoints that Inertia/React posts to.
 */

const SKIP_PREFIXES = [
  '/api/',
  '/_astro/',
  '/uploads/',
  '/fonts/',
  '/src/',
  '/node_modules/',
  '/@vite',
  '/@id/',
  '/@fs/',
  '/_image',
  '/_debugbar',
  '/build/',
];

function normalized(pathname: string): string {
  return '/' + String(pathname || '').replace(/^\/+/, '').replace(/\/+$/, '');
}

function shouldSkip(pathname: string): boolean {
  if (SKIP_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return true;
  return (
    pathname === '/favicon.ico' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/favicon.svg'
  );
}

function redirect(location: string, status = 301): Response {
  return new Response(null, {
    status,
    headers: { Location: encodeLocation(location) },
  });
}

function managedRedirect(path: string, rawPath: string): any | null {
  return (
    get(
      'SELECT * FROM redirects WHERE is_active = 1 AND source_url IN (?, ?, ?, ?) ORDER BY id LIMIT 1',
      [path, rawPath, path.replace(/\/+$/, ''), path.replace(/^\/+/, '')]
    ) || null
  );
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname, search } = context.url;
  const method = context.request.method.toUpperCase();

  // Public form/API endpoints (no Astro page can export POST alongside GET).
  if (method === 'POST') {
    const cleanPath = normalized(pathname);
    if (cleanPath === '/api/ai-chat') {
      const ip = context.clientAddress || context.request.headers.get('x-forwarded-for') || null;
      return handleAiChat(context.request, ip);
    }
    if (cleanPath === '/appointments') return handleAppointmentStore(context.request);
    if (cleanPath === '/complaint-box') return handleComplaintStore(context.request);
    const viewMatch = cleanPath.match(/^\/api\/featured-images\/(\d+)\/view$/);
    if (viewMatch) return handleFeaturedImageView(Number(viewMatch[1]));
  }

  // Admin/auth mutations (POST/PUT/PATCH/DELETE) and admin JSON APIs.
  const handled = await handleAdminRoute(context.request, normalized(pathname));
  if (handled) return handled;

  if (method !== 'GET' && method !== 'HEAD') return next();

  // Laravel's API exception handler answers unknown API routes with JSON.
  if (pathname.startsWith('/api/')) {
    return new Response('{\n    "message": ""\n}', {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (shouldSkip(pathname)) {
    // Renamed media keeps its old URL working with a permanent redirect.
    const renamed = IMAGE_REDIRECTS[pathname];
    if (renamed) return redirect(renamed, 301);
    return next();
  }

  const rawPath = pathname;
  const path = normalized(rawPath);

  // Laravel's secondary Filament panel lives at /admin. Point those entry
  // points at the equivalent screens in the React admin instead of 404ing.
  if (path === '/admin' || path === '/admin/login' || path.startsWith('/admin/')) {
    const signedIn = !!authUserFromRequest(context.request);
    if (path === '/admin' || path === '/admin/login') {
      return redirect(signedIn ? '/dashboard' : '/login', 302);
    }
    if (!signedIn) return redirect('/login', 302);
    return redirect(filamentTarget(path), 302);
  }

  // Auth screens: signed-in users are sent to the dashboard (Laravel `guest`).
  if (isGuestPath(path) && authUserFromRequest(context.request)) {
    return redirect('/dashboard', 302);
  }

  // Administrator area and signed-in-only pages.
  if (isAdminPath(path)) {
    const denied = guardAdmin(context.request);
    if (denied) return denied;
  } else if (isAuthPath(path)) {
    const denied = guardAuth(context.request);
    if (denied) return denied;
  }

  // Permanently removed old URLs must 404 without chaining through a 301.
  if (isRemovedPath(path) || isRemovedPath(rawPath)) return finalize(await next());

  // 1. Exactly one URL per page: trailing slashes are redirected away.
  if (rawPath.length > 1 && rawPath.endsWith('/')) {
    return redirect(path + (search || ''));
  }

  // 1b. Slugs are lowercase, so mixed-case URLs 301 to their canonical form
  // (e.g. /doctors/Dr-Sayera-Tabassum-Elmee -> /doctors/dr-sayera-tabassum-elmee).
  // Only real content prefixes are touched: crawler junk such as
  // /service/<slug>/maps.app.goo.gl/<token> must 404 directly, not hop twice.
  const lowerPath = rawPath.toLowerCase();
  const lowercaseScope = [
    '/doctors/',
    '/bn/doctor/',
    '/dentistry/',
    '/bn/dentistry/',
    '/medication/',
    '/bn/medication/',
    '/service/',
    '/bn/service/',
    '/page/',
    '/bn/page/',
  ];
  if (
    lowerPath !== rawPath &&
    !rawPath.includes('.') &&
    lowercaseScope.some((prefix) => rawPath.startsWith(prefix))
  ) {
    return redirect(lowerPath + (search || ''));
  }

  // 2. Managed 301/302 redirects.
  const redirectRow = managedRedirect(path, rawPath);
  if (redirectRow && redirectRow.target_url) {
    const hasLegacy =
      hasLegacyPage(path) ||
      hasLegacyPage(rawPath) ||
      hasMappedEntity(path) ||
      hasMappedEntity(rawPath);

    const target = String(redirectRow.target_url);
    if (!hasLegacy && target.replace(/\/+$/, '') !== path.replace(/\/+$/, '')) {
      try {
        run('UPDATE redirects SET hits = COALESCE(hits, 0) + 1 WHERE id = ?', [redirectRow.id]);
      } catch {
        // best effort
      }
      const code = Number(redirectRow.status_code) === 302 ? 302 : 301;
      return redirect(target, code);
    }
  }

  return finalize(await next());
});

/**
 * Laravel renders the default error page for every unmatched GET, so page-level
 * 404s (e.g. an unknown dynamic slug) are swapped for the same HTML document.
 */
function withErrorPage(response: Response): Response {
  return response.status === 404 ? notFoundResponse() : response;
}

/**
 * Astro's SSR stream occasionally injects stray U+0000 bytes inside multi-byte
 * text (visible on Bengali pages as broken words). NUL is never valid in HTML
 * and a 0x00 byte can never be part of a valid UTF-8 sequence, so drop the byte
 * while the response streams instead of shipping corrupted text.
 */
function stripNulBytes(response: Response): Response {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html') || !response.body) return response;

  const reader = response.body.getReader();
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) {
        controller.close();
        return;
      }
      if (!value || value.length === 0) return;
      controller.enqueue(value.includes(0) ? value.filter((byte) => byte !== 0) : value);
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function finalize(response: Response): Response {
  return stripNulBytes(withErrorPage(response));
}
