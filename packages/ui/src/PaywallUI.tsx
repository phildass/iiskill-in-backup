'use client';

export interface PaywallUIProps {
  courseId: string;
  /** URL to return to after payment (defaults to current page) */
  returnUrl?: string;
}

/**
 * PaywallUI — fallback rendered by AccessGuard when the user lacks access.
 *
 * The ONLY place in the codebase where purchase/upgrade prompts live.
 * AccessGuard decides whether to render this or the real lesson content.
 *
 * Directs users to https://iiskills.in/checkout (main app owns payments).
 */
export const PaywallUI = ({ courseId, returnUrl }: PaywallUIProps) => {
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const checkoutUrl =
    `https://iiskills.in/checkout?appId=${encodeURIComponent(courseId)}` +
    `&returnUrl=${encodeURIComponent(returnUrl ?? currentUrl)}`;

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center">
      <div className="max-w-md space-y-6">
        <div className="w-16 h-16 rounded-full bg-pastel-lavender mx-auto flex items-center justify-center">
          <span className="text-2xl" aria-hidden="true">🔒</span>
        </div>

        <h2 className="text-2xl font-bold text-charcoal">
          This course requires access
        </h2>

        <p className="text-charcoal/70 leading-relaxed">
          Course <span className="font-mono text-accent">{courseId}</span> is part of
          the iiskills library. Purchase to unlock all lessons, projects, and assessments.
        </p>

        <a
          href={checkoutUrl}
          className="inline-block bg-primary text-white font-semibold px-8 py-3 rounded-lg
                     hover:bg-primary/90 transition-colors focus:outline-none
                     focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          Buy Course →
        </a>

        <p className="text-sm text-charcoal/50">
          Already purchased?{' '}
          <a href="https://iiskills.in/login" className="text-accent hover:underline">
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
};
