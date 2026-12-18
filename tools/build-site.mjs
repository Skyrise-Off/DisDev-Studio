// Builds docs/index.html (English) and docs/fr/index.html (French): the GitHub Pages site of DisDev Studio.
// Same look as the DisDev IPL and GTA Docs sites: dark by default, violet accent, system font, shared theme key.
// Usage: node tools/build-site.mjs
import fs from 'fs';
const GH = 'https://github.com/Skyrise-Off/';
const PAGES = 'https://skyrise-off.github.io/';
const URL_SITE = PAGES + 'DisDev-Studio/';
const DISCORD = 'https://discord.gg/DrSNm7w7tP';
const PATREON = 'https://www.patreon.com/disdevoff';
const DOCS_SITE = PAGES + 'disdev-gta-docs/';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const md = (s) => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');

const T = {
  en: {
    lang: 'en', dir: '', other: ['Français', 'fr/'], assets: 'assets/',
    title: 'DisDev Studio',
    desc: 'DisDev builds FiveM scripts that are simple to use, light on the server and safe by design. Free open source projects and what is coming next.',
    tag: 'FiveM scripts that are simple to use, light on the server and safe by design.',
    nav: ['Our standards', 'Documentation and resources', 'Free and open source', 'Paid scripts', 'Coming soon', 'Support'],
    intro: 'DisDev is an independent studio that builds FiveM scripts the way a larger studio would: one design language, one set of rules, one ecosystem. Each script works on its own and fits with the others. We start on ESX Legacy, then port to QBCore and Qbox, and we publish the tools we need to build them as free and open source projects.',
    std: ['Our standards', [['Simple', 'One obvious action per screen, advanced options folded away.'], ['Optimized', 'Built to idle at 0.00 ms on the client and stay low in use.'], ['Secure', 'The server never trusts the client.'], ['Ready to use', 'Add the resource and it works. Settings live in an in-game panel.']]],
    res: ['Documentation and resources', 'Data and files to build your own scripts, free to use.'],
    free: ['Free and open source', 'Ready-to-use scripts for your server, MIT licensed.'],
    site: 'Website',
    c: { d: 'GTA V game data and FiveM essentials for developers, in 14 languages. CC0.', im: 'Free item icons for ox_inventory and qb-inventory, 256 px, transparent. CC0.', v: 'Keys, locks, doors, seats, trunks, theft and fuel. ESX, QBCore, Qbox.', i: 'Every GTA V and GTA Online interior and map state in one resource. Standalone.', m: "Hacking, drilling, safe cracking, fingerprint, keypad and voltage, with the game's own screens.", t: 'Proximity prompts for ox_target: walk up, press E, no more ALT.' },
    ver: 'Also open: [disdev-versions](' + GH + 'disdev-versions), the list of latest script versions that our scripts read to tell you about updates (read-only, no data is sent).',
    pay: ['Paid scripts', 'Our paid scripts will be sold on Tebex, protected by the official Cfx Asset Escrow, for ESX Legacy first, then QBCore and Qbox.', '**The store is not open yet and nothing is for sale today.** When it opens, the link will be here and on our [Discord](' + DISCORD + ').'],
    soon: ['Coming soon', ['Script', 'Type', 'Status'], [['<strong>DisDev Mechanic Works</strong>: mechanic and vehicle customization suite', 'Paid', 'Coming soon'], ['<strong>DisDev HUD</strong>: a clean in-game HUD', 'Free', 'Coming soon']]],
    dev: '**In development**, without dates: DisDev Core (free), Jewelry Heist, Gangs, Convoy Heist, then a tablet with mail, a police tablet, banking and business tools. The live list is the roadmap channel on our [Discord](' + DISCORD + ').',
    sup: ['Support', 'The free projects stay free. You can support us on [Patreon](' + PATREON + '): it is a donation and does not unlock any script. Questions and bug reports go through a ticket on the [Discord](' + DISCORD + ') or an issue on the repository concerned.'],
    lic: 'Each project has its own license, shown on its page.',
    foot: 'DisDev is an independent studio. It is not affiliated with, endorsed by or sponsored by Rockstar Games, Take-Two Interactive, Cfx.re or Tebex. Our resources ship no file of the game.',
    theme: 'Switch between light and dark theme', top: 'Back to top',
  },
  fr: {
    lang: 'fr', dir: 'fr/', other: ['English', '../'], assets: '../assets/',
    title: 'DisDev Studio',
    desc: 'DisDev fabrique des scripts FiveM simples à utiliser, légers pour le serveur et sûrs par conception. Projets gratuits et open source, et ce qui arrive.',
    tag: 'Des scripts FiveM simples à utiliser, légers pour le serveur et sûrs par conception.',
    nav: ['Nos standards', 'Documentation et ressources', 'Gratuits et open source', 'Scripts payants', 'Bientôt', 'Soutien'],
    intro: "DisDev est un studio indépendant qui fabrique des scripts FiveM comme le ferait un grand studio : un seul langage visuel, un seul jeu de règles, un seul écosystème. Chaque script marche seul et s'accorde avec les autres. Nous commençons sur ESX Legacy, puis portons vers QBCore et Qbox, et nous publions les outils dont nous avons besoin en projets gratuits et open source.",
    std: ['Nos standards', [['Simple', 'Une action évidente par écran, les options avancées repliées.'], ['Optimisé', 'Conçu pour rester à 0,00 ms côté client au repos et bas en usage.'], ['Sûr', 'Le serveur ne fait jamais confiance au client.'], ["Prêt à l'emploi", 'On ajoute la ressource et ça marche. Les réglages sont dans un panneau en jeu.']]],
    res: ['Documentation et ressources', "Des données et des fichiers pour construire vos propres scripts, libres d'usage."],
    free: ['Gratuits et open source', "Des scripts prêts à l'emploi pour votre serveur, sous licence MIT."],
    site: 'Site web',
    c: { d: 'Données de GTA V et bases de FiveM pour les développeurs, en 14 langues. CC0.', im: "Icônes d'objets gratuites pour ox_inventory et qb-inventory, 256 px, fond transparent. CC0.", v: 'Clés, verrouillage, portières, sièges, coffres, vol et carburant. ESX, QBCore, Qbox.', i: 'Tous les intérieurs et états de la carte de GTA V et GTA Online dans une ressource. Autonome.', m: 'Piratage, perçage, coffre-fort, empreinte, digicode et tension, avec les écrans du jeu.', t: "Invites de proximité pour ox_target : on s'approche, on appuie sur E, plus d'ALT." },
    ver: 'Aussi ouvert : [disdev-versions](' + GH + "disdev-versions), la liste des dernières versions de nos scripts, lue par nos scripts pour vous prévenir d'une mise à jour (lecture seule, aucune donnée envoyée).",
    pay: ['Scripts payants', "Nos scripts payants seront vendus sur Tebex, protégés par le Cfx Asset Escrow officiel, pour ESX Legacy d'abord, puis QBCore et Qbox.", "**La boutique n'est pas encore ouverte et rien n'est en vente aujourd'hui.** À l'ouverture, le lien sera ici et sur notre [Discord](" + DISCORD + ').'],
    soon: ['Bientôt', ['Script', 'Type', 'Statut'], [['<strong>DisDev Mechanic Works</strong> : suite de mécanique et de personnalisation de véhicules', 'Payant', 'Bientôt'], ['<strong>DisDev HUD</strong> : un HUD en jeu propre', 'Gratuit', 'Bientôt']]],
    dev: "**En développement**, sans date : DisDev Core (gratuit), Jewelry Heist, Gangs, Convoy Heist, puis une tablette avec messagerie, une tablette de police, la banque et des outils d'entreprise. La liste à jour est le salon roadmap de notre [Discord](" + DISCORD + ').',
    sup: ['Soutien', 'Les projets gratuits restent gratuits. Vous pouvez nous soutenir sur [Patreon](' + PATREON + ") : c'est un don, il ne débloque aucun script. Les questions et bugs passent par un ticket sur le [Discord](" + DISCORD + ') ou une issue sur le dépôt concerné.'],
    lic: 'Chaque projet a sa propre licence, indiquée sur sa page.',
    foot: "DisDev est un studio indépendant. Il n'est ni affilié à Rockstar Games, Take-Two Interactive, Cfx.re ou Tebex, ni approuvé ou parrainé par eux. Nos ressources ne contiennent aucun fichier du jeu.",
    theme: 'Passer du thème clair au thème sombre', top: 'Haut de page',
  },
};

