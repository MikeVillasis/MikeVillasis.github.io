# MikeVillasis.github.io

Portfolio of Miguel "Mike" Villasis Miranda, Unreal Engine Tools & Pipeline Programmer,
served by GitHub Pages at https://mikevillasis.github.io/.

The design follows the Detective Ma game design document: the same colour tokens, the
same typefaces (Barlow Condensed, Inter, IBM Plex Mono, Noto Sans TC for the neon signs)
and the same panels, fact grids, tables and framed screenshots. Neon is for the name,
section headings and dividers only; body copy stays plain and high-contrast. The aim is
that a recruiter can scan it in 30 seconds, with the resume and contact one click away.

No build step: plain HTML and CSS served straight from `main`. JavaScript is optional
(it marks the current section in the nav and stops two videos playing at once).

```
index.html      all content, as semantic HTML (complete with JS off)
css/site.css    the whole stylesheet (tokens at the top)
js/main.js      nav highlight, one video at a time
assets/fonts/   self-hosted woff2 subsets (SIL Open Font License, see LICENSE.txt)
assets/img/     profile photo, Detective Ma and Sketch to Mesh images, share card, favicon
assets/video/   project clips (not preloaded, with posters)
docs/           resume PDF (keep this path: it is linked from the resume and the site)
docs/resume/    resume source (HTML)
tools/          build-resume.js
```

To add a section, copy a `<section class="block">` in `index.html`, give its `h2` one of
`neon-gold`, `neon-pink`, `neon-jade`, `neon-violet` or `neon-white`, and add a link to
the `nav.tabs` list. The name flickers once on load; that is switched off for visitors
who ask for reduced motion.

## Run locally

The script is an ES module, which does not load from `file://`, and the videos need a server:

```bash
python3 -m http.server 8080
```

## Update the resume

Edit `docs/resume/resume.html`, then rebuild the PDF (needs the `playwright` npm package):

```bash
node tools/build-resume.js
```

It must stay on one page. Update the "Updated December 2026" wording in `index.html`.
