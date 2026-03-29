/**
 * translate.ts
 *
 * Server-side translation helper.
 *
 * Translates arbitrary text to English using the MyMemory free translation API
 * (no API key required for low-volume use).
 *
 * Usage:
 *   import { translateToEnglish } from '@/lib/translate';
 *   const result = await translateToEnglish('Hola mundo');
 *   // result.translatedText  → "Hello world"
 *   // result.detectedLang    → "es"
 *   // result.alreadyEnglish  → false
 *
 * Behaviour:
 *   - If the detected language is already 'en', returns the original text
 *     unchanged and sets alreadyEnglish = true.
 *   - On any network/API error the function returns the original text unchanged
 *     and logs a warning (non-fatal — graceful degradation).
 *   - Input longer than 500 chars is truncated to fit the free-tier limit.
 */

export interface TranslationResult {
  /** English text (either translated or original if already English). */
  translatedText: string;
  /** BCP-47 language code detected by MyMemory, e.g. "hi", "es", "en". */
  detectedLang: string;
  /** True when the text was already detected as English — no translation needed. */
  alreadyEnglish: boolean;
}

const MYMEMORY_API = 'https://api.mymemory.translated.net/get';
/** MyMemory free tier hard limit is 500 chars per request. */
const MAX_CHARS = 500;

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
      // 5-second timeout via AbortSignal
      signal: AbortSignal.timeout(5_000),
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
