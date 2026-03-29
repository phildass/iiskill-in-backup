-- ─────────────────────────────────────────────────────────────────────────────
-- 013_ticket_reply_translation.sql
--
-- Bi-directional translation columns for the ticket system.
--
-- tickets:
--   detected_lang         — BCP-47 language code detected when the ticket was
--                           created (e.g. "hi", "es", "en").
--
-- ticket_replies:
--   reply_en              — For admin replies: the original English text the
--                           admin typed.  NULL for user replies.
--   reply_translated      — For admin replies: the auto-translated text in the
--                           user's detected_lang.  NULL when the user's ticket
--                           was already in English or translation failed.
--                           For user replies: the English translation of the
--                           user's original text (same as translated_content_en).
-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE tickets
  ADD COLUMN IF NOT EXISTS detected_lang  TEXT;

ALTER TABLE ticket_replies
  ADD COLUMN IF NOT EXISTS reply_en          TEXT,
  ADD COLUMN IF NOT EXISTS reply_translated  TEXT;

COMMENT ON COLUMN tickets.detected_lang IS
  'BCP-47 language code detected when the ticket was submitted, e.g. "hi", "es", "en".';

COMMENT ON COLUMN ticket_replies.reply_en IS
  'For admin replies: the original English text typed by the admin.';
COMMENT ON COLUMN ticket_replies.reply_translated IS
  'For admin replies: translation of reply_en into the ticket''s detected_lang.
   For user replies: English translation of the user''s original body.
   NULL when already English or translation failed.';
