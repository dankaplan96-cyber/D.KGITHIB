#!/bin/sh
# the player-input playthrough, segment after segment, each continuing from the last one's save
cd /c/Users/danka/dev/lba3-bench/hw154
R="C:/Users/danka/dev/D.KGITHIB/lba3"; O=/c/Users/danka/dev/lba3-bench/hw83; W=C:/Users/danka/dev/lba3-bench/hw83
prev="${PREV:-}"
for s in ${SEGS:-01-prologue-surface 02-prologue-cave 03-project-a 04-project-valves 05-project-b 06-zeelich 07-dig 08-steam 09-pass 10-observatory 11-evacuation 12-council 12b-throttle 13-network 14-shell 15-free-play}; do
  echo "== $s $(date +%T)" >> $O/chain.log
  if [ -n "$prev" ]; then L="LOAD=$W/$prev.json"; else L=""; fi
  env $L KEEP=$W/$s.json ASSIST=1 node runtest.mjs "$R" lib/seg.mjs "C:/Users/danka/dev/lba3-bench/hw154/tests/playthrough/$s.mjs" > $O/$s.out 2>&1
  grep -E "^(PASS|FAIL)|VERDICT|stuck|fail" $O/$s.out | tail -6 >> $O/chain.log
  if ! grep -q "VERDICT: PASS" $O/$s.out; then echo "STOPPED at $s" >> $O/chain.log; break; fi
  prev=$s
done
echo CHAIN-DONE >> $O/chain.log
