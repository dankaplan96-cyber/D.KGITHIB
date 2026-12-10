// POPULATION (the user's population and character pass, 5.12.2026; docs/lba-maturity/POPULATION.md): the switch for
// everything the pass changes. `?pop=old`: the game as it was before it (the same people, placed and dressed as before)
export const POP = !(typeof location !== 'undefined' && /[?&]pop=old\b/.test(location.search));
