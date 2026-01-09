#!/bin/bash
# Create simple placeholder icons for PWA
# In production, replace these with actual designed icons

# Create 192x192 icon
convert -size 192x192 xc:'#0ea5e9' \
  -gravity center \
  -pointsize 80 -fill white -font Arial-Bold \
  -annotate +0+0 'البحث\nالوطني' \
  icon-192.png 2>/dev/null || echo "ImageMagick not available, creating simple icons"

# Create 512x512 icon
convert -size 512x512 xc:'#0ea5e9' \
  -gravity center \
  -pointsize 200 -fill white -font Arial-Bold \
  -annotate +0+0 'البحث\nالوطني' \
  icon-512.png 2>/dev/null || echo "ImageMagick not available, creating simple icons"

# If ImageMagick is not available, create placeholder message
if [ ! -f icon-192.png ]; then
  echo "Note: Please add proper icon-192.png and icon-512.png files"
  # Create empty placeholder files
  touch icon-192.png icon-512.png
fi
