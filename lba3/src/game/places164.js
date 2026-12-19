// PLACES-164 (docs/lba-maturity/PLACES-164.md, the owner's brief PLACES-164-brief.he.md): places that stay in the
// memory. One switch for the whole order: `?places164=old` gives every place back as it was.
export const PLACES164 = typeof location === 'undefined' || !/[?&]places164=old\b/.test(location.search);
