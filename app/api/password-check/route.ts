import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const prefix = typeof body?.prefix === 'string' ? body.prefix.toUpperCase() : '';

    // Only the first five SHA-1 characters are accepted; never send a full hash or password upstream.
    if (!/^[A-F0-9]{5}$/.test(prefix)) {
      return NextResponse.json({ error: 'Invalid hash prefix.' }, { status: 400 });
    }

    const upstream = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      method: 'GET',
      headers: {
        'Add-Padding': 'true',
        'User-Agent': 'TABLO-Password-Check/1.0',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: 'Password screening service unavailable.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    // The browser compares the full hash suffix locally; this server only proxies the range response.
    const hashes = await upstream.text();
    return NextResponse.json(
      { hashes },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return NextResponse.json(
      { error: 'Password screening service unavailable.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
