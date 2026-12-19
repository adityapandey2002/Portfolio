import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Temporarily routes the default root preview (`/`) to the clean-slate `/v3`
 * portfolio so the live preview pane opens directly on V3 without modifying
 * any existing V2 page or component files.
 *
 * Pass `/?v=2` to bypass this redirect and view the untouched V2 home page.
 * All other existing V2 routes (`/work`, `/health`, `/ask`, `/contact`) remain
 * directly accessible and unmodified.
 */
export function middleware(request: NextRequest) {
  if (
    request.nextUrl.pathname === '/' &&
    request.nextUrl.searchParams.get('v') !== '2'
  ) {
    const url = request.nextUrl.clone();
    url.pathname = '/v3';
    const response = NextResponse.redirect(url, 307);
    response.headers.set('Cache-Control', 'no-store');
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/'],
};
