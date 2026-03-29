import { timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';

/**
 * POST /api/admin/verify
 *
 * A lightweight, stateless admin credential check.  Compares the supplied
 * password against the ADMIN_PASSWORD environment variable using a
 * constant-time comparison to prevent timing attacks.
 *
 * Uses the same env var as /api/admin/login so a single secret covers both.
 *
 * Body:   { password: string }
 * 200:    { success: true,  role: "admin" }
 * 401:    { success: false }
 * 500:    { error: "Server misconfigured" }
 */
export async function POST(request: Request) {
  try {
    const { password } = await request.json();

    // Accept either name — ADMIN_PASSWORD is the canonical key (used by all
    // other routes, login flow, and deploy scripts).  ADMIN_SESSION_SIGNING_KEY
    // is the legacy name that may still be set on some servers; accepting it
    // here prevents a 500 while the operator updates their .env / skills.env.
    const adminPassword =
      process.env.ADMIN_PASSWORD || process.env.ADMIN_SESSION_SIGNING_KEY;

    if (!adminPassword) {
      console.error(
        '[admin/verify] ADMIN_PASSWORD env var is not set. ' +
        'Ensure deploy-all.sh sources skills.env before `pm2 reload` and that ' +
        'ecosystem.config.js passes it through to the main app process.',
      );
      return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
    }

    // Constant-time comparison to prevent timing attacks
    const supplied = Buffer.from(String(password));
    const expected = Buffer.from(adminPassword);

    const match =
      supplied.length === expected.length &&
      timingSafeEqual(supplied, expected);

    if (match) {
      return NextResponse.json({ success: true, role: 'admin' });
    }

    return NextResponse.json({ success: false }, { status: 401 });
  } catch {
    return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
  }
}
