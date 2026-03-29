"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { GuestStorage } from "@/lib/guest-storage";
import PaymentAssuranceBox from "@/components/PaymentAssuranceBox";

export const dynamic = "force-dynamic";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const courseId = searchParams.get("courseId");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const fullName = formData.get("fullName") as string;

    const supabase = createClient();

    // 1. Sign Up — emailRedirectTo ensures the auth callback sets the session
    //    if the Supabase project has "Confirm Email" disabled (recommended).
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin}/auth/callback`,
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    // 2. Force immediate session establishment — bypasses the "Check your inbox"
    //    screen when the Supabase project has email confirmation disabled.
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      // Auto-login failed (e.g. email confirmation is still required on this
      // Supabase project).  Show a helpful message instead of a blank state.
      setError(
        "Account created! Please check your inbox to confirm your email, then log in."
      );
      setLoading(false);
      return;
    }

    // 3. Clear any guest localStorage progress — DB-backed tracking takes over.
    GuestStorage.clear();

    // 4. Redirect: PAID course → payment gateway, otherwise → dashboard
    if (courseId) {
      const paymentUrl = new URL("https://aienter.in/payments/iiskills");
      paymentUrl.searchParams.append("email", email);
      paymentUrl.searchParams.append("name", fullName);
      paymentUrl.searchParams.append("course", courseId);
      paymentUrl.searchParams.append("source", "iiskills.in");
      router.push(paymentUrl.toString());
    } else {
      router.push("/dashboard");
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg border border-gray-100">
        <h1 className="text-2xl font-bold text-center">Create your account</h1>
        <p className="text-sm text-center text-gray-500">Join iiskills to start learning</p>

        {error && (
          <div className="p-3 text-sm text-red-500 bg-red-50 border border-red-200 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">Full Name</label>
            <input id="fullName" name="fullName" type="text" required className="w-full px-3 py-2 border rounded-md" placeholder="John Doe" />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
            <input id="email" name="email" type="email" required className="w-full px-3 py-2 border rounded-md" placeholder="you@example.com" />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
            <input id="password" name="password" type="password" required className="w-full px-3 py-2 border rounded-md" placeholder="••••••••" />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600">
          Already have an account? <Link href="/login" className="text-blue-600 hover:underline">Login</Link>
        </p>

        {/* Payment Assurance box — only shown when registering for a paid course */}
        {courseId && <PaymentAssuranceBox />}
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
