import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';

type CookieWrite = { name: string; value: string; options?: Parameters<Awaited<ReturnType<typeof cookies>>['set']>[2] };

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const path = request.nextUrl.pathname;

  if (process.env.TABLO_STUDIO_MODE === 'true' && path === '/') {
    const studioUrl = request.nextUrl.clone();
    studioUrl.pathname = '/studio';
    return NextResponse.redirect(studioUrl);
  }

  // Supabase may fall back to its configured Site URL when a preview callback URL
  // is not allow-listed. If that fallback lands on the site root with a PKCE code,
  // route it through the server callback so the code is exchanged and cookies are set.
  if (path === '/' && request.nextUrl.searchParams.has('code')) {
    const callbackUrl = request.nextUrl.clone();
    callbackUrl.pathname = '/auth/callback';
    return NextResponse.rewrite(callbackUrl);
  }
  const requiresMember = path === '/my' || path.startsWith('/my/')
    || path === '/upload' || path.startsWith('/upload/')
    || path === '/studio' || path.startsWith('/studio/')
    || path === '/report' || path.startsWith('/report/')
    || /^\/songs\/[^/]+\/edit\/?$/.test(path);
  const requiresAdmin = path === '/admin' || path.startsWith('/admin/');

  // Public routes do not need a Supabase round trip; only resolve claims for protected pages.
  if (!requiresMember && !requiresAdmin) return response;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  const loginRedirect = () => {
    const destination = request.nextUrl.clone();
    destination.pathname = '/login';
    destination.searchParams.set('next', path + request.nextUrl.search);
    return NextResponse.redirect(destination);
  };

  // Anonymous requests can be redirected without a network call; cookies are still
  // cryptographically verified below before granting access.
  const hasAuthCookie = request.cookies.getAll().some(({ name }) =>
    name.startsWith('sb-') && name.includes('-auth-token'),
  );
  if (!hasAuthCookie) return loginRedirect();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: CookieWrite[], headers?: Headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        if (headers) {
          for (const [name, value] of headers.entries()) response.headers.set(name, value);
        }
      },
    },
  });

  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (error || !claims?.sub) return loginRedirect();

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
