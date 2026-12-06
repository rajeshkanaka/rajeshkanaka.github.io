// Writes the text version of the site into index.html from js/data.js.
// Run after you change js/data.js:   node tools/build.mjs
// The site itself needs no build step; this only keeps the plain-text copy (for search engines,
// screen readers and "Read as text") in step with the 3D walk.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { person, work, jobs, writing, writingMore, openSource, openSourceMore, skills, education, certifications } from '../js/data.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ext = (url, text) => `<a href="${esc(url)}" rel="noopener">${esc(text)}</a>`;

const reading = `
<header id="top">
  <h1>${esc(person.name)}</h1>
  <p class="lede">${esc(person.headline)}</p>
  <p class="role">${esc(person.role)}. ${esc(person.place)}.</p>
</header>

<section id="read-about">
  <h2>About</h2>
  ${person.about.map((t) => `<p>${esc(t)}</p>`).join('\n  ')}
  <dl class="facts">
    ${person.facts.map((f) => `<div><dt>${esc(f.value)}</dt><dd>${esc(f.label)}</dd></div>`).join('\n    ')}
  </dl>
  <p class="small">Languages: ${esc(person.languages.join(', '))}</p>
</section>

<section id="read-work">
  <h2>Selected work</h2>
  <ul class="list">
    ${work.map((w) => `<li><h3>${esc(w.title)}</h3>${w.body.map((t) => `<p>${esc(t)}</p>`).join('')}</li>`).join('\n    ')}
  </ul>
</section>

<section id="read-experience">
  <h2>Experience</h2>
  ${jobs.map((j) => `<div class="entry">
    <p class="when">${esc(j.from)}${j.to ? ` to ${esc(j.to)}` : ''}</p>
    <div><h3>${esc(j.company)}</h3><p class="what">${esc(j.title)}</p>${j.notes.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
  </div>`).join('\n  ')}
</section>

<section id="read-writing">
  <h2>Writing</h2>
  <ul class="list">
    ${writing.map((a) => `<li><h3>${ext(a.url, a.title)}</h3><p>${esc(a.sub)}.</p><p class="small">${esc(a.outlet)}, ${esc(a.date)}, ${esc(a.read)}</p></li>`).join('\n    ')}
  </ul>
  <p>${ext(writingMore.url, writingMore.label)}</p>
</section>

<section id="read-open-source">
  <h2>Open source</h2>
  <ul class="list">
    ${openSource.map((r) => `<li><h3>${ext(r.url, r.name)}</h3><p>${esc(r.line)}</p><p class="small">${esc(r.lang)}${r.licence ? `, ${esc(r.licence)} licence` : ''}</p></li>`).join('\n    ')}
  </ul>
  <p>${ext(openSourceMore.url, openSourceMore.label)}</p>
</section>

<section id="read-skills">
  <h2>Skills</h2>
  <dl class="skills">
    ${skills.map((s) => `<dt>${esc(s.area)}</dt><dd>${esc(s.items.join(', '))}</dd>`).join('\n    ')}
  </dl>
</section>

<section id="read-education">
  <h2>Education</h2>
  ${education.map((e) => `<div class="entry"><p class="when">${esc(e.year)}</p><div><h3>${esc(e.school)}</h3><p class="what">${esc(e.detail)}</p></div></div>`).join('\n  ')}
</section>

<section id="read-certifications">
  <h2>Certifications</h2>
  <ul class="list">
    ${certifications.map((c) => `<li><p>${esc(c)}</p></li>`).join('\n    ')}
  </ul>
</section>

<section id="read-contact">
  <h2>Contact</h2>
  <p><a href="mailto:${esc(person.email)}">${esc(person.email)}</a><br><a href="tel:${esc(person.phone.replace(/\s/g, ''))}">${esc(person.phone)}</a></p>
  <p>${person.links.map((l) => `${esc(l.label)}: ${ext(l.url, l.text)}`).join('<br>')}</p>
</section>

<footer><p>© ${new Date().getFullYear()} ${esc(person.name)}. ${esc(person.place)}.</p></footer>
`;

const jsonld = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: person.name,
  url: 'https://rajeshkanaka.github.io/',
  jobTitle: 'Associate Director',
  worksFor: { '@type': 'Organization', name: 'KPMG Global Services' },
  address: { '@type': 'PostalAddress', addressLocality: 'Pune', addressCountry: 'IN' },
  email: `mailto:${person.email}`,
  sameAs: person.links.map((l) => l.url),
  alumniOf: education.map((e) => ({ '@type': 'CollegeOrUniversity', name: e.school })),
  knowsAbout: skills[0].items,
  hasCredential: certifications.map((c) => ({ '@type': 'EducationalOccupationalCredential', name: c })),
};

const file = join(root, 'index.html');
let html = readFileSync(file, 'utf8');
const put = (name, content) => {
  const re = new RegExp(`<!--${name}:START-->[\\s\\S]*?<!--${name}:END-->`);
  if (!re.test(html)) throw new Error(`marker ${name} not found in index.html`);
  html = html.replace(re, () => `<!--${name}:START-->${content}<!--${name}:END-->`);
};
put('READING', reading);
put('JSONLD', `\n<script type="application/ld+json">${JSON.stringify(jsonld)}</script>\n`);
writeFileSync(file, html);
console.log('index.html updated from js/data.js');
