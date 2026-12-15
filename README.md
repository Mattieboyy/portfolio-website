# Matthew Hacker — Engineering Archive

A personal engineering portfolio styled after the [Nokia Design Archive](https://nokiadesignarchive.aalto.fi/):
a dark canvas where every project, role, and skill floats as a card in a connected
constellation, laid out along a timeline — so as the archive grows, the growth is visible.

## Running it

It's a fully static site — no build step, no dependencies. Just open `index.html`
in a browser, or host the folder anywhere (GitHub Pages, Netlify, etc.).

## Views

- **Constellation** — drag to pan, scroll to zoom. Cards are placed by year;
  skill nodes sit between the projects that use them, connected by lines.
- **Grid** — everything grouped by year, newest first.
- **About** — goal statement, contact links, and the full skill list.
- **Timeline** (bottom) — bars show how much was happening each year.
  Click a year to focus the archive on it; click again to clear.
- **Filters** (top) — filter by category or search everything.

## Adding to the archive (the important part)

All content lives in **`js/data.js`**. To add a new project, role, or award,
copy an existing object in the `ITEMS` array and edit it:

```js
{
  id: "my-new-project",            // unique, no spaces
  title: "My New Project",
  type: "project",                 // project | research | leadership | work | education
  year: 2026,
  endYear: null,                   // or a year, or "present"
  date: "March 2026",
  org: "Where / with whom",
  summary: "One sentence for the card.",
  details: [
    "Bullet point for the detail panel.",
    "Another bullet point.",
  ],
  tags: ["Python", "CAD"],         // must match names in SKILLS to draw connections
  links: [{ label: "GitHub repo", url: "https://..." }],
  image: "assets/my-photo.jpg",    // or null for a generated placeholder
}
```

- New **skills** go in the `SKILLS` array — any item tagged with that name
  connects to it automatically.
- **Photos**: drop images in an `assets/` folder and reference them in `image`.
  Cards look best with landscape photos (~400×250 or larger).

Everything else — timeline bars, filters, counts, constellation layout —
updates automatically from the data.
