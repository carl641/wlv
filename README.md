# Wolverine Industries website (static rebuild)

A plain HTML/CSS/JavaScript rebuild of the Wolverine Industries WordPress site
(previously at `carlh264.sg-host.com`). There is no WordPress, no page builder and
no build step: every page is a ready-to-serve `index.html`.

## Preview locally

Serve the folder with any static server:

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Deploy

Upload the whole folder to any static host (SiteGround, Netlify, Cloudflare Pages,
GitHub Pages and so on). All links are relative, so it works at a domain root or in a
sub-folder such as `https://carl641.github.io/wlv/`. URLs match the old site
(`/about-us/`, `/catalog/rod/`, …), so existing links and search rankings carry over.
Point the host's 404 page at `/404.html`.

## Layout

| Path | What it is |
| --- | --- |
| `index.html`, `*/index.html` | One folder per page, matching the old URLs |
| `catalog/<shape>/` | The 25 standard-shape pages with spec tables |
| `partials/header.html`, `partials/footer.html` | The master copy of the header and footer |
| `assets/css/main.css` | Site stylesheet (theme styles, typography, forms) |
| `assets/css/home-hero.css`, `page-hero.css` | 3D hero sections |
| `assets/js/main.js` | Header animation and menu, catalog search, spec-table filter |
| `assets/js/home-hero.js`, `page-hero*.js` | The 3D hero animations (three.js + GSAP) |
| `assets/js/forms.js` | Contact and pallet-quote form handling |
| `assets/3d/` | 3D models (`.glb`) and their still posters (`.webp`) |
| `assets/drawings/` | 338 die drawing PDFs linked from the catalog |
| `assets/img/`, `assets/fonts/`, `assets/vendor/` | Images, self-hosted fonts, three.js and GSAP |

## Editing the header or footer

Each page holds its own copy of the header and footer between
`<!-- partial:header -->` / `<!-- partial:footer -->` comments. Edit
`partials/header.html` or `partials/footer.html` (write links there as `/catalog/`),
then run the script below. It copies the partials into every page and turns any
`/...` link into the right relative path for that page:

```bash
node tools/sync-partials.mjs
```

## Forms

The contact form (`/contact-us/`) and the 463L pallet quote form
(`/military-pallet/`) have no server behind them yet. Until one is set up,
submitting opens the visitor's email app with the message filled in, addressed
to `info@wlv.com` or `pallets@wlv.com`.

To have them send directly, add an `action` to the `<form>` with a form endpoint
(Formspree, Basin, Netlify Forms or your own script), for example:

```html
<form class="inquiry-form site-form" data-form action="https://formspree.io/f/XXXXXXX" ...>
```

`forms.js` then posts the fields there and shows a thank-you message.

## Differences from the old site

- **New pages:** `/milling/`, `/powder-coating/`, `/anodizing/` and `/finishing/`.
  The homepage linked to these but they returned 404. Each now has its 3D hero, using
  the copy already on the homepage. They still need full body copy.
- **Fixed links:** "Explore fabrication" (was `/fabrication-3/`), and the Marine and
  Rail links on the equipment and pallet pages (were `/marine-2/` and `/rail-2/`) now
  go to the real pages. The Aluminum Association I-Beam page moved under
  `/catalog/` with the other shapes.
- **Careers** links go straight to the Job App Network listing, which is where
  `/careers/` redirected.
- **Fonts:** Montserrat, IBM Plex Mono and Archivo are self-hosted and load on every
  page. Before, inner-page headings fell back to Helvetica/Arial.
- **3D models** and posters are separate files loaded on demand rather than
  ~2 MB of inline data in the homepage HTML.
