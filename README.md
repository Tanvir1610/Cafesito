# Cafesito website template

Plain HTML, CSS and JavaScript. No build step: upload the folder to any host, or open `index.html`.

To reuse it for another café:
1. `js/config.js`: name, address, WhatsApp number, hours, time zone, dishes, prices.
2. `index.html`: headings, text, address, the map link and the business data in the `<head>`.
3. `css/style.css`: colours and fonts are at the top under `:root`.
4. `images/`: swap the photos and keep the file names. Dish pictures have transparent backgrounds.

Animation uses Motion 15.0.0 (motion.dev), stored in `js/motion.js`. Visitors who ask for less movement get a still version.
Fonts: Shrikhand and Hind Vadodara, under the SIL Open Font Licence (copies in `fonts/`).

## Before the site goes live

The page is set to `noindex` so a demo copy never shows up in Google. When the real domain is ready, run:

    node launch.mjs https://www.the-domain.com --phone "+91 ..." --profile https://instagram.com/...

That lets search engines in and writes the canonical link, sitemap, robots.txt, llms.txt and structured data links. Then upload the folder and submit `sitemap.xml` in Google Search Console. `launch.mjs` and `README.md` do not need uploading.

Keep the address, hours and dish names identical in `index.html` (page text and JSON-LD), `js/config.js` and `llms.txt`.
