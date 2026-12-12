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
2. Sweep the lens over the page. Inside it, colour comes back to grey images. Hidden notes
   only show as a coloured smudge when the lens is near one.
3. Hold the lens still on a smudge: a ring fills round the lens and the note develops.
   On a phone, drag the lens itself (the page still scrolls with your other touches, but
   nothing develops while the page is moving).
4. Looking drains a meter (about 18 s). It refills when RavenView is off, and 30% on
   every find, so turn it off while you travel and on when you want to look.
5. Find all eight notes ("Deductions solved 8/8") and the case closes: colour floods back
   from the lens, the page keeps it, and the panel offers the case file (the resume),
   contact, and one off-the-record note.

Keyboard: `R` toggles, `Esc` turns it off, and tabbing to a note examines it. Sound is off
until you turn it on. With reduced motion the game still works, without animation. With
JS off the notes are simply visible.

Tuning lives at the top of `js/game.js` (drain, refill, find bonus, how far smudges show,
how long to hold).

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
