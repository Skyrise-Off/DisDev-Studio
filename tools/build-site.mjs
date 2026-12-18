// Builds docs/index.html (English) and docs/fr/index.html (French): the GitHub Pages site of DisDev Studio.
// Short page, one action per block: header, free, paid, coming soon, final call, footer.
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
  book: svg('<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'),
  download: svg('<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>'),
  up: svg('<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>'),
};

// Brand logos from Simple Icons (CC0 1.0), inlined, one color. Logos stay trademarks of their owners.
const brand = (d) => `<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
const BRAND = {
  discord: brand('M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z'),
  patreon: brand('M22.957 7.21c-.004-3.064-2.391-5.576-5.191-6.482-3.478-1.125-8.064-.962-11.384.604C2.357 3.231 1.093 7.391 1.046 11.54c-.039 3.411.302 12.396 5.369 12.46 3.765.047 4.326-4.804 6.068-7.141 1.24-1.662 2.836-2.132 4.801-2.618 3.376-.836 5.678-3.501 5.673-7.031Z'),
  github: brand('M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'),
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
    nav: ['Free', 'Paid', 'Coming soon'],
    free: ['Free and open source', 'Six projects you can install today.'],
    site: 'Site', standalone: 'Standalone',
    c: { v: 'Keys, locks, doors, seats, trunks, theft and fuel.', i: 'Every GTA V and GTA Online interior and map state in one resource.', m: "Hacking, drilling, safe cracking, fingerprint, keypad and voltage, with the game's own screens.", t: 'Proximity prompts for ox_target: walk up, press E, no more ALT.', d: 'GTA V game data and FiveM essentials for developers, in 14 languages.', im: 'Free item icons for ox_inventory and qb-inventory, 256 px, transparent.' },
    paidH: ['Paid scripts', 'The store is not open yet and nothing is for sale today. Paid scripts will be sold on Tebex, protected by the official Cfx Asset Escrow. The link will be here and on our [Discord](' + DISCORD + ') when it opens.', 'DisDev Mechanic Works', 'Mechanic and vehicle customization suite.', ['Paid', 'Coming soon on Tebex', 'ESX Legacy first'], 'Get notified on Discord'],
    soonH: ['Coming soon', 'Free projects that are on their way.', 'DisDev HUD', 'A clean in-game HUD.', ['Free', 'Coming soon']],
    go: 'View on GitHub', soonCta: 'Follow on Discord',
    final: ['Join the DisDev Discord', 'Get help through a ticket, follow every release and be the first to know when the store opens.', 'Join the Discord'],
    contrib: 'We send fixes back to ESX Legacy: one pull request merged (#1934), twelve open. [See them](https://github.com/esx-framework/esx_core/pulls?q=author%3ASkyrise-Off)',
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
    nav: ['Gratuit', 'Payant', 'Bientôt'],
    free: ['Gratuits et open source', "Six projets à installer dès aujourd'hui."],
    site: 'Site', standalone: 'Autonome',
    c: { v: 'Clés, verrouillage, portières, sièges, coffres, vol et carburant.', i: 'Tous les intérieurs et états de la carte de GTA V et GTA Online dans une ressource.', m: 'Piratage, perçage, coffre-fort, empreinte, digicode et tension, avec les écrans du jeu.', t: "Invites de proximité pour ox_target : on s'approche, on appuie sur E, plus d'ALT.", d: 'Données de GTA V et bases de FiveM pour les développeurs, en 14 langues.', im: "Icônes d'objets gratuites pour ox_inventory et qb-inventory, 256 px, fond transparent." },
    paidH: ['Scripts payants', "La boutique n'est pas encore ouverte et rien n'est en vente aujourd'hui. Les scripts payants seront vendus sur Tebex, protégés par le Cfx Asset Escrow officiel. À l'ouverture, le lien sera ici et sur notre [Discord](" + DISCORD + ').', 'DisDev Mechanic Works', 'Suite de mécanique et de personnalisation de véhicules.', ['Payant', 'Bientôt sur Tebex', "ESX Legacy d'abord"], 'Être prévenu sur Discord'],
    soonH: ['Bientôt', 'Des projets gratuits en route.', 'DisDev HUD', 'Un HUD en jeu propre.', ['Gratuit', 'Bientôt']],
    go: 'Voir sur GitHub', soonCta: 'Suivre sur Discord',
    final: ['Rejoignez le Discord DisDev', "Obtenez de l'aide par ticket, suivez chaque sortie et soyez le premier prévenu à l'ouverture de la boutique.", 'Rejoindre le Discord'],
    contrib: 'Nous renvoyons nos correctifs à ESX Legacy : une pull request fusionnée (#1934), douze ouvertes. [Les voir](https://github.com/esx-framework/esx_core/pulls?q=author%3ASkyrise-Off)',
    support: "Les projets gratuits restent gratuits. [Patreon](" + PATREON + ") est un don, il ne débloque aucun script. Les questions et bugs passent par un ticket sur le [Discord](" + DISCORD + ') ou une issue sur le dépôt concerné.',
    foot: "DisDev est un studio indépendant. Il n'est ni affilié à Rockstar Games, Take-Two Interactive, Cfx.re ou Tebex, ni approuvé ou parrainé par eux. Nos ressources ne contiennent aucun fichier du jeu. Chaque projet a sa propre licence, indiquée sur sa page.",
    theme: 'Passer du thème clair au thème sombre', top: 'Haut de page', menu: 'Sections',
  },
};

const ids = ['free', 'paid', 'soon'];

function build(t) {
  // Whole card opens the repository (stretched link on the name); the small "Site" chip sits above it.
  const card = (repo, cover, name, desc, tags, site) => `<article class="card"><img src="${t.assets}cover-${cover}.webp" alt="" width="1536" height="864" loading="lazy"><div class="body"><h3><a class="stretch" href="${GH}${repo}">${name}</a></h3><p>${esc(desc)}</p><div class="tags">${tags.map((x) => `<span class="tag">${esc(x)}</span>`).join('')}${site ? `<a class="tag site" href="${site}">${t.site}</a>` : ''}</div><span class="go">${BRAND.github}${t.go}</span></div></article>`;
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
:root{--bg:#27262b;--surface:#2f2e35;--surface2:#37363e;--edge:rgba(255,255,255,.09);--edge2:rgba(255,255,255,.24);--text:#e6e1e8;--strong:#fff;--muted:#b8b4c0;--link:#b69cff;--accent:#7c3aed;--accent-soft:rgba(124,58,237,.2);--halo:rgba(124,58,237,.3);--bar:rgba(39,38,43,.86);--bg-rgb:39,38,43;--line-hover:rgba(255,255,255,.08);--line-hover-edge:rgba(255,255,255,.5);color-scheme:dark}
.theme-light{--bg-rgb:255,255,255;--line-hover:rgba(124,58,237,.08);--line-hover-edge:rgba(91,33,182,.55);--bg:#fff;--surface:#fff;--surface2:#f4f4f8;--edge:rgba(0,0,0,.1);--edge2:rgba(0,0,0,.26);--text:#27262b;--strong:#111;--muted:#5c5b66;--link:#5b21b6;--accent-soft:rgba(124,58,237,.1);--halo:rgba(124,58,237,.14);--bar:rgba(255,255,255,.88);color-scheme:light}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scrollbar-width:thin;scrollbar-color:rgba(124,58,237,.5) var(--bg)}
html::-webkit-scrollbar{width:10px;height:10px}
html::-webkit-scrollbar-track{background:var(--bg)}
html::-webkit-scrollbar-thumb{background:rgba(124,58,237,.45);border-radius:999px;border:2px solid var(--bg)}
html::-webkit-scrollbar-thumb:hover{background:rgba(124,58,237,.85)}
.theme-light{scrollbar-color:rgba(109,40,217,.45) var(--bg)}
.theme-light::-webkit-scrollbar-thumb{background:rgba(109,40,217,.4)}
.theme-light::-webkit-scrollbar-thumb:hover{background:rgba(109,40,217,.8)}
body{margin:0;background:var(--bg);color:var(--text);font:17px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--link)}
p a:not(.btn){text-decoration:none}
p a:not(.btn):hover,p a:not(.btn):focus-visible{text-decoration:underline;text-underline-offset:3px}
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
.tools::before{content:"";width:1px;height:16px;margin-right:12px;background:var(--edge2)}
.tools button{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;color:var(--muted);background:transparent;border:0;border-radius:8px;cursor:pointer}
.tools button:hover{background:var(--surface2);color:var(--strong)}
.tools svg{width:18px;height:18px}
/* header */
.hero{position:relative;isolation:isolate;padding:176px 0 96px;min-height:41.67vw;background:radial-gradient(ellipse 70% 60% at 50% 0%,var(--halo),transparent 72%)}
.hero::before{content:"";position:absolute;inset:0 0 auto 0;height:41.67vw;z-index:-2;background-image:url(${t.assets}hero-1x.webp);background-image:image-set(url(${t.assets}hero-1x.webp) 1x,url(${t.assets}hero-2x.webp) 2x);background-size:100% auto;background-position:center top;background-repeat:no-repeat}
.hero::after{content:"";position:absolute;inset:0 0 auto 0;height:41.67vw;z-index:-1;background:linear-gradient(180deg,rgba(var(--bg-rgb),0) 50%,var(--bg) 100%),linear-gradient(rgba(var(--bg-rgb),.3),rgba(var(--bg-rgb),.3))}
/* light theme: the header stays dark, like the dark theme, and fades into the light page */
@media (min-width:641px){
.theme-light .hero::before{height:100%;background-size:cover}
.theme-light .hero::after{height:100%;background:linear-gradient(180deg,rgba(255,255,255,0) 86%,rgba(255,255,255,.45) 93%,#fff 100%),linear-gradient(rgba(11,8,30,.3),rgba(11,8,30,.3))}
.theme-light .hero h1,.theme-light .hero p.lead,.theme-light .hero .proof{color:#fff}
.theme-light .hero p.lead,.theme-light .hero .proof{color:#e6e1e8}
.theme-light .hero .btn.line{color:#fff;border-color:rgba(255,255,255,.45)}
.theme-light .hero .btn.line:hover{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.8)}
}
.hero h1{text-shadow:0 2px 28px rgba(0,0,0,.6);margin:0 0 24px;max-width:14em;font-size:clamp(2.4rem,5vw,3.5rem);font-weight:650;line-height:1.1;letter-spacing:-.03em;color:var(--strong);text-wrap:balance}
.hero p.lead{text-shadow:0 1px 18px rgba(0,0,0,.7);margin:0 0 40px;max-width:36em;color:var(--text);font-size:1.18rem;line-height:1.6}
.hero .proof{text-shadow:0 1px 14px rgba(0,0,0,.7);margin:40px 0 0;color:var(--text);font-size:.92rem}
.btns{display:flex;flex-wrap:wrap;gap:12px}
.btn{display:inline-flex;align-items:center;gap:10px;padding:12px 24px;border-radius:8px;background:var(--accent);color:#fff;text-decoration:none;font-weight:600;border:1px solid transparent;transition:background-color .15s,border-color .15s,box-shadow .15s}
.btn .ico{width:18px;height:18px}
.btn:hover{background:#8b5cf6;box-shadow:0 6px 20px rgba(124,58,237,.35)}
.hero .btn:not(.line){padding:16px 32px;font-size:1.05rem;box-shadow:0 8px 28px rgba(124,58,237,.35)}
.btn.line{background:transparent;color:var(--strong);border-color:var(--edge2)}
.btn.line:hover{background:var(--line-hover);border-color:var(--line-hover-edge);box-shadow:none}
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
.go{display:inline-flex;align-items:center;gap:8px;margin-top:20px;color:var(--link);font-weight:600;font-size:.93rem}
.go::after{content:" →"}
.card:hover .go{text-decoration:underline;text-underline-offset:3px}
.band{margin-top:128px;padding:72px 40px;text-align:center;border:1px solid var(--edge);border-radius:20px;background:radial-gradient(ellipse 60% 90% at 50% 0%,var(--halo),transparent 75%),var(--surface)}
.band h2{margin:0 0 16px}
.band p{max-width:34em;margin:0 auto 32px;color:var(--muted)}
.band .btn{padding:16px 32px;font-size:1.05rem}
/* footer */
footer{margin-top:128px;border-top:1px solid var(--edge);padding:48px 0 56px;color:var(--muted);font-size:.9rem}
footer nav{display:flex;flex-wrap:wrap;gap:12px 28px;margin:0 0 24px}
footer nav a{display:inline-flex;align-items:center;gap:8px;color:var(--text);text-decoration:none}
footer nav a .ico{width:18px;height:18px;color:var(--muted)}
footer nav a:hover .ico{color:var(--accent)}
footer nav a:hover{color:var(--strong);text-decoration:underline}
footer p{margin:0 0 12px;max-width:52em}
.to-top{position:fixed;right:18px;bottom:18px;width:44px;height:44px;border-radius:50%;border:1px solid var(--edge2);background:var(--surface);color:var(--strong);cursor:pointer;display:none;align-items:center;justify-content:center;padding:0}
.to-top.on{display:flex}
.to-top svg{width:18px;height:18px}
a:focus-visible,button:focus-visible{outline:2px solid var(--link);outline-offset:2px}
@media (max-width:1024px){.grid.three{grid-template-columns:repeat(2,1fr)}.links a{display:none}.tools::before{display:none}}
@media (max-width:640px){.theme-light .hero h1,.theme-light .hero p.lead,.theme-light .hero .proof{text-shadow:none}body{font-size:16px}.wrap{padding:0 20px}.hero{min-height:0;padding:calc(64px + 41.67vw + 12px) 0 56px}.hero::before{inset:64px 0 auto 0;height:auto;aspect-ratio:12/5;background-size:100% 100%}.hero::after{inset:64px 0 auto 0;height:auto;aspect-ratio:12/5;background:linear-gradient(180deg,rgba(var(--bg-rgb),.25) 0%,rgba(var(--bg-rgb),0) 35%,var(--bg) 100%)}.hero p.lead{font-size:1.06rem}main section{padding-top:72px}.grid.three,.grid.two{grid-template-columns:1fr}.btn{width:100%;justify-content:center}.band{margin-top:88px;padding:48px 24px}footer{margin-top:72px}}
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
<h1>${esc(t.tag)}</h1><p class="lead">${esc(t.sub)}</p><div class="btns"><a class="btn" href="${DISCORD}">${BRAND.discord}${t.cta[0]}</a><a class="btn line" href="#free">${ICON.download}${t.cta[1]}</a></div><p class="proof">${esc(t.proof)}</p>
</div></div>
<main class="wrap">
<section id="free"><h2>${t.free[0]}</h2><p class="sub">${esc(t.free[1])}</p><div class="grid three">${card('disdev-vehicles', 'vehicles', 'DisDev Vehicles', t.c.v, ['MIT', 'ESX', 'QBCore', 'Qbox'])}${card('disdev-ipl', 'ipl', 'DisDev IPL', t.c.i, ['MIT', t.standalone], PAGES + 'disdev-ipl/')}${card('disdev-gta5-minigames', 'minigames', 'DisDev GTA5 Minigames', t.c.m, ['MIT', t.standalone])}${card('disdev-ox-target', 'target', 'DisDev ox_target', t.c.t, ['MIT', 'ox_target'])}${card('disdev-gta-docs', 'docs', 'DisDev GTA Docs', t.c.d, ['CC0'], DOCS_SITE)}${card('disdev-item-images', 'item-images', 'DisDev Item Images', t.c.im, ['CC0'], PAGES + 'disdev-item-images/')}</div></section>
<section id="paid"><h2>${t.paidH[0]}</h2><p class="sub">${md(t.paidH[1])}</p><div class="item"><h3>${t.paidH[2]}</h3><p>${esc(t.paidH[3])}</p><div class="tags">${t.paidH[4].map((x, k) => `<span class="tag ${k ? 'status' : 'paid'}">${x}</span>`).join('')}</div></div><p class="cta"><a class="btn" href="${DISCORD}">${BRAND.discord}${t.paidH[5]}</a></p></section>
<section id="soon"><h2>${t.soonH[0]}</h2><p class="sub">${esc(t.soonH[1])}</p><div class="item"><h3>${t.soonH[2]}</h3><p>${esc(t.soonH[3])}</p><div class="tags">${t.soonH[4].map((x, k) => `<span class="tag ${k ? 'status' : ''}">${x}</span>`).join('')}</div></div><p class="cta"><a class="btn line" href="${DISCORD}">${BRAND.discord}${t.soonCta}</a></p></section>
<div class="band"><h2>${t.final[0]}</h2><p>${esc(t.final[1])}</p><a class="btn" href="${DISCORD}">${BRAND.discord}${t.final[2]}</a></div>
</main>
<footer><div class="wrap">
<nav aria-label="Links"><a href="${DISCORD}" aria-label="Discord">${BRAND.discord}Discord</a><a href="${PATREON}" aria-label="Patreon">${BRAND.patreon}Patreon</a><a href="${GH}DisDev-Studio" aria-label="GitHub">${BRAND.github}GitHub</a><a href="${DOCS_SITE}" aria-label="GTA Docs">${ICON.book}GTA Docs</a></nav>
<p>${md(t.contrib)}</p>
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
