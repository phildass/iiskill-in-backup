"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { GuestStorage } from "@/lib/guest-storage";
import PaymentAssuranceBox from "@/components/PaymentAssuranceBox";
import { indianStates } from "@/app/lib/indianStates";

export const dynamic = "force-dynamic";

const GOOGLE_ICON = (
  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

/** Validate password: min 8 chars, must contain letters and numbers */
function isValidPassword(pw: string): boolean {
  return pw.length >= 8 && /[a-zA-Z]/.test(pw) && /[0-9]/.test(pw);
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);

  const courseId = searchParams.get("courseId");

  // Location cascade state
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [taluk, setTaluk] = useState("");

  const stateData = indianStates.find((s) => s.value === selectedState);
  const districts = stateData?.districts ?? [];

  // Reset district/taluk when state changes
  useEffect(() => {
    setSelectedDistrict("");
    setTaluk("");
  }, [selectedState]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPwError(null);

    const formData = new FormData(e.currentTarget);
    const firstName = (formData.get("firstName") as string).trim();
    const lastName = (formData.get("lastName") as string).trim();
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const age = formData.get("age") as string;
    const stage = formData.get("stage") as string;
    const purpose = formData.get("purpose") as string;
    const fullName = `${firstName} ${lastName}`.trim();

    // Client-side password validation — pwError state is kept in sync via onChange
    if (!isValidPassword(password)) {
      setPwError("Password must be at least 8 characters and include both letters and numbers.");
      return;
    }

    setLoading(true);

    const supabase = createClient();

    // Sign Up with all metadata stored in user_metadata
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          first_name: firstName,
          last_name: lastName,
          age: age ? parseInt(age, 10) : null,
          stage,
          location_state: selectedState,
          location_district: selectedDistrict,
          location_taluk: taluk,
          purpose,
        },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin}/auth/callback`,
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    // Auto-login after signup
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      setError(
        "Account created! Please check your inbox to confirm your email, then log in."
      );
      setLoading(false);
      return;
    }

    // Update profiles table with additional fields available in the schema
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from("profiles")
          .update({ full_name: fullName, state: selectedState })
          .eq("id", user.id);
      }
    } catch (profileErr) {
      // Non-fatal — profile updated via trigger with full_name at minimum
      console.warn("[register] profile update failed:", profileErr);
    }

    GuestStorage.clear();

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

  async function handleGoogle() {
    setGoogleLoading(true);
    setError(null);
    const supabase = createClient();
    const origin = typeof window !== "undefined" ? window.location.origin : "https://iiskills.in";
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback`,
        queryParams: { access_type: "offline", prompt: "consent" },
      },
    });
    if (err) {
      setError(err.message);
      setGoogleLoading(false);
    }
  }

  const inputClass =
    "w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition";
  const labelClass = "block text-sm font-semibold text-gray-700 mb-1";

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="w-full max-w-lg mx-auto">

        {/* ── Advisory banner ─────────────────────────────────── */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 mb-6 text-sm text-blue-800">
          <p className="font-semibold mb-1">📝 A note from iiskills</p>
          <p>
            We request you to use your <strong>real name</strong> if you wish to take certification
            courses. Though we have Google sign-in, we suggest you register here for a more
            streamlined experience.
          </p>
          <p className="mt-2">
            🎫 <strong>Support tickets</strong> are available to all registered users — including
            those on the free <strong>Learn Aptitude</strong> course. Register below to unlock
            the dashboard and raise tickets whenever you need help.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-primary px-8 py-6">
            <h1 className="text-2xl font-bold text-white text-center">Create Your Account</h1>
            <p className="text-blue-100 text-sm text-center mt-1">Join iiskills to start learning</p>
          </div>

          <div className="px-8 py-8 space-y-5">
            {error && (
              <div className="flex gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                <span className="text-red-500 mt-0.5">⚠</span>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* ── Google sign-in (alternative) ─────────────────── */}
            <button
              type="button"
              onClick={handleGoogle}
              disabled={loading || googleLoading}
              className="w-full flex items-center justify-center py-3 px-4 border border-gray-300 rounded-lg bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {GOOGLE_ICON}
              {googleLoading ? "Redirecting to Google…" : "Sign up with Google"}
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or fill in the form below</span>
              </div>
            </div>

            {/* ── Registration form ────────────────────────────── */}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>

              {/* Name row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="firstName" className={labelClass}>First Name *</label>
                  <input id="firstName" name="firstName" type="text" required className={inputClass} placeholder="Priya" />
                </div>
                <div>
                  <label htmlFor="lastName" className={labelClass}>Last Name *</label>
                  <input id="lastName" name="lastName" type="text" required className={inputClass} placeholder="Sharma" />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className={labelClass}>Email Address *</label>
                <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} placeholder="you@example.com" />
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className={labelClass}>Password *</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className={inputClass}
                  placeholder="Min 8 chars, e.g. Learn2024"
                  onChange={(e) => {
                    if (e.target.value && !isValidPassword(e.target.value)) {
                      setPwError("Min 8 characters with at least one letter and one number.");
                    } else {
                      setPwError(null);
                    }
                  }}
                />
                {pwError && <p className="text-xs text-red-600 mt-1">{pwError}</p>}
                <p className="text-xs text-gray-400 mt-1">
                  Must be at least 8 alphanumeric characters (e.g. Learn2024)
                </p>
              </div>

              {/* Age + Stage row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="age" className={labelClass}>Age *</label>
                  <input id="age" name="age" type="number" required min={10} max={100} className={inputClass} placeholder="25" />
                </div>
                <div>
                  <label htmlFor="stage" className={labelClass}>Stage *</label>
                  <select id="stage" name="stage" required className={inputClass} defaultValue="">
                    <option value="" disabled>Select…</option>
                    <option value="student">Student</option>
                    <option value="employed">Employed</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              {/* Location — State */}
              <div>
                <label htmlFor="locationState" className={labelClass}>State *</label>
                <select
                  id="locationState"
                  name="locationState"
                  required
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className={inputClass}
                >
                  <option value="" disabled>Select State / UT…</option>
                  {indianStates.map((s) => (
                    <option key={s.value} value={s.value}>{s.name}</option>
                  ))}
                  <option value="other">Other / Outside India</option>
                </select>
              </div>

              {/* Location — District (cascades from State) */}
              {selectedState && selectedState !== "other" && (
                <div>
                  <label htmlFor="locationDistrict" className={labelClass}>District *</label>
                  <select
                    id="locationDistrict"
                    name="locationDistrict"
                    required
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className={inputClass}
                  >
                    <option value="" disabled>Select District…</option>
                    {districts.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                    <option value="other">Other</option>
                  </select>
                </div>
              )}

              {/* Location — Taluk */}
              {selectedDistrict && (
                <div>
                  <label htmlFor="locationTaluk" className={labelClass}>Taluk / Town</label>
                  <input
                    id="locationTaluk"
                    name="locationTaluk"
                    type="text"
                    value={taluk}
                    onChange={(e) => setTaluk(e.target.value)}
                    className={inputClass}
                    placeholder="e.g. Jayanagar"
                  />
                </div>
              )}

              {/* Purpose */}
              <div>
                <label htmlFor="purpose" className={labelClass}>Purpose *</label>
                <select id="purpose" name="purpose" required className={inputClass} defaultValue="">
                  <option value="" disabled>Select…</option>
                  <option value="just_browsing">Just Browsing</option>
                  <option value="intend_to_take_course">Intend to take a course</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading || !!pwError}
                className="w-full py-3 text-white bg-primary rounded-lg font-bold text-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Creating account…" : "Register & Get Started"}
              </button>

              <p className="text-center text-sm text-gray-600">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-primary hover:underline">
                  Sign In
                </Link>
              </p>
            </form>
          </div>
        </div>

        {courseId && (
          <div className="mt-4">
            <PaymentAssuranceBox />
          </div>
        )}

        <p className="text-center text-xs text-gray-400 mt-4">
          <Link href="/" className="hover:text-primary transition-colors">← Back to iiskills</Link>
        </p>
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
