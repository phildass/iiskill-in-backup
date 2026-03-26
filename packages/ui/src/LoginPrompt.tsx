'use client';

import React from 'react';

/**
 * LoginPrompt — shown by AccessGuard when a user is not logged in.
 *
 * All apps (free and paid) require a login. This component explains why
 * and provides direct links to register / sign-in on the main domain.
 */

const MAIN = 'https://iiskills.in';

export const LoginPrompt = (): React.ReactElement => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center">
      <div className="max-w-md space-y-6">
        <div className="w-16 h-16 rounded-full bg-blue-100 mx-auto flex items-center justify-center">
          <span className="text-3xl" aria-hidden="true">🔐</span>
        </div>

        <h2 className="text-2xl font-bold text-gray-900">Sign in to continue</h2>

        <p className="text-gray-600 leading-relaxed">
          You need a free iiskills account to access course content. Registration
          takes under a minute.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href={`${MAIN}/register`}
            className="inline-block bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg
                       hover:bg-blue-700 transition-colors focus:outline-none
                       focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            Create free account
          </a>
          <a
            href={`${MAIN}/login`}
            className="inline-block bg-white text-gray-700 font-semibold px-6 py-3 rounded-lg
                       border border-gray-300 hover:bg-gray-50 transition-colors
                       focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
          >
            Sign in
          </a>
        </div>

        <p className="text-sm text-gray-500">
          If you have any issues, go to your dashboard and raise a ticket. We will
          revert as soon as possible.
        </p>
      </div>
    </div>
  );
};
