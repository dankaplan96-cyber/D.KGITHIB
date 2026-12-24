// CORECLOSE-2412 (story/coreclose2412.js): its switch and the cave's dark round the arena, for the room's builder (underground.js)
import { Color } from 'three';

export const CORECLOSE = typeof location === 'undefined' || !/[?&]coreclose=old\b/.test(location.search);
export const VOID = new Color('#1a1030');
