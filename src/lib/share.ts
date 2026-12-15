import { trackShareSuccess } from './planAnalytics';

// Sharing a page: phones get the native share sheet (WhatsApp, Messages…).
// On a computer, browsers that support navigator.share open the operating
// system's share dialog, which feels out of place, so there we just copy the
// link instead.

/** A touch device with a share sheet. */
export const canNativeShare = () =>
  typeof navigator !== 'undefined' && !!navigator.share && typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;

/** Share (phones) or copy (computers). 'copied' means show a "Link copied" note; 'failed' means the clipboard was refused. */
export async function shareLink(url: string, title: string, surface?: 'event_page' | 'venue_page' | 'crawl'): Promise<'shared' | 'copied' | 'failed'> {
  if (canNativeShare()) {
    try {
      await navigator.share({ title, url });
      if (surface) trackShareSuccess(surface, 'native');
      return 'shared';
    } catch {
      return 'failed';
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    if (surface) trackShareSuccess(surface, 'clipboard');
    return 'copied';
  } catch {
    return 'failed';
  }
}
