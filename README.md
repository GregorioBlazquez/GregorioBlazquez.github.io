# Gregorio Blázquez

Personal site, live at [gregorio.hermanosblazquez.com](https://gregorio.hermanosblazquez.com).
Built with [Astro](https://astro.build) and hosted on GitHub Pages.

This repository is also the single source for my CV, my GitHub profile and my
LinkedIn text. Facts are written once, in `content/`, and everything else is made
from there.

| What | How it is updated |
| --- | --- |
| Website, CV in PDF (`/cv-en.pdf`, `/cv-es.pdf`), link-preview images | On its own, on every push to `main` |
| README of the GitHub profile | On its own, on every push to `main` |
| LinkedIn text, letters, CVs for one job, LaTeX backup | `npm run sync`, into the private `CVs` repository |

## Changing the content

All the text lives in `content/`. You never need to touch the code.

| File | What it holds |
| --- | --- |
| `content/profile.yaml` | Name, intro, about text, contact links, languages |
| `content/path.yaml` | Every job and study, for all outputs |
| `content/projects.yaml` | Projects and their diagrams |
| `content/cases/` | The page of each project, one file per language |
| `content/skills.yaml` | Tools, by group |
| `content/credentials.yaml` | Awards and certificates |
| `content/cv.yaml` | Layout of the CV: what goes in, order, size, photo, page limit |
| `content/linkedin.yaml` | Headline and about text for LinkedIn |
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
missing or misspelled, or the CV no longer fits its page limit, the build stops
and names the problem, and the live site stays as it was.

**Everything here is public.** Phone number, letters and job applications belong
in the private `CVs` repository.

## Running it locally

Needs Node 22.12 or newer, and Chrome or Chromium for the PDFs.

```bash
npm install
npm run dev      # http://localhost:4321 (without the PDFs)
npm run build    # checks types and content, then writes dist/ with the PDFs
npm run preview  # serves dist/
npm run sync     # writes the private outputs into ../CVs
```

## Hosting

`.github/workflows/deploy.yml` builds and publishes the site. In the repository
settings, under Pages, the source must be **GitHub Actions**. The domain is set
in `public/CNAME` and `astro.config.mjs`.

To update the GitHub profile, the workflow needs the secret `PROFILE_DEPLOY_KEY`,
the private half of a deploy key with write access to the profile repository.
Without it that step is skipped.

## Making a site for someone else

Nothing about the person is in `src/`. Copy this repository and change:

1. Everything in `content/`, and the photo in `src/assets/portrait.jpg`.
2. The domain, in `public/CNAME`, `public/robots.txt` and `astro.config.mjs`.
3. The icons, `public/favicon.*`, `public/favicon-96.png` and
   `public/apple-touch-icon.png`.
4. The colours and fonts, at the top of `src/styles/global.css`.
