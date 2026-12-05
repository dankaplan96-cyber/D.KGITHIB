// ORDER-106 (src/game/ride106.js): the blue strider ridden on Desert Island. The prompts and the toasts. English.
import { STR } from '../i18n.js';
import './he/ride106.js';

Object.assign(STR.en, {
  p_ride: 'Ride',
  p_rideoff: 'Get off',
  rd_how: '{up} walk · {lr} turn · hold {run} to gallop · {off} get off',
  rd_no: "The strider won't go that way.",
  rd_busy: 'Not now: there is a fight on.',
});
