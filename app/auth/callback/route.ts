import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

type CookieWrite = { name: string; value: string; options?: Parameters<Awaited<ReturnType<typeof cookies>>['set']>[2] };

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const providerError = searchParams.get('error_description') || searchParams.get('error');
  const next = searchParams.get('next') || '/my';
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/my';

  if (providerError) {
    return NextResponse.redirect(new URL(`/login?error_description=${encodeURIComponent(providerError)}`, origin));
  }
  if (!code) {
    return NextResponse.redirect(new URL('/login?error=oauth_callback_missing_code', origin));
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (items: CookieWrite[]) => items.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
      },
    },
  );
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL('/login?error=oauth_exchange_failed', origin));
  }
  return NextResponse.redirect(new URL(safeNext, origin));
}
