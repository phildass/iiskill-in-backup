import { NextRequest, NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

/**
 * Derives a deterministic session token from the admin password.
 * The token changes automatically if the password is rotated.
 */
function deriveSessionToken(password: string): string {
  return createHmac('sha256', password).update('iiskills_admin_session_v1').digest('hex');
}

/**
 * POST /api/admin/login
 *
 * Body: { password: string }
 *
 * Verifies the supplied password against the ADMIN_PASSWORD environment
 * variable. On success, sets a secure HTTP-only cookie containing a
 * deterministic HMAC token derived from the password.
 *
 * Responds with:
 *   200 { ok: true }              – login successful
 *   401 { error: "Invalid password" }  – wrong password
 *   400 { error: "Password required" } – missing body field
 *   500 { error: "Server misconfigured" } – ADMIN_PASSWORD not set
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    // Log server-side to help diagnose missing env var — never log the password itself.
    console.error(
      '[admin/login] ADMIN_PASSWORD env var is not set. ' +
      'Ensure deploy-all.sh sources skills.env before `pm2 reload` and that ' +
      'ecosystem.config.js passes it through to the main app process.',
    );
    return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
  }

  let body: { password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Password required' }, { status: 400 });
  }

  const supplied = body.password;
  if (typeof supplied !== 'string' || supplied.length === 0) {
    return NextResponse.json({ error: 'Password required' }, { status: 400 });
  }

  // Constant-time comparison to prevent timing attacks
  const expectedToken = deriveSessionToken(adminPassword);
  const suppliedToken = deriveSessionToken(supplied);

  const expectedBuf = Buffer.from(expectedToken, 'hex');
  const suppliedBuf = Buffer.from(suppliedToken, 'hex');

  const isValid =
    expectedBuf.length === suppliedBuf.length &&
    timingSafeEqual(expectedBuf, suppliedBuf);

  if (!isValid) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set('admin_session', expectedToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    // 7-day session
    maxAge: 60 * 60 * 24 * 7,
  });

  return NextResponse.json({ ok: true });
}
