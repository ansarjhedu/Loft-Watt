// Builds the site into dist/. Usage: node build.mjs [--show-slots] [--launch]
//   --show-slots  outlines the ad positions, for checking the layout only
//   --launch      stops if anything needed for going live is missing
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { icons } from './src/art.mjs';
import { illustrated, safety } from './src/articles.mjs';
import { topics, guideIcons, popular, winter } from './src/site.mjs';
import { SOURCES } from './src/sources.mjs';
import { markdown, inline, tokens, knowPages } from './src/markdown.mjs';
import { rates, states, month, run } from './src/data.mjs';
import { policies } from './src/policies.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
// On Vercel, use the project's own domain unless `url` is set.
if (!cfg.url && process.env.VERCEL_PROJECT_PRODUCTION_URL) cfg.url = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
const showSlots = process.argv.includes('--show-slots');
const DATE = '2026-12-27', DATE_WORDS = 'December 27, 2026'; // guides
const SITE_DATE = '2026-12-29', SITE_DATE_WORDS = 'December 29, 2026'; // policy and index pages
const base = cfg.url.replace(/\/$/, '');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const missing = ['url', 'editorialEmail', 'supportEmail', 'privacyEmail'].filter(k => !cfg[k]);
// Another ad network (adPartner, adCode) is used when adPartner is set. Otherwise it is AdSense.
if (cfg.adsEnabled && cfg.adPartner) {
  for (const [k, v] of Object.entries(cfg.adCode)) if (!v) missing.push(`adCode.${k}`);
} else if (cfg.adsEnabled) {
  if (!/^ca-pub-\d+$/.test(cfg.adsenseClient)) missing.push('adsenseClient');
  for (const [k, v] of Object.entries(cfg.adSlots)) if (!v) missing.push(`adSlots.${k}`);
}
if (process.argv.includes('--launch') && missing.length) {
  console.error('Not ready to launch. Fill these in site.config.json: ' + missing.join(', '));
  process.exit(1);
}

