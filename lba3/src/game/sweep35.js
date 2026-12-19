// SWEEP-35 (the night sweep of chapters 3-5 before the streamer reaches them): small fixes found by playing those
// chapters' steps. One switch for all of them: `?sweep35=old` gives each back as it was.
//  1. Chapter 3: a Continue from a save made in Zoé's lamp-room segment (or just before it) put Twinsen in the workshop
//     with "Open the platform shield" and the console's star: her broadcast was skipped for good. Now her segment
//     starts again on its own (chapter2.js update).
//  2. Chapter 4: Ilka at the dig's rim said "Go on down" while the gate sent him for Bersimon's lightning; now she
//     points to the errand (the School, or Bersimon once the pearl is his). Right after she hands over the fork she no
//     longer greets the notebook a second time (dig.js talk).
export const SWEEP35 = typeof location === 'undefined' || !/[?&]sweep35=old\b/.test(location.search);
