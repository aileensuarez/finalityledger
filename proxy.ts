// Wiring that Next.js expects at the project root. Refuses changes sent to the API from another website.
// The sender must match this request's scheme, host and port, or the public SITE_URL (for HTTPS proxies).
import { NextResponse, type NextRequest } from 'next/server';
import { missingFeatureRoute } from './generated/request-guards';
import { missingAtlasRecord } from './core/backend/lib/route-status';
import { publicPath } from './core/urls';
import { site } from './core/site';

export async function proxy(request: NextRequest) {
  if (['GET', 'HEAD'].includes(request.method)) {
    try {
      if (await missingAtlasRecord(request.nextUrl.pathname) || await missingFeatureRoute(request.nextUrl.pathname))
        return NextResponse.rewrite(new URL(publicPath('/__missing_atlas_record__'), request.url), { status: 404 });
    } catch {
      return NextResponse.json({ error: 'Atlas temporarily unavailable' }, { status: 503, headers: { 'X-Robots-Tag': 'noindex', 'Retry-After': '60' } });
    }
  }
  const origin = request.headers.get('origin');
  if (!origin || ['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return;
  const from = URL.parse(origin)?.origin;
  const own = `${request.nextUrl.protocol}//${request.headers.get('host')}`;
  const trusted = [own, site.url].map(address => URL.parse(address)?.origin);
  if (!from || !trusted.includes(from)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

export const config = { matcher: ['/api/:path*', '/chains/:path*', '/routes/:path*', '/compare/:path*'] };
