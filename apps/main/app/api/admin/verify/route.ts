import { timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';

/**
 * POST /api/admin/verify
 *
 * A lightweight, stateless admin credential check that avoids database
 * round-trips (and the RLS errors they produce).  Compares the supplied
 * password against the ADMIN_SESSION_SIGNING_KEY server-side env var using
 * a constant-time comparison to prevent timing attacks.
 *
 * Body:   { password: string }
 * 200:    { success: true,  role: "admin" }
 * 401:    { success: false }
 * 500:    { error: "Server Error" }
 */
export async function POST(request: Request) {
  try {
    const { password } = await request.json();

    const signingKey = process.env.ADMIN_SESSION_SIGNING_KEY;
    if (!signingKey) {
      return NextResponse.json({ error: 'Server Error' }, { status: 500 });
    }

    // Constant-time comparison to prevent timing attacks
    const supplied = Buffer.from(String(password));
    const expected = Buffer.from(signingKey);

    const match =
      supplied.length === expected.length &&
      timingSafeEqual(supplied, expected);

    if (match) {
      return NextResponse.json({ success: true, role: 'admin' });
    }

    return NextResponse.json({ success: false }, { status: 401 });
  } catch {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
