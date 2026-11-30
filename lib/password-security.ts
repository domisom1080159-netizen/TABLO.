/**
 * Privacy-preserving check against Have I Been Pwned's Pwned Passwords corpus.
 * The password is SHA-1 hashed locally; only the first five hash characters
 * are sent to our own API route. Neither the password nor its full hash leaves
 * the browser.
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
    body: JSON.stringify({ prefix: hash.slice(0, 5), suffix: hash.slice(5) }),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('目前無法完成外洩密碼檢查，請稍後再試。');
  }

  const result = (await response.json()) as { compromised?: boolean };
  if (typeof result.compromised !== 'boolean') {
    throw new Error('密碼安全檢查暫時無法使用，請稍後再試。');
  }
  return result.compromised;
}
