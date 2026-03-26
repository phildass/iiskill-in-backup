/**
 * moderation.ts
 *
 * Server-side content moderation for Course Messages and Tickets.
 *
 * This is the gatekeeper for ALL user-generated text in the platform.
 * Call checkContent() BEFORE persisting any message to the database.
 *
 * Three moderation rejections against one user trigger is_banned = true
 * (enforced in the API route, not here — this file is pure logic).
 */

/**
 * A focused list of prohibited terms including profanity,
 * offensive slang, and common spam patterns.
 */
const BANNED_KEYWORDS: string[] = [
  // Spam / scam protection
  'abuse', 'scam', 'fraud', 'fake',
  // English profanity
  'fuck', 'shit', 'bitch', 'bastard', 'cunt', 'dick', 'cock', 'pussy',
  'whore', 'slut', 'asshole', 'motherfucker', 'nigger', 'faggot',
  // Hindi / Hinglish (transliterated)
  'madarchod', 'bhenchod', 'chutiya', 'bsdk', 'harami', 'randi', 'gaandu',
  'bhosdike', 'lavda', 'lund', 'kameena',
];

export interface ModerationResult {
  isSafe: boolean;
  reason?: string;
}

/**
 * checkContent — deterministic content filter to prevent strikes from being bypassed.
 *
 * Checks:
 *  1. Keyword match against BANNED_KEYWORDS (normalised, special-chars stripped).
 *  2. Pattern check for common obfuscation: excessive repeated characters (e.g. "aaaaa").
 *
 * @param text - Raw user-submitted text.
 * @returns    - { isSafe: true } if clean, { isSafe: false, reason } if rejected.
 */
export const checkContent = (text: string): ModerationResult => {
  if (!text || text.trim().length === 0) {
    // Empty messages are safe from a moderation standpoint;
    // length/required validation is the caller's responsibility.
    return { isSafe: true };
  }

  // Normalise: lowercase + strip non-word characters so "f.u.c.k" → "fuck"
  const sanitized = text.toLowerCase().replace(/[^\w\s]/gi, '');
  const words = sanitized.split(/\s+/);

  // 1. Keyword check
  const containsBanned = words.some((word) => BANNED_KEYWORDS.includes(word));
  if (containsBanned) {
    return { isSafe: false, reason: 'Inappropriate language detected.' };
  }

  // 2. Pattern check: detect excessive character repetition (e.g. "aaaaa", "!!!!")
  const excessiveRepeat = /([a-z])\1{4,}/i;
  if (excessiveRepeat.test(sanitized)) {
    return { isSafe: false, reason: 'Spam pattern detected.' };
  }

  return { isSafe: true };
};
