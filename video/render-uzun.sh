#!/bin/bash
# ./render-uzun.sh : uzun videoyu (Dogum) 150 karelik parçalarla işler; biten parçalar atlanır, yarıda kesilirse yeniden çalıştırın.
set -e; cd "$(dirname "$0")"; d=out/segD; mkdir -p $d
[ -n "$SKIPBUNDLE" ] || npx remotion bundle --out-dir out/bundle > out/bundle.log 2>&1
F=$(node -p "require('./src/dogum.json').frames"); : > $d/l.txt
for ((a=0; a<F; a+=150)); do b=$((a+149<F-1 ? a+149 : F-1)); o=$d/$a.mp4
  for k in 1 2 3; do [ -s $o ] && break; npx remotion render out/bundle Dogum $d/tmp.mp4 --frames=$a-$b --muted --codec=h264 --crf=17 --concurrency=4 > $d/$a.log 2>&1 && mv $d/tmp.mp4 $o || echo "yeniden $a"; done
  [ -s $o ]; echo "file '$PWD/$o'" >> $d/l.txt; echo "$a/$F $(date +%T)"; done
mkdir -p ../videolar; ffmpeg -y -loglevel error -f concat -safe 0 -i $d/l.txt -i public/dogum.wav -map 0:v -map 1:a -vf "scale=out_range=tv,format=yuv420p" -c:v libx264 -crf 23 -maxrate 6M -bufsize 12M -c:a aac -b:a 192k -movflags +faststart ../videolar/bolum-1-kapinin-dogum-gunu.mp4; echo "bitti $(date +%T)"
