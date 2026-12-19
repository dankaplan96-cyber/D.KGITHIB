// GPUHINT-297: the one-time note for a computer whose browser draws on the processor's built-in graphics (a tester's
// laptop with two GPUs: the browser took the built-in one; Windows picks it per program, a web page can't).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  gh297_igpu: 'Your browser is using the built-in graphics ({gpu}). If this computer also has an NVIDIA or AMD card: Windows Settings → Display → Graphics → your browser → High performance, then restart the browser.',
});
