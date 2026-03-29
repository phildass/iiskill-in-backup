/**
 * translate.ts
 *
 * Server-side bi-directional translation helper using the MyMemory free API.
 * No API key required for low-volume use.
 *
 * Exports:
 *   translateToEnglish(text)             — Detect language and translate → English
 *   translateFromEnglish(text, targetLang) — Translate English → targetLang
 *
 * Usage:
 *   import { translateToEnglish, translateFromEnglish } from '@/lib/translate';
 *
 *   // User message → English (admin view)
 *   const result = await translateToEnglish('Hola mundo');
 *   // result.translatedText  → "Hello world"
 *   // result.detectedLang    → "es"
 *   // result.alreadyEnglish  → false
 *
 *   // Admin reply → User's language
 *   const result = await translateFromEnglish('Your payment has been confirmed.', 'hi');
 *   // result.translatedText  → "आपके भुगतान की पुष्टि हो गई है।"
 *   // result.alreadySameLanguage → false
 *
 * Behaviour:
 *   - translateToEnglish: returns original text unchanged when already English.
 *   - translateFromEnglish: returns original text unchanged when targetLang is 'en'
 *     or 'unknown'.
 *   - Both functions degrade gracefully on network/API errors (non-fatal).
 *   - Input longer than 500 chars is truncated to fit the free-tier limit.
 */

export interface TranslationResult {
  /** Translated text (or original if already in the target language / error). */
  translatedText: string;
  /** BCP-47 language code detected by MyMemory, e.g. "hi", "es", "en". */
  detectedLang: string;
  /** True when the text was already detected as English — no translation needed. */
  alreadyEnglish: boolean;
}

export interface FromEnglishResult {
  /** The translated text in the target language (or original on error/same-lang). */
  translatedText: string;
  /** True when targetLang was 'en', 'unknown', or empty — no translation performed. */
  alreadySameLanguage: boolean;
}

const MYMEMORY_API = 'https://api.mymemory.translated.net/get';
/** MyMemory free tier hard limit is 500 chars per request. */
const MAX_CHARS = 500;
/** Timeout for MyMemory API calls (ms). */
const API_TIMEOUT_MS = 5_000;

export async function translateToEnglish(text: string): Promise<TranslationResult> {
  const trimmed = text.trim();
  if (!trimmed) {
    return { translatedText: text, detectedLang: 'en', alreadyEnglish: true };
  }

  // Truncate to stay within the free-tier per-request limit
  const input = trimmed.length > MAX_CHARS ? trimmed.slice(0, MAX_CHARS) : trimmed;

  try {
    const url = new URL(MYMEMORY_API);
    url.searchParams.set('q', input);
    url.searchParams.set('langpair', 'autodetect|en');

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });

    if (!res.ok) {
      console.warn(`[translate] MyMemory responded with HTTP ${res.status} — using original text`);
      return { translatedText: text, detectedLang: 'unknown', alreadyEnglish: false };
    }

    const json = (await res.json()) as {
      responseStatus: number;
      responseData?: { translatedText?: string; detectedLang?: string };
      detectedLanguage?: { language?: string };
    };

    if (json.responseStatus !== 200) {
      console.warn(`[translate] MyMemory status ${json.responseStatus} — using original text`);
      return { translatedText: text, detectedLang: 'unknown', alreadyEnglish: false };
    }

    const translated = json.responseData?.translatedText ?? text;
    // MyMemory returns detected language in responseData.detectedLang (format "XX") or
    // detectedLanguage.language (format "XX-YY").
    const rawLang =
      json.responseData?.detectedLang ??
      json.detectedLanguage?.language ??
      'unknown';

    // Normalise "en-GB", "EN", etc. to "en"
    const detectedLang = rawLang.split('-')[0].toLowerCase();
    const alreadyEnglish = detectedLang === 'en';

    return {
      translatedText: alreadyEnglish ? text : translated,
      detectedLang,
      alreadyEnglish,
    };
  } catch (err) {
    console.warn('[translate] Translation failed — using original text:', err instanceof Error ? err.message : err);
    return { translatedText: text, detectedLang: 'unknown', alreadyEnglish: false };
  }
}

/**
 * translateFromEnglish
 *
 * Translates an English string into the specified target language using MyMemory.
 * Used when an admin replies in English and we want to deliver the message in the
 * student's own language.
 *
 * @param text       - The English source text.
 * @param targetLang - BCP-47 language code to translate into (e.g. "hi", "es", "fr").
 *                     Pass "en" or "unknown" to skip translation.
 *
 * @returns FromEnglishResult with the translated text (or original on skip/error).
 */
export async function translateFromEnglish(text: string, targetLang: string): Promise<FromEnglishResult> {
  const trimmed = text.trim();
  const lang = targetLang.split('-')[0].toLowerCase();

  // Nothing to do — already English or language not determined
  if (!trimmed || lang === 'en' || lang === 'unknown' || !lang) {
    return { translatedText: text, alreadySameLanguage: true };
  }

  const input = trimmed.length > MAX_CHARS ? trimmed.slice(0, MAX_CHARS) : trimmed;

  try {
    const url = new URL(MYMEMORY_API);
    url.searchParams.set('q', input);
    url.searchParams.set('langpair', `en|${lang}`);

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });

    if (!res.ok) {
      console.warn(`[translate] MyMemory responded with HTTP ${res.status} for EN→${lang} — using original text`);
      return { translatedText: text, alreadySameLanguage: false };
    }

    const json = (await res.json()) as {
      responseStatus: number;
      responseData?: { translatedText?: string };
    };

    if (json.responseStatus !== 200) {
      console.warn(`[translate] MyMemory status ${json.responseStatus} for EN→${lang} — using original text`);
      return { translatedText: text, alreadySameLanguage: false };
    }

    const translated = json.responseData?.translatedText ?? text;
    return { translatedText: translated, alreadySameLanguage: false };
  } catch (err) {
    console.warn(`[translate] EN→${lang} translation failed — using original text:`, err instanceof Error ? err.message : err);
    return { translatedText: text, alreadySameLanguage: false };
  }
}