const ICONS = ['\u{1F9E9}', '\u26A1', '\u{1F512}', '\u{1F4E6}'];
const ids = ['standards', 'resources', 'free', 'paid', 'soon', 'support'];

function build(t) {
  // Cover and name open the repository; one line of text; at most a small "Website" link.
  const card = (repo, cover, name, desc, site) => `<article class="card"><a class="cover" href="${GH}${repo}"><img src="${t.assets}cover-${cover}.webp" alt="" width="1536" height="1024" loading="lazy"></a><h3><a href="${GH}${repo}">${name}</a></h3><p>${esc(desc)}</p>${site ? `<p class="more"><a href="${site}">${t.site}</a></p>` : ''}</article>`;
  const nav = t.nav.map((n, i) => `<a href="#${ids[i]}">${n}</a>`).join('');
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t.title}</title>
<meta name="description" content="${esc(t.desc)}">
<meta property="og:title" content="${t.title}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:image" content="${URL_SITE}assets/banner.jpg">
<meta property="og:url" content="${URL_SITE}${t.dir}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="${t.assets}favicon-32.png">
<link rel="apple-touch-icon" href="${t.assets}apple-touch-icon.png">
<link rel="alternate" hreflang="en" href="${URL_SITE}">
<link rel="alternate" hreflang="fr" href="${URL_SITE}fr/">
<script>try{if(localStorage.getItem("dd-theme")==="light")document.documentElement.classList.add("theme-light")}catch(e){}</script>
<style>
:root{--bg:#27262b;--surface:#23252f;--surface2:#292c38;--edge:rgba(255,255,255,.08);--edge2:rgba(255,255,255,.22);--text:#e6e1e8;--strong:#fff;--muted:#b8b4c0;--link:#b69cff;--accent:#7c3aed;color-scheme:dark}
.theme-light{--bg:#fff;--surface:#fff;--surface2:#f6f6fa;--edge:rgba(0,0,0,.1);--edge2:rgba(0,0,0,.22);--text:#27262b;--strong:#111;--muted:#5c5b66;--link:#5b21b6;--accent:#7c3aed;color-scheme:light}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}
a{color:var(--link)}
.wrap{max-width:1040px;margin:0 auto;padding:0 20px}
header.hero{padding:20px 0 8px;text-align:center}
.hero img.banner{width:100%;height:auto;border-radius:14px;border:1px solid var(--edge)}
h1{margin:20px 0 6px;font-size:2.2rem;line-height:1.2;color:var(--strong)}
.tag{margin:0 auto 18px;max-width:640px;color:var(--muted);font-size:1.1rem}
.btns{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:0 0 18px}
.btn{display:inline-block;padding:9px 18px;border-radius:8px;background:var(--accent);color:#fff;text-decoration:none;font-weight:600;font-size:.95rem;border:1px solid transparent}
.btn:hover{filter:brightness(1.12)}
.btn.alt{background:transparent;color:var(--strong);border-color:var(--edge2)}
.btn.alt:hover{background:var(--surface2)}
nav.top{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--edge)}
nav.top .wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 18px;padding-top:10px;padding-bottom:10px}
nav.top a{color:var(--muted);text-decoration:none;font-size:.92rem}
nav.top a:hover{color:var(--strong)}
.tools{display:flex;gap:8px;margin-left:8px}
.tools a,.tools button{font:inherit;font-size:.85rem;color:var(--muted);background:transparent;border:1px solid var(--edge2);border-radius:6px;padding:2px 10px;cursor:pointer;text-decoration:none}
.tools a:hover,.tools button:hover{color:var(--strong)}
section{padding:34px 0 6px;scroll-margin-top:50px}
h2{margin:0 0 6px;font-size:1.5rem;color:var(--strong)}
.sub{margin:0 0 18px;color:var(--muted)}
.intro{max-width:760px;margin:28px auto 0;text-align:center}
.grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
.grid.two{grid-template-columns:repeat(2,1fr)}
.std{background:var(--surface);border:1px solid var(--edge);border-radius:12px;padding:18px;text-align:center}
.std .ico{font-size:1.6rem;line-height:1}
.std h3{margin:8px 0 4px;font-size:1rem;color:var(--strong)}
.std p{margin:0;font-size:.9rem;color:var(--muted)}
.card{display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--edge);border-radius:12px;padding:12px 12px 16px;transition:border-color .15s,background .15s}
.card:hover{border-color:var(--edge2);background:var(--surface2)}
.card .cover img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;border-radius:8px}
.card h3{margin:12px 4px 4px;font-size:1.05rem}
.card h3 a{color:var(--strong);text-decoration:none}
.card h3 a:hover{text-decoration:underline}
.card p{margin:0 4px 4px;font-size:.9rem;color:var(--muted)}
.card p.more{margin-top:auto;padding-top:6px;font-size:.8rem}
.note{margin:16px 0 0;color:var(--muted);font-size:.92rem}
table{border-collapse:collapse;width:100%;background:var(--surface);border:1px solid var(--edge);border-radius:12px;overflow:hidden}
th,td{padding:10px 14px;text-align:left;border-bottom:1px solid var(--edge);font-size:.95rem}
th{color:var(--strong);background:var(--surface2)}
tr:last-child td{border-bottom:0}
.tablewrap{overflow-x:auto}
footer{margin-top:48px;border-top:1px solid var(--edge);padding:26px 0 40px;text-align:center;color:var(--muted);font-size:.85rem}
.foot-links{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 22px;margin:0 0 12px;font-size:.95rem}
footer p{margin:6px auto;max-width:700px}
.to-top{position:fixed;right:16px;bottom:16px;width:40px;height:40px;border-radius:50%;border:1px solid var(--edge2);background:var(--surface);color:var(--strong);cursor:pointer;font-size:1.1rem;display:none}
.to-top.on{display:block}
a:focus-visible,button:focus-visible{outline:2px solid var(--link);outline-offset:2px}
@media (max-width:640px){h1{font-size:1.8rem}.tools{margin-left:0}.grid.two{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.card{transition:none}}
</style>
</head>
<body>
<header class="hero"><div class="wrap">
<img class="banner" src="${t.assets}banner.jpg" alt="DisDev" width="1280" height="427">
<h1>${t.title}</h1>
<p class="tag">${esc(t.tag)}</p>
<div class="btns"><a class="btn" href="${DISCORD}">Discord</a><a class="btn" href="${PATREON}">Patreon</a><a class="btn alt" href="${GH}DisDev-Studio">GitHub</a></div>
</div></header>
<nav class="top" aria-label="Sections"><div class="wrap">${nav}<span class="tools"><a href="${t.other[1]}" hreflang="${t.lang === 'en' ? 'fr' : 'en'}">${t.other[0]}</a><button type="button" id="theme" aria-label="${t.theme}" title="${t.theme}">&#9680;</button></span></div></nav>
<main class="wrap">
<p class="intro">${esc(t.intro)}</p>
<section id="standards"><h2>${t.std[0]}</h2><div class="grid">${t.std[1].map((s, i) => `<div class="std"><div class="ico" aria-hidden="true">${ICONS[i]}</div><h3>${s[0]}</h3><p>${esc(s[1])}</p></div>`).join('')}</div></section>
<section id="resources"><h2>${t.res[0]}</h2><p class="sub">${esc(t.res[1])}</p><div class="grid two">${card('disdev-gta-docs', 'docs', 'DisDev GTA Docs', t.c.d, DOCS_SITE)}${card('disdev-item-images', 'item-images', 'DisDev Item Images', t.c.im, PAGES + 'disdev-item-images/')}</div><p class="note">${md(t.ver)}</p></section>
<section id="free"><h2>${t.free[0]}</h2><p class="sub">${esc(t.free[1])}</p><div class="grid two">${card('disdev-vehicles', 'vehicles', 'DisDev Vehicles', t.c.v)}${card('disdev-ipl', 'ipl', 'DisDev IPL', t.c.i, PAGES + 'disdev-ipl/')}${card('disdev-gta5-minigames', 'minigames', 'DisDev GTA5 Minigames', t.c.m)}${card('disdev-ox-target', 'target', 'DisDev ox_target', t.c.t)}</div></section>
<section id="paid"><h2>${t.pay[0]}</h2><p>${esc(t.pay[1])}</p><p>${md(t.pay[2])}</p></section>
<section id="soon"><h2>${t.soon[0]}</h2><div class="tablewrap"><table><thead><tr>${t.soon[1].map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${t.soon[2].map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="note">${md(t.dev)}</p></section>
<section id="support"><h2>${t.sup[0]}</h2><p>${md(t.sup[1])}</p></section>
</main>
<footer><div class="wrap">
<p class="foot-links"><a href="${DISCORD}">Discord</a><a href="${GH}DisDev-Studio">GitHub</a><a href="${PATREON}">Patreon</a><a href="${DOCS_SITE}">GTA Docs</a></p>
<p>${esc(t.lic)}</p>
<p>${esc(t.foot)}</p>
</div></footer>
<button type="button" class="to-top" id="top" aria-label="${t.top}" title="${t.top}">&uarr;</button>
<script>
(function(){var b=document.getElementById("theme"),r=document.documentElement;
b.addEventListener("click",function(){var l=r.classList.toggle("theme-light");try{localStorage.setItem("dd-theme",l?"light":"dark")}catch(e){}});
var t=document.getElementById("top");t.addEventListener("click",function(){window.scrollTo({top:0})});
window.addEventListener("scroll",function(){t.classList.toggle("on",window.scrollY>600)},{passive:true});})();
</script>
</body>
</html>
`;
}
fs.writeFileSync('docs/index.html', build(T.en));
fs.writeFileSync('docs/fr/index.html', build(T.fr));
