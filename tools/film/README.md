# The film and the pictures

They are drawn by Explore Scilly itself, frame by frame, in a headless Chromium, so no graphics card is needed.

1. Put `high-up.patch` on a copy of the explorer's code (made against exercise-machine-games `00bf4d1`), build it, and serve the build on port 4180. It clears faults that only show from high up: see below.
2. `node film.cjs OUT 1920 1080 1 30 7 scilly` draws one scene of `scenes.cjs`: 7 seconds at 30 frames a second, as PNGs.
3. `python3 join.py OUT 30 30 1920 1080 1 film.mp4 25 scilly tresco ...` fades the scenes into each other, and the last into the first, so that it loops.

`node stills.cjs OUT "sea=light&time=15:30&tide=high" name=EYEX,EYEY,EYEZ,ATX,ATY,ATZ,NEAR` takes single pictures.

The patch: the foam at the edge of the widest window of waves no longer runs on across the sea as lines; the seabed's patches have no skirts; the water is one flat grid; and the land can be asked for in more detail far off (`__reach`).
