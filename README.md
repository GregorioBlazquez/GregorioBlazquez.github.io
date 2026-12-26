# Gregorio Blázquez

Personal site, live at [gregorio.hermanosblazquez.com](https://gregorio.hermanosblazquez.com).
Built with [Astro](https://astro.build) and hosted on GitHub Pages.

## Changing the content

All the text lives in `content/`. You never need to touch the code.

| File | What it holds |
| --- | --- |
| `content/profile.yaml` | Name, intro, about text, contact links, CV |
| `content/projects.yaml` | Projects and their diagrams |
| `content/path.yaml` | Jobs and studies on the timeline |
| `content/skills.yaml` | Tools, by group |
| `src/assets/portrait.jpg` | The photo (square) |

The site is in English at `/` and Spanish at `/es/`. Both languages sit together
in the same files. Write a text once if it is the same in both, or as a pair:

```yaml
title:
  en: Smart Cities Developer
  es: Desarrollador de Smart Cities
```

Button labels and headings are in `src/lib/ui.ts`.

Edit a file on GitHub, commit to `main`, and the site redeploys. If something is
missing or misspelled, the build stops and names the file and field, and the
live site stays as it was.

To add a CV, put `cv.pdf` in `public/` and uncomment the `cv` line in `profile.yaml`.

## Running it locally

Needs Node 22.12 or newer.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # checks types and content, then writes dist/
```

## Hosting

`.github/workflows/deploy.yml` builds and publishes the site. In the repository
settings, under Pages, the source must be **GitHub Actions**. The domain is set
in `public/CNAME` and `astro.config.mjs`.
