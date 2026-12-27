#!/bin/bash
# ./render.sh 1 2 3 : hikâyeleri 200 karelik parçalarla işler, ../shorts/ altına yazar (biten parçalar yeniden işlenmez)
set -e; cd "$(dirname "$0")"
AD=(x 1-hapsu-renkli-hapsirik 2-gumbur-karanliktaki-ses 3-cilek-saklambac 4-vidi-bidi-tek-semsiye 5-cepi-horlayan-cep 6-horul-uyan)
npx remotion bundle --out-dir out/bundle > out/bundle.log 2>&1
for n in "$@"; do
  F=$(node -p "require('./src/hikayeler.json')[$n].frames"); d=out/seg$n; mkdir -p $d; : > $d/l.txt
  for ((a=0; a<F; a+=200)); do b=$((a+199<F-1 ? a+199 : F-1)); o=$d/$a.mp4
    [ -s $o ] || { npx remotion render out/bundle Hikaye$n $d/tmp.mp4 --frames=$a-$b --muted --codec=h264 --crf=17 --concurrency=4 > $d/$a.log 2>&1 && mv $d/tmp.mp4 $o; }
    echo "file '$PWD/$o'" >> $d/l.txt; done
  ffmpeg -y -loglevel error -f concat -safe 0 -i $d/l.txt -i public/h$n.wav -map 0:v -map 1:a -vf "scale=out_range=tv,format=yuv420p" -c:v libx264 -crf 21 -c:a aac -b:a 192k -movflags +faststart ../shorts/hikaye-${AD[$n]}.mp4; echo "bitti $n $(date +%T)"
done