// ---------- guides ----------
const nice = t => t.replace(/'/g, '’');
const guideDir = path.join(root, 'src/guides');
const read = f => fs.readFileSync(path.join(guideDir, f), 'utf8');
const files = Object.keys(topics).flatMap(t => fs.existsSync(path.join(guideDir, t)) ? fs.readdirSync(path.join(guideDir, t)).filter(f => f.endsWith('.md')).map(f => [t, f.slice(0, -3)]) : []);
knowPages([...files.map(f => f[1]), ...illustrated.map(a => a.slug), 'running-cost-calculator']);
const guide = ([topic, slug]) => {
  const [, head, body] = read(`${topic}/${slug}.md`).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const m = Object.fromEntries(head.split('\n').map(l => { const i = l.indexOf(': '); return [l.slice(0, i), l.slice(i + 2)]; }));
  try {
    return { slug, topic, title: nice(m.title), desc: nice(tokens(m.description)), answer: inline(m.answer), body: markdown(body, { safety }), calc: m.calculator,
      sources: m.sources.split(', ').map(k => { if (!SOURCES[k]) throw Error(`Unknown source "${k}"`); return SOURCES[k]; }), related: m.related.split(', ') };
  } catch (e) { throw Error(`${slug}: ${e.message}`); }
};
const extra = a => { const f = `more/${a.slug}.md`; return fs.existsSync(path.join(guideDir, f)) ? markdown(read(f), { safety }) : ''; };
const articles = [
  ...illustrated.map(a => {
    // The longer sections go before the safety box, so that the box stays last.
    const [main, end] = a.rest.endsWith(safety) ? [a.rest.slice(0, -safety.length), safety] : [a.rest, ''];
    return { ...a, title: nice(a.title), body: a.first + main + extra(a) + end };
  }),
  ...files.map(guide),
];
const find = s => { const a = articles.find(x => x.slug === s); if (!a) throw Error(`No guide called ${s}`); return a; };
const words = h => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(w => /\w/.test(w)).length;
const photos = JSON.parse(fs.readFileSync(path.join(root, 'src/photos.json'), 'utf8'));

/** Ad container. Empty and display:none until adsEnabled is true and its ad code or slot id is set. */
const slot = name => {
  const id = cfg.adSlots[name];
  const code = cfg.adPartner && cfg.adCode[name];
  const live = cfg.adsEnabled && (cfg.adPartner ? code : cfg.adsenseClient && id);
  const unit = !live ? '' : code ? `<p>Advertisements</p>${code}` : `<p>Advertisements</p><ins class="adsbygoogle" data-ad-client="${esc(cfg.adsenseClient)}" data-ad-slot="${esc(id)}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({})</script>`;
  return `<div class="ad-slot ad-${name}${live ? ' is-live' : ''}${showSlots ? ' is-outlined' : ''}" data-slot="${name}">${unit || (showSlots ? `Ad slot: ${name.replace(/-/g, ' ')}` : '')}</div>`;
};

const nav = [...Object.entries(topics).map(([k, t]) => [`${k}.html`, t.name]), ['running-cost-calculator.html', 'Calculator']];
const mark = (id = 'm') => `<svg viewBox="0 0 64 64" aria-hidden="true">${fs.readFileSync(path.join(root, 'src/brand/mark-inline.txt'), 'utf8').replace('id="h"', `id="${id}"`).replace('url(#h)', `url(#${id})`)}</svg>`;

// Google's current Tag Manager snippet (support.google.com/tagmanager/answer/14847097). The consent defaults have to run before it.
// Storage stays off in the EEA, UK and Switzerland until a consent message says otherwise.
const CONSENT_REGIONS = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(' ');
const consent = (state, extra) => `gtag('consent','default',${JSON.stringify({ ad_storage: state, ad_user_data: state, ad_personalization: state, analytics_storage: state, ...extra })});`;
const tagManager = cfg.tagManagerId ? `<script>window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}${consent('granted')}${consent('denied', { region: CONSENT_REGIONS, wait_for_update: 500 })}</script>
<script async src="https://www.googletagmanager.com/gtm.js?id=${esc(cfg.tagManagerId)}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
` : '';

function page({ file, title, desc, body, type = 'website', og = 'og/home.jpg', ld = [], cls = '' }) {
  // Search results cut titles at about 60 characters, so long ones go without the site name.
  const branded = `${title} | ${cfg.name}`;
  const full = file === 'index.html' ? `${cfg.name}: ${title}` : branded.length > 60 ? title : branded;
  const missingPage = file === '404.html';
  const url = base && !missingPage ? `${base}/${file === 'index.html' ? '' : file}` : '';
  let html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${tagManager}<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${missingPage ? 'noindex' : 'max-image-preview:large'}">
${url ? `<link rel="canonical" href="${esc(url)}">\n<meta property="og:url" content="${esc(url)}">\n<meta property="og:image" content="${esc(base)}/${og}">` : ''}
<meta property="og:type" content="${type}"><meta property="og:title" content="${esc(file === 'index.html' ? full : title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:site_name" content="${esc(cfg.name)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.ico" sizes="32x32"><link rel="icon" href="img/mark.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="img/apple-touch-icon.png"><link rel="manifest" href="site.webmanifest"><meta name="theme-color" content="#12493f">
<link rel="preload" href="fonts/figtree-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styles.css">
${cfg.adsenseClient ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(cfg.adsenseClient)}" crossorigin="anonymous"></script>` : ''}
${cfg.adHead}
${ld.map(o => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...o }).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="logo" href="./">${mark()}${esc(cfg.name)}</a>
<button id="menu" aria-expanded="false" aria-controls="nav">${icons.menu}<span>Menu</span></button>
<nav id="nav" aria-label="Main">${nav.map(([h, t]) => `<a href="${h}"${h === file ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav></header>
<main id="main">${body}</main>
<footer><div><a class="logo" href="./">${mark('m2')}${esc(cfg.name)}</a><p>Heating, cooling and electric bills for people who rent. General information, not professional advice.</p><p>Also from us: <a href="${esc(cfg.sisterSite.url)}">${esc(cfg.sisterSite.name)}</a>, free tools for getting a rental deposit back.</p></div>
<nav aria-label="Topics"><b>Topics</b>${nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
<nav aria-label="About this site"><b>This site</b><a href="all-guides.html">All guides</a>${policies(cfg).map(p => `<a href="${p.slug}.html">${p.short}</a>`).join('')}</nav></footer>
<script src="app.js" defer></script>
</body>
</html>`;
  // The 404 page is shown at any address, including nested ones, so its links start from the root.
  if (missingPage) html = html.replace(/ (href|src)="(?!https?:|mailto:|#|\/)(?:\.\/)?/g, ' $1="/');
  fs.writeFileSync(path.join(root, 'dist', file), html);
}

/** Image for a guide, topic or banner. The build stops if one is missing, so no page can show a placeholder. */
const photo = (key, { big = false, lazy = true, sizes = '(max-width:700px) 100vw, 400px' } = {}) => {
  const alt = photos[key];
  if (!alt || !fs.existsSync(path.join(root, `src/photos/${key}.jpg`))) throw Error(`No image for ${key}`);
  return `<img src="photos/${key}${big ? '.jpg' : '-s.webp'}" srcset="photos/${key}-s.webp 600w, photos/${key}.jpg 1200w" sizes="${sizes}" width="${big ? 1200 : 600}" height="${big ? 800 : 400}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'}>`;
};
const keep = t => t.replace("1-bedroom", `<span class="keep">1-bedroom</span>`);
const go = t => `<span class="btn">${t}${icons.arrow}</span>`;
const card = a => `<a class="card" href="${a.slug}.html"><span class="pic">${photo(a.slug)}<span class="badge">${icons[guideIcons[a.slug]]}</span></span><span class="body"><span class="tag">${topics[a.topic].name}</span><h3>${keep(a.title)}</h3><p>${a.desc}</p>${go('Read more')}</span></a>`;
const row = a => `<a class="rowlink" href="${a.slug}.html">${icons[guideIcons[a.slug]]}<span>${a.title}</span></a>`;

/** Shown on every guide, just before the sources. */
const caution = `<aside class="caution">${icons.shield}<div><h3>Before you rely on this</h3><p>We are not electricians, heating engineers or lawyers. This guide is general information gathered from the sources below. It may contain mistakes or be out of date, so check anything important with the source, the maker’s manual or a qualified person. <a href="disclaimer.html">Full disclaimer</a></p></div></aside>`;
/** Promotes the sister site. */
const promo = (h, key = 'landlord-heat-requirements') => `<aside class="promo">${photo(key, { sizes: '(max-width:700px) 100vw, 480px' })}<div><span class="tag">${icons.key}From our other site, ${esc(cfg.sisterSite.name)}</span><${h}>Landlord keeping your deposit?</${h}><p>Look up your state’s return deadline, estimate what you may be owed and write a demand letter. It’s free.</p><a class="btn solid" href="${esc(cfg.sisterSite.url)}/states">Find your state${icons.arrow}</a></div></aside>`;

const presets = [['heater-high', 'Space heater, high', 1500], ['heater-low', 'Space heater, low', 750], ['blanket', 'Electric blanket', 100], ['portable-ac', 'Portable AC', 1200], ['window-ac', 'Small window AC', 700], ['fan', 'Box fan', 60]];
// Shown in place of the last button on guides about something else: name, watts, hours a day.
const special = { baseboard: ['Baseboard, 6 ft', 1500, 8], fireplace: ['Electric fireplace', 1500, 4], fridge: ['Refrigerator, average', 58, 24], tv: ['Television', 100, 5], dehumidifier: ['Dehumidifier', 300, 12], airfryer: ['Air fryer', 1500, 0.5] };
const calculator = (on = 'heater-high', heading = 'h2') => {
  const extra = special[on], hours = extra ? extra[2] : 8;
  const list = extra ? [[on, extra[0], extra[1]], ...presets.filter(p => p[2] !== extra[1]).slice(0, 5)] : presets;
  const watts = list.find(p => p[0] === on)[2];
  return `<form class="calc" id="calc"${heading === 'h1' ? '' : ' data-fixed'} data-rates="${esc(JSON.stringify(rates))}">
<div class="fields"><${heading}>What will it cost to run?</${heading}>
<fieldset><legend>Appliance</legend><div class="chips">${list.map(([id, n, w]) => `<label><input type="radio" name="preset" id="p-${id}" value="${w}"${id === on ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
<div class="row"><label for="watts">Watts<input id="watts" type="number" min="1" max="20000" step="1" inputmode="numeric" value="${watts}"></label>
<label for="price">Price, ¢ per kWh<input id="price" type="number" min="0.1" max="200" step="0.01" inputmode="decimal" value="${rates.US}"></label>
<label class="wide" for="state">State average price<select id="state">${Object.entries(states).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}<option value="own">My own price</option></select></label></div>
<label for="hours">Hours a day: <output id="hours-out" for="hours">${hours}</output><input id="hours" type="range" min="0.5" max="24" step="0.5" value="${hours}"></label></div>
<div class="result" aria-live="polite"><p>30 days at this rate</p><strong id="r-month">${run(watts, hours * 30)}</strong><dl><div><dt>Each hour</dt><dd id="r-hour">${run(watts, 1)}</dd></div><div><dt>Each day</dt><dd id="r-day">${run(watts, hours)}</dd></div><div><dt>Electricity</dt><dd id="r-kwh">${+(watts * hours * 0.03).toFixed(1)} kWh</dd></div></dl></div>
<p class="fine">Appliance watts are typical examples, so check your label. State prices are EIA averages for ${month}. Appliances with a thermostat often cost less than shown.</p></form>`;
};

// ---------- output ----------
fs.rmSync(path.join(root, 'dist'), { recursive: true, force: true });
for (const d of ['dist/img', 'dist/og']) fs.mkdirSync(path.join(root, d), { recursive: true });
for (const d of ['fonts', 'og', 'photos']) fs.cpSync(path.join(root, 'src', d), path.join(root, 'dist', d), { recursive: true });
for (const f of ['styles.css', 'app.js']) fs.copyFileSync(path.join(root, 'src', f), path.join(root, 'dist', f));
for (const f of ['mark.svg', 'logo.svg', 'logo.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png']) fs.copyFileSync(path.join(root, 'src/brand', f), path.join(root, 'dist/img', f));
fs.copyFileSync(path.join(root, 'src/brand/favicon.ico'), path.join(root, 'dist/favicon.ico'));
fs.writeFileSync(path.join(root, 'dist/site.webmanifest'), JSON.stringify({ name: cfg.name, short_name: cfg.name, icons: [192, 512].map(n => ({ src: `img/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })), theme_color: '#12493f', background_color: '#ffffff', display: 'browser' }));

const org = { '@type': 'Organization', name: cfg.name, ...(cfg.supportEmail && { email: cfg.supportEmail }), ...(base && { '@id': `${base}/#organization`, url: `${base}/`, logo: `${base}/img/logo.png` }) };
page({
  file: 'index.html', title: 'heating, cooling and electric bills for renters', cls: 'home',
  desc: 'Practical guides and a running cost calculator for renters: heat pumps, space heaters, air conditioners, drafts and lower electric bills.',
  ld: [{ '@type': 'WebSite', name: cfg.name, ...(base && { url: `${base}/` }) }, org],
  body: `<section class="hero">${photo('hero', { big: true, lazy: false, sizes: '100vw' })}<div class="glass"><h1>Stay warm in a rental without dreading the bill</h1><p>${articles.length} guides to heat pumps, heaters, cooling and electric bills, with real running costs and fixes that won’t cost you the deposit.</p><p class="actions"><a class="btn solid" href="all-guides.html">Browse the guides${icons.arrow}</a><a class="btn" href="running-cost-calculator.html">Work out a running cost</a></p></div></section>
<section class="band"><h2>What do you need help with?</h2><div class="topics">${Object.entries(topics).map(([k, t]) => `<a class="topic" href="${k}.html">${photo(`topic-${k}`, { sizes: '(max-width:700px) 100vw, 600px' })}<span class="glass"><span class="badge">${icons[k]}</span><h3>${t.name}</h3><p>${t.blurb}</p>${go(`${articles.filter(a => a.topic === k).length} guides`)}</span></a>`).join('')}</div></section>
<section class="band tinted"><h2>Start with these</h2><div class="cards">${popular.map(s => card(find(s))).join('')}</div><p class="more"><a class="btn solid" href="all-guides.html">See all ${articles.length} guides${icons.arrow}</a></p></section>
<section class="band backdrop">${photo('average-electric-bill-1-bedroom', { big: true, sizes: '100vw' })}${calculator()}</section>
<section class="band tinted">${promo('h2')}</section>
<section class="band"><h2>How the guides are made</h2><ul class="rules"><li><span class="badge">${icons.key}</span><h3>Renter-friendly</h3><p>Advice you can use without owning the walls. When something needs a landlord’s approval, we say so.</p></li><li><span class="badge">${icons.calculator}</span><h3>Costs you can check</h3><p>Every running cost shows the watts, hours and electricity price behind it.</p></li><li><span class="badge">${icons.shield}</span><h3>Sources on every page</h3><p>Safety and energy facts link to where they came from, so you can check them yourself. <a href="editorial-policy.html">Learn more</a></p></li></ul></section>
<section class="hero banner">${photo('winter-banner', { big: true, sizes: '100vw' })}<div class="glass"><h2>Ready for the first cold night?</h2><p>Four things to sort out before the temperature drops.</p>${winter.map(s => row(find(s))).join('')}</div></section>`,
});

for (const [k, t] of Object.entries(topics)) {
  const start = t.start.map(find), list = articles.filter(a => a.topic === k && !t.start.includes(a.slug));
  page({ file: `${k}.html`, title: t.page, desc: `${t.blurb} ${articles.filter(a => a.topic === k).length} guides for renters, with costs and sources.`,
    ld: [{ '@type': 'CollectionPage', name: t.page, description: t.blurb }],
    body: `<section class="hero slim${t.flip ? ' flip' : ''}">${photo(`topic-${k}`, { big: true, lazy: false, sizes: '100vw' })}<div class="glass"><span class="badge">${icons[k]}</span><h1>${t.page}</h1><p>${t.intro}</p></div></section>
<section class="band"><h2>Start here</h2><div class="cards">${start.map(card).join('')}</div></section><section class="band tinted"><h2>More on ${t.name.toLowerCase()}</h2><div class="cards">${list.map(card).join('')}</div></section>
<section class="band"><h2>Other topics</h2><div class="rowlinks">${Object.entries(topics).filter(([x]) => x !== k).map(([x, y]) => `<a class="rowlink" href="${x}.html">${icons[x]}<span>${y.page}</span></a>`).join('')}</div></section>` });
}

page({ file: 'all-guides.html', title: 'All guides', desc: `Every ${cfg.name} guide in one list: heat pumps, space heaters, staying warm, cooling and electric bills.`,
  body: `<section class="band directory"><h1>All ${articles.length} guides</h1>${Object.entries(topics).map(([k, t]) => `<section><h2><a href="${k}.html">${icons[k]}${t.name}</a></h2><div class="rowlinks">${articles.filter(a => a.topic === k).map(row).join('')}</div></section>`).join('')}</section>` });

page({ file: 'running-cost-calculator.html', title: 'Appliance running cost calculator', desc: 'Work out what a heater, air conditioner, fan or any other appliance costs to run, using your state’s average electricity price or your own.', cls: 'tool',
  ld: [{ '@type': 'WebApplication', name: 'Appliance running cost calculator', applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' } }],
  body: `<section class="band backdrop">${photo('average-electric-bill-1-bedroom', { big: true, lazy: false, sizes: '100vw' })}${calculator('heater-high', 'h1')}</section><section class="band prose"><h2>How the sum works</h2><p>Watts ÷ 1,000 × hours × price per kWh. A 1,500 watt heater running for 8 hours uses 12 kWh. At ${rates.US}¢ per kWh that is ${run(1500, 8)}.</p><h2>For a closer answer</h2><ul><li>Use the price on your own bill. State averages include every home, on every kind of plan. See <a href="how-to-read-electric-bill.html">how to read your bill</a>.</li><li>If your label shows amps instead of watts, multiply amps by volts. A US wall outlet is about 120 volts.</li><li>For something that cycles on and off, such as a heater with a thermostat, enter only the hours it is actually running.</li></ul>
<h2>Typical watts</h2>${markdown(`| Appliance | Watts while running | Per hour |\n|---|---|---|\n${[['Wi-Fi router', 10], ['LED bulb', 9], ['Laptop', 50], ['Box fan', 60], ['Ceiling fan', 65], ['Electric blanket, double', 100], ['Television', 100], ['Dehumidifier', 300], ['8,000 BTU window AC', 667], ['Microwave', 1200], ['Portable AC', 1200], ['Space heater, high', 1500], ['Air fryer', 1500], ['Clothes dryer', 3000], ['Electric water heater', 4500]].map(([n, w]) => `| ${n} | ${w.toLocaleString('en-US')} | ${run(w, 1)} |`).join('\n')}`)}<p class="small">State prices: <a href="${SOURCES.eia[1]}">EIA Electric Power Monthly, Table 5.6.A, via FedRateCalc</a>. The ${month} figures are preliminary. Watts are typical values from <a href="${SOURCES.vt[1]}">Virginia Cooperative Extension</a> and <a href="${SOURCES.erates[1]}">ElectricRates.org</a>, or examples.</p></section><section class="band"><h2>Put the number to use</h2><div class="cards">${['space-heater-running-cost', 'window-ac-cost', 'apartment-electric-bill-high'].map(s => card(find(s))).join('')}</div></section>` });

for (const a of articles) {
  const related = (a.related || articles.filter(b => b !== a && b.topic === a.topic).map(b => b.slug).slice(0, 3)).map(find);
  let n = 0; const toc = [];
  const html = a.body.replace(/<h2>(.*?)<\/h2>/g, (_, t) => { const id = `s${++n}`; toc.push([id, t]); return `<h2 id="${id}">${t}</h2>`; });
  // Split into sections, so that ads and the calculator only ever sit between them.
  const parts = html.split(/(?=<h2 id=)/).filter(x => x.trim());
  const intro = parts[0].startsWith('<h2') ? '' : parts.shift();
  const mid = Math.max(3, Math.round(parts.length * 0.6));
  const flow = parts.map((x, i) => x + (i === 0 ? slot('after-first-section') + (a.calc ? calculator(a.calc) : '') : '') + (i === mid - 1 && parts.length > mid + 1 ? slot('mid-article') : '')).join('');
  const total = words(a.answer + a.body);
  const pic = `photos/${a.slug}.jpg`;
  page({ file: `${a.slug}.html`, title: a.title, desc: a.desc, type: 'article', og: pic, cls: 'article',
    ld: [{ '@type': 'Article', headline: a.title, description: a.desc, datePublished: DATE, dateModified: DATE, wordCount: total, author: org, publisher: org, ...(base && { image: `${base}/${pic}`, mainEntityOfPage: `${base}/${a.slug}.html` }) },
      ...(base ? [{ '@type': 'BreadcrumbList', itemListElement: [['Home', ''], [topics[a.topic].name, `${a.topic}.html`], [a.title, `${a.slug}.html`]].map(([name, f], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${base}/${f}` })) }] : [])],
    body: `<article><header class="head"><div><a class="tag" href="${a.topic}.html">${icons[guideIcons[a.slug]]}${topics[a.topic].name}</a><h1>${keep(a.title)}</h1><p class="by">${esc(cfg.name)}. ${Math.max(2, Math.round(total / 230))} minute read. Updated <time datetime="${DATE}">${DATE_WORDS}</time>.<br>General information, not professional advice. <a href="disclaimer.html">Read the disclaimer</a></p></div><figure>${photo(a.slug, { big: true, lazy: false, sizes: '(max-width:900px) 100vw, 50vw' })}</figure></header>
<div class="cols"><div class="prose"><div class="answer"><b>Short answer</b><p>${a.answer}</p></div>${intro}${flow}${caution}${a.body.includes(cfg.sisterSite.url) ? promo('h2', a.slug === 'move-in-energy-checklist' ? undefined : 'move-in-energy-checklist') : ''}<section class="sources"><h2>Sources</h2><ul>${a.sources.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul><p>Drafted with AI assistance from these sources. <a href="editorial-policy.html">How we work</a></p></section>${slot('end-of-article')}</div>
<aside class="side"><nav aria-label="On this page"><b>On this page</b>${toc.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav>${a.calc ? '' : `<a class="try" href="running-cost-calculator.html">${icons.calculator}<b>Running cost calculator</b><span>Any appliance, any state</span>${go('Try it')}</a>`}${slot('sidebar')}</aside></div></article>
<section class="band related"><h2>Read next</h2><div class="cards">${related.map(card).join('')}</div></section>` });
}

for (const p of policies(cfg)) page({ file: `${p.slug}.html`, title: p.title, desc: p.desc, body: `<section class="band prose plain"><h1>${p.title}</h1>${p.body}<p class="small">Last updated ${SITE_DATE_WORDS}</p></section>` });
page({ file: '404.html', title: 'Page not found', desc: 'This page does not exist.', body: `<section class="band prose plain"><h1>That page isn’t here</h1><p>The link may be old. Try the <a href="running-cost-calculator.html">running cost calculator</a> or go back to the <a href="./">home page</a>.</p></section>` });

const built = fs.readdirSync(path.join(root, 'dist')).filter(f => f.endsWith('.html') && f !== '404.html');
fs.writeFileSync(path.join(root, 'dist/robots.txt'), `User-agent: *\nAllow: /\n${base ? `Sitemap: ${base}/sitemap.xml\n` : ''}`);
if (base) fs.writeFileSync(path.join(root, 'dist/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${built.map(f => `<url><loc>${esc(base)}/${f === 'index.html' ? '' : f}</loc><lastmod>${articles.some(a => `${a.slug}.html` === f) ? DATE : SITE_DATE}</lastmod></url>`).join('')}</urlset>`);
// IndexNow checks this file before it accepts addresses from indexnow.mjs.
if (cfg.indexNowKey) fs.writeFileSync(path.join(root, `dist/${cfg.indexNowKey}.txt`), cfg.indexNowKey);
// ads.txt: the AdSense line, plus src/ads.txt if another network gave you lines to add.
const partnerAds = path.join(root, 'src/ads.txt');
const adsTxt = [cfg.adsenseClient && `google.com, ${cfg.adsenseClient.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0`, fs.existsSync(partnerAds) && fs.readFileSync(partnerAds, 'utf8').trim()].filter(Boolean);
if (adsTxt.length) fs.writeFileSync(path.join(root, 'dist/ads.txt'), adsTxt.join('\n') + '\n');
console.log(`Built ${built.length} pages, ${articles.length} guides. Ads ${cfg.adsEnabled ? 'on' : 'off'}.${missing.length ? ' Before launch, fill in: ' + missing.join(', ') + '.' : ''}`);
