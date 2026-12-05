# SUITE-SWEEP-612: the test suite's health on v223

Head: `ccr-c1c2c4b9-dep6ed` at c86206ec (v223). Each suite run as `SERVE=1 timeout 900 node tests/<name>.mjs`, at most two
at a time, on 4 shared cores (another agent's browsers running too). Evidence: automated runtime only (SwiftShader).

Classes: STALE (the test expects behaviour that was changed on purpose and approved), FLAKY (passes on a re-run; rate
given), REAL (a defect a player could see), TIMEOUT (the 900 s cap, not judged). Skipped (covered elsewhere):
feedback-guard, solidnpc, townlife, signface512, pole512, bank-face, peoples512, jumpview, stuck-sweep (the coordinator, mid-sweep).

| test | verdict | class | evidence | fix |
|---|---|---|---|---|
| walkers | FAIL 35/38 (x3 on head) | REAL + FLAKY | (1) Marda inside a collider, 18 samples, every run: DENSE-512 stood the lane's HARBOUR board at (-53.0, 29.6) over her `marda_sign` stop (-52.6, 29.4) and removed the pictogram post she read; `QUERY=dense512=old` PASS 38/38. (2) "nobody pushes the hero": 0.1-0.4 m in 5 of 7 runs, also on trees from before Ume and before DENSE-512: FLAKY. (3) Dot gave a stop up in 4 of 6 head runs, 0 of 3 older/old-switch runs: under study | (1) `?signread612=old` (walkrounds.js): she reads the board from 1 m behind it. Default: Marda 0 samples; `signread612=old`: 18 |
| walk298 | FAIL 4/5 | REAL | "town 150s": Zed (dwell) 0.47 m inside Granny Ume (sitout). Both use the bench at (-43.3, 43.4) since Ume came back to Citadel (33d1de61, 5.12). The one standing by a taken bench stands on the slot the sitter stands up onto | `?sitout612=old` (walkers.js seatedTick): the sitter sits on while someone stands on its slot |
| overhead-remarks | FAIL 16/17 | REAL (minor) | A15: Pico's `rs_pico_home` is four sentences, so by the remark rule (three at most, TESTER-FIXES 5) it opens the box. Pico replaced Oda in the check at NPCS-179 (28.11); failing since | `?picoline612=old` (text/walkers.js): "Tag, you're it!" (three sentences, same words; the Hebrew unchanged) |
| purposes | FAIL 21/23 | STALE + under study | S40: Leya answers over her head (P116), which bypasses the test's `game.say` hook: STALE, the test now reads the remark's text. The stone house's door (t5): no line said, under study | test updated (s2) |
| island-doors | FAIL 91/92 | STALE | 73 rooms entered, the check wants 72: the Hacienda's café (DESERT-73, approved 29.11 as the default) is the 73rd; every room passes | count 73 (72 with `QUERY=desert73=old`) |
