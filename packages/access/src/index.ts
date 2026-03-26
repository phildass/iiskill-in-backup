export { useAccess } from './useAccess';
export type { User, AccessResult } from './useAccess';
export { AccessGuard } from './AccessGuard';
export { AccessProvider, useAccessContext } from './AccessProvider';

// ── Deterministic access-control helpers (single source of truth) ────────────
export { checkAccess } from './checkAccess';
export type { AppId, UserPermissions, AccessReason, AccessResult as CheckAccessResult } from './checkAccess';

// ── Payment URL builder ───────────────────────────────────────────────────────
export { getPaymentUrl } from './payments';
export type { PaymentUrlOptions } from './payments';
