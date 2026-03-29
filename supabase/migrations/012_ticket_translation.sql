-- ─────────────────────────────────────────────────────────────────────────────
-- 012_ticket_translation.sql
--
-- Adds optional translation columns to tickets and ticket_replies so the
-- Admin Dashboard can always display content in English regardless of the
-- language the student used.
--
-- Columns:
--   original_content      — the raw text as submitted (tickets: category+other_text,
--                           ticket_replies: body).  NULL = not yet captured.
--   translated_content_en — English translation produced by the server-side
--                           translateToEnglish() utility.  NULL = text was already
--                           detected as English, or translation not yet run.
-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE tickets
  ADD COLUMN IF NOT EXISTS original_content       TEXT,
  ADD COLUMN IF NOT EXISTS translated_content_en  TEXT;

ALTER TABLE ticket_replies
  ADD COLUMN IF NOT EXISTS original_content       TEXT,
  ADD COLUMN IF NOT EXISTS translated_content_en  TEXT;

COMMENT ON COLUMN tickets.original_content IS
  'Raw submitted text (other_text or combined category+other_text) before translation.';
COMMENT ON COLUMN tickets.translated_content_en IS
  'English translation of original_content. NULL when already English or not yet translated.';

COMMENT ON COLUMN ticket_replies.original_content IS
  'Raw reply body as submitted by the user or admin before translation.';
COMMENT ON COLUMN ticket_replies.translated_content_en IS
  'English translation of the reply body. NULL when already English or not yet translated.';
