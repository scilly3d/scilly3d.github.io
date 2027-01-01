# The film and the pictures on the homepage

`scenes.json` says what they show: for each scene where the camera goes, for how long, and how finely the land is drawn; the weather, tide, date and time; the order and the fades; and the sizes. Everything else here carries it out.

## Drawing them again

On GitHub: Actions > **Draw the film** > Run workflow (`.github/workflows/film.yml`). Each scene is drawn on a machine of its own, from the explorer as it is published at that moment. It takes some hours. The result goes on the branch `drawn`, which holds nothing but `film/` and `img/`: look at it there, then bring it to `main`, which publishes it:

```
git fetch origin drawn && git checkout origin/drawn -- film img && git commit -m "The film, newly drawn" && git push
```

To draw one scene again, name only that one; the others are taken from the last time, which GitHub keeps for 90 days.

On a computer, with Node, Playwright, ffmpeg and Python:

```
node draw.cjs scene tresco computer try --every 60 --small 0.5   # a quick look at a few frames
node draw.cjs scene tresco computer frames                       # all of them
python3 join.py frames computer scilly.mp4                       # once every scene is drawn
node draw.cjs picture town drawn && python3 pictures.py drawn ../../img
```

`--from http://localhost:5173` draws from another copy of the explorer, served at `/explore/`, with `/data/` and `/row/` beside it.

## What is in scenes.json

Places are `[x, y, z]` in metres, as everywhere in the code: x to the east, z to the south, y up from mean sea level.

- `camera.move: "turn"`: round the place `round`, looking at it. `bearing` is 180 when the camera stands to the south of it, and grows as it goes round by the east. `away` is how far off it is on the level, `height` how high. Each goes evenly from its first value to its second.
- `camera.move: "glide"`: in a straight line from the first `eye` to the second, looking from the first `look` to the second.
- `detail`: how many times further off than usual the land keeps each level of its detail.
- `formats`: the film for computers, and a tall one for phones. `back` takes the camera that many times further off, so that the islands fit; a scene may have its own, as `"back": { "phone": 1.5 }`. `quality` is x264's `crf`: lower is better and larger.

## Moving it to another tool

`scenes.json` and `camera.cjs`, which works out the eye and where it looks at any moment, know nothing of what draws them. `explorer.cjs` is the only file that does, and its first lines say what a replacement must offer. `join.py` needs only numbered frames.
