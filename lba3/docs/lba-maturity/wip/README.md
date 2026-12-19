# Unfinished work, stopped 27.11 (the user's token limit)

Four workers were stopped mid-work. Their work is saved here as patches against `ccr-c1c2c4b9-dep6ed` (NOT merged,
NOT fully tested). Resume: `git apply --3way docs/lba-maturity/wip/<name>.patch` in a fresh worktree of the branch,
then finish the brief and run its suites.

| Patch | What | State when stopped | The user's picks |
|---|---|---|---|
| `zeelich29-fortstairs.patch` | #29 Zeelich richer + P139a calm stairs (ZEELICH-29.md, FORTSTAIRS-139.md) | **Resumed 29.11 (branch `zeelich29b`), merged 29.11**: applied on the current branch, both default, the third pass (the east street's people, Gleb's place kept clear). zeelich-life ran once: 5 FAIL (2 test-side, fixed, not rerun; 3 pre-existing, same with #29 off); see ZEELICH-29.md §8. The patch file is kept for the record only: do not apply it again | BOTH picked: default; continue enriching |
| `cam30.patch` | #30 camera into walls, game-wide scan (CAM-30.md) | **29.11: resumed on `cam30b`, REMAINING.** After-scan run once (FAIL, visual 42/23). The before-scan was refused under the user's one-run rule, so the fix is not shown better: `camera.js` reverted to the base by the coordinator's rule (the fix stays in `123bd928`). Next: the before-scan, then re-apply if it wins. Patch superseded: do not apply again | — |
| `light145.patch` | P145 dynamic lighting (LIGHTING-145.md) | time of day / lamp pools in progress, shots script next; nothing shown to the user | the user wants it "really impressive, truly dynamic" |
| `smallfix-27b.patch` | SMALLFIX-27B: isle slides into new obstacles (4, 2 cost a life), slides off edges, the Platform door fence, zeelich-doors and hamalayi-life tests | **29.11: resumed on `cam30b`; DONE except the open rows.** The four isle slides resolve (slide run once); the rescue hop's landing never costs a life (code only); the fence cut back from door ways (code only). **Remaining:** angled walks at brink faces, Citadel's 6 and Hamalayi's 2 dead ends, `island-doors` (refused under the one-run rule). Patch superseded: do not apply again (SMALLFIX-27-11.md, SMALLFIX-27B) | — |
