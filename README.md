# Venix Technologies landing page

HTML5, CSS3 and vanilla JavaScript. No frameworks, build step or external requests.

## Run it
- Double-click `index.html`, or
- serve the folder (recommended): `python3 -m http.server 8000`, then open http://localhost:8000

## Structure
    index.html, privacy.html, terms.html
    css/style.css        tokens and mobile base styles
    css/responsive.css   breakpoints (375, 600, 768, 1024, 1280, 1800+)
    js/script.js         all interactions; settings in CONFIG at the top
    assets/images        SVG artwork and the social sharing image
    assets/logo          V mark and favicon
    assets/fonts         Manrope (SIL Open Font License), self-hosted
    assets/icons         note: icons are an inline sprite in index.html

## Before you publish
1. **Contact details:** replace `[your email address]`, `[your phone number]` and
   `[your office address]` in `index.html` (contact section and footer) and the legal pages.
2. **Form backend:** set `CONFIG.formEndpoint` in `js/script.js` to a URL that accepts a JSON POST
   with `fullName, email, phone, company, service, budget, details` and returns 2xx only after
   the inquiry is stored or sent. Until then the form says plainly that nothing was sent.
   Validate again on the server, add rate limiting and spam protection, and allow CORS if needed.
3. **Social links:** fill in `CONFIG.social`.
4. **Technologies:** remove any your team does not offer.
5. **Claims:** check that the service, industry and FAQ copy matches what you really do.
6. **Demo content:** replace the sample projects and fictional testimonials, then remove the "Demo" labels.
7. **Legal pages:** `privacy.html` and `terms.html` are drafts; have them reviewed.
8. **SEO:** add your domain: canonical link, `og:url`, an absolute `og:image` URL,
   `sitemap.xml` and `robots.txt`.

## Images
Artwork is original SVG. To use photos or screenshots, export WebP or AVIF at 1280x840 for project
cards, keep `width`, `height`, `loading="lazy"` and descriptive `alt` text.
For logos of the listed technologies, use each owner's official assets and follow their brand rules.

## Counters
Animated counters are left out on purpose: there are no real statistics yet.
