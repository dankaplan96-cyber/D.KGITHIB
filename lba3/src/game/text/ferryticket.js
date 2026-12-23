// FERRYTICKET-2112 (story/ferryticket.js): the harbour ferry by ticket, as in LBA2. Ines sells it at the harbour office,
// the stop's board reads its timetable, Marlo the deckhand takes it at the gangway (and sells the way back on the far
// side). English; its Hebrew in he/ferryticket.js. The fare (3 kashes) is story/ferryticket.js FARE.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  n_ft_hand: 'Marlo',
  // Ines, at the harbour office
  ft_ines_hi: 'Ferry tickets. Three kashes a crossing. Where to?',
  ft_ines_again: 'Where to today?',
  ft_ines_sold: 'There you go. Give it to the deckhand at the gangway.',
  ft_ines_short: "Three kashes, and you're short. Take it anyway. Pay me next time.",
  ft_ines_paid: "And the crossing you owed me. We're square.",
  ft_ines_full: "You've got three of those already. Use one first.",
  ft_ines_none: 'No sailings today. I sell the tickets, not the boats.',
  ft_tk_closed: 'A card on the till: OFFICE SHUT. FERRY TICKETS FROM THE DECKHAND.',
  // Marlo, the ferry's deckhand, at the gangway
  ft_hand_take: 'Ticket? Thanks. Mind the gap.',
  ft_hand_office: 'No ticket, no crossing. Ines sells them at the harbour office.',
  ft_hand_sell: 'Crossing? Three kashes. I sell them here.',
  ft_hand_sold: 'Three kashes. Welcome aboard.',
  ft_hand_paid: "And last time's. Thanks.",
  ft_hand_free: 'Short? Pay next time. Hop on.',
  // the stop's board
  ft_board_ticket: "FERRY · {d}. Your ticket's good: board at the gangway.",
  ft_board_office: 'FERRY · {d}. Tickets, three kashes, at the harbour office on the quay.',
  ft_board_hand: 'FERRY · {d}. Tickets, three kashes, from the deckhand at the gangway.',
  // the menus
  ft_title_office: 'Ferry tickets: where to?',
  ft_title_hand: 'A ticket: where to?',
  ft_title_board: 'Which ticket?',
  ft_note_fare: '3 kashes',
  ft_note_have: 'your ticket',
  // the tickets carried
  it_ft_desert: 'Ferry Ticket: Desert Island', itd_ft_desert: "One crossing from Citadel's harbour to Desert Island. Give it to the deckhand at the gangway.",
  it_ft_p68: 'Ferry Ticket: Principal Island', itd_ft_p68: "One crossing from Citadel's harbour to Port-Belooga. Give it to the deckhand at the gangway.",
});
