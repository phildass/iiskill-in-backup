'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '../lib/supabase';
import { indianStates } from '../lib/indianStates';

interface FormData {
  firstName: string;
  lastName: string;
  age: string;
  stage: string;
  fatherOccupation: string;
  motherOccupation: string;
  country: string;
  state: string;
  district: string;
  taluk: string;
  locationOther: string;
  phoneNumber: string;
  purpose: string;
  email: string;
  password: string;
  confirmPassword: string;
  captchaChecked: boolean;
}

type FormErrors = Partial<Record<keyof FormData | 'general', string>>;

const GOOGLE_ICON = (
  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="mt-1 text-xs text-red-600">{msg}</p>;
}

function inputClass(hasError: boolean) {
  return `w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition ${
    hasError ? 'border-red-500 bg-red-50' : 'border-gray-300'
  }`;
}

export default function RegisterPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [form, setForm] = useState<FormData>({
    firstName: '', lastName: '', age: '', stage: '',
    fatherOccupation: '', motherOccupation: '',
    country: 'india', state: '', district: '', taluk: '', locationOther: '',
    phoneNumber: '', purpose: '',
    email: '', password: '', confirmPassword: '',
    captchaChecked: false,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);

  // Auth guard: redirect to /dashboard if already signed in
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        router.replace('/dashboard');
      } else {
        setChecking(false);
      }
    });
  }, [router]);

  // Update available districts when state changes
  useEffect(() => {
    if (form.country === 'india' && form.state) {
      const s = indianStates.find((st) => st.value === form.state);
      setAvailableDistricts(s?.districts ?? []);
    } else {
      setAvailableDistricts([]);
    }
  }, [form.state, form.country]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }, []);

  function validate(): boolean {
    const e: FormErrors = {};
    if (!form.firstName.trim()) e.firstName = 'First name is required';
    if (!form.lastName.trim()) e.lastName = 'Last name is required';
    if (!form.age) e.age = 'Age is required';
    if (!form.stage) e.stage = 'Stage is required';
    if (!form.fatherOccupation.trim()) e.fatherOccupation = "Father's occupation is required";
    if (!form.motherOccupation.trim()) e.motherOccupation = "Mother's occupation is required";
    if (form.country === 'india') {
      if (!form.state) e.state = 'State is required';
      if (!form.district) e.district = 'District is required';
      if (!form.taluk.trim()) e.taluk = 'Taluk is required';
    } else {
      if (!form.locationOther.trim()) e.locationOther = 'Location is required';
    }
    if (!form.phoneNumber.trim()) {
      e.phoneNumber = 'Phone number is required';
    } else if (!/^\+?[\d\s\-()]{10,}$/.test(form.phoneNumber)) {
      e.phoneNumber = 'Please enter a valid phone number';
    }
    if (!form.purpose) e.purpose = 'Purpose is required';
    if (!form.email.trim()) {
      e.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = 'Please enter a valid email address';
    }
    if (!form.password) {
      e.password = 'Password is required';
    } else if (form.password.length < 6) {
      e.password = 'Password must be at least 6 characters';
    }
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (!form.captchaChecked) e.captchaChecked = 'Please confirm you are not a robot';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setErrors({});

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          first_name: form.firstName,
          last_name: form.lastName,
          age: form.age,
          stage: form.stage,
          father_occupation: form.fatherOccupation,
          mother_occupation: form.motherOccupation,
          taluk: form.taluk,
          district: form.district,
          state: form.state,
          country: form.country,
          location_other: form.locationOther,
          phone_number: form.phoneNumber,
          purpose: form.purpose,
          registered_via: 'email',
        },
      },
    });

    setLoading(false);
    if (error) {
      if (error.message.toLowerCase().includes('already registered')) {
        setErrors({ email: 'This email is already registered. Please sign in instead.' });
      } else {
        setErrors({ general: error.message });
      }
      return;
    }

    setSuccess(
      'Registration successful! Please check your email to verify your account. ' +
      'You can now sign in with your credentials.',
    );
    sessionStorage.setItem('registrationSuccess', 'true');
    setTimeout(() => router.push('/login'), 3000);
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    setErrors({});
    const supabase = createClient();
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://iiskills.in';
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${origin}/auth/callback?next=/dashboard`,
        queryParams: { access_type: 'offline', prompt: 'consent' },
      },
    });
    if (error) {
      setErrors({ general: error.message });
      setGoogleLoading(false);
    }
  }

  if (checking) return null;

  return (
    <div className="min-h-screen bg-neutral py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Recommendation banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 mb-6 text-sm text-blue-800">
          We request you to use your real name if you wish to take certification courses. Though we
          have Google login, we suggest you register here for a more streamlined experience.
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-primary px-8 py-6">
            <h1 className="text-2xl font-bold text-white text-center">Register for iiskills.in</h1>
            <p className="text-blue-100 text-sm text-center mt-1">Create your free account</p>
          </div>

          <div className="px-8 py-8">
            {errors.general && (
              <div className="mb-4 flex gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                <span className="text-red-500">⚠</span>
                <p className="text-sm text-red-700">{errors.general}</p>
              </div>
            )}
            {success && (
              <div className="mb-4 flex gap-2 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
                <span className="text-green-600">✓</span>
                <p className="text-sm text-green-700">{success}</p>
              </div>
            )}

            {/* Google OAuth */}
            <button
              type="button"
              onClick={handleGoogle}
              disabled={googleLoading || loading}
              className="w-full flex items-center justify-center py-3 px-4 border border-gray-300 rounded-lg bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed mb-6"
            >
              {GOOGLE_ICON}
              {googleLoading ? 'Redirecting to Google…' : 'Continue with Google'}
            </button>

            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300" /></div>
              <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-500">Or register with email</span></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">First Name *</label>
                  <input name="firstName" type="text" value={form.firstName} onChange={handleChange} placeholder="Your first name" className={inputClass(!!errors.firstName)} />
                  <FieldError msg={errors.firstName} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Last Name *</label>
                  <input name="lastName" type="text" value={form.lastName} onChange={handleChange} placeholder="Your last name" className={inputClass(!!errors.lastName)} />
                  <FieldError msg={errors.lastName} />
                </div>
              </div>

              {/* Age & Stage */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Age *</label>
                  <input name="age" type="number" min="1" max="150" value={form.age} onChange={handleChange} placeholder="Your age" className={inputClass(!!errors.age)} />
                  <FieldError msg={errors.age} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Stage *</label>
                  <select name="stage" value={form.stage} onChange={handleChange} className={inputClass(!!errors.stage)}>
                    <option value="">Select your stage</option>
                    <option value="student">Student</option>
                    <option value="employed">Employed</option>
                    <option value="other">Other</option>
                  </select>
                  <FieldError msg={errors.stage} />
                </div>
              </div>

              {/* Parents' Occupation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Father&apos;s Occupation *</label>
                  <input name="fatherOccupation" type="text" value={form.fatherOccupation} onChange={handleChange} placeholder="Father's occupation" className={inputClass(!!errors.fatherOccupation)} />
                  <FieldError msg={errors.fatherOccupation} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Mother&apos;s Occupation *</label>
                  <input name="motherOccupation" type="text" value={form.motherOccupation} onChange={handleChange} placeholder="Mother's occupation" className={inputClass(!!errors.motherOccupation)} />
                  <FieldError msg={errors.motherOccupation} />
                </div>
              </div>

              {/* Country */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Country *</label>
                <select name="country" value={form.country} onChange={handleChange} className={inputClass(false)}>
                  <option value="india">India</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Location — India */}
              {form.country === 'india' ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">State *</label>
                    <select name="state" value={form.state} onChange={handleChange} className={inputClass(!!errors.state)}>
                      <option value="">Select state</option>
                      {indianStates.map((s) => <option key={s.value} value={s.value}>{s.name}</option>)}
                    </select>
                    <FieldError msg={errors.state} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">District *</label>
                    <select name="district" value={form.district} onChange={handleChange} disabled={!form.state} className={`${inputClass(!!errors.district)} ${!form.state ? 'bg-gray-100 cursor-not-allowed' : ''}`}>
                      <option value="">Select district</option>
                      {availableDistricts.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <FieldError msg={errors.district} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Taluk *</label>
                    <input name="taluk" type="text" value={form.taluk} onChange={handleChange} placeholder="Your taluk" className={inputClass(!!errors.taluk)} />
                    <FieldError msg={errors.taluk} />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Location (City, Country) *</label>
                  <input name="locationOther" type="text" value={form.locationOther} onChange={handleChange} placeholder="e.g. Dubai, UAE" className={inputClass(!!errors.locationOther)} />
                  <FieldError msg={errors.locationOther} />
                </div>
              )}

              {/* Phone & Purpose */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number *</label>
                  <input name="phoneNumber" type="tel" value={form.phoneNumber} onChange={handleChange} placeholder="+91 98765 43210" className={inputClass(!!errors.phoneNumber)} />
                  <FieldError msg={errors.phoneNumber} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Purpose *</label>
                  <select name="purpose" value={form.purpose} onChange={handleChange} className={inputClass(!!errors.purpose)}>
                    <option value="">Select purpose</option>
                    <option value="just-browsing">Just Browsing</option>
                    <option value="intend-to-take-course">Intend to take a course</option>
                  </select>
                  <FieldError msg={errors.purpose} />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address *</label>
                <input name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} placeholder="you@example.com" className={inputClass(!!errors.email)} />
                <FieldError msg={errors.email} />
              </div>

              {/* Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Password *</label>
                  <input name="password" type="password" autoComplete="new-password" value={form.password} onChange={handleChange} placeholder="Minimum 6 characters" className={inputClass(!!errors.password)} />
                  <FieldError msg={errors.password} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Confirm Password *</label>
                  <input name="confirmPassword" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={handleChange} placeholder="Repeat password" className={inputClass(!!errors.confirmPassword)} />
                  <FieldError msg={errors.confirmPassword} />
                </div>
              </div>

              {/* CAPTCHA */}
              <div className={`flex items-center gap-3 border rounded-lg px-4 py-3 ${errors.captchaChecked ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-gray-50'}`}>
                <input
                  id="captcha"
                  name="captchaChecked"
                  type="checkbox"
                  checked={form.captchaChecked}
                  onChange={handleChange}
                  className="h-5 w-5 accent-primary cursor-pointer"
                />
                <label htmlFor="captcha" className="text-sm text-gray-700 font-medium cursor-pointer select-none">
                  I&apos;m not a robot
                </label>
              </div>
              <FieldError msg={errors.captchaChecked} />

              <button
                type="submit"
                disabled={loading || googleLoading}
                className="w-full bg-primary text-white py-3 rounded-lg font-bold text-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating Account…' : 'Create Account'}
              </button>

              <p className="text-center text-sm text-gray-600">
                Already have an account?{' '}
                <Link href="/login" className="font-semibold text-primary hover:underline">
                  Sign in
                </Link>
              </p>
            </form>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          <Link href="/" className="hover:text-primary transition-colors">← Back to iiskills.in</Link>
        </p>
      </div>
    </div>
  );
}
