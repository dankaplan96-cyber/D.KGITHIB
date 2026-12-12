#!/bin/sh
cd /c/Users/danka/dev/lba3-bench/hw154
R="C:/Users/danka/dev/D.KGITHIB/lba3"; W=C:/Users/danka/dev/lba3-bench/hw83; F=C:/Users/danka/dev/D.KGITHIB/lba3/tests/fixtures/campaign
run() { s=$1; L=$2; echo "== $s (from $(basename $L)) $(date +%T)" >> $W/chain.log
  LOAD=$L KEEP=$W/$s.json ASSIST=1 node runtest.mjs "$R" lib/seg.mjs "C:/Users/danka/dev/lba3-bench/hw154/tests/playthrough/$s.mjs" > $W/$s.out 2>&1
  grep -E "^(PASS|FAIL)|VERDICT|stuck|ISO assist" $W/$s.out | tail -8 >> $W/chain.log; }
run 13-network $F/base-13.save.json
run 14-shell $F/base-14.save.json
run 15-free-play $W/14-shell.json
echo CHAIN2-DONE >> $W/chain.log
