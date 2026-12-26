#!/usr/bin/env bash
# SPDX-License-Identifier: MPL-2.0
# Rebuild the short, silent films. The game only ships the encoded files.
set -euo pipefail
cd "$(dirname "$0")/../.."
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
export OMP_NUM_THREADS="${OMP_NUM_THREADS:-4}"
mkdir -p public/cg
g++ -std=c++17 -fopenmp -O3 -ffast-math -Wall scripts/cg/render.cpp -o "$work/camera"
film() {
  local name="$1" poster="$2"
  local count=216 width=2880
  if [[ "$name" = letter ]]; then count=39; width=2304; fi
  shift 2
  for source in "$@"; do
    ffmpeg -loglevel error -i "public/art/$source.webp" -frames:v 1 "$work/$source.ppm"
  done
  "$work/camera" "$name" "$work" "$width" 0 "$((count-1))" 1 "$count" rgb24 | \
    ffmpeg -loglevel error -f rawvideo -pixel_format rgb24 -video_size "${width}x$((width*9/16))" -framerate 30 -i - \
      -vf scale=1920:1080:flags=lanczos:out_color_matrix=bt709 -pix_fmt yuv420p -an \
      -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:v libx264 -threads 3 \
      -preset medium -g 30 -crf 16 -maxrate 22M -bufsize 36M -movflags +faststart "$work/$name.mp4"
  ffmpeg -loglevel error -ss "$poster" -i "$work/$name.mp4" -frames:v 1 -quality 95 "$work/$name.webp"
  chmod 644 "$work/$name.mp4" "$work/$name.webp"
  mv "$work/$name.mp4" "$work/$name.webp" public/cg/
}
case "${1:-}" in
  observatory) film observatory 3.93 projector ;;
  moon) film moon 3.97 cutthemoon seaofstars ;;
  crossing) film crossing 3.8 twopromises harbor ;;
  tide) film tide 3.73 rain ;;
  letter) film letter 1.26 writetop hushletter ;;
  *) echo "Usage: bash scripts/cg/render.sh {observatory|moon|crossing|tide|letter}" >&2; exit 2 ;;
esac
