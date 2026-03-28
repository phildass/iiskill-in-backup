import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-neutral flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-200 p-8 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Page Not Found</h1>
        <p className="text-gray-500 text-sm mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link
            href="/"
            className="bg-primary text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition text-sm"
          >
            ← Home
          </Link>
          <Link
            href="/dashboard"
            className="bg-gray-100 text-gray-800 px-6 py-2.5 rounded-lg font-semibold hover:bg-gray-200 transition text-sm"
          >
            My Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
