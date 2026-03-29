/**
 * GuestStorage — localStorage-backed lesson-progress tracker.
 *
 * Allows visitors to accumulate progress through free courses without
 * creating an account.  When they eventually register (e.g. to buy a
 * PAID course) the register page calls `GuestStorage.clear()` so the
 * app can switch to DB-backed tracking seamlessly.
 *
 * Storage format (JSON):
 *   { "learn-physics": ["intro", "lesson-2"], "learn-math": ["lesson-1"] }
 */

const STORAGE_KEY = 'iiskills_guest_progress';

function readStore(): Record<string, string[]> {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

function writeStore(data: Record<string, string[]>): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // localStorage may be unavailable in restricted browsing environments
  }
}

export const GuestStorage = {
  /** Mark a lesson as completed for the given course. */
  saveProgress(courseId: string, lessonId: string): void {
    const progress = readStore();
    if (!progress[courseId]) progress[courseId] = [];
    if (!progress[courseId].includes(lessonId)) {
      progress[courseId].push(lessonId);
    }
    writeStore(progress);
  },

  /** Return the list of completed lesson IDs for a course (empty if none). */
  getProgress(courseId: string): string[] {
    return readStore()[courseId] ?? [];
  },

  /** Remove all stored guest progress — call after successful registration. */
  clear(): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  },
};
