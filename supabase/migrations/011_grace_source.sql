-- ─────────────────────────────────────────────────────────────────────────────
-- 011_grace_source.sql
--
-- Extends the grace access mechanism to track HOW the pass was granted:
--   'payment' — auto-granted because a recent payment attempt was detected
--   'support'  — manually granted by an Admin after a support ticket was raised
--
-- Also adds grace_ticket_ref so Admins can record the ticket ID they used to
-- authorise the manual grant, creating an audit trail.
-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE purchases
  ADD COLUMN IF NOT EXISTS grace_source     TEXT  CHECK (grace_source IN ('payment', 'support')),
  ADD COLUMN IF NOT EXISTS grace_ticket_ref TEXT;

COMMENT ON COLUMN purchases.grace_source IS
  '''payment'' = auto-granted on payment delay; ''support'' = manually granted by admin from a ticket.';

COMMENT ON COLUMN purchases.grace_ticket_ref IS
  'Ticket ID reference when grace_source = ''support'', for audit purposes.';
