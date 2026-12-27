// Run once when the real domain is ready, and again if a detail changes:
//   node launch.mjs https://www.example.com --phone "+91 98765 43210" --profile https://instagram.com/name --profile https://...
// It allows indexing and writes the canonical link, full image links, JSON-LD links, sitemap.xml, robots.txt and llms.txt.
import { readFileSync as read, writeFileSync as write } from 'node:fs';
const [, , domain, ...rest] = process.argv;
if (!/^https:\/\/[^/\s]+\.[^/\s]+\/?$/.test(domain || '')) { console.error('Give the full domain, for example: node launch.mjs https://www.example.com'); process.exit(1); }
const site = domain.replace(/\/$/, '') + '/';
const flag = n => rest.flatMap((v, i) => v === '--' + n && rest[i + 1] ? [rest[i + 1]] : []);
const phone = flag('phone')[0], profiles = flag('profile');
const full = u => site + u.replace(/^https?:\/\/[^/]+\//, '');
const between = (s, tag, text) => s.replace(new RegExp(`(<!-- ${tag}:start[^>]*-->)[\\s\\S]*?(<!-- ${tag}:end -->)`), (_, a, b) => a + text + b);

let html = read('index.html', 'utf8');
html = between(html, 'launch', `\n<meta name="robots" content="index,follow,max-image-preview:large">\n<link rel="canonical" href="${site}">\n<meta property="og:url" content="${site}">\n`);
html = html.replace(/(property="og:image" content=")([^"]+)/, (_, a, u) => a + full(u));
html = html.replace(/(<script type="application\/ld\+json" id="ld">)([\s\S]*?)(<\/script>)/, (_, a, json, b) => {
  const d = JSON.parse(json);
  d['@id'] = site + '#cafesito'; d.url = site; d.image = d.image.map(full);
  d.hasMenu.url = site + '#table';
  d.hasMenu.hasMenuSection.forEach(s => s.hasMenuItem.forEach(i => { i.image = full(i.image); }));
  if (phone) d.telephone = phone;
  if (profiles.length) d.sameAs = profiles;
  return `${a}\n${JSON.stringify(d, null, 1)}\n${b}`;
});
if (phone) html = between(html, 'phone', `<a class="tel" href="tel:${phone.replace(/[^+\d]/g, '')}">${phone}</a>`);
write('index.html', html);

const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site}</loc><lastmod>${today}</lastmod></url>\n</urlset>\n`);
write('robots.txt', read('robots.txt', 'utf8').replace(/\nSitemap:.*\n?/g, '').trimEnd() + `\n\nSitemap: ${site}sitemap.xml\n`);
write('llms.txt', read('llms.txt', 'utf8').replace(/\n## Contact\n[\s\S]*$/, '').trimEnd() + `\n\n## Contact\nWebsite: [Cafesito Coffee & Resto](${site})\nMenu: [Dishes](${site}#table)\nDirections: [Address and map](${site}#visit)\n${phone ? `Phone: ${phone}\n` : ''}`);
console.log(`Ready for ${site}${phone ? '' : '\nNo phone number given. Add one with --phone.'}`);
