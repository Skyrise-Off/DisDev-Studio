// Builds docs/index.html (English) and docs/fr/index.html (French): the GitHub Pages site of DisDev Studio.
// Five blocks only: header, projects, coming next, how we work, footer. No decorative image, one accent color.
// Design rules and the study behind them: docs/recherche/sites-studios-fivem-2026-12-18.md (studio repository).
// Icons are Lucide (ISC license), inlined. Usage: node tools/build-site.mjs
import fs from 'fs';
const GH = 'https://github.com/Skyrise-Off/';
const PAGES = 'https://skyrise-off.github.io/';
const URL_SITE = PAGES + 'DisDev-Studio/';
const DISCORD = 'https://discord.gg/DrSNm7w7tP';
const PATREON = 'https://www.patreon.com/disdevoff';
const DOCS_SITE = PAGES + 'disdev-gta-docs/';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const md = (s) => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');

// Lucide icons (24x24, stroke).
const svg = (body) => `<svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const ICON = {
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>'),
  up: svg('<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>'),
};

const T = {
  en: {
    lang: 'en', dir: '', other: ['Français', 'fr/'], assets: 'assets/',
    title: 'DisDev Studio',
    desc: 'FiveM scripts that work the day you install them. Free open source projects, and paid scripts coming to Tebex.',
    tag: 'FiveM scripts that work the day you install them.',
    sub: 'Light on your server, reviewed for security and finished to a premium standard. Our free scripts are open source today. Our paid scripts are coming to Tebex.',
    proof: '6 free open source projects · documentation in 14 languages · contributions to ESX Legacy',
    cta: ['Join the Discord', 'Try the free scripts'],
    nav: ['Projects', 'Coming next', 'How we work'],
    free: ['Free and open source', 'Six projects you can install today.'],
    site: 'Site', standalone: 'Standalone',
    c: { v: 'Keys, locks, doors, seats, trunks, theft and fuel.', i: 'Every GTA V and GTA Online interior and map state in one resource.', m: "Hacking, drilling, safe cracking, fingerprint, keypad and voltage, with the game's own screens.", t: 'Proximity prompts for ox_target: walk up, press E, no more ALT.', d: 'GTA V game data and FiveM essentials for developers, in 14 languages.', im: 'Free item icons for ox_inventory and qb-inventory, 256 px, transparent.' },
    soonH: ['Coming next', 'The store is not open yet and nothing is for sale today. Paid scripts will be sold on Tebex, protected by the official Cfx Asset Escrow, for ESX Legacy first, then QBCore and Qbox. The link will be here and on our [Discord](' + DISCORD + ') when it opens.'],
    soon: [['DisDev Mechanic Works', 'Mechanic and vehicle customization suite.', 'Paid', 'Coming soon'], ['DisDev HUD', 'A clean in-game HUD.', 'Free', 'Coming soon']],
    paidCta: 'Get notified on Discord',
    howH: 'How we work',
    how: [['Reviewed before release', 'Every script goes through a security review and a performance review before it ships. The server never trusts the client.', 'Proof: review gates in our release process'], ['Light on your server', 'We target 0.00 ms on the client at idle and review every loop and thread.', 'Proof: resmon target in every script spec'], ['Ready to use', 'Settings live in an in-game panel with a start-up assistant. Free scripts are open source under MIT or CC0, with documentation in 14 languages and support through tickets on Discord.', 'Proof: public repositories above']],
    contrib: 'We send fixes back to ESX Legacy. One of our pull requests is merged: a fix for teleport coordinates that crashed the client (#1934). Twelve more are open and waiting for review (#1935 to #1946).',
    contribCta: 'See our pull requests',
    support: 'The free projects stay free. [Patreon](' + PATREON + ') is a donation and does not unlock any script. Questions and bug reports go through a ticket on the [Discord](' + DISCORD + ') or an issue on the repository concerned.',
    foot: 'DisDev is an independent studio. It is not affiliated with, endorsed by or sponsored by Rockstar Games, Take-Two Interactive, Cfx.re or Tebex. Our resources ship no file of the game. Each project has its own license, shown on its page.',
    theme: 'Switch between light and dark theme', top: 'Back to top', menu: 'Sections',
  },
  fr: {
    lang: 'fr', dir: 'fr/', other: ['English', '../'], assets: '../assets/',
    title: 'DisDev Studio',
    desc: "Des scripts FiveM qui marchent dès le jour de l'installation. Projets gratuits et open source, et scripts payants bientôt sur Tebex.",
    tag: "Des scripts FiveM qui marchent dès le jour de l'installation.",
    sub: "Légers pour votre serveur, audités pour la sécurité et finis au niveau premium. Nos scripts gratuits sont open source dès aujourd'hui. Nos scripts payants arrivent sur Tebex.",
    proof: '6 projets gratuits et open source · documentation en 14 langues · contributions à ESX Legacy',
    cta: ['Rejoindre le Discord', 'Essayer les scripts gratuits'],
    nav: ['Projets', 'Bientôt', 'Notre méthode'],
    free: ['Gratuits et open source', "Six projets à installer dès aujourd'hui."],
    site: 'Site', standalone: 'Autonome',
    c: { v: 'Clés, verrouillage, portières, sièges, coffres, vol et carburant.', i: 'Tous les intérieurs et états de la carte de GTA V et GTA Online dans une ressource.', m: 'Piratage, perçage, coffre-fort, empreinte, digicode et tension, avec les écrans du jeu.', t: "Invites de proximité pour ox_target : on s'approche, on appuie sur E, plus d'ALT.", d: 'Données de GTA V et bases de FiveM pour les développeurs, en 14 langues.', im: "Icônes d'objets gratuites pour ox_inventory et qb-inventory, 256 px, fond transparent." },
    soonH: ['Bientôt', "La boutique n'est pas encore ouverte et rien n'est en vente aujourd'hui. Les scripts payants seront vendus sur Tebex, protégés par le Cfx Asset Escrow officiel, pour ESX Legacy d'abord, puis QBCore et Qbox. À l'ouverture, le lien sera ici et sur notre [Discord](" + DISCORD + ').'],
    soon: [['DisDev Mechanic Works', 'Suite de mécanique et de personnalisation de véhicules.', 'Payant', 'Bientôt'], ['DisDev HUD', 'Un HUD en jeu propre.', 'Gratuit', 'Bientôt']],
    paidCta: 'Être prévenu sur Discord',
    howH: 'Notre méthode',
    how: [['Audité avant la sortie', 'Chaque script passe une revue de sécurité et une revue de performance avant de sortir. Le serveur ne fait jamais confiance au client.', 'Preuve : étapes de revue de notre processus de sortie'], ['Léger pour votre serveur', 'Nous visons 0,00 ms côté client au repos et relisons chaque boucle et chaque thread.', 'Preuve : objectif resmon dans chaque spécification'], ["Prêt à l'emploi", "Les réglages sont dans un panneau en jeu, avec un assistant de démarrage. Les scripts gratuits sont open source sous licence MIT ou CC0, documentés en 14 langues, avec un support par tickets sur Discord.", 'Preuve : les dépôts publics ci-dessus']],
    contrib: 'Nous renvoyons nos correctifs à ESX Legacy. Une de nos pull requests est fusionnée : un correctif des coordonnées de téléportation qui faisait planter le client (#1934). Douze autres sont ouvertes et attendent une relecture (#1935 à #1946).',
    contribCta: 'Voir nos pull requests',
    support: "Les projets gratuits restent gratuits. [Patreon](" + PATREON + ") est un don, il ne débloque aucun script. Les questions et bugs passent par un ticket sur le [Discord](" + DISCORD + ') ou une issue sur le dépôt concerné.',
    foot: "DisDev est un studio indépendant. Il n'est ni affilié à Rockstar Games, Take-Two Interactive, Cfx.re ou Tebex, ni approuvé ou parrainé par eux. Nos ressources ne contiennent aucun fichier du jeu. Chaque projet a sa propre licence, indiquée sur sa page.",
    theme: 'Passer du thème clair au thème sombre', top: 'Haut de page', menu: 'Sections',
  },
};

const ids = ['free', 'soon', 'how'];

function build(t) {
  // Whole card opens the repository (stretched link on the name); the small "Site" chip sits above it.
  const card = (repo, cover, name, desc, tags, site) => `<article class="card"><img src="${t.assets}cover-${cover}.webp" alt="" width="1536" height="864" loading="lazy"><div class="body"><h3><a class="stretch" href="${GH}${repo}">${name}</a></h3><p>${esc(desc)}</p><div class="tags">${tags.map((x) => `<span class="tag">${esc(x)}</span>`).join('')}${site ? `<a class="tag site" href="${site}">${t.site}</a>` : ''}</div></div></article>`;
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
:root{--bg:#27262b;--surface:#2f2e35;--surface2:#37363e;--edge:rgba(255,255,255,.09);--edge2:rgba(255,255,255,.24);--text:#e6e1e8;--strong:#fff;--muted:#b8b4c0;--link:#b69cff;--accent:#7c3aed;--accent-soft:rgba(124,58,237,.2);--halo:rgba(124,58,237,.3);--bar:rgba(39,38,43,.86);color-scheme:dark}
.theme-light{--bg:#fff;--surface:#fff;--surface2:#f4f4f8;--edge:rgba(0,0,0,.1);--edge2:rgba(0,0,0,.26);--text:#27262b;--strong:#111;--muted:#5c5b66;--link:#5b21b6;--accent-soft:rgba(124,58,237,.1);--halo:rgba(124,58,237,.14);--bar:rgba(255,255,255,.88);color-scheme:light}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);font:17px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--link)}
.wrap{max-width:1120px;margin:0 auto;padding:0 32px}
.ico{display:block;flex:none}
/* top bar */
.bar{position:fixed;top:0;left:0;right:0;z-index:10;height:64px;background:var(--bar);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--edge)}
.bar .wrap{display:flex;align-items:center;gap:32px;height:64px}
.brand{display:flex;align-items:center;gap:10px;color:var(--strong);font-weight:650;text-decoration:none;white-space:nowrap}
.brand img{width:28px;height:28px}
.links{display:flex;align-items:center;gap:28px;margin-left:auto}
.links a,.tools .lang{color:var(--muted);text-decoration:none;font-size:.94rem}
.links a:hover,.tools .lang:hover{color:var(--strong)}
.tools{display:flex;align-items:center;gap:8px}
.tools button{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;color:var(--muted);background:transparent;border:0;border-radius:8px;cursor:pointer}
.tools button:hover{background:var(--surface2);color:var(--strong)}
.tools svg{width:18px;height:18px}
/* header */
.hero{background:radial-gradient(ellipse 70% 60% at 50% 0%,var(--halo),transparent 72%);padding:176px 0 24px}
.hero h1{margin:0 0 24px;max-width:14em;font-size:clamp(2.4rem,5vw,3.5rem);font-weight:650;line-height:1.1;letter-spacing:-.03em;color:var(--strong);text-wrap:balance}
.hero p.lead{margin:0 0 40px;max-width:36em;color:var(--muted);font-size:1.18rem;line-height:1.6}
.hero .proof{margin:40px 0 0;color:var(--muted);font-size:.92rem}
.btns{display:flex;flex-wrap:wrap;gap:12px}
.btn{display:inline-flex;align-items:center;padding:12px 24px;border-radius:8px;background:var(--accent);color:#fff;text-decoration:none;font-weight:600;border:1px solid transparent}
.btn:hover{filter:brightness(1.12)}
.btn.line{background:transparent;color:var(--strong);border-color:var(--edge2)}
.btn.line:hover{background:var(--surface2);filter:none}
/* blocks */
main section{padding-top:112px;scroll-margin-top:16px}
h2{margin:0 0 16px;font-size:clamp(1.75rem,3.2vw,2.25rem);font-weight:650;line-height:1.15;letter-spacing:-.025em;color:var(--strong)}
.sub{margin:0 0 48px;max-width:38em;color:var(--muted)}
.grid{display:grid;gap:24px}
.grid.three{grid-template-columns:repeat(3,1fr)}
.grid.two{grid-template-columns:repeat(2,1fr)}
.card{position:relative;display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--edge);border-radius:12px;overflow:hidden;transition:transform .2s,border-color .2s}
.card:hover{transform:translateY(-2px);border-color:rgba(124,58,237,.6)}
.card img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}
.card .body{display:flex;flex-direction:column;flex:1;padding:20px 24px 24px}
.card h3{margin:0 0 8px;font-size:1.15rem;font-weight:650}
.card h3 a{color:var(--strong);text-decoration:none}
.card .stretch::after{content:"";position:absolute;inset:0;z-index:1}
.card p{margin:0 0 20px;color:var(--muted);font-size:.95rem;line-height:1.55}
.tags{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto}
.tag{display:inline-block;padding:2px 10px;border-radius:999px;font-size:.78rem;line-height:1.6;color:var(--muted);background:var(--surface2);border:1px solid var(--edge);text-decoration:none;white-space:nowrap}
.tag.paid{color:#fff;background:var(--accent);border-color:transparent}
.tag.status{color:var(--link);background:var(--accent-soft);border-color:transparent}
.tag.site{position:relative;z-index:2;margin-left:auto;color:var(--link)}
.tag.site:hover{border-color:var(--accent)}
.item{background:var(--surface);border:1px solid var(--edge);border-radius:12px;padding:24px}
.item h3{margin:0 0 8px;font-size:1.15rem;font-weight:650;color:var(--strong)}
.item p{margin:0 0 20px;color:var(--muted);font-size:.95rem}
.cta{margin:40px 0 0}
/* how we work */
.how{margin-top:48px;display:grid;grid-template-columns:repeat(3,1fr);gap:48px}
.how h3{margin:0 0 12px;font-size:1.1rem;font-weight:650;color:var(--strong)}
.how p{margin:0;color:var(--muted);font-size:.97rem}
.how p.proofline{margin-top:16px;color:var(--link);font-size:.85rem}
.contrib{margin:64px 0 0;padding-top:32px;border-top:1px solid var(--edge);max-width:46em}
.contrib p{margin:0 0 16px;color:var(--muted)}
/* footer */
footer{margin-top:128px;border-top:1px solid var(--edge);padding:48px 0 56px;color:var(--muted);font-size:.9rem}
footer nav{display:flex;flex-wrap:wrap;gap:12px 28px;margin:0 0 24px}
footer nav a{color:var(--text);text-decoration:none}
footer nav a:hover{color:var(--strong);text-decoration:underline}
footer p{margin:0 0 12px;max-width:52em}
.to-top{position:fixed;right:18px;bottom:18px;width:44px;height:44px;border-radius:50%;border:1px solid var(--edge2);background:var(--surface);color:var(--strong);cursor:pointer;display:none;align-items:center;justify-content:center;padding:0}
.to-top.on{display:flex}
.to-top svg{width:18px;height:18px}
a:focus-visible,button:focus-visible{outline:2px solid var(--link);outline-offset:2px}
@media (max-width:1024px){.grid.three{grid-template-columns:repeat(2,1fr)}.how{grid-template-columns:1fr;gap:40px}.links a{display:none}}
@media (max-width:640px){body{font-size:16px}.wrap{padding:0 20px}.hero{padding:120px 0 8px}.hero p.lead{font-size:1.06rem}main section{padding-top:72px}.grid.three,.grid.two{grid-template-columns:1fr}.btn{width:100%;justify-content:center}footer{margin-top:88px}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.card{transition:none}.card:hover{transform:none}}
</style>
</head>
<body>
<header class="bar"><div class="wrap">
<a class="brand" href="#top"><img src="${t.assets}favicon-32.png" alt="" width="28" height="28">DisDev Studio</a>
<nav class="links" aria-label="${t.menu}">${nav}</nav>
<div class="tools"><a class="lang" href="${t.other[1]}" hreflang="${t.lang === 'en' ? 'fr' : 'en'}">${t.other[0]}</a><button type="button" id="theme" aria-label="${t.theme}" title="${t.theme}">${ICON.sun}</button></div>
</div></header>
<div class="hero" id="top"><div class="wrap">
<h1>${esc(t.tag)}</h1><p class="lead">${esc(t.sub)}</p><div class="btns"><a class="btn" href="${DISCORD}">${t.cta[0]}</a><a class="btn line" href="#free">${t.cta[1]}</a></div><p class="proof">${esc(t.proof)}</p>
</div></div>
<main class="wrap">
<section id="free"><h2>${t.free[0]}</h2><p class="sub">${esc(t.free[1])}</p><div class="grid three">${card('disdev-vehicles', 'vehicles', 'DisDev Vehicles', t.c.v, ['MIT', 'ESX', 'QBCore', 'Qbox'])}${card('disdev-ipl', 'ipl', 'DisDev IPL', t.c.i, ['MIT', t.standalone], PAGES + 'disdev-ipl/')}${card('disdev-gta5-minigames', 'minigames', 'DisDev GTA5 Minigames', t.c.m, ['MIT', t.standalone])}${card('disdev-ox-target', 'target', 'DisDev ox_target', t.c.t, ['MIT', 'ox_target'])}${card('disdev-gta-docs', 'docs', 'DisDev GTA Docs', t.c.d, ['CC0'], DOCS_SITE)}${card('disdev-item-images', 'item-images', 'DisDev Item Images', t.c.im, ['CC0'], PAGES + 'disdev-item-images/')}</div></section>
<section id="soon"><h2>${t.soonH[0]}</h2><p class="sub">${md(t.soonH[1])}</p><div class="grid two">${t.soon.map((s) => `<div class="item"><h3>${s[0]}</h3><p>${esc(s[1])}</p><div class="tags"><span class="tag ${s[2] === 'Free' || s[2] === 'Gratuit' ? '' : 'paid'}">${s[2]}</span><span class="tag status">${s[3]}</span></div></div>`).join('')}</div><p class="cta"><a class="btn" href="${DISCORD}">${t.paidCta}</a></p></section>
<section id="how"><h2>${t.howH}</h2><div class="how">${t.how.map((s) => `<div><h3>${s[0]}</h3><p>${esc(s[1])}</p><p class="proofline">${esc(s[2])}</p></div>`).join('')}</div>
<div class="contrib"><p>${esc(t.contrib)}</p><a class="btn line" href="https://github.com/esx-framework/esx_core/pulls?q=author%3ASkyrise-Off">${t.contribCta}</a></div></section>
</main>
<footer><div class="wrap">
<nav aria-label="Links"><a href="${DISCORD}">Discord</a><a href="${PATREON}">Patreon</a><a href="${GH}DisDev-Studio">GitHub</a><a href="${DOCS_SITE}">GTA Docs</a></nav>
<p>${md(t.support)}</p>
<p>${esc(t.foot)}</p>
</div></footer>
<button type="button" class="to-top" id="totop" aria-label="${t.top}" title="${t.top}">${ICON.up}</button>
<script>
(function(){var b=document.getElementById("theme"),r=document.documentElement;
b.addEventListener("click",function(){var l=r.classList.toggle("theme-light");try{localStorage.setItem("dd-theme",l?"light":"dark")}catch(e){}});
var t=document.getElementById("totop");t.addEventListener("click",function(){window.scrollTo({top:0})});
window.addEventListener("scroll",function(){t.classList.toggle("on",window.scrollY>700)},{passive:true});})();
</script>
</body>
</html>
`;
}
fs.writeFileSync('docs/index.html', build(T.en));
fs.writeFileSync('docs/fr/index.html', build(T.fr));
