import {
  AccountStatus,
  DEFAULT_PRODUCT_LIMIT,
  StockAccessStatus,
  UserProfile,
} from '@/types/models';

export { DEFAULT_PRODUCT_LIMIT };

/**
 * Resolves the user's overall account status, defaulting legacy records to active.
 */
export function getAccountStatus(profile: UserProfile | null | undefined): AccountStatus {
  return profile?.status === 'suspended' ? 'suspended' : 'active';
}

/**
 * Resolves Stock Manager approval status; unapproved or missing status requires admin approval.
 */
export function getStockAccessStatus(
  profile: UserProfile | null | undefined
): StockAccessStatus {
  if (profile?.stockAccess === 'approved') return 'approved';
  if (profile?.stockAccess === 'rejected') return 'rejected';
  return 'pending';
}

/**
 * Returns true only when the account is active and approved for Stock Manager.
 */
export function isStockManagerApproved(profile: UserProfile | null | undefined): boolean {
  return getAccountStatus(profile) === 'active' && getStockAccessStatus(profile) === 'approved';
}

/**
 * Returns true when a numeric product limit is set and the current product count meets or exceeds it.
 */
export function isProductLimitReached(
  profile: UserProfile | null | undefined,
  currentCount: number
): boolean {
  return typeof profile?.productLimit === 'number' && currentCount >= profile.productLimit;
}

/**
 * Formats product usage text for headers, profile summaries, and quota pills.
 */
export function formatProductQuotaLabel(
  profile: UserProfile | null | undefined,
  currentCount: number
): string {
  if (typeof profile?.productLimit === 'number') {
    return `${currentCount} / ${profile.productLimit}`;
  }
  return `${currentCount} (Unlimited)`;
}

/**
 * Returns a consistent, user-friendly explanation when the product limit is reached.
 */
export function getProductLimitReachedMessage(limit: number): string {
  return `You have reached your maximum of ${limit} product${limit === 1 ? '' : 's'}. Delete an unused product or contact your administrator to raise your limit.`;
}

/**
 * Returns display badge metadata for the current Stock Manager approval status.
 */
export function getStockAccessBadgeInfo(status: StockAccessStatus): {
  label: string;
  tone: 'success' | 'warning' | 'danger';
} {
  switch (status) {
    case 'approved':
      return { label: 'Stock Manager Approved', tone: 'success' };
    case 'rejected':
      return { label: 'Stock Access Declined', tone: 'danger' };
    default:
      return { label: 'Pending Admin Approval', tone: 'warning' };
  }
}
