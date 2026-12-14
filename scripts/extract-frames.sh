#!/usr/bin/env bash
set -euo pipefail

if (( $# != 3 )); then
  printf 'Usage: %s approach.mp4 walk.mp4 so-chic.mp4\n' "$0" >&2
  exit 2
fi

for clip in "$@"; do
  if [[ ! -s "$clip" ]]; then
    printf 'Missing source clip: %s\n' "$clip" >&2
    exit 1
  fi
done

root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
staging=$(mktemp -d "$root/.frames.XXXXXX")
trap 'rm -rf -- "$staging"' EXIT
names=(approach walk so-chic)

for name in "${names[@]}"; do
  mkdir "$staging/$name"
  filter='fps=24,scale=1920:-2,unsharp=5:5:0.28:5:5:0.0'
  ffmpeg -nostdin -hide_banner -loglevel error -i "$1" \
    -map 0:v:0 -vf "$filter" -frames:v 240 -q:v 2 \
    -start_number 1 "$staging/$name/frame_%04d.jpg" \
    -map 0:v:0 -vf "$filter" -frames:v 240 -c:v libwebp -compression_level 3 -quality 91 \
    -start_number 1 "$staging/$name/frame_%04d.webp"
  for ((frame = 1; frame <= 240; frame++)); do
    printf -v path '%s/%s/frame_%04d.jpg' "$staging" "$name" "$frame"
    if [[ ! -s "$path" || ! -s "${path%.jpg}.webp" ]]; then
      printf '%s did not produce all 240 frames\n' "$1" >&2
      exit 1
    fi
  done
  shift
done

mkdir -p "$root/frames"
for name in "${names[@]}"; do
  mkdir -p "$root/frames/$name"
  mv -f -- "$staging/$name/"*.jpg "$staging/$name/"*.webp "$root/frames/$name/"
done
