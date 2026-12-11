#!/bin/bash
# Usage: portada.sh video_in.mp4 cover.png video_out.mp4 — cover as first 0.3 s + 0.2 s crossfade, audio delayed, cover attached as thumbnail
IN=$1; CV=$2; OUT=$3
ffmpeg -loglevel error -y -loop 1 -t 0.5 -i "$CV" -i "$IN" -filter_complex "[0:v]scale=1080:1920,fps=30,format=yuv420p,settb=AVTB[c];[1:v]fps=30,format=yuv420p,settb=AVTB[v];[c][v]xfade=transition=fade:duration=0.2:offset=0.3,format=yuv420p[vo];[1:a]adelay=300|300[ao]" -map "[vo]" -map "[ao]" -c:v libx264 -crf 17 -preset medium -c:a aac -b:a 192k tmp_cov.mp4
ffmpeg -loglevel error -y -i tmp_cov.mp4 -i "$CV" -map 0 -map 1 -c copy -c:v:1 png -disposition:v:1 attached_pic -movflags +faststart "$OUT" && rm -f tmp_cov.mp4
