// ZPOLISH (WORLD-POLISH 12.12.2026, the owner's brief §5 "Zeelich"; docs/world-polish.md, the Zeelich section): the
// switch for every Zeelich fix of that pass. On by default; `?zpolish=old` gives the build as it was before it.
const QS = (() => { try { return String(globalThis.location?.search || ''); } catch { return ''; } })();
export const ZPOLISH = !/[?&]zpolish=old\b/.test(QS);
