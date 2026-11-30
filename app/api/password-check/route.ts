import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const prefix = typeof body?.prefix === 'string' ? body.prefix.toUpperCase() : '';
    const suffix = typeof body?.suffix === 'string' ? body.suffix.toUpperCase() : '';

    // SHA-1 is used only for HIBP's k-anonymity lookup, never for password storage.
    if (!/^[A-F0-9]{5}$/.test(prefix) || !/^[A-F0-9]{35}$/.test(suffix)) {
      return NextResponse.json({ error: 'Invalid hash range.' }, { status: 400 });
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

    const rows = (await upstream.text()).split(/\r?\n/);
    const compromised = rows.some((row) => {
      const [candidate, countText] = row.trim().split(':');
      return candidate?.toUpperCase() === suffix && Number(countText) > 0;
    });

    return NextResponse.json(
      { compromised },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return NextResponse.json(
      { error: 'Password screening service unavailable.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
