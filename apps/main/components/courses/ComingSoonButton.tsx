'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';

interface Props {
  /** Full course slug, e.g. "learn-data-science" */
  courseId: string;
}

const LS_KEY = 'iiskills_votes';

/**
 * ComingSoonButton — anonymous interest-vote button.
 *
 * Calls the `increment_course_interest` Supabase RPC to bump a counter
 * for the given course.  No email or PII is collected.  The vote is
 * persisted in localStorage so the button stays in the "voted" state
 * across page reloads within the same browser.
 */
export default function ComingSoonButton({ courseId }: Props) {
  const [hasVoted, setHasVoted] = useState(false);
  const supabase = createClient();

  // Restore voted state from localStorage on mount
  useEffect(() => {
    try {
      const votes: string[] = JSON.parse(localStorage.getItem(LS_KEY) ?? '[]');
      if (votes.includes(courseId)) setHasVoted(true);
    } catch {
      // localStorage unavailable (e.g. private browsing) — start fresh
    }
  }, [courseId]);

  const handleVote = async () => {
    if (hasVoted) return;

    // Increment counter in DB. Only update UI state if the RPC succeeds.
    const { error } = await supabase.rpc('increment_course_interest', { row_id: courseId });

    if (error) {
      // Silently ignore — the vote counter is best-effort and non-critical.
      // The button remains in the unvoted state so the user can retry.
      return;
    }

    setHasVoted(true);
    try {
      const votes: string[] = JSON.parse(localStorage.getItem(LS_KEY) ?? '[]');
      localStorage.setItem(LS_KEY, JSON.stringify([...votes, courseId]));
    } catch {
      // Ignore write failures
    }
  };

  return (
    <button
      onClick={handleVote}
      disabled={hasVoted}
      aria-pressed={hasVoted}
      className={`mt-4 w-full py-2 rounded-lg text-sm font-bold transition-all ${
        hasVoted
          ? 'bg-gray-100 text-gray-400 cursor-default'
          : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white border border-blue-200'
      }`}
    >
      {hasVoted ? '🚀 Interest Logged!' : '🗳️ Vote for this Course'}
    </button>
  );
}
