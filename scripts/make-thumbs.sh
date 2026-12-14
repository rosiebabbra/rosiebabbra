#!/bin/bash
# Makes the small grid versions of the gallery photos (macOS only, uses sips).
# Run "yarn thumbs" after adding, replacing or removing photos.
cd "$(dirname "$0")/.." || exit 1
photos=public/img/portfolio
thumbs=src/thumbs
mkdir -p "$thumbs"

for photo in "$photos"/*; do
  thumb="$thumbs/$(basename "$photo").jpg"
  [ "$thumb" -nt "$photo" ] && continue
  w=$(sips -g pixelWidth "$photo" | awk '/pixelWidth/ {print $2}')
  h=$(sips -g pixelHeight "$photo" | awk '/pixelHeight/ {print $2}')
  # Big enough to fill an 800x1000 tile
  if [ $((w * 5)) -gt $((h * 4)) ]; then size=(--resampleHeight 1000); else size=(--resampleWidth 800); fi
  sips -s format jpeg -s formatOptions 80 "${size[@]}" "$photo" --out "$thumb" >/dev/null && echo "made $thumb"
done

# Drop thumbnails whose photo is gone
for thumb in "$thumbs"/*.jpg; do
  [ -e "$photos/$(basename "$thumb" .jpg)" ] || rm -v "$thumb"
done
