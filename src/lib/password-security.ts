/**
 * Privacy-preserving check against Have I Been Pwned's Pwned Passwords corpus.
 * The password is SHA-1 hashed locally. Only the first five hash characters
 * are sent to our same-origin endpoint and to HIBP; the full hash never leaves
 * the browser. The returned suffix list is matched locally.
 */
export async function isPasswordCompromised(password: string): Promise<boolean> {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-1', bytes);
  const hash = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();

  const response = await fetch('/api/password-check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefix: hash.slice(0, 5) }),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('目前無法完成外洩密碼檢查，請稍後再試。');
  }

  const result = (await response.json()) as { hashes?: string };
  if (typeof result.hashes !== 'string') {
    throw new Error('密碼安全檢查暫時無法使用，請稍後再試。');
  }

  const suffix = hash.slice(5);
  return result.hashes.split(/\r?\n/).some((row) => {
    const [candidate, countText] = row.trim().split(':');
    return candidate?.toUpperCase() === suffix && Number(countText) > 0;
  });
}
