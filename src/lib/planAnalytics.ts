type PlanSurface = 'event_page' | 'venue_page' | 'event_map' | 'venue_map' | 'crawl';
type PlanTap = 'ticket_click' | 'directions_click';
type ShareMethod = 'native' | 'clipboard';

function trackPlanAction(name: PlanTap | 'share_success', params: { surface: PlanSurface; share_method?: ShareMethod }) {
  try {
    // Do not attach ticket links, map coordinates, or shared URLs.
    (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag?.('event', name, params);
  } catch {
    // Analytics being unavailable must not interrupt the visitor's action.
  }
}

export function trackPlanTap(name: PlanTap, surface: PlanSurface) {
  trackPlanAction(name, { surface });
}

export function trackShareSuccess(surface: PlanSurface, shareMethod: ShareMethod) {
  trackPlanAction('share_success', { surface, share_method: shareMethod });
}
