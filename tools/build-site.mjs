// Builds docs/index.html (English) and docs/fr/index.html (French): the GitHub Pages site of DisDev Studio.
// Same look as the DisDev IPL and GTA Docs sites: dark by default, violet accent, system font, shared theme key.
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
  simple: svg('<path d="M14 4.1 12 6"/><path d="m5.1 8-2.9-.8"/><path d="m6 12-1.9 2"/><path d="M7.2 2.2 8 5.1"/><path d="M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z"/>'),
  fast: svg('<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>'),
  secure: svg('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>'),
  ready: svg('<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>'),
  wrench: svg('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'),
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
    nav: ['Why DisDev', 'Resources', 'Free scripts', 'Paid', 'Roadmap', 'Support'],
    intro: 'DisDev is an independent studio. We build FiveM scripts with one design language, one set of rules and one ecosystem, so each script works on its own and fits with the others. We start on ESX Legacy, then port to QBCore and Qbox, and we publish the tools we need as free and open source projects.',
    std: ['Why DisDev', 'Four commitments, each with something you can check.', [['secure', 'Reviewed before release', 'Every script goes through a security review and a performance review before it ships. The server never trusts the client.', 'Proof: review gates in our release process'], ['fast', 'Light on your server', 'We target 0.00 ms on the client at idle and review every loop and thread.', 'Proof: resmon target in every script spec'], ['simple', 'Set up in game', 'Settings live in an in-game panel with a start-up assistant. Nothing to edit in files.', 'Proof: how every new script is built'], ['ready', 'Open and supported', 'Free scripts are open source under MIT or CC0. Documentation comes in 14 languages. Support runs through tickets on Discord.', 'Proof: public repositories below']]],
    res: ['Documentation and resources', 'Data and files to build your own scripts, free to use.'],
    free: ['Free and open source', 'Ready-to-use scripts for your server.'],
    site: 'Site', free_tag: 'Free', standalone: 'Standalone',
    ver: 'Also open: [disdev-versions](' + GH + 'disdev-versions), the list of latest script versions that our scripts read to tell you about updates (read-only, no data is sent).',
    paid: ['Paid scripts', 'Our paid scripts will be sold on Tebex, protected by the official Cfx Asset Escrow, for ESX Legacy first, then QBCore and Qbox.', 'The store is not open yet and nothing is for sale today. When it opens, the link will be here and on our [Discord](' + DISCORD + ').', 'Store not open yet'],
    road: ['Roadmap', 'What is coming, without dates. The live list is the roadmap channel on our [Discord](' + DISCORD + ').'],
    soon: [['DisDev Mechanic Works', 'Mechanic and vehicle customization suite.', 'Paid', 'Coming soon'], ['DisDev HUD', 'A clean in-game HUD.', 'Free', 'Coming soon']],
    devH: 'In development',
    dev: [['DisDev Core', 'Free'], ['Jewelry Heist', ''], ['Gangs', ''], ['Convoy Heist', ''], ['Tablet and mail', ''], ['Police tablet', ''], ['Banking', ''], ['Business tools', '']],
    devTag: 'In development',
    sup: ['Support the studio', 'The free projects stay free. You can support us on Patreon: it is a donation and does not unlock any script. Questions and bug reports go through a ticket on the [Discord](' + DISCORD + ') or an issue on the repository concerned.'],
    c: { d: 'GTA V game data and FiveM essentials for developers, in 14 languages.', im: 'Free item icons for ox_inventory and qb-inventory, 256 px, transparent.', v: 'Keys, locks, doors, seats, trunks, theft and fuel.', i: 'Every GTA V and GTA Online interior and map state in one resource.', m: "Hacking, drilling, safe cracking, fingerprint, keypad and voltage, with the game's own screens.", t: 'Proximity prompts for ox_target: walk up, press E, no more ALT.' },
    lic: 'Each project has its own license, shown on its page.',
    foot: 'DisDev is an independent studio. It is not affiliated with, endorsed by or sponsored by Rockstar Games, Take-Two Interactive, Cfx.re or Tebex. Our resources ship no file of the game.',
    contrib: ['Open source contributions', 'We send fixes back to ESX Legacy. One of our pull requests is merged: a fix for teleport coordinates that crashed the client (#1934). Twelve more are open and waiting for review (#1935 to #1946).', 'See our pull requests'],
    paidCta: 'Get notified on Discord',
    theme: 'Switch between light and dark theme', top: 'Back to top', menu: 'Sections',
    eb: { feat: 'Featured', std: 'Why DisDev', contrib: 'Upstream', res: 'For developers', free: 'Open source', paid: 'Tebex', road: "What's next", sup: 'Community' },
    stats: [['6', 'free open source projects'], ['14', 'languages in GTA Docs'], ['3', 'frameworks: ESX, QBCore, Qbox'], ['MIT · CC0', 'open licenses']],
    feat: ['DisDev Mechanic Works', 'A mechanic and vehicle customization suite for roleplay servers.', 'Paid', 'Coming soon'],
    cols: ['Projects', 'Community', 'Legal'], rm: 'Roadmap on Discord',
  },
  fr: {
    lang: 'fr', dir: 'fr/', other: ['English', '../'], assets: '../assets/',
    title: 'DisDev Studio',
    desc: "Des scripts FiveM qui marchent dès le jour de l'installation. Projets gratuits et open source, et scripts payants bientôt sur Tebex.",
    tag: "Des scripts FiveM qui marchent dès le jour de l'installation.",
    sub: 'Légers pour votre serveur, audités pour la sécurité et finis au niveau premium. Nos scripts gratuits sont open source dès aujourd\'hui. Nos scripts payants arrivent sur Tebex.',
    proof: '6 projets gratuits et open source · documentation en 14 langues · contributions à ESX Legacy',
    cta: ['Rejoindre le Discord', 'Essayer les scripts gratuits'],
    nav: ['Pourquoi DisDev', 'Ressources', 'Scripts gratuits', 'Payants', 'Feuille de route', 'Soutien'],
    intro: "DisDev est un studio indépendant. Nous fabriquons des scripts FiveM avec un seul langage visuel, un seul jeu de règles et un seul écosystème : chaque script marche seul et s'accorde avec les autres. Nous commençons sur ESX Legacy, puis portons vers QBCore et Qbox, et nous publions nos outils en projets gratuits et open source.",
    std: ['Pourquoi DisDev', 'Quatre engagements, chacun avec de quoi le vérifier.', [['secure', 'Audité avant la sortie', "Chaque script passe une revue de sécurité et une revue de performance avant de sortir. Le serveur ne fait jamais confiance au client.", 'Preuve : étapes de revue de notre processus de sortie'], ['fast', 'Léger pour votre serveur', "Nous visons 0,00 ms côté client au repos et relisons chaque boucle et chaque thread.", 'Preuve : objectif resmon dans chaque spécification'], ['simple', 'Réglé en jeu', "Les réglages sont dans un panneau en jeu, avec un assistant de démarrage. Aucun fichier à modifier.", 'Preuve : la façon dont chaque nouveau script est construit'], ['ready', 'Ouvert et suivi', "Les scripts gratuits sont open source sous licence MIT ou CC0. La documentation existe en 14 langues. Le support passe par des tickets sur Discord.", 'Preuve : les dépôts publics ci-dessous']]],
    res: ['Documentation et ressources', "Des données et des fichiers pour construire vos propres scripts, libres d'usage."],
    free: ['Gratuits et open source', "Des scripts prêts à l'emploi pour votre serveur."],
    site: 'Site', free_tag: 'Gratuit', standalone: 'Autonome',
    ver: 'Aussi ouvert : [disdev-versions](' + GH + "disdev-versions), la liste des dernières versions de nos scripts, lue par nos scripts pour vous prévenir d'une mise à jour (lecture seule, aucune donnée envoyée).",
    paid: ['Scripts payants', "Nos scripts payants seront vendus sur Tebex, protégés par le Cfx Asset Escrow officiel, pour ESX Legacy d'abord, puis QBCore et Qbox.", "La boutique n'est pas encore ouverte et rien n'est en vente aujourd'hui. À l'ouverture, le lien sera ici et sur notre [Discord](" + DISCORD + ').', 'Boutique pas encore ouverte'],
    road: ['Feuille de route', 'Ce qui arrive, sans date. La liste à jour est le salon roadmap de notre [Discord](' + DISCORD + ').'],
    soon: [['DisDev Mechanic Works', 'Suite de mécanique et de personnalisation de véhicules.', 'Payant', 'Bientôt'], ['DisDev HUD', 'Un HUD en jeu propre.', 'Gratuit', 'Bientôt']],
    devH: 'En développement',
    dev: [['DisDev Core', 'Gratuit'], ['Jewelry Heist', ''], ['Gangs', ''], ['Convoy Heist', ''], ['Tablette et messagerie', ''], ['Tablette de police', ''], ['Banque', ''], ["Outils d'entreprise", '']],
    devTag: 'En développement',
    sup: ['Soutenir le studio', "Les projets gratuits restent gratuits. Vous pouvez nous soutenir sur Patreon : c'est un don, il ne débloque aucun script. Les questions et bugs passent par un ticket sur le [Discord](" + DISCORD + ') ou une issue sur le dépôt concerné.'],
    c: { d: 'Données de GTA V et bases de FiveM pour les développeurs, en 14 langues.', im: "Icônes d'objets gratuites pour ox_inventory et qb-inventory, 256 px, fond transparent.", v: 'Clés, verrouillage, portières, sièges, coffres, vol et carburant.', i: 'Tous les intérieurs et états de la carte de GTA V et GTA Online dans une ressource.', m: 'Piratage, perçage, coffre-fort, empreinte, digicode et tension, avec les écrans du jeu.', t: "Invites de proximité pour ox_target : on s'approche, on appuie sur E, plus d'ALT." },
    lic: 'Chaque projet a sa propre licence, indiquée sur sa page.',
    foot: "DisDev est un studio indépendant. Il n'est ni affilié à Rockstar Games, Take-Two Interactive, Cfx.re ou Tebex, ni approuvé ou parrainé par eux. Nos ressources ne contiennent aucun fichier du jeu.",
    contrib: ['Contributions open source', "Nous renvoyons nos correctifs à ESX Legacy. Une de nos pull requests est fusionnée : un correctif des coordonnées de téléportation qui faisait planter le client (#1934). Douze autres sont ouvertes et attendent une relecture (#1935 à #1946).", 'Voir nos pull requests'],
    paidCta: 'Être prévenu sur Discord',
    theme: 'Passer du thème clair au thème sombre', top: 'Haut de page', menu: 'Sections',
    eb: { feat: 'À la une', std: 'Pourquoi DisDev', contrib: 'En amont', res: 'Pour les développeurs', free: 'Open source', paid: 'Tebex', road: 'À venir', sup: 'Communauté' },
    stats: [['6', 'projets gratuits et open source'], ['14', 'langues dans GTA Docs'], ['3', 'frameworks : ESX, QBCore, Qbox'], ['MIT · CC0', 'licences ouvertes']],
    feat: ['DisDev Mechanic Works', 'Une suite de mécanique et de personnalisation de véhicules pour serveurs roleplay.', 'Payant', 'Bientôt'],
    cols: ['Projets', 'Communauté', 'Mentions légales'], rm: 'Feuille de route sur Discord',
  },
};

