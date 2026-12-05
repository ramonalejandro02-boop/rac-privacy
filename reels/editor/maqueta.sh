#!/bin/bash
# Crea clips de prueba (maqueta) para ver la estructura del reel antes de grabar.
# Uso: bash reels/editor/maqueta.sh <proyecto> "desc toma 1" "desc toma 2" ...
P=$1; shift; mkdir -p "$P/clips"; F="$(dirname "$0")/fonts/Anton-Regular.ttf"; i=1
for d in "$@"; do
  ffmpeg -y -v error -f lavfi -i "testsrc2=s=1080x1920:r=30:d=12" -f lavfi -i "sine=f=$((180+i*40)):d=12" \
    -filter_complex "[0:v]eq=brightness=-0.35:saturation=0.3,drawbox=x=60:y=820:w=960:h=330:color=black@0.7:t=fill,\
drawtext=fontfile=$F:text='TOMA $i':fontsize=110:fontcolor=0xFFD400:x=(w-text_w)/2:y=850,\
drawtext=fontfile=$F:text='$d':fontsize=52:fontcolor=white:x=(w-text_w)/2:y=1010[v];[1:a]volume=0.15[a]" \
    -map "[v]" -map "[a]" -c:v libx264 -preset veryfast -c:a aac "$P/clips/toma$i.mp4"
  i=$((i+1))
done
