# REALDAY company website

Static company site for REALDAY, centered on AVORA, the planning/design team, and the development team.

## Edit and preview

Page templates live in `scripts/render-site.mjs`, with English and Simplified Chinese copy in `scripts/translations.json`. Styles and browser interactions live in `dist/company.css` and `dist/company.js`.

```sh
node scripts/render-site.mjs
python3 -m http.server 4173 --directory dist
```

Open `http://localhost:4173`. No dependency installation or build step is required for hosting.

## Content

- Seven pages in Korean, English, and Simplified Chinese: home, AVORA, AX Education, Project, Press, About, and R&D Lab.
- Work filters and case details use `dist/work-data.json`, generated alongside the pages.
- AVORA screenshots show its public website. The Film Studio workflow is labeled with the v4.1.1 guide version.
- Case metrics belong to the development group's historical projects, not AVORA usage.
- Each language links to its matching 21-page company profile in `dist/assets/documents/`. The contact dialog opens a draft in the visitor’s email app.
- R&D subjects describe research directions, without asserting release dates or available product features.

## Hosting

`.openai/hosting.json` preserves the existing Sites project. GitHub Pages deploys `dist/` through the existing workflow, which prefixes root-relative HTML URLs with `/realday-site/`. CSS asset URLs and JavaScript data/image URLs resolve relative to their deployed files.