const ids = ['why', 'resources', 'free', 'paid', 'roadmap', 'support'];

function build(t) {
  // Whole card opens the repository (stretched link on the name); the small "Site" chip sits above it.
  const card = (repo, cover, name, desc, tags, site) => `<article class="card"><img src="${t.assets}cover-${cover}.webp" alt="" width="1536" height="864" loading="lazy"><div class="body"><h3><a class="stretch" href="${GH}${repo}">${name}</a></h3><p>${esc(desc)}</p><div class="tags">${tags.map((x) => `<span class="tag${x[1] ? ' ' + x[1] : ''}">${esc(x[0])}</span>`).join('')}${site ? `<a class="tag site" href="${site}">${t.site}</a>` : ''}</div></div></article>`;
  const free = [t.free_tag, 'on'], cc0 = ['CC0', ''], mit = ['MIT', ''];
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
:root{--bg:#27262b;--surface:#23252f;--surface2:#292c38;--edge:rgba(255,255,255,.08);--edge2:rgba(255,255,255,.22);--text:#e6e1e8;--strong:#fff;--muted:#b8b4c0;--link:#b69cff;--accent:#7c3aed;--accent-soft:rgba(124,58,237,.18);--hero:linear-gradient(135deg,#0b0620 0%,#24104f 55%,#3b1a86 100%);color-scheme:dark}
.theme-light{--bg:#fff;--surface:#fff;--surface2:#f6f6fa;--edge:rgba(0,0,0,.1);--edge2:rgba(0,0,0,.22);--text:#27262b;--strong:#111;--muted:#5c5b66;--link:#5b21b6;--accent-soft:rgba(124,58,237,.1);color-scheme:light}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}
a{color:var(--link)}
.wrap{max-width:1100px;margin:0 auto;padding:0 24px}
.ico{display:block;flex:none}
/* top bar */
.bar{position:fixed;top:0;left:0;right:0;z-index:10;height:56px;background:rgba(20,14,40,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid rgba(255,255,255,.1)}
.theme-light .bar{background:rgba(255,255,255,.86);border-bottom-color:rgba(0,0,0,.1)}
.bar .wrap{display:flex;align-items:center;gap:20px;height:56px}
.brand{display:flex;align-items:center;gap:10px;color:#fff;font-weight:700;text-decoration:none;white-space:nowrap}
.theme-light .brand{color:#111}
.brand img{width:28px;height:28px}
.links{display:flex;align-items:center;gap:22px;margin-left:auto}
.links a{color:#d6cfe6;text-decoration:none;font-size:.92rem}
.theme-light .links a{color:#4b4a55}
.links a:hover{color:#fff}
.theme-light .links a:hover{color:#111}
.tools{display:flex;align-items:center;gap:6px;margin-left:6px;padding-left:18px;border-left:1px solid rgba(255,255,255,.18)}
.theme-light .tools{border-left-color:rgba(0,0,0,.18)}
.tools .lang{font-size:.85rem;color:#d6cfe6;text-decoration:none;padding:0 8px}
.tools .lang:hover{color:#fff}
.theme-light .tools .lang{color:#4b4a55}
.theme-light .tools .lang:hover{color:#111}
.tools button{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;color:#d6cfe6;background:transparent;border:0;border-radius:6px;cursor:pointer}
.tools button:hover{background:rgba(255,255,255,.1);color:#fff}
.theme-light .tools button{color:#4b4a55}
.theme-light .tools button:hover{background:rgba(0,0,0,.06);color:#111}
.tools svg{width:18px;height:18px}
/* hero */
.hero{position:relative;isolation:isolate;display:flex;align-items:center;min-height:70vh;background:var(--hero);color:#fff;padding:110px 0 150px;border-bottom:1px solid var(--edge);overflow:hidden}
.hero::before{content:"";position:absolute;inset:0;z-index:-2;background-image:url(${t.assets}hero-1x.webp);background-image:image-set(url(${t.assets}hero-1x.webp) 1x,url(${t.assets}hero-2x.webp) 2x);background-size:100% auto;background-position:bottom center;background-repeat:no-repeat}
.hero::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(11,6,32,.92) 0%,rgba(11,6,32,.78) 45%,rgba(30,12,80,.25) 100%),linear-gradient(90deg,rgba(11,6,32,.7) 0%,rgba(11,6,32,0) 70%)}
.hero .wrap{width:100%}
.hero .wrap{display:grid;grid-template-columns:1.25fr .75fr;align-items:center;gap:40px}
.hero h1{margin:0 0 18px;max-width:14em;font-size:clamp(2.2rem,4.6vw,3.4rem);line-height:1.05;letter-spacing:-.03em}
.hero p.lead{margin:0 0 32px;max-width:34em;color:#e4def2;font-size:1.2rem;line-height:1.55}
.hero .kicker{margin:0 0 14px;color:#c9b6ff;font-size:.8rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
.hero .proof{margin:28px 0 0;color:#c8c0da;font-size:.88rem}
.hero img{width:100%;height:auto;max-width:340px;justify-self:center;filter:drop-shadow(0 18px 40px rgba(124,58,237,.45))}
.btns{display:flex;flex-wrap:wrap;gap:12px}
.btn{display:inline-flex;align-items:center;padding:11px 22px;border-radius:8px;background:var(--accent);color:#fff;text-decoration:none;font-weight:600;border:1px solid transparent}
.btn:hover{filter:brightness(1.12)}
.btn.alt{background:transparent;border-color:rgba(255,255,255,.35)}
.btn.alt:hover{background:rgba(255,255,255,.1)}
.btn.alt-line{background:transparent;color:var(--strong);border-color:var(--edge2)}
.btn.alt-line:hover{background:var(--surface2)}
/* sections */
.stats{border-bottom:1px solid var(--edge);background:var(--surface)}
.stats .wrap{display:grid;grid-template-columns:repeat(4,1fr)}
.stat{padding:26px 20px;border-left:1px solid var(--edge)}
.stat:first-child{border-left:0;padding-left:0}
.stat b{display:block;font-size:2rem;line-height:1.1;letter-spacing:-.02em;color:var(--strong)}
.stat span{display:block;margin-top:4px;color:var(--muted);font-size:.88rem}
.intro{max-width:46em;margin:72px auto 0;text-align:center;font-size:1.12rem;line-height:1.7;color:var(--muted)}
.eyebrow{margin:0 0 10px;color:var(--link);font-size:.75rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
.feature{display:grid;grid-template-columns:1.1fr .9fr;gap:36px;align-items:center;background:linear-gradient(135deg,var(--surface),var(--surface2));border:1px solid var(--edge);border-radius:16px;padding:40px;box-shadow:0 1px 2px rgba(0,0,0,.2),0 12px 32px rgba(0,0,0,.18)}
.feature h3{margin:0 0 10px;font-size:1.7rem;letter-spacing:-.02em;color:var(--strong)}
.feature p{margin:0 0 18px;color:var(--muted);max-width:34em}
.feature .tags{margin-top:0}
.feature .mark{justify-self:center;width:100%;max-width:220px;color:var(--accent);opacity:.9}
.feature .mark svg{width:100%;height:auto}
main>section{padding-top:80px;margin-top:80px;border-top:1px solid var(--edge);scroll-margin-top:30px}
main>section.first{border-top:0;margin-top:0;padding-top:64px}
h2{margin:0 0 10px;font-size:clamp(1.7rem,3vw,2.3rem);line-height:1.15;letter-spacing:-.025em;color:var(--strong)}
.sub{margin:0 0 32px;max-width:40em;color:var(--muted);font-size:1.06rem;line-height:1.65}
.grid{display:grid;gap:20px}
.grid.two{grid-template-columns:repeat(2,1fr)}
.grid.four{grid-template-columns:repeat(4,1fr)}
.std{background:var(--surface);border:1px solid var(--edge);border-radius:12px;padding:24px;box-shadow:0 1px 2px rgba(0,0,0,.18)}
.std .ico{width:28px;height:28px;color:var(--accent);margin-bottom:14px}
.theme-light .std .ico{color:#6d28d9}
.std h3{margin:0 0 6px;font-size:1.05rem;color:var(--strong)}
.std p{margin:0;font-size:.92rem;color:var(--muted)}
.std p.proofline{margin-top:14px;padding-top:12px;border-top:1px solid var(--edge);font-size:.8rem;color:var(--link)}
/* cards */
.card{position:relative;display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--edge);border-radius:12px;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.18);transition:transform .2s,border-color .2s,box-shadow .2s}
.card:hover{transform:translateY(-2px);border-color:rgba(124,58,237,.55);box-shadow:0 8px 24px rgba(0,0,0,.22)}
.card img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}
.card .body{display:flex;flex-direction:column;flex:1;padding:16px 18px 18px}
.card h3{margin:0 0 6px;font-size:1.15rem}
.card h3 a{color:var(--strong);text-decoration:none}
.card .stretch::after{content:"";position:absolute;inset:0;z-index:1}
.card p{margin:0 0 14px;color:var(--muted);font-size:.93rem}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto}
.tag{display:inline-block;padding:2px 10px;border-radius:999px;font-size:.75rem;line-height:1.6;color:var(--muted);background:var(--surface2);border:1px solid var(--edge);text-decoration:none;white-space:nowrap}
.tag.on{color:#fff;background:#1f9d55;border-color:transparent}
.tag.paid{color:#fff;background:var(--accent);border-color:transparent}
.tag.status{color:var(--link);background:var(--accent-soft);border-color:transparent}
.tag.site{position:relative;z-index:2;margin-left:auto;color:var(--link)}
.tag.site:hover{border-color:var(--accent)}
.note{margin:22px 0 0;color:var(--muted);font-size:.93rem}
/* paid and roadmap */
.panel{display:flex;gap:16px;align-items:flex-start;justify-content:space-between;background:var(--surface);border:1px solid var(--edge);border-radius:14px;padding:22px 24px}
.panel p{margin:0 0 6px;color:var(--muted)}
.panel p:last-child{margin:0}
.item{background:var(--surface);border:1px solid var(--edge);border-radius:14px;padding:20px 22px}
.item h3{margin:0 0 4px;font-size:1.1rem;color:var(--strong)}
.item p{margin:0 0 14px;color:var(--muted);font-size:.93rem}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:22px}
.chip{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:var(--surface);border:1px solid var(--edge);color:var(--text);font-size:.9rem}
.sub2{margin:34px 0 0;font-size:1.05rem;color:var(--strong)}
.support{display:flex;gap:24px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:var(--surface);border:1px solid var(--edge);border-radius:14px;padding:26px 28px}
.support p{margin:0;max-width:680px;color:var(--muted)}
/* footer */
footer{margin-top:104px;border-top:1px solid var(--edge);padding:56px 0 48px;color:var(--muted);font-size:.9rem}
footer .wrap{display:grid;grid-template-columns:1.1fr 1fr 1.5fr;gap:48px}
footer h4{margin:0 0 14px;color:var(--strong);font-size:.78rem;letter-spacing:.12em;text-transform:uppercase}
footer ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
footer a{color:var(--muted);text-decoration:none}
footer a:hover{color:var(--strong)}
.legal{margin:20px 0 0;padding-top:16px;border-top:1px solid var(--edge);font-size:.8rem}
footer p{margin:0 0 8px}
.to-top{position:fixed;right:18px;bottom:18px;width:42px;height:42px;border-radius:50%;border:1px solid var(--edge2);background:var(--surface);color:var(--strong);cursor:pointer;display:none;align-items:center;justify-content:center;padding:0}
.to-top.on{display:flex}
.to-top svg{width:18px;height:18px}
a:focus-visible,button:focus-visible{outline:2px solid var(--link);outline-offset:2px}
@media (max-width:1024px){.grid.four{grid-template-columns:repeat(2,1fr)}.feature{grid-template-columns:1fr}.feature .mark{display:none}footer .wrap{grid-template-columns:1fr 1fr}.links a{display:none}.tools{border-left:0;padding-left:0}.hero h1{font-size:2.6rem}}
@media (max-width:760px){.stats .wrap{grid-template-columns:1fr 1fr}.stat:nth-child(3){border-left:0;padding-left:0}.stat{padding:18px 14px}.stat b{font-size:1.6rem}.feature{padding:24px}.hero{min-height:70vh;padding:96px 0 120px}.hero .wrap{grid-template-columns:1fr}.hero img{max-width:104px;order:-1;justify-self:start}.hero h1{font-size:2.1rem}.grid.two,.grid.four{grid-template-columns:1fr}h2{font-size:1.6rem}section{padding-top:52px}footer .wrap{grid-template-columns:1fr;gap:28px}.panel{flex-direction:column}.wrap{padding:0 18px}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.card{transition:none}.card:hover{transform:none}}
</style>
</head>
<body>
<header class="bar"><div class="wrap">
<a class="brand" href="#top"><img src="${t.assets}favicon-32.png" alt="" width="28" height="28">DisDev Studio</a>
<nav class="links" aria-label="${t.menu}">${nav}</nav>
<div class="tools"><a class="lang" href="${t.other[1]}" hreflang="${t.lang === 'en' ? 'fr' : 'en'}">${t.other[0]}</a><button type="button" id="theme" aria-label="${t.theme}" title="${t.theme}">${ICON.sun}</button></div>
</div></header>
<section class="hero" id="top"><div class="wrap">
<div><p class="kicker">DisDev Studio</p><h1>${esc(t.tag)}</h1><p class="lead">${esc(t.sub)}</p><div class="btns"><a class="btn" href="${DISCORD}">${t.cta[0]}</a><a class="btn alt" href="#free">${t.cta[1]}</a></div><p class="proof">${esc(t.proof)}</p></div>
<img src="${t.assets}logo.png" alt="" width="420" height="420">
</div></section>
<div class="stats"><div class="wrap">${t.stats.map((x) => `<div class="stat"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div></div>
<main class="wrap">
<p class="intro">${esc(t.intro)}</p>
<section class="first" id="featured"><p class="eyebrow">${t.eb.feat}</p><div class="feature"><div><h3>${t.feat[0]}</h3><p>${esc(t.feat[1])}</p><div class="tags"><span class="tag paid">${t.feat[2]}</span><span class="tag status">${t.feat[3]}</span></div></div><div class="mark">${ICON.wrench}</div></div></section>
<section id="why"><p class="eyebrow">${t.eb.std}</p><h2>${t.std[0]}</h2><p class="sub">${esc(t.std[1])}</p><div class="grid four">${t.std[2].map((s) => `<div class="std">${ICON[s[0]]}<h3>${s[1]}</h3><p>${esc(s[2])}</p><p class="proofline">${esc(s[3])}</p></div>`).join('')}</div></section>
<section id="resources"><p class="eyebrow">${t.eb.res}</p><h2>${t.res[0]}</h2><p class="sub">${esc(t.res[1])}</p><div class="grid two">${card('disdev-gta-docs', 'docs', 'DisDev GTA Docs', t.c.d, [free, cc0], DOCS_SITE)}${card('disdev-item-images', 'item-images', 'DisDev Item Images', t.c.im, [free, cc0], PAGES + 'disdev-item-images/')}</div><p class="note">${md(t.ver)}</p></section>
<section id="free"><p class="eyebrow">${t.eb.free}</p><h2>${t.free[0]}</h2><p class="sub">${esc(t.free[1])}</p><div class="grid two">${card('disdev-vehicles', 'vehicles', 'DisDev Vehicles', t.c.v, [free, mit, ['ESX', ''], ['QBCore', ''], ['Qbox', '']])}${card('disdev-ipl', 'ipl', 'DisDev IPL', t.c.i, [free, mit, [t.standalone, '']], PAGES + 'disdev-ipl/')}${card('disdev-gta5-minigames', 'minigames', 'DisDev GTA5 Minigames', t.c.m, [free, mit, [t.standalone, '']])}${card('disdev-ox-target', 'target', 'DisDev ox_target', t.c.t, [free, mit, ['ox_target', '']])}</div></section>
<section id="paid"><p class="eyebrow">${t.eb.paid}</p><h2>${t.paid[0]}</h2><p class="sub">${esc(t.paid[1])}</p><div class="panel"><p>${md(t.paid[2])}</p><span class="tag status">${t.paid[3]}</span></div><p style="margin:20px 0 0"><a class="btn" href="${DISCORD}">${t.paidCta}</a></p></section>
<section id="roadmap"><p class="eyebrow">${t.eb.road}</p><h2>${t.road[0]}</h2><p class="sub">${md(t.road[1])}</p><div class="grid two">${t.soon.map((s) => `<div class="item"><h3>${s[0]}</h3><p>${esc(s[1])}</p><div class="tags"><span class="tag ${s[2] === 'Free' || s[2] === 'Gratuit' ? 'on' : 'paid'}">${s[2]}</span><span class="tag status">${s[3]}</span></div></div>`).join('')}</div>
<h3 class="sub2">${t.devH}</h3><div class="chips">${t.dev.map((d) => `<span class="chip">${d[0]}${d[1] ? `<span class="tag on">${d[1]}</span>` : ''}</span>`).join('')}</div></section>
<section id="contributions"><p class="eyebrow">${t.eb.contrib}</p><h2>${t.contrib[0]}</h2><p class="sub">${esc(t.contrib[1])}</p><p><a class="btn alt-line" href="https://github.com/esx-framework/esx_core/pulls?q=author%3ASkyrise-Off">${t.contrib[2]}</a></p></section>
<section id="support"><div class="support"><div><p class="eyebrow">${t.eb.sup}</p><h2>${t.sup[0]}</h2><p>${md(t.sup[1])}</p></div><a class="btn" href="${PATREON}">Patreon</a></div></section>
</main>
<footer><div class="wrap">
<div><h4>${t.cols[0]}</h4><ul><li><a href="${GH}disdev-vehicles">DisDev Vehicles</a></li><li><a href="${GH}disdev-ipl">DisDev IPL</a></li><li><a href="${GH}disdev-gta5-minigames">DisDev GTA5 Minigames</a></li><li><a href="${GH}disdev-ox-target">DisDev ox_target</a></li><li><a href="${GH}disdev-gta-docs">DisDev GTA Docs</a></li><li><a href="${GH}disdev-item-images">DisDev Item Images</a></li></ul></div>
<div><h4>${t.cols[1]}</h4><ul><li><a href="${DISCORD}">Discord</a></li><li><a href="${PATREON}">Patreon</a></li><li><a href="${GH}DisDev-Studio">GitHub</a></li><li><a href="${DOCS_SITE}">GTA Docs</a></li></ul></div>
<div><h4>${t.cols[2]}</h4><p>${esc(t.lic)}</p><p>${esc(t.foot)}</p></div>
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
