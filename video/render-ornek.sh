#!/bin/bash
# ./render-ornek.sh : örnek bölümü 200 karelik parçalarla işler (biten parçalar atlanır)
set -e; cd "$(dirname "$0")"; d=out/seg7; mkdir -p $d; npx remotion bundle --out-dir out/bundle7 > out/bundle.log 2>&1
F=$(node -p "require('./src/ornek.json').frames"); : > $d/l.txt
for ((a=0; a<F; a+=200)); do b=$((a+199<F-1 ? a+199 : F-1)); o=$d/$a.mp4
  [ -s $o ] || { npx remotion render out/bundle7 Ornek $d/tmp.mp4 --frames=$a-$b --muted --codec=h264 --crf=17 --concurrency=4 > $d/$a.log 2>&1 && mv $d/tmp.mp4 $o; }
  echo "file '$PWD/$o'" >> $d/l.txt; echo "$a/$F $(date +%T)"; done
ffmpeg -y -loglevel error -f concat -safe 0 -i $d/l.txt -i public/h7.wav -map 0:v -map 1:a -vf "scale=out_range=tv,format=yuv420p" -c:v libx264 -crf 21 -c:a aac -b:a 192k -movflags +faststart ../shorts/hikaye-3-cilekli-squishi-saklambac.mp4; echo bitti
