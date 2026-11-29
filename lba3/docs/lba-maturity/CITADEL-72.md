# CITADEL-72 (#72, P180): Citadel's interiors closer to LBA2, and the school back

Status: **in progress** (branch `citadel72`, from `ccr-c1c2c4b9-dep6ed` f9d42429). Everything is behind
`?citadel72=new` until the user approves; without it the game is unchanged.

## Next actions (kept current)
1. Probe (tools/citadel72-probe.mjs) green: in/out/in by every door, people off the furniture, the school's talks, save
   inside the school and Continue with the switch off and on.
2. After shots and the sheet (captures/citadel-72/sheet.png).
3. The one suite run: `QUERY=citadel72=new SERVE=1 node tests/interior-life.mjs`; `node tests/dialogue-check.mjs`.
