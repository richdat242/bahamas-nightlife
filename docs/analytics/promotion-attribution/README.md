# GA4 promotion attribution — integration handoff

**Draft only.** This is a reference implementation and test specification, not an integrated production patch. The tracking implementation currently deployed is not present in the repository branches reviewed. Confirm the deployed revision before integrating. This change intentionally touches no runtime code, database schema, paid placements or GA4 property configuration.

## Problem to prevent
A generic featured flag or featured-until date determines editorial visibility; it must not determine whether an impression/click is paid.

## Implementation
- Locate the production emitters for featured_impression, featured_click, vip_impression and vip_click. Use the same classifier for all four.
- Resolve the authoritative active, paid entitlement for the exact listing, placement and current timestamp. Use the existing campaign/entitlement model. If no authoritative record exists after a complete lookup, emit organic. If lookup is unavailable, invalid, incomplete or conflicting, emit unknown and exclude from billable metrics. Never infer paid from is_featured, featured_until, position or section.
- Emit listing_id, placement_type, placement_position and promotion_type consistently; carry an authoritative campaign ID where supported, including on downstream attributable actions. Do not invent a new database field or change schema or analytics settings without approval. Do not overwrite historical classifications.
- Keep ordinary detail views distinct from placement attribution. Exclude identifiable admin/testing traffic and prevent duplicate events on re-render. Ticket clicks are not purchases; directions clicks are not visits.
- Do not change listing content, visibility, feature flags, sponsor dates, prices, advertising agreements or public rendering.

## Acceptance
1. Editorial featured card (including VIP) sends organic even with feature flag true; a verified current paid entitlement for that listing and slot sends paid with correct campaign identity.
2. Unrelated, future, expired, cancelled and paused paid campaigns do not make this impression paid. Unknown/conflicting entitlement is not billable.
3. In controlled staging or preview, verify matching listing/section/position/type and campaign ID for an impression and click; one intended event per action. Test both organic and paid controls including downstream link actions, without sending synthetic production traffic as real users.
4. Run build, lint and integration tests against the actual deployed source. Validate sanitized DebugView, then review Windsor/GA4 report values after processing (24–48 hours). Keep prior misclassified data outside sponsor performance reporting.

## Reference tests
`node --test docs/analytics/promotion-attribution/promotion-classifier.test.mjs`

Five unit tests cover synthetic entitlement cases. Adapt the example input contract to the actual production data model; this module is not wired into the app and does not modify existing production code. 
