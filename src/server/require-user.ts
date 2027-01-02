/** Verifies a Supabase access token server-side; paid AI routes require a signed-in user. */
export async function verifyAccessToken(token: string | null | undefined): Promise<boolean> {
  if (!token || token.length > 4096) return false;
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return false;
  try {
    const res = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } });
    if (!res.ok) return false;
    const user = (await res.json()) as { id?: string; is_anonymous?: boolean };
    return Boolean(user.id) && !user.is_anonymous;
  } catch {
    return false;
  }
}

export function bearerFrom(request: Request): string | null {
  const h = request.headers.get("authorization") ?? "";
  return h.toLowerCase().startsWith("bearer ") ? h.slice(7).trim() : null;
}

export async function requireUser(request: Request): Promise<Response | null> {
  return (await verifyAccessToken(bearerFrom(request)))
    ? null
    : Response.json({ error: "Please sign in to use AI voice." }, { status: 401 });
}
