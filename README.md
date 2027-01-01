# scilly3d.github.io

The homepage of Scilly 3D, at <https://scilly3d.github.io>. It links to [Explore Scilly](https://scilly3d.github.io/explore/), [Scilly Gigs](https://scilly3d.github.io/row/) and the [trainer check](https://scilly3d.github.io/machines/).

Plain HTML and CSS with nothing to build. A push to `main` is published within a minute or two (`.github/workflows/publish.yml`).

| File | What |
|---|---|
| `index.html` | the page |
| `credits.html` | whose maps, surveys, recordings and photographs the apps are made with |
| `style.css`, `fonts/` | how both look |
| `film.js`, `film/` | the header's film, in two sizes. A still stands in for it where less motion or less data is asked for |
| `img/` | pictures taken in the apps |
| `tools/film/` | how the film and the pictures are made |

To look at it: `python3 -m http.server` in this folder.

GitHub serves the other repositories' pages from folders of this site, so this one must not have folders called `row`, `explore`, `machines` or `data`.

## Licences

The code is under the [MIT licence](LICENSE), and Barlow under the [SIL Open Font Licence](fonts/OFL.txt). The pictures show data from others, listed in `credits.html`.
