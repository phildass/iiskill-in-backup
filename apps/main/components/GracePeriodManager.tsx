'use client';

import { useState } from 'react';

const PAID_COURSES = [
  { id: 'learn-ai',          label: 'Learn AI' },
  { id: 'learn-developer',   label: 'Learn Developer' },
  { id: 'learn-management',  label: 'Learn Management' },
  { id: 'learn-pr',          label: 'Learn PR' },
];

/**
 * GracePeriodManager
 *
 * Admin card that lets support staff grant a temporary (24-hour by default)
 * grace pass to a user who made a payment but hasn't received access yet.
 *
 * Calls POST /api/admin/grace
 * Body: { userId, courseId, durationHours }
 */
export default function GracePeriodManager() {
  const [userId, setUserId] = useState('');
  const [courseId, setCourseId] = useState(PAID_COURSES[0].id);
  const [hours, setHours] = useState(24);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const handleGrant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/admin/grace', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userId.trim(), courseId, durationHours: hours }),
      });
      const data = await res.json();

      if (res.ok) {
        const expiry = data.graceExpiresAt
          ? new Date(data.graceExpiresAt).toLocaleString('en-IN')
          : '';
        setResult({
          ok: true,
          message: data.message ?? `✅ Grace pass granted. Expires: ${expiry}`,
        });
        setUserId('');
      } else {
        setResult({ ok: false, message: `❌ ${data.error ?? 'Failed to grant grace pass.'}` });
      }
    } catch {
      setResult({ ok: false, message: '❌ Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md border border-amber-200 p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <span className="text-3xl">⏳</span>
        <div>
          <h3 className="text-lg font-bold text-gray-900">Grace Period Manager</h3>
          <p className="text-sm text-gray-500">
            Manually grant temporary course access when payment confirmation is delayed.
          </p>
        </div>
      </div>

      <form onSubmit={handleGrant} className="space-y-4">
        {/* User ID */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            User ID <span className="text-gray-400 font-normal">(Supabase Auth UUID)</span>
          </label>
          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="e.g. 3fa85f64-5717-4562-b3fc-2c963f66afa6"
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-400 font-mono"
          />
        </div>

        {/* Course */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Course</label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-400"
            >
              {PAID_COURSES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Duration (hours)
            </label>
            <input
              type="number"
              min={1}
              max={168}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </div>

        {/* Feedback */}
        {result && (
          <p className={`text-sm rounded-lg px-3 py-2 ${result.ok ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {result.message}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !userId.trim()}
          className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-6 py-2.5 rounded-lg text-sm shadow transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Granting…' : '⏳ Grant Grace Pass'}
        </button>
      </form>

      <p className="text-xs text-gray-400 mt-4 border-t border-gray-100 pt-3">
        ⚠️ Grace passes expire automatically. For permanent access go to{' '}
        <a href="/admin/entitlements" className="text-blue-500 hover:underline">Entitlements</a>.
      </p>
    </div>
  );
}
