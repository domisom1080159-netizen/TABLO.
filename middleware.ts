import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';

type CookieWrite = { name: string; value: string; options?: Parameters<Awaited<ReturnType<typeof cookies>>['set']>[2] };

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const path = request.nextUrl.pathname;
  const requiresMember = path === '/my' || path.startsWith('/my/')
    || path === '/upload' || path.startsWith('/upload/')
    || path === '/report' || path.startsWith('/report/')
    || /^\\/songs\\/[^/]+\\/edit\\/?$/.test(path);
  const requiresAdmin = path === '/admin' || path.startsWith('/admin/');

  // Public routes do not need a Supabase round trip; only resolve claims for protected pages.
  if (!requiresMember && !requiresAdmin) return response;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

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
  const path = request.nextUrl.pathname;
  const requiresMember = path === '/my' || path.startsWith('/my/')
    || path === '/upload' || path.startsWith('/upload/')
    || path === '/report' || path.startsWith('/report/')
    || /^\/songs\/[^/]+\/edit\/?$/.test(path);
  const requiresAdmin = path === '/admin' || path.startsWith('/admin/');

  if ((requiresMember || requiresAdmin) && (error || !claims?.sub)) {
    const destination = request.nextUrl.clone();
    destination.pathname = '/login';
    destination.searchParams.set('next', path + request.nextUrl.search);
    return NextResponse.redirect(destination);
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
