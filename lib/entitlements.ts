export type PlanEntitlements = {
  adFree: boolean;
  offlineDownloads: boolean;
  videos: boolean;
  accounts: number;
  duoMix: boolean;
  familyMix: boolean;
  parentalControls: boolean;
};

export const EMPTY_ENTITLEMENTS: PlanEntitlements = {
  adFree: false,
  offlineDownloads: false,
  videos: false,
  accounts: 0,
  duoMix: false,
  familyMix: false,
  parentalControls: false,
};

export function normalizeEntitlements(value?: Partial<PlanEntitlements> | null): PlanEntitlements {
  return {
    adFree: value?.adFree === true,
    offlineDownloads: value?.offlineDownloads === true,
    videos: value?.videos === true,
    accounts: typeof value?.accounts === "number" && Number.isFinite(value.accounts) ? value.accounts : 0,
    duoMix: value?.duoMix === true,
    familyMix: value?.familyMix === true,
    parentalControls: value?.parentalControls === true,
  };
}

export function isSubscriptionActive(plan: string, expiresAt: string | null, now = Date.now()) {
  if (!plan || plan.trim().toLowerCase().replace(/^scooobi\s+/i, "") === "free") return false;
  if (!expiresAt) return true;
  const expiry = Date.parse(expiresAt);
  return Number.isFinite(expiry) && expiry > now;
}

export function canWatchVideos(entitlements: PlanEntitlements, plan: string, expiresAt: string | null) {
  return isSubscriptionActive(plan, expiresAt) && entitlements.videos;
}
