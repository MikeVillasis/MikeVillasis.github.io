# MikeVillasis.github.io

Portfolio of Miguel "Mike" Villasis Miranda, Unreal Engine Tools & Pipeline Programmer,
served by GitHub Pages at https://mikevillasis.github.io/.

The page is themed after his game Detective Ma: noir Vancouver in black and white, where
colour is the language of truth. Gold marks clues (things you can act on), violet marks
the trail (past work), and red stays inside the game section.

No build step: plain HTML, CSS and ES modules, served straight from `main`.

```
index.html      all content, as semantic HTML (readable with JS off)
css/            base (tokens, type), layout, components, game (board, lens, HUD)
js/             main (entry), game (RavenView), board, media, sound
assets/img/     profile photo, Detective Ma and Sketch to Mesh images, share card, favicon
assets/video/   project clips (lazy, with posters)
docs/           resume PDF (keep this path: it is linked from the resume and the site)
docs/resume/    resume source (HTML)
tools/          build-resume.js
```

## How to play

The page is also a small game. It is a layer on top: name, title, best work, resume and
contact are above the fold and need no interaction.

1. Press `R` or the **RavenView** button. A lens appears.
2. Sweep the lens over the page (on a phone it sits mid-screen: scroll to scan). Inside
   the lens, colour comes back to grey images. Hidden notes show up as coloured smudges
   and resolve when the lens reaches them.
3. Looking drains a meter. It refills when RavenView is off, and a little on every find.
4. Find all eight notes ("Deductions solved 8/8") and the case closes: the page keeps its
   colour and you get the resume and contact call to action.

Keyboard: `R` toggles, `Esc` turns it off, and tabbing to a note examines it. Sound is off
until you turn it on. With reduced motion the game still works, without animation. With
JS off the notes are simply visible.

To add a note, put `class="ab ab--gold" data-ab tabindex="0"` on an element (or
`ab--violet` / `ab--red`). The counter picks it up; also update the "eight" wording in
`index.html`.

## Run locally

ES modules do not load from `file://`, and the videos need a server:

```bash
python3 -m http.server 8080
```

## Update the resume

Edit `docs/resume/resume.html`, then rebuild the PDF (needs the `playwright` npm package):

```bash
node tools/build-resume.js
```

It must stay on one page. Update the "Updated December 2026" wording in `index.html`.
