const NETWORK_ERROR_CODES = new Set([
  'unavailable',
  'deadline-exceeded',
  'network-request-failed',
  'auth/network-request-failed',
  'cancelled',
]);

const NETWORK_MESSAGE_PATTERNS = [
  'client is offline',
  'network request failed',
  'failed to fetch',
  'fetch failed',
  'network error',
  'internet connection',
  'timed out',
  'timeout',
  'could not reach cloud firestore',
  'enotfound',
  'econnrefused',
  'offline',
];

const TECHNICAL_JARGON_PATTERNS = [
  'firebase',
  'firestore',
  'supabase',
  'storageunknown',
  'permission-denied',
  'missing or insufficient permissions',
  'syntaxerror',
  'typeerror',
  'referenceerror',
  'unexpected token',
  'json parse',
  'aborterror',
  'undefined is not',
  'null is not',
  'err_',
];

/**
 * Detects whether an error indicates an offline device or unreachable cloud backend.
 */
export function isCloudNetworkError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = String((err as { code?: unknown }).code ?? '').toLowerCase();
  if (NETWORK_ERROR_CODES.has(code)) return true;

  const message = String((err as { message?: unknown }).message ?? '').toLowerCase();
  return NETWORK_MESSAGE_PATTERNS.some((pattern) => message.includes(pattern));
}

/**
 * Converts cloud or unexpected errors into plain, non-technical text suitable for end users.
 */
export function toUserFriendlyError(
  err: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  if (isCloudNetworkError(err)) {
    return 'Unable to reach the cloud right now. Please check your internet connection and try again.';
  }

  const raw = String((err as { message?: unknown })?.message ?? '').trim();
  if (!raw) return fallback;

  const lower = raw.toLowerCase();
  if (TECHNICAL_JARGON_PATTERNS.some((word) => lower.includes(word))) {
    return fallback;
  }

  return raw;
}
