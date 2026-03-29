/**
 * GuestStorage — browser-local persistence for aptitude test results.
 *
 * Stores the **highest** score achieved for each test so progress is never
 * overwritten by a retake. Also persists the AI career analysis text so the
 * landing page can surface it without re-computing.
 *
 * All functions are safe to call during SSR (they no-op when `window` is
 * undefined).
 */

export interface GuestResult {
  /** Highest score achieved across all attempts */
  score: number;
  total: number;
  /** Human-readable date of the best attempt */
  date: string;
  /** AI career analysis text from the best attempt */
  analysis: string;
}

function key(testId: string): string {
  return `apt_guest_${testId}`;
}

/** Load the saved result for a test, or null if never attempted. */
export function loadGuestResult(testId: string): GuestResult | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key(testId));
    return raw ? (JSON.parse(raw) as GuestResult) : null;
  } catch {
    return null;
  }
}

/**
 * Persist a completed attempt.  Only updates storage when the new score
 * equals or exceeds the previously stored highest score.
 */
export function saveGuestResult(
  testId: string,
  score: number,
  total: number,
  analysis: string,
): void {
  if (typeof window === 'undefined') return;
  try {
    const prev = loadGuestResult(testId);
    if (prev && prev.score > score) return; // keep the higher score; equal score → update date/analysis

    const result: GuestResult = {
      score,
      total,
      date: new Date().toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
      analysis,
    };
    window.localStorage.setItem(key(testId), JSON.stringify(result));
  } catch {
    // localStorage unavailable (private/incognito edge case) — silently skip
  }
}

/** True when the user has completed at least one attempt for this test. */
export function isTestCompleted(testId: string): boolean {
  return loadGuestResult(testId) !== null;
}
