// Reference contract; adapt to the actual production sponsorship data model.
// `complete` means authoritative coverage for this listing AND placement, not a failed/missing lookup.
export function classifyPromotion({ listingId, placementType, now, complete, campaigns }) {
  if (!complete || !listingId || !placementType || !Number.isFinite(now) || !Array.isArray(campaigns)) {
    return { promotion_type: 'unknown' };
  }
  const relevant = campaigns.filter(c => c.listingId === listingId && c.placementType === placementType);
  if (relevant.some(c => !['active', 'scheduled', 'expired', 'cancelled', 'paused'].includes(c.status) ||
    (c.status === 'active' && (!c.campaignId || !Number.isFinite(c.startsAt) || !Number.isFinite(c.endsAt) || c.endsAt <= c.startsAt || typeof c.paid !== 'boolean')))) {
    return { promotion_type: 'unknown' };
  }
  const matches = relevant.filter(c => c.status === 'active' && c.paid && c.startsAt <= now && now < c.endsAt);
  if (matches.length > 1) return { promotion_type: 'unknown' }; // conflicting entitlements: never bill twice
  if (matches.length === 1) return { promotion_type: 'paid', campaign_id: matches[0].campaignId };
  return { promotion_type: 'organic' };
}
