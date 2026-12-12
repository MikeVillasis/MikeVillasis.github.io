# MikeVillasis.github.io

Portfolio of Miguel Villasis Miranda, Unreal Engine Tools & Pipeline Programmer,
served by GitHub Pages at https://mikevillasis.github.io/.

The design follows the Detective Ma game design document: the same colour tokens, the
same typefaces (Barlow Condensed, Inter, IBM Plex Mono, Noto Sans TC for the neon signs)
and the same panels, fact grids, tables and framed screenshots. Neon is for the name,
section headings and dividers only; body copy stays plain and high-contrast. A recruiter
can scan it in 30 seconds, with the resume and contact one click away.

On top of that, a few pieces behave like the editor tools the page is about. Each one
explains content that is already on the page, and none of them is needed to read it:

| Piece | Where | What it does |
|---|---|---|
| Details panel | hero | The key facts as an Unreal Details panel: live search, collapsible categories |
| Pipeline graph | Work | DCCs → USD/FBX → Unreal → Movie Render Queue as a node graph. Pick a numbered node or one of the eight notes and both light up |
| Two runs | Detective Ma | Switch three Crime Scenes between Ma's run and Martin's run |
| RavenView divider | Detective Ma | Drag across one frame: grey on Ma's side, colour on Martin's |
| Eight stages | Sketch to Mesh | Walk through the pipeline; a checkbox includes or skips the optional rig stage |
| Jump palette | everywhere | `/` or `Ctrl+K`: jump to a section, open the resume, email |

No build step and no dependencies: plain HTML, CSS and ES modules served straight from the
branch. With JavaScript off, every section still shows all of its content (both runs, all
eight stages, a static graph). All paths are relative, so the site also works from a sub-path.

```
index.html       all content, as semantic HTML (complete with JS off)
css/site.css     the whole stylesheet (tokens at the top, one block per piece)
js/main.js       entry: nav highlight, section signs, one video at a time; starts the rest
js/details.js    Details panel search and collapse
js/graph.js      pipeline graph: draws the wires, links nodes and notes
js/tworuns.js    Detective Ma run switch and RavenView divider
js/stepper.js    Sketch to Mesh stage walk-through
js/trailer.js    click-to-load YouTube trailer
js/palette.js    jump palette
assets/fonts/    self-hosted woff2 subsets (SIL Open Font License, see LICENSE.txt)
assets/img/      profile photo, Detective Ma and Sketch to Mesh images, share card, favicon
assets/video/    project clips (not preloaded, with posters)
docs/            resume PDF (keep this path: it is linked from the resume and the site)
docs/resume/     resume source (HTML)
tools/           build-resume.js
```

## Set the Detective Ma trailer

The trailer block is a click-to-load YouTube embed. It needs the video ID, in one place:

1. Open the trailer on YouTube and copy the 11-character ID from its address:
   `https://www.youtube.com/watch?v=`**`XXXXXXXXXXX`** (or `https://youtu.be/`**`XXXXXXXXXXX`**).
2. In `index.html`, find `data-youtube-id="TRAILER_ID_HERE"` (on `<figure class="trailer">`
   in the Detective Ma section) and replace `TRAILER_ID_HERE` with the ID.

That is all. While the placeholder is there, the block shows the title-screen poster and a
"Watch the trailer on itch.io" link. With an ID it shows a play button; nothing is loaded
from YouTube until the visitor presses it, and the player comes from `youtube-nocookie.com`.

## Edit the pipeline graph

The graph is driven by the markup in `index.html`:

- a node is any element with `data-node="id"` inside `.g-canvas`;
- nodes that are Miguel's own work also carry `data-tool="id"`, matching one of the eight
  notes in `<ol class="tools">` (same `data-tool`);
- `data-lit="a b"` lists the tools that light a node up;
- wires are listed on the canvas: `data-wires="maya>usd:usd,slate; nuke<>usd:usd"` means
  a wire from `maya` to `usd` lit by the tools `usd` and `slate`, and a two-way wire
  between `nuke` and `usd`.

The layout is CSS grid, so the same markup reads left to right on desktop and top to
bottom on a phone; `js/graph.js` redraws the wires to match.

## Add a section

Copy a `<section class="block">` in `index.html`, give its `h2` one of `neon-gold`,
`neon-pink`, `neon-jade`, `neon-violet` or `neon-white`, and add a link to the `nav.tabs`
list (the jump palette picks it up from there).

Motion: the name lights up once on load, section signs light as they scroll into view, and
data pulses along the graph wires. All of it is switched off for visitors who ask for
reduced motion.

## Run locally

The scripts are ES modules, which do not load from `file://`, and the videos need a server:

```bash
python3 -m http.server 8080
```

## Update the resume

Edit `docs/resume/resume.html`, then rebuild the PDF (needs the `playwright` npm package):

```bash
node tools/build-resume.js
```

It must stay on one page. Update the "Updated December 2026" wording in `index.html`.

## Share card

`assets/img/og-card.jpg` (1200×630) is the link preview. If the name, title or look
changes, re-render it to match and keep the `og:` tags in `index.html` in step.
