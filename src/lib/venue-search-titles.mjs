// Keep the titles identical in the initial HTML and after SPA navigation.
const titles = new Map([
  ['playaz-hookah-lounge-restaurant-bar', 'Playaz Hookah Lounge | Fish Fry, Nassau'],
  ['ghost-lounge', 'Ghost Lounge | Centerville, Nassau'],
]);

export function venueSearchTitle(slug) {
  const title = titles.get(slug);
  return title ? `${title} | Nassau Nights` : undefined;
}
