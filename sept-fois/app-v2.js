// Sept Fois 2 : tous les écrans. La version 1 (app.js) ne sert plus qu'aux téléphones qui n'ont pas fini leur mise à jour, et aux essais.
import { IDEES, GROUPES, DU_JOUR, VERSETS, TENUES, TEINTS, CHEVEUX } from "./donnees.js";
import { accorder, aDroit, DISTINCTIONS, lieuChoisi, ORIGINE, prochain, tenuePortee } from "./acquis.js";
import { COLLECTION, PAR_ID, EQUIPEMENTS, LIEUX } from "./collections.js";
import { medaille, radar } from "./dessins.js";
import { SOUS_TITRE, EXEMPLES, OBSTACLES, CONSIGNE_V2, domainePropose, PAROLES } from "./donnees-v2.js";
import * as R from "./regles.js";
import * as C from "./cycles.js";
import * as S from "./stockage-v2.js";
import { proche, vide } from "./migration.js";
import { VISUELS, visuel, simple } from "./visuels.js";
import { lireListe, MAX_LISTE } from "./liste.js";
import { peindre } from "./personnage.js";
import { carillon, sonner } from "./son.js";
import { possible, toucher } from "./tact.js";

const page = document.getElementById("page"), onglets = document.getElementById("onglets"), boite = document.getElementById("boite"), message = document.getElementById("message");
const sur = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), typo = h => h.replace(/ ([;:?!»])/g, "\u202f$1").replace(/« /g, "«\u202f");
const s = (n, mot) => `${n} ${mot.split(" ").map(m => m + (n > 1 ? "s" : "")).join(" ")}`;
const aujourdhui = () => R.cleJour(new Date()), jourVu = () => (hier ? R.decaler(aujourdhui(), -1) : aujourdhui());
const premier = t => t.replace(/\b1 /, "1er "), dateLongue = j => premier(R.dateDe(j).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }));
const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"], LETTRES = ["L", "M", "M", "J", "V", "S", "D"];
const dessin = (x, c = "") => `<svg class="icone ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${x}"/></svg>`;
const I = { journee: dessin("M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"), plume: dessin("M5 19l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L9 18l-4 1zM14.5 6.5l3 3"), retour: dessin("M15 5l-7 7 7 7"), suite: dessin("M9 5l7 7-7 7"), fait: dessin("M5 12.5l4.5 4.5L19 7.5"), plus: dessin("M12 5v14M5 12h14"), son: dessin("M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"), reglages: dessin("M12 15.4a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8zM10.3 2.8h3.4l.5 2.7 1.8 1 2.6-.9 1.7 2.9-2.1 1.8v2.1l2.1 1.8-1.7 2.9-2.6-.9-1.8 1-.5 2.7h-3.4l-.5-2.7-1.8-1-2.6.9-1.7-2.9 2.1-1.8v-2.1L3.7 8.5l1.7-2.9 2.6.9 1.8-1z", "roue"), muet: dessin("M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5") };
const IMPACT = .36; // secondes entre le geste et le moment où la pierre touche le sol, comme dans style-v2.css
const image = id => `<img class="visuel" src="images/medaillons/${id}.webp" alt="" width="210" height="210" decoding="async">`, medaillon = h => `<span class="medaillon">${image(visuel(h))}</span>`;
const parole = v => `<figure class="parole"><blockquote>« ${v.texte} »</blockquote><figcaption>${v.ref}</figcaption></figure>`;
const nomDomaine = id => (id ? d.domaines[id] || C.DOMAINES_RPG.find(x => x.id === id).nom : "À classer");
const rythme = ({ rythme: r }) => { if (!r) return "Sans rythme"; if (r.genre === "semaine") return `${r.fois} fois par semaine`; const j = r.jours.join(""); return j === "0123456" ? "Tous les jours" : j === "01234" ? "Du lundi au vendredi" : j === "56" ? "Le week-end" : "Le " + r.jours.map(x => JOURS[x]).join(", "); };
const grille = choisi => `<div class="grille" role="radiogroup" aria-label="Visuels">${Object.entries(VISUELS).map(([k, x]) => `<label title="${x.nom}"><input type="radio" name="visuel" value="${k}" ${k === choisi ? "checked" : ""}>${image(k)}<span class="lecteur">${x.nom}</span></label>`).join("")}</div>`;
const doux = () => d.reglages.mouvementReduit || matchMedia("(prefers-reduced-motion: reduce)").matches;

let minuterie; const taire = () => message.classList.remove("visible", "action");
function dire(texte, action) { // action : { nom, faire }
  message.textContent = typo(texte);
  if (action) { const b = Object.assign(document.createElement("button"), { textContent: action.nom }); b.onclick = () => { taire(); action.faire(); }; message.append(b); }
  message.classList.add("visible"); message.classList.toggle("action", !!action); clearTimeout(minuterie); minuterie = setTimeout(taire, action ? 8000 : 3500);
}

/* ---------- Données ---------- */

// Si le navigateur interdit le stockage, on travaille en mémoire et on le dit.
const memoire = () => { const m = new Map(); return { provisoire: true, getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
let stock = (() => { try { localStorage.getItem("essai"); return localStorage; } catch { return memoire(); } })();
let d = vide(), panne = null, arrivee = null, hier = false, jourAffiche = aujourdhui(), neuve = null, nouveautes = false;
function charger() { const o = S.ouvrir(stock); panne = o.etat === "erreur" ? o : null; if (panne) return; d = o.donnees; if (o.etat === "migre") arrivee = o.bilan; if (o.nouveauxEnV1) S.rattraper(stock, d); if (accorder(d, aujourdhui())) S.garder(stock, d); }
const garder = () => { const ok = S.garder(stock, d) && !stock.provisoire; if (!ok) dire("Ce navigateur refuse la sauvegarde. Tes changements seront perdus à la fermeture."); return ok; };
const de = statut => d.habitudes.filter(h => h.statut === statut), aClasser = () => d.habitudes.filter(h => !h.domaine), fait = (id, j) => d.faits[j]?.[id];

/* ---------- Personnage ---------- */

// Le même élément, gardé d'un affichage à l'autre : le personnage ne clignote pas quand on coche.
// La collection officielle s'affiche telle quelle. Les trois tenues d'origine passent par une toile, pour leur teint et leurs cheveux.
const toile = () => Object.assign(document.createElement("canvas"), { className: "perso", width: 640, height: 870 });
const disciple = () => { const x = Object.assign(document.createElement("span"), { className: "perso disciple" }); x.append(Object.assign(new Image(), { alt: "", width: 800, height: 1120 })); return x; };
const heros = toile(), herosNeuf = disciple();
const origineChoisie = () => (d.droits.tenues.includes(d.perso.tenue) && TENUES.some(t => t.n === d.perso.tenue) ? d.perso.tenue : TENUES.filter(t => d.droits.tenues.includes(t.n)).pop()?.n ?? 1);
const couleurs = () => [TEINTS[d.perso.teint] ? d.perso.teint : "hale", CHEVEUX[d.perso.cheveux] ? d.perso.cheveux : "brun"];
// On ne change l'image qu'une fois la nouvelle prête. Hors ligne et jamais vue : la miniature la remplace, le droit et le choix restent.
const prete = async src => { const i = new Image(); i.src = src; await i.decode(); return src; };
async function habiller(ou, x) { if (ou.dataset.id === x.id) return; ou.dataset.id = x.id; const src = await prete(x.image).catch(() => prete(x.petite)).catch(() => ""); if (ou.dataset.id !== x.id) return; if (src) ou.firstChild.src = src; else { ou.firstChild.removeAttribute("src"); delete ou.dataset.id; } if (src !== x.image) delete ou.dataset.id; }
function placerHeros() {
  const lieuHeros = page.querySelector("[data-heros]"); if (!lieuHeros) return; const x = vitrine.essai?.genre === "tenues" ? vitrine.essai : tenuePortee(d);
  if (x) { heros.remove(); lieuHeros.append(herosNeuf); return void habiller(herosNeuf, x); }
  const t = origineChoisie(), [teint, cheveux] = couleurs(); herosNeuf.remove(); lieuHeros.append(heros); if (heros.dataset.voulu !== [t, teint, cheveux, "debout"].join()) peindre(heros, t, teint, cheveux, true);
}
const fond = x => `style="--photo:url(${x.image})"`; // le décor derrière le personnage

/* ---------- Mon profil ---------- */

const COURT = { travail: "Travail", mental: "Mental" }, IMAGE_DOMAINE = { spirituel: "bible", physique: "haltere", relations: "relations", travail: "dossier-documents", quotidien: "maison", mental: "livre-ouvert" };
const nomCourt = id => d.domaines[id] || COURT[id] || nomDomaine(id), rondDomaine = id => `<span class="medaillon">${image(IMAGE_DOMAINE[id])}</span>`;
const imageMedaille = id => `<img class="medaille-or" src="images/medailles/${id}.webp" alt="" width="480" height="682" decoding="async">`;
const versProfil = () => `<a class="semence" href="#profil">${I.retour}Mon profil</a>`;
// Les pratiques spirituelles comptent des cycles comme les autres, mais n'affichent pas de niveau : on ne note pas une foi.
function profil() {
  const P = C.profil(d), g = P.general;
  return `<header class="tete"><h1 tabindex="-1">Mon profil</h1><button class="rond" data-faire="reglages" aria-label="Réglages">${I.reglages}</button></header>${devise("Sept Fois")}
<section class="identite"><a class="grand-heros scene" ${fond(lieuChoisi(d))} href="#apparence" data-heros aria-label="Changer mon apparence"></a><div class="palier">${medaille(g.n)}<h2>${g.titre}</h2><p class="devise">Niveau général<span class="lecteur"> : ${g.n}</span></p><p class="cycles">${s(g.cycles, "cycle")}</p><div class="jauge-v2" aria-hidden="true"><i style="width:${g.suivant ? g.cycles / g.suivant * 100 : 100}%"></i></div><p class="vers">${g.suivant ? `${g.cycles} / ${g.suivant} ${g.suivant > 1 ? "cycles" : "cycle"}<br>vers le niveau ${g.n + 1}` : "Dernier niveau atteint,<br>tes cycles comptent toujours"}</p></div></section>
<section class="domaines" aria-label="Mes six domaines">${radar(P.domaines.map(x => x.n))}${P.domaines.map(x => `<button class="dom dom-${x.id}" data-faire="domaine" data-id="${x.id}">${rondDomaine(x.id)}<b>${sur(nomCourt(x.id))}</b><small>${s(x.cycles, "cycle")}</small>${x.id === "spirituel" || !x.n ? "" : `<i>Niv. ${x.n}</i>`}</button>`).join("")}</section>
<p class="petit sens">Ces niveaux comptent tes gestes. Ils ne disent rien de ta foi ni de ta valeur.</p>
${P.aClasser ? `<button class="ranger" data-faire="${aClasser().length ? "classer" : "horsDomaine"}"><span><b>${s(P.aClasser, "cycle")} à classer</b><small>Ils comptent déjà dans ton niveau général.</small></span>${I.suite}</button>` : ""}
<a class="vers-source" href="#source"><svg viewBox="0 0 48 48" aria-hidden="true"><path class="rayons" d="M24 1v7M24 40v7M1 20h7M40 20h7M8 5l5 5M40 5l-5 5M8 36l5-5M40 36l-5-5"/><path class="croix" d="M21.5 11h5v7h7v5h-7v14h-5V23h-7v-5h7z"/></svg>La Source${I.suite}</a>
${cadeaux()}${suivante()}
<nav class="suites" aria-label="Aller plus loin"><a href="#apparence">${image("tee-shirt-plie")}<span><b>Mon apparence</b><small>${compteDe("tenues")}, ${compteDe("decors")}</small></span>${I.suite}</a><a href="#recompenses">${image("cadeau")}<span><b>Mes récompenses</b><small>${s(d.distinctions.length, "distinction")}</small></span>${I.suite}</a><a href="#donnees">${image("commode")}<span><b>Mes données</b><small>${derniereCopie()}</small></span>${I.suite}</a><a href="#reperes">${image("livre-ouvert")}<span><b>Repères</b><small>Les règles, et le droit de tomber</small></span>${I.suite}</a></nav>`;
}
// Une habitude dans son domaine : une branche, et un fruit à chaque seuil de cycles.
const branche = (h, n) => { const suite = C.SEUILS.find(x => x > n); return `<li><button type="button" data-fermer="hab:${h.id}"><b>${sur(h.nom)}</b><span class="fruits" aria-hidden="true">${C.SEUILS.map(x => `<i class="${n >= x ? "mur" : x === suite ? "suivant" : ""}"><u>${x}</u></i>`).join("")}</span><small>${s(n, "cycle")}${suite ? `, prochain fruit à ${suite}` : ", tous les fruits sont mûrs"}</small></button></li>`; };
async function domaine(id) {
  const x = C.profil(d).domaines.find(y => y.id === id), origine = C.DOMAINES_RPG.find(y => y.id === id).nom, compte = h => C.cyclesDe(d.faits, h.id).cycles.filter(c => c.domaine === id).length, L = d.habitudes.map(h => [h, compte(h)]).filter(([h, n]) => n || (h.domaine === id && h.statut !== "archivee")).sort((a, b) => b[1] - a[1]);
  const p = ouvrir(`<form method="dialog" class="pile fiche fiche-v2"><header>${rondDomaine(id)}<div><h2>${sur(x.nom)}</h2><p class="petit">${s(x.cycles, "cycle terminé")}${id === "spirituel" ? "" : `. Niveau ${x.n}, ${x.titre}`}</p></div></header>
${id === "spirituel" ? `<p>Ici, on compte des gestes que tu as choisis. Dieu ne t’aime ni plus ni moins selon ce nombre.</p>` : x.suivant ? `<p>Encore ${s(x.reste, "cycle")} pour le niveau ${x.n + 1}.</p>` : `<p>Dernier niveau atteint. Tes cycles comptent toujours.</p>`}
${L.length ? `<ul class="branches">${L.map(([h, n]) => branche(h, n)).join("")}</ul><p class="petit">Chaque habitude est une branche. Ses fruits mûrissent à ${C.SEUILS.slice(0, -1).join(", ")} et ${C.SEUILS.at(-1)} cycles.</p>` : `<p>Aucune branche ici pour l’instant. Rien ne t’oblige à remplir tous les domaines.</p>`}
<button type="button" class="bouton" data-fermer="ajouter">Ajouter une habitude ici</button>
<details class="aide"><summary>Renommer ce domaine</summary><div class="pile"><label class="case"><span>Nom</span><input name="nom" maxlength="40" autocomplete="off" value="${sur(d.domaines[id] || "")}" placeholder="${origine}"></label><button class="bouton second" value="oui">Enregistrer</button></div></details><button type="button" class="bouton second" data-fermer="non">Fermer</button></form>`), f = boite.querySelector("form");
  for (const b of f.querySelectorAll("[data-fermer]")) b.onclick = () => boite.close(b.dataset.fermer); const r = await p;
  if (r === "ajouter") return faire.creer(id); if (r.startsWith("hab:")) return fiche(r.slice(4)); if (r !== "oui") return;
  const n = f.elements.nom.value.trim(); if (n && n !== origine) d.domaines[id] = n; else delete d.domaines[id]; afficher(true); garder() && dire("Nom enregistré."); page.querySelector(`.dom-${id}`)?.focus({ preventScroll: true });
}
async function reglages() {
  const p = ouvrir(`<form method="dialog" class="pile"><h2>Réglages</h2><div class="reglages">${[["sons", "Sons", "Le bruit de la pierre"], ...(possible() ? [["vibrations", "Vibrations", "Un petit choc quand la pierre se pose"]] : []), ["rayonnement", "Rayonnement", "Une lumière après une pratique spirituelle"], ["mouvementReduit", "Moins d’animations", "Les pierres se posent sans mouvement"]].map(([k, t, u]) => `<label><span><b>${t}</b><small>${u}</small></span><input type="checkbox" name="${k}" ${d.reglages[k] ? "checked" : ""}><i></i></label>`).join("")}</div><a class="lien" href="#donnees">Mes données et leur copie</a><button class="bouton" value="oui">Terminé</button></form>`);
  boite.querySelector("form").addEventListener("change", e => { d.reglages[e.target.name] = e.target.checked; S.garder(stock, d); if (e.target.name === "sons" && e.target.checked) sonner(false, 0); });
  await p; afficher(true); garder(); page.querySelector('[data-faire="reglages"]')?.focus({ preventScroll: true });
}

/* ---------- Mon apparence : mes équipements, mes décors ---------- */

const MOTS = { tenues: ["Mes équipements", "équipement", "Porter", "Porté"], decors: ["Mes décors", "décor", "Utiliser", "Choisi"] };
const vitrine = { genre: "tenues", essai: null, origine: false }; // essai : la pièce qu'on regarde, sans la porter
const acquises = g => COLLECTION[g].filter(x => aDroit(d, x.id)), compteDe = g => `${s(acquises(g).length, MOTS[g][1])} sur ${COLLECTION[g].length}`;
const cyclesFaits = () => C.profil(d).general.cycles, encore = x => Math.max(1, x.seuil - cyclesFaits()), porte = x => (x.genre === "tenues" ? tenuePortee(d) : lieuChoisi(d)) === x;
const jauge = x => `<div class="jauge-v2" role="img" aria-label="${cyclesFaits()} cycles sur ${x.seuil}"><i style="width:${Math.min(100, cyclesFaits() / x.seuil * 100)}%"></i></div>`;
const loupe = x => { const [a, b, c] = x.vue.map(n => n / 1000); return `<span class="loupe" aria-hidden="true" style="--piece:url(${x.image});--x:${a};--y:${b};--r:${c}"></span>`; };
const cadenas = dessin("M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z");
const cadeaux = () => { const n = d.droits.aVoir.length; return n ? `<button class="ranger cadeau" data-faire="decouvrir">${image("cadeau")}<span><b>${n > 1 ? `${n} récompenses t’attendent` : "Une récompense t’attend"}</b><small>${n > 1 ? "Elles sont déjà à toi" : "Elle est déjà à toi"}. Touche pour découvrir.</small></span>${I.suite}</button>` : ""; };
// La plus proche des prochaines récompenses, équipement ou décor.
function suivante() {
  const x = ["tenues", "decors"].map(g => prochain(d, COLLECTION[g])).filter(Boolean).sort((a, b) => a.seuil - b.seuil)[0]; if (!x) return "";
  return `<a class="ranger suivante" href="#apparence" data-faire="voirPiece" data-id="${x.id}"><img class="${x.genre}" src="${x.petite}" alt="" width="60" height="84" decoding="async"><span><small>Prochaine récompense</small><b>${x.nom}</b>${jauge(x)}<small>${cyclesFaits()} / ${x.seuil} cycles</small></span>${I.suite}</a>`;
}
// Le panneau d'essai : à gauche le personnage dans son décor, à droite la pièce regardée et comment l'obtenir.
function essai() {
  const g = vitrine.genre, x = vitrine.essai || (g === "tenues" ? tenuePortee(d) : lieuChoisi(d)), a = x && aDroit(d, x.id), jour = a && d.droits.collection[x.id];
  const cote = !x ? `<h2>${TENUES.find(t => t.n === origineChoisie()).nom}</h2><p class="petit">Une de tes tenues d’origine.</p><p class="porte">${I.fait}Porté</p>`
    : `${x.vue ? loupe(x) : ""}<p class="rang">${x.genre === "tenues" ? "Équipement" : "Décor"} ${x.n}</p><h2>${x.nom}</h2>${x.piece ? `<p class="petit">${x.piece} ${x.premiere ? "en plus" : "en mieux"}</p>` : ""}${a ? (porte(x) ? `<p class="porte">${I.fait}${MOTS[x.genre][3]}</p>` : `<button class="bouton" data-faire="porter" data-id="${x.id}">${MOTS[x.genre][2]}</button>`) + (jour ? `<p class="petit">Reçu le ${R.dateDe(jour).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}</p>` : "") : `<p class="condition">À ${s(x.seuil, "cycle")}</p>${jauge(x)}<p class="petit">Encore ${s(encore(x), "cycle")}, à ton rythme.</p>`}`;
  return `<div class="scene cadre-essai" ${fond(x?.genre === "decors" ? x : lieuChoisi(d))} data-heros></div><div class="cote-essai" aria-live="polite">${cote}</div>`;
}
const vignette = (x, suite) => { const a = aDroit(d, x.id); return `<li><button data-faire="regarder" data-id="${x.id}" class="${a ? "" : "loin"} ${x === suite ? "prochain" : ""} ${porte(x) ? "porte" : ""}" aria-pressed="${vitrine.essai === x}" aria-label="${x.nom}, ${a ? (porte(x) ? MOTS[x.genre][3].toLowerCase() : "débloqué") : `à ${s(x.seuil, "cycle")}`}"><span class="vignette"><img src="${x.petite}" alt="" loading="lazy" decoding="async" width="${x.vue ? 220 : 300}" height="${x.vue ? 308 : 450}">${a ? (porte(x) ? `<i>${I.fait}</i>` : "") : `<i>${cadenas}</i>`}</span><small>${a ? (x.vue ? x.n : x.nom) : s(x.seuil, "cycle")}</small></button></li>`; };
function apparence() {
  const g = vitrine.genre, L = COLLECTION[g], suite = prochain(d, L);
  return `${versProfil()}<header class="tete"><h1 tabindex="-1">Mon apparence</h1></header>
<div class="genres" role="group" aria-label="Collections">${["tenues", "decors"].map(k => `<button data-faire="collection" data-id="${k}" aria-pressed="${k === g}"><b>${MOTS[k][0]}</b><small>${acquises(k).length} sur ${COLLECTION[k].length}</small></button>`).join("")}</div>
<section class="essai" aria-label="Aperçu">${essai()}</section>${cadeaux()}
<p class="vers-suite">${suite ? `Prochain ${MOTS[g][1]} : <b>${suite.nom}</b>, encore ${s(encore(suite), "cycle")}.` : "Collection complète. Tout est à toi."}</p>
<ul class="planche ${g}">${L.map(x => vignette(x, suite)).join("")}</ul>
<p class="petit sens">Un cycle, c’est sept fois la même habitude, avec ou sans pause. Ce qui est débloqué le reste pour toujours, et ne dit rien de ta foi ni de ta valeur.</p>
${g === "tenues" ? `<details class="origine" ${vitrine.origine ? "open" : ""}><summary>Mes tenues d’origine, avec teint et cheveux au choix</summary><div class="pile"><div class="vitrine trois">${TENUES.filter(t => d.droits.tenues.includes(t.n)).map(t => `<button data-faire="tenue" data-id="${t.n}" aria-pressed="${!tenuePortee(d) && t.n === origineChoisie()}"><span class="cadre"><canvas class="perso" data-tenue="${t.n}" width="640" height="870"></canvas></span><b>${t.nom}</b></button>`).join("")}</div>${nuancier("Teint", "teint", TEINTS, couleurs()[0])}${nuancier("Cheveux", "cheveux", CHEVEUX, couleurs()[1])}<p class="petit">Le teint et les cheveux ne changent que ces tenues-là. Les 50 équipements montrent toujours le même disciple.</p></div></details>` : ""}`;
}
const nuancier = (titre, nom, L, choisi) => `<fieldset class="nuancier"><legend>${titre}</legend><div>${Object.entries(L).map(([k, x]) => `<label title="${x.nom}"><input type="radio" name="${nom}" value="${k}" ${k === choisi ? "checked" : ""}><i style="background:rgb(${x.vue || x.c})"></i><span class="lecteur">${x.nom}</span></label>`).join("")}</div></fieldset>`;
const peindreOrigine = () => { if (page.querySelector(".origine[open]")) for (const c of page.querySelectorAll("canvas[data-tenue]")) peindre(c, +c.dataset.tenue, ...couleurs(), true); };
// Regarder ne refait que le panneau : la planche et ses images ne bougent pas.
function regarder(id) {
  vitrine.essai = PAR_ID[id]; for (const b of page.querySelectorAll(".planche button")) b.setAttribute("aria-pressed", b.dataset.id === id);
  const p = page.querySelector(".essai"); p.innerHTML = typo(essai()); placerHeros(); if (p.getBoundingClientRect().bottom < 200) p.scrollIntoView({ block: "start", behavior: doux() ? "auto" : "smooth" });
  const x = PAR_ID[id], y = prochain(d, COLLECTION[x.genre]); if (y && y !== x) prete(y.image).catch(() => {}); // seule la prochaine se charge d'avance
}

/* ---------- Une récompense arrive ---------- */

let attente = null, rappel = null; const patienter = () => { clearTimeout(attente); attente = null; };
for (const e of ["pointerdown", "keydown"]) addEventListener(e, patienter, { capture: true, passive: true }); // la personne continue ? On n'interrompt pas : le cadeau attend dans Mon profil.
async function decouvrir() {
  const L = d.droits.aVoir.map(id => PAR_ID[id]).filter(Boolean), suite = rappel; rappel = null; if (!L.length) return;
  const t = L.filter(x => x.genre === "tenues").pop(), x = L.filter(y => y.genre === "decors").pop(), lot = L.length > 2 || L.filter(y => y.genre === "tenues").length > 1 || L.filter(y => y.genre === "decors").length > 1, lieu2 = x || lieuChoisi(d), habit = t || tenuePortee(d);
  await Promise.race([Promise.allSettled([lieu2, habit].filter(Boolean).map(y => prete(y.image))), new Promise(r => setTimeout(r, 2500))]); if (boite.open) return;
  const nombre = g => { const n = L.filter(y => y.genre === g).length; return n ? s(n, MOTS[g][1]) : ""; };
  const p = ouvrir(`<form method="dialog" class="pile revelation"><div class="scene tableau" ${fond(lieu2)}><span class="aurore" aria-hidden="true"></span>${t && !lot ? loupe(t) : ""}</div><p class="rang">${lot ? "Tes cycles ont porté du fruit" : t && x ? "Nouvel équipement, nouveau décor" : t ? "Nouvel équipement" : "Nouveau décor"}</p><h2>${lot ? [nombre("tenues"), nombre("decors")].filter(Boolean).join(" et ") : [t, x].filter(Boolean).map(y => y.nom).join(", ")}</h2>${lot ? `<div class="lot-cadeaux" aria-hidden="true">${L.slice(-6).map(y => `<img src="${y.petite}" alt="" class="${y.genre}">`).join("")}</div>` : ""}<p>${lot ? "Tout est à toi, pour toujours." : t ? `${t.piece} ${t.premiere ? "en plus" : "en mieux"}. À toi pour toujours.` : "À toi pour toujours."}</p><button class="bouton" value="${lot ? "voir" : "oui"}">${lot ? "Voir ma collection" : t && x ? "Utiliser les deux" : t ? "Porter" : "Utiliser ce décor"}</button><button class="bouton second" value="non">${t ? "Plus tard" : "Continuer"}</button></form>`);
  const scene = boite.querySelector(".tableau"); if (habit) { const h = disciple(); scene.append(h); habiller(h, habit); } else { const c = toile(); scene.append(c); peindre(c, origineChoisie(), ...couleurs(), true); }
  d.droits.aVoir = []; nouveautes = false; garder(); if (d.reglages.sons) carillon(); if (d.reglages.vibrations && !doux()) toucher(false, .3);
  const r = await p; if (r === "oui") { if (t) d.perso.apparence = t.id; if (x) d.perso.lieu = x.id; garder(); }
  if (r === "voir") { vitrine.genre = t ? "tenues" : "decors"; vitrine.essai = null; if (lieu() !== "apparence") return void (location.hash = "apparence"); }
  afficher(true); if (r === "oui") dire(t && x ? "Équipement porté, décor en place." : t ? `${t.nom} : c’est porté.` : "Décor en place.", suite || undefined); else if (suite) dire("Alléluia ! Un cycle de plus.", suite);
}

/* ---------- Ma progression ---------- */

const suivi = { domaine: null, recul: 0, annee: null }; // ce qu'on regarde : un domaine, 28 jours, une année. Rien de cela n'est enregistré.
const dateCourte = j => premier(R.dateDe(j).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }));
const joursFaits = () => R.joursActifs(d.faits), cyclesClos = j => new Set(d.habitudes.filter(h => C.cyclesDe(d.faits, h.id).cycles.some(c => c.cloture === j)).map(h => h.id));
// Une habitude a sa branche partout où elle a terminé des cycles : en changer le domaine ne déplace pas le passé.
const branchesDe = id => d.habitudes.map(h => [h, C.cyclesDe(d.faits, h.id).cycles.filter(c => c.domaine === id).length]).filter(([h, n]) => n || (h.domaine === id && h.statut !== "archivee")).sort((a, b) => b[1] - a[1]);
function colonne([h, n], k) {
  const suite = C.SEUILS.find(x => x > n);
  return `<li><button data-faire="fiche" data-id="${h.id}" aria-label="${sur(h.nom)}, ${s(n, "cycle")}${suite ? `, prochain palier à ${suite}` : ", tous les paliers atteints"}">${medaillon(h)}<b>${sur(h.nom)}</b><small>${s(n, "cycle")}</small><span class="paliers" aria-hidden="true">${C.SEUILS.map((x, i) => { const avant = C.SEUILS[i - 1] || 0, part = Math.max(0, Math.min(1, (n - avant) / (x - avant))); return `<s style="--p:${part.toFixed(2)}"></s><i class="${n >= x ? "atteint" : x === suite ? "suivant" : ""}" style="--k:${i + k}"><u>${x}</u></i>`; }).join("")}</span></button></li>`;
}
function progression() {
  const P = C.profil(d), id = suivi.domaine ??= [...P.domaines].sort((a, b) => b.cycles - a.cycles)[0].id, x = P.domaines.find(y => y.id === id), L = branchesDe(id), acquis = de("acquise");
  return `<header class="tete"><h1 tabindex="-1">Ma progression</h1></header>
<div class="choix-domaine">${rondDomaine(id)}<b aria-hidden="true">${sur(nomCourt(id))}</b>${dessin("M5 9l7 7 7-7")}<select name="arbre" aria-label="Domaine affiché">${P.domaines.map(y => `<option value="${y.id}" ${y.id === id ? "selected" : ""}>${sur(nomDomaine(y.id))} (${s(y.cycles, "cycle")})</option>`).join("")}</select></div>
${devise(!x.cycles ? "Quand tu voudras" : id === "spirituel" ? s(x.cycles, "cycle") : `${s(x.cycles, "cycle")}, niveau ${x.n}`)}
${L.length ? `<div class="arbre" role="region" aria-label="Mes branches" ${L.length > 2 ? 'tabindex="0"' : ""}><div><span class="racine" aria-hidden="true">${rondDomaine(id)}</span><ul>${L.map(colonne).join("")}</ul></div></div><p class="petit sens">Chaque palier compte des cycles.${L.length > 3 ? ` Fais glisser pour voir tes ${L.length} branches.` : ""}${id === "spirituel" ? " Ils comptent tes gestes, jamais ta foi." : ""}</p>`
    : `<section class="carte-v2 pile vierge"><h2>Pas encore de branche ici</h2><p>Rien ne t’oblige à remplir tous les domaines.</p><button class="bouton second" data-faire="creer" data-id="${id}">Ajouter une habitude ici</button></section>`}
<nav class="deux" aria-label="Aller plus loin"><a href="#recompenses">${dessin("M7 4h10v16l-5-4-5 4z")}Mes distinctions</a><a href="#bilan">${dessin("M5 6h14v14H5zM5 10.5h14M9 3.5v4M15 3.5v4")}Bilan annuel</a></nav>
${calendrier()}${ressentis()}${memoires()}
<section class="groupe pile"><h2>Mes acquis</h2>${acquis.length ? `<p class="petit">Ce que tu fais maintenant sans y penser.</p><ul class="liste-v2">${acquis.map(h => `<li><button data-faire="fiche" data-id="${h.id}">${medaillon(h)}<span><b>${sur(h.nom)}</b><small>${s(C.cyclesDe(d.faits, h.id).cycles.length, "cycle")}</small></span>${I.suite}</button></li>`).join("")}</ul>` : `<p>Quand une habitude devient naturelle, dis-le dans sa fiche. Elle viendra se ranger ici.</p>`}<a class="lien" href="#habitudes">Toutes mes habitudes et mes archives</a></section>`;
}
// 28 jours, sept par ligne. Un jour sans pierre reste neutre : il n'est ni barré, ni rouge, ni compté.
function calendrier() {
  const fin = R.decaler(aujourdhui(), -28 * suivi.recul), debut = R.decaler(fin, -27), jours = Array.from({ length: 28 }, (_, i) => R.decaler(debut, i)), tous = joursFaits(), n = R.actifsSur(d.faits, fin), or = new Set(d.habitudes.flatMap(h => C.cyclesDe(d.faits, h.id).cycles.map(c => c.cloture)));
  const compte = new Map(); for (const j of jours) for (const i of Object.keys(d.faits[j] || {})) compte.set(i, (compte.get(i) || 0) + 1);
  const fleche = (sens, nom, libre) => `<button class="fleche ${sens > 0 ? "" : "apres"}" data-faire="reculer" data-id="${sens}" aria-label="${nom}" ${libre ? "" : "disabled"}>${I.retour}</button>`;
  return `<section class="carte-v2 mois-v2" aria-labelledby="t-mois"><header>${fleche(1, "28 jours plus tôt", tous[0] < debut)}<div><h2 id="t-mois">${suivi.recul ? `${dateCourte(debut)} au ${dateCourte(fin)}` : "28 derniers jours"}</h2><p class="petit">${n ? s(n, "jour actif") : "Aucune pierre, et c’est permis"}</p></div>${fleche(-1, "28 jours plus tard", suivi.recul > 0)}</header>
<div class="jours-v2" role="group" aria-label="Jours">${jours.slice(0, 7).map(j => `<span aria-hidden="true">${LETTRES[R.jourSemaine(j)]}</span>`).join("")}${jours.map(j => { const k = Object.keys(d.faits[j] || {}).length; return `<button class="${or.has(j) ? "cycle" : k ? "actif" : ""} ${j === aujourdhui() ? "auj" : ""}" data-faire="jour" data-id="${j}" aria-label="${dateLongue(j)}, ${s(k, "pierre")}${or.has(j) ? ", cycle terminé" : ""}">${R.dateDe(j).getDate()}</button>`; }).join("")}</div>
<p class="legende petit"><span><i class="actif"></i>Une pierre ou plus</span><span><i class="cycle"></i>Un cycle terminé</span></p>
${compte.size ? `<details class="aide"><summary>Par habitude sur ces 28 jours</summary><ul class="totaux">${[...compte].sort((a, b) => b[1] - a[1]).map(([i, k]) => `<li><span>${sur(S.trouver(d, i)?.nom || "Habitude")}</span><b>${k} fois</b></li>`).join("")}</ul></details>` : ""}</section>`;
}
// Le détail d'un jour : un cycle terminé rayonne dans son anneau, une pierre posée reste sobre.
async function jour(j) {
  const clos = cyclesClos(j), F = Object.entries(d.faits[j] || {}).sort(([a], [b]) => clos.has(b) - clos.has(a));
  const ligne = ([i, f]) => { const h = S.trouver(d, i) || f, c = clos.has(i), m = c && memoireDe(i, j); return `<li class="${c ? "clos" : ""}">${medaillon(h)}<span><b>${sur(h.nom)}</b><small>${c ? `<em>${ordinal(rangDe(i, j))} cycle terminé</em>` : `<i class="une-pierre"></i>Une pierre${f.type === "courte" ? ", version courte" : ""}`}</small>${c ? `<button type="button" class="lien" data-souvenir="${i}">${m ? "Relire mon souvenir" : "Écrire un souvenir"}</button>` : ""}${ressentiDe(i, j) ? `<button type="button" class="lien note" data-ressenti="${i}">${enMots(ressentiDe(i, j))}</button>` : ""}</span></li>`; };
  const p = ouvrir(`<form method="dialog" class="pile"><h2 class="maj">${dateLongue(j)}</h2>${journeeDe(j) ? `<button type="button" class="ranger ma-journee" data-journee>${I.journee}<span><b>Ma journée</b><small>${enMotsJour(journeeDe(j))}</small></span>${I.suite}</button>` : ""}${F.length ? `<ul class="du-jour">${F.map(ligne).join("")}</ul>` : `<p>Pas de pierre ce jour-là. Rien n’est perdu pour autant.</p>`}<button class="bouton second" value="non">Fermer</button></form>`);
  for (const b of boite.querySelectorAll("[data-souvenir]")) b.onclick = () => boite.close("m:" + b.dataset.souvenir);
  for (const b of boite.querySelectorAll("[data-ressenti]")) b.onclick = () => boite.close("r:" + b.dataset.ressenti);
  boite.querySelector("[data-journee]")?.addEventListener("click", () => boite.close("j:"));
  const r = await p; if (r === "j:") journee(j); if (r.startsWith("m:")) souvenir(r.slice(2), j); if (r.startsWith("r:")) ressentir(r.slice(2), j);
}

/* ---------- Ma journée, et comment c'était ---------- */

// Deux niveaux séparés. La journée parle de la personne : énergie, humeur, une fois par jour. L'habitude parle du geste : facile ou difficile.
// Tout est facultatif. On décrit, on ne note pas : aucune pierre, aucun total, aucune couleur d'alerte.
const EFFORT = ["Difficile", "Moyen", "Facile"], ENERGIE = ["À plat", "Moyenne", "En forme"], HUMEUR = ["Pas top", "Ça va", "Joyeuse"], SOMMEIL = ["Mauvais", "Moyen", "Bon"];
const ressentiDe = (id, j) => d.ressentis.find(r => r.habitude === id && r.jour === j), journeeDe = j => d.journees.find(r => r.jour === j);
const avecMot = (t, r) => sur([t, r.texte && `« ${r.texte} »`].filter(Boolean).join(". "));
const enMots = r => (r ? avecMot(r.effort ? EFFORT[r.effort - 1] : "", r) : "");
const majuscule = t => t && t[0].toUpperCase() + t.slice(1);
const enMotsJour = r => (r ? avecMot(majuscule([(r.bas || r.haut) && `journée ${[r.bas && "très basse", r.haut && "très haute"].filter(Boolean).join(" et ")}`, r.energie && ["à plat", "énergie moyenne", "en forme"][r.energie - 1], r.humeur && ["humeur pas top", "humeur correcte", "humeur joyeuse"][r.humeur - 1], r.sommeil && ["mal dormi", "nuit moyenne", "bien dormi"][r.sommeil - 1]].filter(Boolean).join(", ")), r) : "");
const quand = j => (j === aujourdhui() ? "aujourd’hui" : dateLongue(j).toLocaleLowerCase("fr"));
const trois = (k, t, L, v) => `<fieldset class="choix modes"><legend>${t}</legend>${L.map((x, i) => `<label><input type="radio" name="${k}" value="${i + 1}" ${v?.[k] === i + 1 ? "checked" : ""}><span>${x}</span></label>`).join("")}</fieldset>`;
// La même petite fenêtre pour les deux. Rend les réponses, {} pour effacer, ou null si on renonce.
async function questionner(titre, sousTitre, questions, mot, exemple, v, plus = "", brancher) {
  const p = ouvrir(`<form method="dialog" class="pile fiche moment"><h2>${titre}</h2><p>${sousTitre}</p>${questions.map(([k, t, L]) => trois(k, t, L, v)).join("")}<label class="case"><span>${mot}</span><textarea name="texte" rows="2" maxlength="500" placeholder="${exemple}">${sur(v?.texte || "")}</textarea></label>${plus}<p class="petit">Réponds à ce que tu veux. Il n’y a pas de mauvaise réponse.</p><button class="bouton" value="oui">Garder</button><button class="bouton second" value="non">Annuler</button>${v ? `<button class="lien" value="oter">Effacer cette note</button>` : ""}</form>`), e = boite.querySelector("form").elements; brancher?.(e); const r = await p;
  return r === "oter" ? {} : r === "oui" ? { ...Object.fromEntries(questions.map(([k]) => [k, +e[k].value])), texte: e.texte.value, bas: !!e.bas?.checked, haut: !!e.haut?.checked, proche: e.procheNom && { nom: e.procheNom.value, tel: e.procheTel.value } } : null;
}
function apresNote(defaire, reste, avait, retour) {
  if (!defaire) return; const y = scrollY; afficher(true); scrollTo(0, y); page.querySelector(retour)?.focus({ preventScroll: true }); if (!garder()) return;
  if (reste()) dire(lieu() === "accueil" ? "C’est noté. À retrouver dans Progression." : "C’est noté."); else if (avait) dire("Note effacée.", { nom: "Annuler", faire: () => { defaire(); garder(); afficher(true); } });
}
async function ressentir(id, j) {
  const v = ressentiDe(id, j), nom = S.trouver(d, id)?.nom || v?.nom; if (!nom) return;
  const x = await questionner("Comment c’était ?", `« ${sur(nom)} », ${quand(j)}`, [["effort", "Faire cette habitude, c’était…", EFFORT]], "Qu’est-ce qui t’a aidé, ou freiné ?", "Ex. : j’avais préparé mes affaires la veille", v);
  if (x) apresNote(S.ressentir(d, id, j, x), () => ressentiDe(id, j), !!v, `[data-faire="ressentir"][data-id="${id}"]`);
}
// Vers qui se tourner. Ces numéros se vérifient avant d'être changés : 3114.fr (gratuit, jour et nuit, outre-mer compris), 112 et 15 pour l'urgence.
const secours = () => `<p>Tu n’as pas à porter ça sans aide.</p>${d.proche ? `<a class="appel" href="tel:${d.proche.tel.replace(/[^+0-9]/g, "")}"><b>Appeler ${sur(d.proche.nom)}</b><small>Ta personne de confiance</small></a>` : ""}<a class="appel" href="tel:3114"><b>Appeler le 3114</b><small>Prévention du suicide. Des soignants t’écoutent. Gratuit, jour et nuit, partout en France.</small></a><a class="appel" href="tel:112"><b>Danger immédiat : le 112</b><small>Ou le 15, le SAMU. Hors de France, appelle les urgences du pays où tu es.</small></a>`;
const confiance = () => `<details class="aide"><summary>${d.proche ? "Changer ma personne de confiance" : "Ajouter une personne de confiance"}</summary><div class="pile"><label class="case"><span>Son prénom</span><input name="procheNom" maxlength="40" autocomplete="off" value="${sur(d.proche?.nom || "")}"></label><label class="case"><span>Son numéro</span><input name="procheTel" class="tel" type="tel" maxlength="25" autocomplete="off" value="${sur(d.proche?.tel || "")}"></label><p class="petit">Gardé sur ton appareil et dans ta copie. Personne n’est prévenu.</p></div></details>`;
const extreme = (nom, titre, texte, v) => `<label class="extreme"><input type="checkbox" name="${nom}" ${v?.[nom] ? "checked" : ""}><span><b>${titre}</b><small>${texte}</small></span></label>`;
async function journee(j) {
  const v = journeeDe(j), fort = v?.bas || v?.haut, plus = `<details class="aide hors" ${fort ? "open" : ""}><summary>C’était une journée hors norme</summary><div class="pile">${extreme("bas", "Très bas", "Tout était lourd, même les petites choses.", v)}${extreme("haut", "Très haut", "Tout s’emballait, difficile de m’arrêter.", v)}<p class="petit">Coché par erreur ? Touche encore la case.</p></div></details><details class="aide secours" ${fort ? "open" : ""}><summary>Besoin d’aide maintenant ?</summary><div class="pile">${secours()}${confiance()}</div></details>`;
  const x = await questionner("Ma journée", `Dans l’ensemble, ${quand(j)}`, [["energie", "Mon énergie", ENERGIE], ["humeur", "Mon humeur", HUMEUR], ["sommeil", "Mon sommeil, la nuit d’avant", SOMMEIL]], "Un mot sur ta journée", "Ex. : grosse fatigue, mais une belle rencontre", v, plus,
    e => { for (const c of [e.bas, e.haut]) c.addEventListener("change", () => { const a = boite.querySelector(".secours"); if (c.checked) { a.open = true; a.scrollIntoView({ block: "nearest", behavior: doux() ? "auto" : "smooth" }); } }); });
  if (x?.proche) { const { nom, tel } = x.proche; if (!nom.trim() && !tel.trim()) d.proche = null; else { const p = proche(x.proche); if (p) d.proche = p; else setTimeout(() => dire("Personne de confiance non gardée : il faut un prénom et un numéro."), 80); } garder(); }
  if (x) quandMeme = "";
  if (x) apresNote(S.noterJournee(d, j, x), () => journeeDe(j), !!v, '[data-faire="journee"]');
  if (x && lieu() === "accueil" && journeeForte(j)) { scrollTo(0, 0); page.querySelector("#t-refuge")?.focus({ preventScroll: true }); }
}
// Un jour hors norme, l'accueil ne parle plus d'habitudes à faire : elles restent à portée, repliées. Seulement le jour même.
let quandMeme = "";
const journeeForte = j => { const r = j === aujourdhui() && journeeDe(j); return r && (r.bas || r.haut) ? r : null; };
const refuge = r => `<section class="carte-v2 pile refuge" aria-labelledby="t-refuge"><h2 id="t-refuge" tabindex="-1">${r.bas ? "Aujourd’hui, rien à réussir" : "Aujourd’hui, on ralentit"}</h2><p>${r.bas && r.haut ? "Très bas et très haut le même jour, c’est épuisant. C’est un bon moment pour appeler un médecin ou une personne de confiance." : r.bas ? "Tes pierres t’attendent, rien ne se perd. Repose-toi, et parle à quelqu’un si tu peux. Si ça dure, parles-en à un médecin." : "Les grandes décisions et les grosses dépenses peuvent attendre. Si tu dors très peu sans ressentir la fatigue, ou si ça dure, appelle un médecin."}</p>${secours()}<button class="lien" data-faire="normale">Retirer « journée hors norme »</button></section>`;
// Retire seulement les deux cases : l'énergie, l'humeur, le sommeil et la phrase du jour restent.
function normale() {
  const j = aujourdhui(), v = journeeDe(j); if (!v) return; const defaire = S.noterJournee(d, j, { ...v, bas: false, haut: false }); afficher(true); scrollTo(0, 0); page.querySelector("h1")?.focus({ preventScroll: true });
  if (garder()) dire("C’est retiré.", { nom: "Annuler", faire: () => { defaire(); garder(); afficher(true); } });
}
// Dans la fiche de chaque habitude : ce qui se répète selon l'énergie ou l'humeur. On décrit ce qui va ensemble, jamais une cause.
const pile = i => dessin(`M3 8h15v8H3zM21 10.5v3${[" M6 10.5v3", " M6 10.5v3M9 10.5v3", " M6 10.5v3M9 10.5v3M12 10.5v3M15 10.5v3"][i]}`), visage = i => dessin(`M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 9.5v.6M15 9.5v.6${["M8.5 16.2q3.5-3 7 0", "M8.5 15h7", "M8 14q4 4.2 8 0"][i]}`);
const pente = i => dessin(["M3 20h18V4z", "M3 20h18v-9z", "M3 20h18v-3z"][i]);
const CROISER = {
  energie: { nom: "Énergie", axe: "Mon énergie", signe: pile, mots: ENERGIE, quand: ["Quand tu es à plat", "Quand ton énergie est moyenne", "Quand tu es en forme"], tous: "En forme ou à plat", bas: "même à plat" },
  humeur: { nom: "Humeur", axe: "Mon humeur", signe: visage, mots: HUMEUR, quand: ["Quand ton humeur n’est pas top", "Quand ton humeur est correcte", "Quand tu es de bonne humeur"], tous: "Bonne humeur ou pas", bas: "même sans être d’humeur" },
  sommeil: { nom: "Sommeil", axe: "Ma nuit d’avant", signe: i => dessin(i ? "M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" : "M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"), mots: ["Mal dormi", "Moyen", "Bien dormi"], quand: ["Quand tu as mal dormi", "Quand ta nuit était moyenne", "Quand tu as bien dormi"], tous: "Bien dormi ou pas", bas: "même en ayant mal dormi" },
};
function croisement(id, cle) {
  const { total, grille, tendances: T } = S.croiser(d, id, cle), c = CROISER[cle], fin = v => `, c’est souvent ${["difficile", "ni facile ni difficile", "facile"][v]}.`, bas = grille[0].reduce((a, b) => a + b);
  if (!total) return `<p class="petit">Rien à comparer pour l’instant. Il faut noter le même jour « Ma journée » et « Comment c’était ? ».</p>`;
  const vus = T[0] !== null && T[0] === T[2] ? [0, 2] : T[0] !== null || T[2] !== null ? [2, 0].filter(i => T[i] !== null) : T[1] !== null ? [1] : [], phrases = vus[1] === 2 ? [c.tous + fin(T[0])] : vus.map(i => c.quand[i] + fin(T[i])), max = Math.max(...grille.flat());
  // Deux axes qui se croisent au milieu (« moyen ») : l'énergie de bas en haut, la facilité de gauche à droite. Des mots au bout, jamais -1 ni +1 : ce n'est pas une note. La surface du rond suit le nombre de jours ; les ronds foncés sont ceux dont parle la phrase.
  const rond = (n, fort) => (n ? `<i class="pastille-jours ${fort ? "fort" : ""}" style="--t:${Math.round(92 * Math.sqrt(n / max))}%">${n}</i>` : "");
  return `${total < 10 ? `<p class="petit">${s(total, "jour comparé")}. À partir de 10, une phrase dira ce qui se répète.</p>` : (phrases.length ? phrases : ["Pour l’instant, rien ne se répète vraiment."]).map(x => `<p class="constat">${x}</p>`).join("")}
<ul class="lecteur">${[2, 1, 0].flatMap(i => grille[i].map((n, e) => n && `<li>${c.axe} : ${c.mots[i].toLocaleLowerCase("fr")}. L’habitude : ${EFFORT[e].toLocaleLowerCase("fr")}. ${s(n, "jour")}.</li>`)).filter(Boolean).join("")}</ul>
<div class="axes-croises"><p class="nord" aria-hidden="true">${c.signe(2)}${c.mots[2]}</p><p class="ouest" aria-hidden="true">${pente(0)}${EFFORT[0]}</p><div class="mire" aria-hidden="true">${[2, 1, 0].flatMap(i => grille[i].map((n, e) => `<span>${rond(n, vus.includes(i) && T[i] === e)}</span>`)).join("")}</div><p class="est" aria-hidden="true">${pente(2)}${EFFORT[2]}</p><p class="sud" aria-hidden="true">${c.signe(0)}${c.mots[0]}</p></div>
<p class="petit">Au centre, c’est moyen. Le chiffre, c’est le nombre de jours${total === 40 ? ", sur les 40 derniers comparés" : ""}. Plus le rond est grand, plus c’est arrivé.</p>${bas ? `<p class="courage">${bas > 1 ? `${bas} fois` : "Une fois"}, tu l’as fait ${c.bas}.</p>` : ""}`;
}
const selon = id => `<section class="selon"><h3>Ce qui se répète</h3>${Object.keys(CROISER).some(k => S.croiser(d, id, k).total) ? `<fieldset class="choix modes"><legend class="lecteur">Comparer avec</legend>${Object.entries(CROISER).map(([k, c], i) => `<label><input type="radio" name="selon" value="${k}" ${i ? "" : "checked"}><span>${c.nom}</span></label>`).join("")}</fieldset>` : ""}${Object.keys(CROISER).map((k, i) => `<div data-selon="${k}" ${i ? "hidden" : ""}>${croisement(id, k)}</div>`).join("")}</section>`;
// La même période que le calendrier. En haut la personne, en bas chaque habitude avec sa propre ligne : on compare d'un coup d'œil, sans rien conclure à sa place.
function ressentis() {
  const fin = R.decaler(aujourdhui(), -28 * suivi.recul), debut = R.decaler(fin, -27), jours = Array.from({ length: 28 }, (_, i) => R.decaler(debut, i)), dans = r => r.jour >= debut && r.jour <= fin, J = d.journees.filter(dans), H = d.ressentis.filter(dans);
  const ligne = (titre, mots, k, L) => { const P = jours.map((j, i) => [i, L.find(r => r.jour === j)?.[k]]).filter(p => p[1]); if (!P.length) return "";
    return `<div class="courbe"><b>${titre}</b><div class="axe" aria-hidden="true"><small>${mots[2]}</small><small>${mots[0]}</small></div><div class="points" role="img" aria-label="${titre}, ${s(P.length, "jour noté")} : ${mots.map((m, i) => [m, P.filter(p => p[1] === i + 1).length]).filter(x => x[1]).map(([m, c]) => `${m.toLocaleLowerCase("fr")} ${c} fois`).join(", ")}">${P.length > 1 ? `<svg viewBox="0 0 28 2" preserveAspectRatio="none"><path d="M${P.map(([i, v]) => `${i + .5} ${3 - v}`).join("L")}"/></svg>` : ""}${P.map(([i, v]) => `<i style="left:${((i + .5) / .28).toFixed(2)}%;bottom:${(v - 1) * 50}%"></i>`).join("")}</div></div>`; };
  const horsNorme = () => { const P = jours.flatMap((j, i) => { const r = J.find(x => x.jour === j); return [r?.haut && [i, 2], r?.bas && [i, 0]].filter(Boolean); }); if (!P.length) return ""; const n = v => P.filter(p => p[1] === v).length;
    return `<div class="courbe extremes"><b>Journées hors norme</b><div class="axe" aria-hidden="true"><small>Très haut</small><small>Très bas</small></div><div class="points" role="img" aria-label="Journées hors norme : très haut ${n(2)} fois, très bas ${n(0)} fois">${P.map(([i, v]) => `<i style="left:${((i + .5) / .28).toFixed(2)}%;bottom:${v * 50}%"></i>`).join("")}</div></div>`; };
  const dates = `<div class="dates" aria-hidden="true"><small>${dateCourte(debut)}</small><small>${suivi.recul ? dateCourte(fin) : "Aujourd’hui"}</small></div>`, bloc = (titre, L) => (L.length ? `<div class="carte-v2 courbes"><h3>${titre}</h3>${L.join("")}${dates}</div>` : "");
  const parHabitude = [...new Set(H.map(r => r.habitude))].map(id => H.filter(r => r.habitude === id)).sort((a, b) => b.length - a.length).map(L => ligne(sur(S.trouver(d, L[0].habitude)?.nom || L[0].nom), EFFORT, "effort", L)).filter(Boolean);
  const notes = [...J.map(r => ({ r, quoi: "Ma journée", mots: enMotsJour({ ...r, texte: "" }), faire: `data-faire="journee" data-id="${r.jour}"` })), ...H.map(r => ({ r, quoi: sur(S.trouver(d, r.habitude)?.nom || r.nom), mots: enMots({ ...r, texte: "" }), faire: `data-faire="ressentir" data-id="${r.habitude}" data-jour="${r.jour}"` }))].sort((a, b) => (a.r.jour < b.r.jour ? 1 : a.r.jour > b.r.jour ? -1 : 0));
  const carte = ({ r, quoi, mots, faire }) => `<li><button ${faire}>${r.texte ? `<q>${sur(r.texte)}</q>` : ""}<b>${quoi}</b><small>${[mots, dateCourte(r.jour)].filter(Boolean).join(", ")}</small></button></li>`;
  return `<section class="groupe pile"><h2>Mon ressenti</h2>${notes.length ? `${bloc("Moi, dans ma journée", [ligne("Humeur", HUMEUR, "humeur", J), ligne("Énergie", ENERGIE, "energie", J), ligne("Sommeil", SOMMEIL, "sommeil", J), horsNorme()].filter(Boolean))}${bloc("Mes habitudes, une par une", parHabitude.slice(0, 3))}${parHabitude.length > 3 ? `<details class="aide"><summary>Voir ${parHabitude.length > 4 ? `les ${parHabitude.length - 3} autres habitudes` : "l’autre habitude"}</summary>${bloc("La suite de mes habitudes", parHabitude.slice(3))}</details>` : ""}<details class="aide"><summary>Relire mes notes (${notes.length})</summary><ul class="memoires">${notes.map(carte).join("")}</ul></details>` : `<p>${d.ressentis.length || d.journees.length ? "Rien de noté sur cette période." : "Dans Aujourd’hui, note ta journée (énergie, humeur, sommeil) et dis si une habitude était facile ou difficile. L’évolution se dessinera ici."}</p>`}</section>`;
}

/* ---------- Pierres de mémoire ---------- */

const memoireDe = (id, j) => d.memoires.find(m => m.habitude === id && m.jour === j), rangDe = (id, j) => C.cyclesDe(d.faits, id).cycles.findIndex(c => c.cloture === j) + 1;
const zoneSouvenir = t => `<label class="case"><span>Une phrase à garder</span><textarea name="souvenir" rows="3" maxlength="500" placeholder="Un merci, une victoire, ce que tu as vécu…">${sur(t)}</textarea></label>`;
async function souvenir(id, j) {
  const m = memoireDe(id, j), nom = S.trouver(d, id)?.nom || m?.nom, rang = rangDe(id, j); if (!nom) return;
  const r = await ouvrir(`<form method="dialog" class="pile fiche"><h2>Pierre de mémoire</h2><p>${sur(nom)}${rang ? `, ${ordinal(rang)} cycle` : ""}, ${dateLongue(j)}.</p>${zoneSouvenir(m?.texte || "")}<button class="bouton" value="oui">Garder</button>${m ? `<button class="lien" value="oter">Retirer cette pierre de mémoire</button>` : ""}<button class="bouton second" value="non">Annuler</button></form>`), t = boite.querySelector("textarea").value;
  if (r === "oter" || (r === "oui" && (m || t.trim()))) memoriser(id, j, r === "oter" ? "" : t);
}
function memoriser(id, j, t) { const avait = !!memoireDe(id, j), defaire = S.memoriser(d, id, j, t); if (!defaire) return false; afficher(true); if (!garder()) return true; t.trim() ? dire("Ta pierre de mémoire est posée.") : avait && dire("Retirée.", { nom: "Annuler", faire: () => { defaire(); garder(); afficher(true); } }); return true; }
function memoires() {
  const L = [...d.memoires].sort((a, b) => (a.jour < b.jour ? 1 : a.jour > b.jour ? -1 : 0)), dernier = d.habitudes.flatMap(h => C.cyclesDe(d.faits, h.id).cycles.slice(-1).map(c => ({ h, jour: c.cloture }))).sort((a, b) => (a.jour < b.jour ? 1 : -1)).find(x => !memoireDe(x.h.id, x.jour));
  const carte = m => { const n = rangDe(m.habitude, m.jour); return `<li><button data-faire="souvenir" data-id="${m.habitude}" data-jour="${m.jour}"><q>${sur(m.texte)}</q><small>${sur(S.trouver(d, m.habitude)?.nom || m.nom)}${n ? `, ${ordinal(n)} cycle` : ""}, ${dateCourte(m.jour)} ${m.jour.slice(0, 4)}</small></button></li>`; };
  return `<section class="groupe pile"><h2>Mes pierres de mémoire</h2>${L.length ? `<ul class="memoires">${L.slice(0, 3).map(carte).join("")}</ul>${L.length > 3 ? `<details class="aide"><summary>Les ${L.length > 4 ? `${L.length - 3} plus anciennes` : "plus anciennes"}</summary><ul class="memoires">${L.slice(3).map(carte).join("")}</ul></details>` : ""}` : `${parole(PAROLES.pierres)}<p>À la fin d’un cycle, écris une phrase si tu veux. Les nombres disent combien, ces phrases disent pourquoi.</p>`}${dernier ? `<button class="bouton second" data-faire="souvenir" data-id="${dernier.h.id}" data-jour="${dernier.jour}">Écrire sur « ${sur(dernier.h.nom)} », ${dateCourte(dernier.jour)}</button>` : ""}</section>`;
}
function bilan() {
  const ici = +aujourdhui().slice(0, 4), debut = Math.min(ici, +(joursFaits()[0] || aujourdhui()).slice(0, 4)), an = suivi.annee ??= ici, B = C.bilanAnnuel(d, an), jours = joursFaits().filter(j => j.startsWith(`${an}-`)).length, L = B.habitudes.filter(x => x.actions || x.cycles).sort((a, b) => b.actions - a.actions), M = d.distinctions.filter(x => x.jour?.startsWith(`${an}-`)), g = C.profil(d).general;
  const fleche = (n, nom, libre) => `<button class="fleche ${n < 0 ? "" : "apres"}" data-faire="annee" data-id="${an + n}" aria-label="${nom}" ${libre ? "" : "disabled"}>${I.retour}</button>`;
  return `<a class="semence" href="#progression">${I.retour}Ma progression</a><header class="tete"><h1 tabindex="-1">Bilan annuel</h1></header>
<div class="annee">${fleche(-1, "Année précédente", an > debut)}<b aria-live="polite">${an}</b>${fleche(1, "Année suivante", an < ici)}</div>
<section class="carte-v2 chiffres-v2">${[[B.actions, B.actions > 1 ? "pierres posées" : "pierre posée"], [jours, jours > 1 ? "jours actifs" : "jour actif"], [B.cycles, B.cycles > 1 ? "cycles terminés" : "cycle terminé"]].map(([n, t]) => `<p><b>${n.toLocaleString("fr-FR")}</b><span>${t}</span></p>`).join("")}</section>
${L.length ? `<section class="groupe pile"><h2>Par habitude</h2><ul class="liste-v2">${L.map(x => { const h = S.trouver(d, x.id); return `<li><button data-faire="fiche" data-id="${x.id}">${medaillon(h)}<span><b>${sur(x.nom)}</b><small>${s(x.actions, "pierre")}, ${s(x.cycles, "cycle terminé")}${an === ici && x.pierres ? `<br>Cycle en cours : ${x.pierres} sur 7` : ""}</small></span>${I.suite}</button></li>`; }).join("")}</ul><p class="petit">Un cycle compte dans l’année où sa septième pierre est posée, même s’il a commencé avant.</p></section>` : `<p class="repos">Aucune pierre en ${an}.<br>Une année se commence n’importe quel jour.</p>`}
${M.length ? `<section class="groupe pile"><h2>Reçues en ${an}</h2><ul class="distinctions">${M.map(x => [x, DISTINCTIONS.find(y => y.id === x.id)]).filter(([, y]) => y).map(([x, y]) => `<li><button data-faire="distinction" data-id="${x.id}">${imageMedaille(x.id)}<b>${y.nom}</b><small>${dateCourte(x.jour)}</small></button></li>`).join("")}</ul></section>` : ""}
<section class="carte-v2 pile depuis"><h2>Depuis le début</h2><p>${s(g.cycles, "cycle")}, ${g.n ? `niveau ${g.n}, ${g.titre}` : "au départ du chemin"}. Au 1er janvier, le bilan repart, mais tes cycles, ton niveau et tes récompenses restent.</p></section>`;
}

/* ---------- Mes récompenses ---------- */

function recompenses() {
  const n = C.profil(d).general.cycles, etatJoie = r => ({ vecue: "Vécue", acquise: "À toi, profites-en" }[r.etat] || (r.jalon ? `À ${s(r.jalon, "cycle")}, encore ${r.jalon - n}` : "Choisis à nouveau son moment")), a = d.ancien;
  return `${versProfil()}<header class="tete"><h1 tabindex="-1">Mes récompenses</h1></header>${devise("Ce qui est acquis le reste.")}
<section class="groupe pile"><h2>Distinctions</h2><ul class="distinctions">${DISTINCTIONS.map(x => { const y = d.distinctions.find(z => z.id === x.id); return `<li class="${y ? "" : "loin"}"><button data-faire="distinction" data-id="${x.id}">${imageMedaille(x.id)}<b>${x.nom}</b><small>${y ? `${y.jour ? R.dateDe(y.jour).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : ""}${y.preuves[0] ? `<br>${sur(y.preuves[0])}` : ""}` : x.quoi}</small></button></li>`; }).join("")}</ul></section>
<section class="groupe pile"><h2>Mes petites joies</h2><p>Promets-toi une vraie petite joie : un café avec un ami, une sortie, un livre.</p>${d.recompenses.length ? `<ul class="joies">${d.recompenses.map(r => `<li><span><b>${sur(r.nom)}</b><small>${etatJoie(r)}</small></span>${r.etat === "acquise" ? `<button class="lien" data-faire="vivre" data-id="${r.id}">C’est fait</button>` : r.etat === "prevue" && !r.jalon ? `<button class="lien" data-faire="joie" data-id="${r.id}">Choisir</button>` : `<button class="lien" data-faire="oterJoie" data-id="${r.id}" aria-label="Retirer ${sur(r.nom)}">Retirer</button>`}</li>`).join("")}</ul>` : ""}<button class="bouton second" data-faire="joie">Ajouter une joie</button></section>
${a && (a.xp || a.joursActifs) ? `<section class="groupe pile"><h2>Mon parcours avant la refonte</h2><p>Gardé tel quel, à part de tes cycles.</p><dl>${[["Niveau", `${a.niveau}, « ${a.titre} »`], ["Points", a.xp], ["Jours actifs", a.joursActifs], ["« 7 » construits", a.sept]].map(([k, v]) => `<div class="cote"><dt>${k}</dt><dd>${sur(v)}</dd></div>`).join("")}</dl></section>` : ""}`;
}
async function distinction(id) {
  const x = DISTINCTIONS.find(y => y.id === id), y = d.distinctions.find(z => z.id === id);
  await ouvrir(`<form method="dialog" class="pile grande-medaille ${y ? "" : "loin"}"><span class="ecrin">${imageMedaille(id)}</span><h2>${x.nom}</h2>${y ? `<p class="mot">${x.sens}</p><p class="petit">${x.quoi}${y.jour ? `. Reçue le ${R.dateDe(y.jour).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}` : ""}${y.preuves[0] ? `, ${sur(y.preuves[0])}` : ""}.</p>` : `<p>${x.quoi}.</p><p class="petit">Elle t’attend, sans date limite.</p>`}<button class="bouton second" value="non">Fermer</button></form>`);
}
async function joie(id) {
  const r = id && d.recompenses.find(x => x.id === id), g = C.profil(d).general, L = C.SEUILS.map((c, i) => [c, `Niveau ${i + 1} (${s(c, "cycle")})`]).filter(([c]) => c > g.cycles), choix = L.length ? L : [10, 25, 50].map(n => [g.cycles + n, `Dans ${n} cycles`]);
  const p = ouvrir(`<form method="dialog" class="pile fiche"><h2>${r ? "Quand te l’offrir ?" : "Une petite joie"}</h2><label class="case"><span>Ce que tu t’offriras</span><input name="nom" maxlength="80" required autocomplete="off" placeholder="Ex. : un café avec un ami" value="${sur(r?.nom || "")}"></label><label class="case"><span>À quel moment ?</span><select name="jalon">${choix.map(([c, t]) => `<option value="${c}">${t}</option>`).join("")}</select></label><button class="bouton" value="oui">Enregistrer</button><button class="bouton second" value="non" formnovalidate>Annuler</button></form>`), e = boite.querySelector("form").elements;
  if (await p !== "oui" || !e.nom.value.trim()) return; const x = { nom: e.nom.value.trim(), jalon: +e.jalon.value };
  r ? Object.assign(r, x) : d.recompenses.push({ id: S.nouvelId(), niveauV1: null, etat: "prevue", ...x }); afficher(true); garder() && dire("C’est promis.");
}

/* ---------- La Source ---------- */

// Un schéma à contempler, pas un tableau de notes : aucun nombre, et le centre éclaire toujours autant, quoi qu'on ait coché.
const ORDRE_SOURCE = C.DOMAINES_RPG.map(x => x.id);
const schema = mini => `<div class="schema ${mini ? "mini" : ""}"><svg viewBox="0 0 360 420" aria-hidden="true"><defs><linearGradient id="bras${mini ? "-m" : ""}" x1="0" x2="1"><stop offset="0" stop-color="#7E540E"/><stop offset=".38" stop-color="#B98425"/><stop offset=".5" stop-color="#F2CC74"/><stop offset=".62" stop-color="#B98425"/><stop offset="1" stop-color="#7E540E"/></linearGradient></defs>${ORDRE_SOURCE.map((_, i) => `<g transform="translate(180 210) rotate(${i * 60})"><path class="bras" fill="url(#bras${mini ? "-m" : ""})" d="M-17-58C-7-68-4-74-4-81C-4-88-7-93-16-103L16-103C7-93 4-88 4-81C4-74 7-68 17-58Z"/><ellipse class="lueur-bras" style="--i:${i}" cx="0" cy="-60" rx="5" ry="11"/></g>`).join("")}</svg><span class="centre-source"><svg viewBox="0 0 48 60" aria-hidden="true"><path d="M20.5 3h7v14h13v7h-13v32h-7V24h-13v-7h13z"/></svg>${mini ? "" : "<b>Jésus</b><em>La Source</em>"}</span>${ORDRE_SOURCE.map((id, i) => (mini ? `<span class="astre a${i}" style="--i:${i}">${rondDomaine(id)}</span>` : `<span class="astre a${i}" style="--i:${i}">${rondDomaine(id)}<b>${sur(id === "spirituel" ? d.domaines[id] || "Vie spirituelle" : nomCourt(id))}</b></span>`)).join("")}</div>`;
const nomGeste = r => S.trouver(d, r.action)?.nom || r.action;
function source() {
  const L = [...d.reflexions].reverse(), ligne = r => `<li><button data-faire="reflexion" data-id="${r.id}">${r.texte ? `<q>${sur(r.texte)}</q>` : ""}${r.action ? `<b>${sur(nomGeste(r))}</b>` : ""}<small>${[r.domaine ? sur(nomCourt(r.domaine)) : "", r.jour ? `${dateCourte(r.jour)} ${r.jour.slice(0, 4)}` : ""].filter(Boolean).join(", ")}</small></button></li>`;
  return `${versProfil()}<header class="tete"><h1 tabindex="-1">La Source</h1></header>${devise("Demeurer en Christ")}${schema()}
<section class="carte-v2 parole-source">${devise("Jean 15.5")}<p>Sans moi vous ne pouvez rien faire.</p><details class="aide"><summary>Lire en entier</summary>${parole(PAROLES.source)}${parole(PAROLES.vivre)}</details></section>
<p class="petit sens">Cette lumière ne dépend pas de tes pierres. Un jour sans rien cocher, elle brille autant : Dieu ne t’aime ni plus ni moins.</p>
${L.length ? `<section class="groupe pile"><h2>Ce que j’ai voulu vivre</h2><ul class="memoires vecu">${L.slice(0, 3).map(ligne).join("")}</ul>${L.length > 3 ? `<details class="aide"><summary>Voir tout (${L.length})</summary><ul class="memoires vecu">${L.slice(3).map(ligne).join("")}</ul></details>` : ""}</section>` : ""}`;
}
// Ce qui a été écrit avec l'ancienne fonction « Mettre en pratique » reste lisible ici.
async function reflexion(id) {
  const r = d.reflexions.find(x => x.id === id); if (!r) return;
  if (await ouvrir(`<form method="dialog" class="pile"><h2>Ce que j’ai voulu vivre</h2>${r.texte ? `<p class="citation">${sur(r.texte)}</p>` : ""}${r.action ? `<p>Mon geste : <b>${sur(nomGeste(r))}</b></p>` : ""}${r.jour ? `<p class="petit maj">${dateLongue(r.jour)}</p>` : ""}<button class="bouton second" value="non" autofocus>Fermer</button><button class="lien" value="oter">Retirer</button></form>`) !== "oter") return;
  const avant = [...d.reflexions]; d.reflexions = avant.filter(x => x !== r); afficher(true); garder() && dire("Retiré.", { nom: "Annuler", faire: () => { d.reflexions = avant; garder(); afficher(true); } });
}
// Le Rayonnement : après une pratique spirituelle, la lumière part du centre vers les six branches. Elle ne prend aucun toucher et ne donne aucun point.
let halo = null;
function rayonner() { halo?.remove(); const x = halo = Object.assign(document.createElement("div"), { className: `rayonnement ${doux() ? "doux" : ""}`, ariaHidden: "true", innerHTML: schema(true) }); document.body.append(x); setTimeout(() => x.remove(), doux() ? 1600 : 3600); }

/* ---------- Aujourd'hui ---------- */

// Le jour où la septième pierre est posée, on garde les sept pierres à l'écran. Le cycle suivant s'ouvre le lendemain.
function etat(h, jour) { const c = C.cyclesDe(d.faits, h.id), plein = !!fait(h.id, jour) && c.pierres === 0 && c.cycles.length > 0; return { ...c, plein, n: plein ? 7 : c.pierres }; }
const ordinal = n => (n === 1 ? "1er" : `${n}e`);
const rangee = (e, neuf) => `<span class="rangee ${e.plein ? "pleine" : e.n === 6 ? "presque" : ""}" role="img" aria-label="${s(e.n, "pierre")} sur 7">${[1, 2, 3, 4, 5, 6, 7].map(i => (neuf && i === e.n ? `<i class="${i === 7 ? "or" : ""}"><u style="--i:${i}" class="posee neuve"></u></i>` : `<i style="--i:${i}" class="${i <= e.n ? "posee" : ""} ${i === 7 ? "or" : ""}"></i>`)).join("")}</span>`;
function carte(h, jour) {
  const f = fait(h.id, jour), e = etat(h, jour), sem = h.rythme.genre === "semaine";
  const rang = e.cycles.length; // le compteur repart, le cycle reste : on le montre
  const detail = [e.plein ? `${ordinal(rang)} cycle terminé, gardé pour toujours` : rang ? `${ordinal(rang + 1)} cycle` : "", f?.type === "courte" ? "Version courte, même pierre" : "", h.mode === "remplacer" && h.alternative && !f ? `À la place : ${sur(h.alternative)}` : "", sem ? `${R.foisCetteSemaine(d.faits, h.id, jour)} sur ${h.rythme.fois} cette semaine` : ""].filter(Boolean).join(". ");
  return `<li class="hab ${f ? "faite" : ""} ${neuve === h.id ? "choc" : ""} ${neuve === h.id && e.plein ? "fete" : ""}" data-hab="${h.id}">${neuve === h.id && e.plein ? `<em class="alleluia" aria-hidden="true">Alléluia !</em>` : ""}${medaillon(h)}<div class="corps"><div class="ligne"><button class="nom" data-faire="fiche" data-id="${h.id}"><span>${sur(h.nom)}⁠${I.suite}</span></button><b class="compte" aria-hidden="true">${e.n}/7</b></div>${rangee(e, neuve === h.id)}${detail ? `<small>${detail}</small>` : ""}</div>
<button class="valider" data-faire="valider" data-id="${h.id}" aria-pressed="${!!f}" aria-label="${sur(h.nom)}, ${hier ? "fait hier" : "fait aujourd’hui"}"><i>${I.fait}</i></button>${!f && h.courte ? `<button class="courte" data-faire="courte" data-id="${h.id}"><span>Ou juste : ${sur(h.courte)}</span></button>` : ""}${f ? `<button class="courte ressenti" data-faire="ressentir" data-id="${h.id}" data-jour="${jour}">${I.plume}<span>${enMots(ressentiDe(h.id, jour)) || "Comment c’était ?"}</span></button>` : ""}</li>`;
}
const retourSemence = () => { try { return sessionStorage.getItem("semence") ? `<a class="semence" href="../">${I.retour}Semence</a>` : ""; } catch { return ""; } };
const devise = t => `<p class="devise"><span>${t}</span></p>`;

function accueil() {
  const jour = jourVu(), actives = de("active"), dues = actives.filter(h => R.aFaire(h, d.faits, jour)), autres = actives.filter(h => !dues.includes(h)), faites = dues.filter(h => fait(h.id, jour)).length, fort = journeeForte(jour), replie = fort && quandMeme !== jour, reste = aClasser().length;
  const absent = !fort && !hier && actives.length && R.absence(d.faits, jour) >= 3 && d.retourVu !== jour, L = Object.keys(d.faits[jour] || {}).length;
  page.style.setProperty("--lueur", Math.min(1, .45 + L * .11).toFixed(2));
  return `${retourSemence()}<header class="tete accueil-tete ${neuve ? "joie" : ""}"><span class="lointain" ${fond(lieuChoisi(d))} aria-hidden="true"></span><div><h1 tabindex="-1">${hier ? "Hier" : "Aujourd’hui"}</h1><p class="date">${dateLongue(jour)}${dues.length && !fort ? `, <span>${faites} sur ${dues.length}</span>` : ""}</p><p class="mot">${hier ? "Un oubli se rattrape." : fort ? "Un jour à la fois." : SOUS_TITRE}</p></div><a class="heros" href="#profil" data-heros aria-label="Mon profil"></a><button class="rond" data-faire="ajouter" aria-label="Ajouter une habitude">${I.plus}</button></header>
${fort ? refuge(fort) : ""}${absent ? `<section class="carte-v2 pile retour" aria-labelledby="t-retour"><h2 id="t-retour">Toutes tes pierres sont toujours là</h2><p>On reprend ? Une seule version courte suffit.</p><details class="aide"><summary>Qu’est-ce qui a coincé ?</summary><div class="puces" role="group" aria-label="Ce qui a coincé">${OBSTACLES.map(([n], i) => `<button data-faire="obstacle" data-id="${i}">${n}</button>`).join("")}</div><p class="conseil" aria-live="polite" hidden></p></details><button class="lien" data-faire="vu">Reprendre</button></section>` : ""}
${replie && dues.length ? `<button class="lien quand-meme" data-faire="quandMeme">Voir mes habitudes quand même</button>` : dues.length ? `<ul class="habs">${dues.map(h => carte(h, jour)).join("")}</ul>` : actives.length ? `<p class="repos">Rien de prévu. Le repos compte aussi.</p>` : `<section class="carte-v2 pile debut-v2">${rangee({ n: 3 })}<h2>${d.habitudes.length ? "Aucune habitude en cours" : "Bienvenue dans Sept Fois"}</h2><p>Chaque fois que tu agis, une pierre se pose. Sept pierres forment un cycle, et rien ne se perd.</p><button class="bouton" data-faire="creer">Créer ma première habitude</button><a class="bouton second" href="#habitudes">Choisir parmi des idées</a></section>`}
${!fort && dues.length && faites === dues.length ? `<p class="fini">Tout est fait. Tu peux t’arrêter là.</p>` : ""}
${actives.length ? `<button class="ranger ma-journee" data-faire="journee" data-id="${jour}">${I.journee}<span><b>Ma journée</b><small>${enMotsJour(journeeDe(jour)) || (hier ? "Comment tu te sentais ?" : "Comment tu te sens ?")}</small></span>${I.suite}</button>` : ""}
${autres.length && !replie ? `<details class="autres"><summary>Pas prévues ${hier ? "ce jour-là" : "aujourd’hui"} (${autres.length})</summary><ul class="habs">${autres.map(h => carte(h, jour)).join("")}</ul></details>` : ""}
${actives.length ? `<div class="outils"><button class="lien" data-faire="hier">${hier ? "Revenir à aujourd’hui" : "Cocher pour hier"}</button><button class="lien son" data-faire="son" aria-pressed="${d.reglages.sons}">${d.reglages.sons ? I.son : I.muet}Son</button><a class="lien" href="#habitudes">Mes habitudes</a></div>` : ""}
${reste && !fort ? `<button class="ranger" data-faire="classer"><span><b>${s(reste, "habitude")} à classer</b><small>Choisis leur domaine quand tu veux. Leurs cycles comptent déjà.</small></span>${I.suite}</button>` : ""}
<section class="verset"><p class="voix">Texte biblique</p>${parole(fort ? (fort.bas ? VERSETS.brise : DU_JOUR[3]) : DU_JOUR[R.jourSemaine(aujourdhui())])}</section>`;
}

/* ---------- Mes habitudes ---------- */

function habitudes() {
  const prise = q => d.habitudes.some(h => h.statut !== "archivee" && simple(h.nom) === simple(q.nom));
  const bloc = (titre, statut, note) => { const L = de(statut); return L.length ? `<section class="groupe pile"><h2>${titre}</h2>${note ? `<p class="petit">${note}</p>` : ""}<ul class="liste-v2">${L.map(h => { const c = C.cyclesDe(d.faits, h.id); return `<li><button data-faire="fiche" data-id="${h.id}">${medaillon(h)}<span><b>${sur(h.nom)}</b><small>${[nomDomaine(h.domaine), statut === "active" ? rythme(h).toLowerCase() : "", c.cycles.length ? s(c.cycles.length, "cycle") : ""].filter(Boolean).join(", ")}</small></span>${I.suite}</button></li>`; }).join("")}</ul></section>` : ""; };
  return `<a class="semence" href="#accueil">${I.retour}Aujourd’hui</a><header class="tete"><h1 tabindex="-1">Mes habitudes</h1><button class="rond" data-faire="ajouter" aria-label="Ajouter une habitude">${I.plus}</button></header>${devise("Rien de ce que tu as fait ne se perd.")}
${bloc("En cours", "active")}${bloc("En pause", "pause")}${bloc("Mes acquis", "acquise", "Ce que tu fais maintenant sans y penser.")}${bloc("Archives", "archivee", "Leurs cycles comptent toujours.")}
<section class="groupe pile"><h2 id="t-idees">Des idées</h2><p>Touche pour ajouter, touche encore pour retirer. Une à trois suffisent pour commencer.</p><div class="idees" role="group" aria-labelledby="t-idees">${IDEES.map((q, i) => `<label><input type="checkbox" name="idee" value="${i}" ${prise(q) ? "checked" : ""}>${image(visuel(q))}<span><b>${q.nom}</b><small>${rythme(q)}</small></span><i>${I.fait}</i></label>`).join("")}</div></section>`;
}

const erreur = () => `<header class="tete"><h1 tabindex="-1">Un souci de lecture</h1></header><section class="carte-v2 pile"><h2>Rien n’a été effacé</h2><p>${panne.message}</p><button class="bouton" data-faire="reessayer">Réessayer</button><button class="bouton second" data-faire="secours">Garder une copie de secours</button><button class="lien" data-faire="importer">Restaurer une copie</button></section>`;

/* ---------- Mes données ---------- */

const installee = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true, iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let invitation = null; addEventListener("beforeinstallprompt", e => { e.preventDefault(); invitation = e; });
const dateEntiere = j => `${dateCourte(j)} ${j.slice(0, 4)}`, derniereCopie = () => (d.copie ? `Dernière copie : ${dateEntiere(d.copie)}` : "Pas encore de copie");
function resume(x) { const P = C.profil(x), J = Object.keys(x.faits).sort(); return { habitudes: x.habitudes.filter(h => h.statut !== "archivee").length, actions: P.habitudes.reduce((t, h) => t + h.actions, 0), cycles: P.general.cycles, dernier: J.at(-1) || null, vide: !x.habitudes.length && !J.length }; }
const installation = () => (installee() ? "" : `<section class="carte-v2 pile installe"><h2>Installe l’application</h2><p>Dans le navigateur, le téléphone peut effacer les données d’un site que tu n’ouvres plus. Sur l’écran d’accueil, elles sont mieux protégées.</p>${iPhone ? `<ol><li>Ouvre cette page dans Safari.</li><li>Touche Partager (un carré avec une flèche vers le haut). Si tu ne le vois pas, touche d’abord « … ».</li><li>Choisis « Sur l’écran d’accueil », puis « Ajouter ».</li></ol>` : invitation ? `<button class="bouton second" data-faire="installer">Installer</button>` : `<p>Dans le menu de ton navigateur, choisis « Ajouter à l’écran d’accueil » ou « Installer ».</p>`}${d.habitudes.length ? `<p class="petit">Tu as déjà commencé ici ? Garde d’abord une copie, puis restaure-la dans l’application installée : sur iPhone, rien ne passe tout seul de l’une à l’autre.</p>` : ""}</section>`);
function donnees() {
  const r = resume(d), a = S.avantRestauration(stock), ra = a && resume(a);
  return `${versProfil()}<header class="tete"><h1 tabindex="-1">Mes données</h1></header>${devise("Elles restent sur ton appareil.")}
<section class="carte-v2 pile coffre"><dl class="contenu-copie">${[["habitude", r.habitudes], ["action", r.actions], ["cycle", r.cycles]].map(([m, n]) => `<div><dt>${m}${n > 1 ? "s" : ""}</dt><dd>${n}</dd></div>`).join("")}</dl><p class="petit">${derniereCopie()}</p><button class="bouton" data-faire="exporter" ${r.vide ? "disabled" : ""}>Garder une copie</button><button class="bouton second" data-faire="importer">Restaurer une copie</button><p class="petit">La copie est un fichier avec tout ton parcours, tes phrases personnelles comprises. Range-la dans un endroit à toi.</p></section>
${ra && !ra.vide ? `<button class="ranger" data-faire="revenir"><span><b>Revenir à avant la restauration</b><small>${s(ra.habitudes, "habitude")}, ${s(ra.actions, "action")}</small></span>${I.suite}</button>` : ""}
${installation()}
<section class="groupe pile"><h2>Confidentialité</h2><p>Pas de compte, pas de publicité, pas de mesure d’audience. Rien de ce que tu écris n’est envoyé.</p><p>Si tu changes de téléphone ou effaces les données du navigateur, ta copie est le seul moyen de tout retrouver.</p><button class="lien danger" data-faire="effacer">Tout effacer</button></section>`;
}
async function exporter() {
  const avant = d.copie; d.copie = aujourdhui(); const fichier = new File([S.exporter(d)], `sept-fois-${d.copie}.json`, { type: "application/json" });
  if (iPhone && navigator.canShare?.({ files: [fichier] })) try { await navigator.share({ files: [fichier] }); return copieGardee(); } catch (e) { if (e.name === "AbortError") { d.copie = avant; return; } }
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(fichier), download: fichier.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); copieGardee();
}
const copieGardee = () => { afficher(true); garder() && dire("Copie préparée. Vérifie qu’elle est bien rangée."); };
function importer() { const c = Object.assign(document.createElement("input"), { type: "file", accept: ".json,application/json" }); c.onchange = async () => { let t = ""; try { t = await c.files[0].text(); } catch { /* illisible : dit juste après */ } restaurer(t); }; c.click(); }
// On montre d'abord ce que contient la copie, à côté de ce qui est ici. Rien ne change avant l'accord.
async function restaurer(contenu) {
  let n; try { n = S.preparerImport(contenu); } catch (e) { return void ouvrir(`<form method="dialog" class="pile"><h2>Copie non reconnue</h2><p>${sur(e.message)}</p><p>Rien n’a changé sur cet appareil.</p><button class="bouton" value="non">D’accord</button></form>`); }
  const x = resume(n.donnees), ici = panne ? null : resume(d), deux = ici && !ici.vide, jour = r => (r.dernier ? dateEntiere(r.dernier) : "aucune"), moins = deux && x.actions < ici.actions;
  const rang = (t, f) => `<tr><th scope="row">${t}</th><td>${f(x)}</td>${deux ? `<td>${f(ici)}</td>` : ""}</tr>`;
  if (await ouvrir(`<form method="dialog" class="pile"><h2>${deux ? "Remplacer par la copie ?" : "Restaurer cette copie ?"}</h2><table class="compare"><thead><tr><td></td><th scope="col">Copie</th>${deux ? `<th scope="col">Ici</th>` : ""}</tr></thead><tbody>${rang("Habitudes", r => r.habitudes)}${rang("Actions", r => r.actions)}${rang("Cycles", r => r.cycles)}${rang("Dernière action", jour)}</tbody></table>${moins ? `<p class="attention">Cette copie contient moins d’actions que ton appareil.</p>` : ""}${deux ? `<p class="petit">Tes données actuelles seront mises de côté. Tu pourras y revenir.</p>` : ""}<button class="bouton" value="oui">${deux ? "Remplacer" : "Restaurer"}</button><button class="bouton second" value="non">Annuler</button></form>`) !== "oui") return;
  if (!S.remplacer(stock, n.donnees)) return dire("Pas assez de place sur l’appareil. Rien n’a changé.");
  hier = false; charger(); afficher(true); if (n.version === 1) { arrivee = n.bilan; await accueillir(); }
  if (!stock.provisoire) dire("Copie restaurée.", deux ? { nom: "Annuler", faire: retablir } : undefined); else garder();
}
function retablir() { if (!S.revenir(stock)) return dire("Impossible d’y revenir. Rien n’a changé."); hier = false; charger(); afficher(true); dire("Tes données d’avant sont de retour."); }
async function revenir() { const a = S.avantRestauration(stock); if (a && await demander({ titre: "Revenir à avant ?", texte: `Tu retrouves ${s(resume(a).actions, "action")}. Ce qui est ici maintenant sera mis de côté à son tour.`, oui: "Revenir" })) retablir(); }
async function effacer() {
  const r = await ouvrir(`<form method="dialog" class="pile"><h2>Tout effacer ?</h2><p>Tes habitudes, tes cycles, tes phrases et tes tenues disparaîtront de cet appareil. Sans copie, c’est définitif.</p><button class="bouton" value="copie">Garder une copie d’abord</button><button class="bouton danger" value="oui">Tout effacer</button><button class="bouton second" value="non">Annuler</button></form>`);
  if (r === "copie") return faire.exporter(); if (r !== "oui") return;
  S.toutEffacer(stock); d = vide(); hier = false; nouveautes = false; location.hash = "accueil"; setTimeout(() => dire("Tout est effacé."), 80);
}

/* ---------- Repères ---------- */

const QUESTIONS = [
  ["Et si je rate un jour ?", "Rien ne baisse, rien ne se perd. Ta pierre suivante t’attend, demain ou dans un mois. Dans une étude souvent citée (Lally et ses collègues, 2010), manquer une occasion ne changeait presque rien à la formation d’une habitude."],
  ["Pourquoi sept ?", "Pour Proverbes 24.16 : le juste tombe sept fois, et il se relève. Ce n’est pas une règle scientifique. Dans la même étude, une habitude mettait entre 18 et 254 jours à s’installer, selon la personne et le geste."],
  ["À quoi sert la version courte ?", "Aux jours difficiles. Une page, cinq minutes, trois objets rangés : elle pose la même pierre. Mieux vaut un petit geste que rien du tout."],
  ["Que dit mon niveau ?", "Combien de cycles tu as terminés. Il ne mesure ni ta foi, ni ta valeur, ni l’amour de Dieu pour toi. C’est pour cela que la vie spirituelle n’a pas de niveau à elle."],
  ["Combien d’habitudes choisir ?", "Une à trois pour commencer. Quand l’une devient naturelle, range-la dans tes acquis et fais de la place à une autre."],
  ["Et si c’est plus lourd qu’une habitude ?", "Une dépendance, une souffrance ou une fatigue qui dure ne se règle pas avec des pierres. Parles-en à quelqu’un de confiance, à ton pasteur ou à un médecin. Demander de l’aide, c’est aussi se relever."]
];
const reperes = () => `${versProfil()}<header class="tete"><h1 tabindex="-1">Repères</h1></header>${devise("Tomber, se relever, avancer.")}
<section class="carte-v2 regles"><ol><li><i class="une-pierre"></i><span><b>Une habitude faite, une pierre</b><small>Une par jour et par habitude.</small></span></li><li>${rangee({ n: 7, plein: true })}<span><b>Sept pierres, un cycle</b><small>Même si les jours ne se suivent pas.</small></span></li><li>${medaille(2)}<span><b>Des cycles, un niveau</b><small>Ce qui est acquis le reste.</small></span></li></ol></section>
<section class="questions">${QUESTIONS.map(([q, r]) => `<details><summary>${q}${I.suite}</summary><p>${r}</p></details>`).join("")}</section>
<section class="carte-v2">${parole(VERSETS.grace)}</section>
<p class="petit sens">Versets : Bible Louis Segond 1910. Cette application aide à tenir de petits gestes. Elle ne remplace ni ton Église, ni un pasteur, ni un professionnel de santé.</p>`;

/* ---------- Affichage ---------- */

const PAGES = { accueil: ["Aujourd’hui", accueil, "M5 6h14v14H5zM5 10.5h14M9 3.5v4M15 3.5v4"], profil: ["Mon profil", profil, "M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20c.6-4 3.3-6 7-6s6.4 2 7 6"], progression: ["Progression", progression, "M6 20v-6M12 20V9M18 20V4"], habitudes: ["Mes habitudes", habitudes], apparence: ["Mon apparence", apparence], recompenses: ["Mes récompenses", recompenses], source: ["La Source", source], donnees: ["Mes données", donnees], reperes: ["Repères", reperes], bilan: ["Bilan annuel", bilan] };
const SOUS = { habitudes: "accueil", apparence: "profil", recompenses: "profil", source: "profil", donnees: "profil", reperes: "profil", bilan: "progression" }; // la page principale de chaque sous-page
const lieu = () => { const h = location.hash.slice(1); return PAGES[h] ? h : "accueil"; };
let premiere = true;
// Les prochaines récompenses se chargent d'avance : elles s'ouvriront même sans internet.
const prevues = new Set();
function prevoir() { for (const x of [...d.droits.aVoir.slice(0, 4).map(i => PAR_ID[i]), prochain(d, EQUIPEMENTS), prochain(d, LIEUX)]) if (x && !prevues.has(x.id)) { prevues.add(x.id); new Image().src = x.image; } }
function afficher(sansBouger = false) {
  if (jourAffiche !== aujourdhui()) { jourAffiche = aujourdhui(); hier = false; }
  const l = lieu(); if (l !== "apparence") vitrine.essai = null; if ((SOUS[l] || l) !== "progression") Object.assign(suivi, { recul: 0, annee: null }); const ouvert = sansBouger && !!page.querySelector("details.autres[open]");
  page.innerHTML = typo(panne ? erreur() : PAGES[l][1]()); page.className = `v2 page-${l}`; document.body.classList.toggle("doux", doux()); neuve = null; placerHeros(); peindreOrigine();
  if (ouvert) page.querySelector("details.autres")?.setAttribute("open", "");
  for (const a of onglets.children) a.getAttribute("href") === "#" + (SOUS[l] || l) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  if (l === "profil") nouveautes = false; onglets.querySelector('[href="#profil"]').classList.toggle("nouveau", nouveautes || (d.droits.aVoir.length > 0 && (SOUS[l] || l) !== "profil"));
  document.title = l === "accueil" ? "Sept Fois" : `${PAGES[l][0]}, Sept Fois`;
  if (!sansBouger) { void page.offsetWidth; page.classList.add("arrivee"); scrollTo(0, 0); if (!premiere) page.querySelector("h1")?.focus({ preventScroll: true }); }
  premiere = false; if (!panne) setTimeout(prevoir, 1500);
}

/* ---------- Fenêtres ---------- */

// À l'ouverture, le navigateur sélectionne le premier bouton et l'entoure : on place plutôt le repère sur le titre, sauf s'il y a un texte à écrire.
const poserRepere = () => { if (document.activeElement.matches("textarea, input:not([type]), input[type=text]")) return; const t = boite.querySelector("h2") || boite; t.tabIndex = -1; t.focus({ preventScroll: true }); };
const ouvrir = html => { taire(); boite.innerHTML = typo(html); boite.returnValue = ""; boite.showModal(); poserRepere(); boite.scrollTop = 0; return new Promise(r => boite.addEventListener("close", () => r(boite.returnValue), { once: true })); };
const demander = ({ titre, texte, oui }) => ouvrir(`<form method="dialog" class="pile"><h2>${titre}</h2><p>${texte}</p><button class="bouton" value="oui">${oui}</button><button class="bouton second" value="non" autofocus>Annuler</button></form>`).then(r => r === "oui");
const choixDomaine = (nom, choisi, rien) => `<select name="${nom}"><option value="">${rien}</option>${C.DOMAINES_RPG.map(x => `<option value="${x.id}" ${x.id === choisi ? "selected" : ""}>${sur(nomDomaine(x.id))}</option>`).join("")}</select>`;

async function fiche(id) {
  const h = S.trouver(d, id); if (!h) return; const e = etat(h, jourVu()), derniers = C.faitsDe(d.faits, id).slice(-5).reverse(), vive = h.statut === "active";
  const infos = [["Je veux", h.objectif], ["À la place", h.alternative], ["Pourquoi", h.raison], ["Quand", h.declencheur], ["Version courte", h.courte]].filter(x => x[1]);
  const p = ouvrir(`<form method="dialog" class="pile fiche-v2"><header>${medaillon(h)}<div><h2>${sur(h.nom)}</h2><p class="petit">${sur(nomDomaine(h.domaine))}. ${{ active: rythme(h), pause: "En pause", acquise: "Dans mes acquis", archivee: "Archivée" }[h.statut]}</p></div></header>${rangee(e)}
<p class="bilan-v2"><span><b>${e.actions}</b> ${e.actions > 1 ? "actions" : "action"}</span><span><b>${e.cycles.length}</b> ${e.cycles.length > 1 ? "cycles terminés" : "cycle terminé"}</span></p>
${infos.length ? `<dl>${infos.map(([k, v]) => `<div><dt>${k}</dt><dd>${sur(v)}</dd></div>`).join("")}</dl>` : ""}
${selon(id)}
${derniers.length ? `<details class="aide"><summary>Les dernières fois</summary><ul class="fois">${derniers.map(f => `<li><span>${dateLongue(f.jour)}</span><small>${[f.type === "courte" ? "Version courte" : "", enMots(ressentiDe(id, f.jour))].filter(Boolean).join(". ")}</small></li>`).join("")}</ul></details>` : ""}
${vive ? `<button class="bouton" value="modifier">Modifier</button><div class="liens"><button class="lien" value="pause">Mettre en pause</button><button class="lien" value="acquise">C’est devenu naturel</button><button class="lien" value="retirer">Retirer</button></div>` : `<button class="bouton" value="active">Reprendre cette habitude</button>${h.statut === "archivee" ? "" : `<div class="liens"><button class="lien" value="modifier">Modifier</button><button class="lien" value="retirer">Retirer</button></div>`}`}
<button class="bouton second" value="non" autofocus>Fermer</button></form>`);
  boite.querySelector(".selon").addEventListener("change", e => { for (const x of boite.querySelectorAll("[data-selon]")) x.hidden = x.dataset.selon !== e.target.value; });
  const r = await p; if (r === "modifier") return modifier(id);
  if (r === "retirer") return retirer([id]);
  if (["pause", "acquise", "active"].includes(r)) { const avant = h.statut; S.changerStatut(d, id, r); if (accorder(d, aujourdhui())) nouveautes = true; afficher(true); if (garder()) dire({ pause: "En pause. Tes pierres t’attendent.", acquise: "Dans tes acquis. Belle étape.", active: "De retour dans ta journée." }[r], { nom: "Annuler", faire: () => { S.changerStatut(d, id, avant); garder(); afficher(true); } }); }
}
async function modifier(id, champ) {
  const h = S.trouver(d, id), avant = h.domaine, supposee = h.aConfirmer, r = await formulaire(h, champ); if (!r) return;
  const n = S.ecrireHabitude(d, { ...h, ...r }); let note = "Habitude modifiée.";
  if (n.domaine && n.domaine !== avant && (!avant || supposee)) S.classerHistorique(d, id, n.domaine);
  else if (n.domaine !== avant && etat(n, "").pierres) note = "Modifiée. Le nouveau domaine comptera au prochain cycle.";
  afficher(true); garder() && dire(note);
}
function retirer(ids, texte = "Retirée. Tes pierres restent comptées.") { const L = ids.map(i => S.retirer(d, i)).filter(Boolean); afficher(true); if (garder()) dire(texte, { nom: "Annuler", faire: () => { for (const f of L.reverse()) f(); garder(); afficher(true); } }); }

// Un seul formulaire, court : le nécessaire d'abord, les questions qui aident ensuite, toutes facultatives.
async function formulaire(h, champ, ici = null) {
  const v = h || { nom: "", courte: "", visuel: "", domaine: ici, mode: "construire", raison: "", declencheur: "", alternative: "", objectif: "", rythme: { genre: "jours", jours: [0, 1, 2, 3, 4, 5, 6] } }, sem = v.rythme?.genre === "semaine", jours = sem ? [0, 1, 2, 3, 4, 5, 6] : v.rythme?.jours || [0, 1, 2, 3, 4, 5, 6];
  const mot = (nom, titre, max, si = "") => `<label class="case" ${si ? `data-si="${si}"` : ""}><span>${titre}</span><input name="${nom}" maxlength="${max}" autocomplete="off" value="${sur(v[nom] || "")}"></label>`;
  const p = ouvrir(`<form method="dialog" class="pile fiche"><h2>${h ? "Modifier l’habitude" : "Nouvelle habitude"}</h2>
<fieldset class="choix modes"><legend class="lecteur">Ce que je veux</legend>${[["construire", "Construire", "une bonne habitude"], ["remplacer", "Remplacer", "ce que je veux réduire"]].map(([k, t, u]) => `<label><input type="radio" name="mode" value="${k}" ${v.mode === k ? "checked" : ""}><span><b>${t}</b><small>${u}</small></span></label>`).join("")}</fieldset>
<label class="case"><span data-titre></span><input name="nom" maxlength="60" required autocomplete="off" value="${sur(v.nom)}"></label>${mot("alternative", "Ce que je ferai à la place", 120, "remplacer")}${mot("courte", "Version courte, pour les jours difficiles (même pierre)", 60)}
<fieldset class="rangement"><legend>Où la ranger ?</legend><div>${C.DOMAINES_RPG.map(x => `<label><input type="radio" name="domaine" value="${x.id}" ${x.id === v.domaine ? "checked" : ""}><span>${image(IMAGE_DOMAINE[x.id])}<b>${sur(nomCourt(x.id))}</b></span></label>`).join("")}</div><p class="petit avis-domaine" aria-live="polite"></p></fieldset>
<fieldset class="choix"><legend>Rythme</legend><label><input type="radio" name="genre" value="jours" ${sem ? "" : "checked"}><span>Certains jours</span></label><label><input type="radio" name="genre" value="semaine" ${sem ? "checked" : ""}><span>Fois par semaine</span></label></fieldset>
<fieldset class="choix jours" data-si="jours"><legend class="lecteur">Jours</legend>${LETTRES.map((t, i) => `<label><input type="checkbox" name="jour" value="${i}" ${jours.includes(i) ? "checked" : ""}><span aria-hidden="true">${t}</span><span class="lecteur">${JOURS[i]}</span></label>`).join("")}</fieldset>
<fieldset class="choix jours" data-si="semaine"><legend class="lecteur">Nombre de fois par semaine</legend>${[1, 2, 3, 4, 5, 6].map(n => `<label><input type="radio" name="fois" value="${n}" ${(sem ? v.rythme.fois : 2) === n ? "checked" : ""}><span>${n}</span></label>`).join("")}</fieldset>
<details class="choisir"><summary>${image(visuel(v))}<span>Changer le visuel</span></summary>${grille(v.visuel)}</details>
<details class="aide" ${["raison", "declencheur", "objectif"].some(k => v[k]) ? "open" : ""}><summary>M’aider à tenir (facultatif)</summary><div class="pile">${mot("declencheur", "Quand, où, ou après quoi ?", 200)}${mot("raison", "Pourquoi c’est important pour moi ?", 300)}${mot("objectif", "À quoi verrai-je que c’est réussi ?", 120, "remplacer")}</div></details>
<button class="bouton" value="oui">Enregistrer</button><button class="bouton second" value="non" formnovalidate>Annuler</button></form>`);
  const f = boite.querySelector("form"), e = f.elements; let choisi = !!v.domaine;
  // On propose, on signale un choix surprenant, on n'interdit jamais : la même habitude peut avoir un autre sens pour quelqu'un.
  const avis = propose => {
    const p = f.querySelector(".avis-domaine"), x = e.domaine.value, cle = [x, propose, choisi, e.nom.value].join("|"); if (p.dataset.cle === cle) return; p.dataset.cle = cle; // ne pas refaire le bouton sous le doigt
    p.textContent = !x ? "Choisis maintenant, ou plus tard." : !choisi ? "Proposé d’après le nom. Tu peux changer." : "";
    if (choisi && x && propose && propose !== x) { p.textContent = typo(`D’habitude, « ${e.nom.value.trim()} » va plutôt dans ${nomCourt(propose)}. À toi de voir.`); const b = Object.assign(document.createElement("button"), { type: "button", className: "lien", textContent: `Ranger dans ${nomCourt(propose)}` }); b.onclick = () => { e.domaine.value = propose; ajuster(); e.nom.focus({ preventScroll: true }); }; p.append(" ", b); }
  };
  const ajuster = () => {
    const m = e.mode.value, x = EXEMPLES[m]; for (const b of f.querySelectorAll("[data-si]")) b.hidden = ![m, e.genre.value].includes(b.dataset.si);
    f.querySelector("[data-titre]").textContent = m === "remplacer" ? "Ce que je veux réduire ou arrêter" : "Ce que je veux faire"; for (const k of ["nom", "courte", "declencheur", "raison", "objectif", "alternative"]) e[k].placeholder = x[k] ? `Ex. : ${x[k]}` : "";
    const q = lireListe(e.nom.value).quetes[0], propose = (q && domainePropose(q)) || ""; if (!choisi) for (const r of e.domaine) r.checked = r.value === propose;
    avis(propose);
    f.querySelector("summary .visuel").src = `images/medaillons/${visuel({ nom: e.nom.value, visuel: e.visuel.value })}.webp`;
  };
  f.addEventListener("input", x => { if (x.target.name === "domaine") choisi = true; ajuster(); }); f.addEventListener("change", x => { if (x.target.name === "domaine") choisi = true; if (x.target.name === "visuel") f.querySelector(".choisir").open = false; ajuster(); }); ajuster();
  if (champ) { const c = e[champ]; const t = c.closest("details"); if (t) t.open = true; c.focus(); }
  if (await p !== "oui" || !e.nom.value.trim()) return null; const val = k => e[k].value, m = val("mode");
  return { nom: val("nom"), courte: val("courte"), domaine: val("domaine") || null, visuel: val("visuel"), mode: m, raison: val("raison"), declencheur: val("declencheur"), alternative: m === "remplacer" ? val("alternative") : "", objectif: m === "remplacer" ? val("objectif") : "", rythme: val("genre") === "semaine" ? { genre: "semaine", fois: +val("fois") } : { genre: "jours", jours: [...e.jour].filter(c => c.checked).map(c => +c.value) } };
}

const depuis = q => ({ nom: q.nom, courte: q.courte, visuel: q.visuel || "", rythme: q.rythme, domaine: domainePropose(q) });
async function plusieurs() {
  let texte = "", note = "";
  for (;;) {
    const p = ouvrir(`<form method="dialog" class="pile fiche"><h2>Ajouter plusieurs habitudes</h2>${note ? `<p class="fini" role="alert">${note}</p>` : ""}<label class="case"><span>Colle ta liste, une habitude par ligne</span><textarea name="liste" rows="6" maxlength="6000" required placeholder="Boire de l’eau&#10;Courir 3 fois par semaine&#10;Appeler maman le dimanche">${sur(texte)}</textarea></label><button class="bouton" value="voir">Voir l’aperçu</button>
<fieldset class="groupes"><legend>Ou pars d’un groupe</legend>${GROUPES.map((g, i) => `<button value="${i}" formnovalidate>${image(g.visuel)}${g.nom}</button>`).join("")}</fieldset>
<details class="aide"><summary>Faire ma liste avec une IA</summary><p>Copie cette consigne dans ton IA, réponds à ses questions, puis colle sa liste ici.</p><textarea name="consigne" rows="5" readonly aria-label="Consigne pour une IA">${CONSIGNE_V2}</textarea><button type="button" class="bouton second" data-copier>Copier la consigne</button></details><button class="bouton second" value="non" formnovalidate>Annuler</button></form>`), e = boite.querySelector("form").elements;
    boite.querySelector("[data-copier]").onclick = async x => { const b = x.currentTarget; try { await navigator.clipboard.writeText(CONSIGNE_V2); b.textContent = "Consigne copiée"; } catch { e.consigne.focus(); e.consigne.select(); b.textContent = "Sélectionnée : touche Copier"; } };
    const r = await p; texte = e.liste.value; if (r !== "voir" && !GROUPES[r]) return [];
    const lot = lireListe(GROUPES[r]?.quetes || texte, d.habitudes.filter(h => h.statut !== "archivee").map(h => h.nom));
    if (!lot.quetes.length) { note = lot.doublons ? "Ces habitudes sont déjà dans ta liste." : "Je n’ai trouvé aucune habitude. Écris-en une par ligne."; continue; }
    note = ""; const L = await verifier(lot); if (L) return L;
  }
}
async function verifier({ quetes, doublons, trop }) { // les habitudes ajoutées, [] si on annule, null pour revenir à la liste
  const Q = quetes.map(depuis), mis = [doublons ? `${s(doublons, "doublon")} de côté.` : "", trop ? `${MAX_LISTE} habitudes au maximum à la fois : ${trop} en trop.` : ""].filter(Boolean).join(" ");
  const p = ouvrir(`<form method="dialog" class="pile fiche apercu"><h2>${Q.length > 1 ? "Vérifie tes habitudes" : "Vérifie ton habitude"}</h2><p>Décoche ce qui peut attendre. Touche un visuel pour le changer.${mis ? " " + mis : ""}</p><ul class="lot">${Q.map((q, i) => `<li><button type="button" class="changer" data-i="${i}" aria-expanded="false" aria-label="Changer le visuel de ${sur(q.nom)}">${image(visuel(q))}</button><label><span><b>${sur(q.nom)}</b><small>${rythme(q)}, ${nomDomaine(q.domaine).toLowerCase()}</small></span><input type="checkbox" name="garde" value="${i}" checked><i>${I.fait}</i></label></li>`).join("")}</ul><p class="petit conseil" aria-live="polite"></p><button class="bouton" value="oui"></button><button class="bouton second" value="retour">Revenir à la liste</button><button class="lien" value="non">Annuler</button></form>`);
  const f = boite.querySelector("form"), gardees = () => [...f.querySelectorAll('[name="garde"]:checked')].map(c => Q[c.value]);
  const compter = () => { const n = gardees().length, b = f.querySelector('[value="oui"]'); b.disabled = !n; b.textContent = n ? `Ajouter ${s(n, "habitude")}` : "Rien à ajouter"; f.querySelector(".conseil").textContent = n > 3 ? "Trois nouvelles habitudes à la fois, c’est souvent plus facile à tenir. Tu pourras ajouter les autres plus tard." : ""; };
  const fermer = () => { f.querySelector(".grille")?.remove(); f.querySelector('[aria-expanded="true"]')?.setAttribute("aria-expanded", "false"); };
  f.addEventListener("click", x => { const b = x.target.closest(".changer"); if (!b) return; const ouvert = b.getAttribute("aria-expanded") === "true"; fermer(); if (!ouvert) { b.setAttribute("aria-expanded", "true"); b.parentElement.insertAdjacentHTML("beforeend", grille(visuel(Q[b.dataset.i]))); } });
  f.addEventListener("change", x => { if (x.target.name === "visuel") { const b = f.querySelector('[aria-expanded="true"]'); Q[b.dataset.i].visuel = x.target.value; b.querySelector("img").src = `images/medaillons/${x.target.value}.webp`; fermer(); b.focus(); } compter(); });
  compter(); const r = await p; return r === "retour" ? null : r === "oui" ? gardees().map(q => S.ecrireHabitude(d, q)) : [];
}

async function classer() {
  const L = aClasser(); if (!L.length) return;
  const p = ouvrir(`<form method="dialog" class="pile fiche"><h2>Dans quel domaine ?</h2><p>Leurs cycles comptent déjà. Le domaine sert seulement à les ranger dans ton profil.</p>${L.map(h => `<label class="case"><span>${sur(h.nom)}</span>${choixDomaine(h.id, null, "Plus tard")}</label>`).join("")}<button class="bouton" value="oui">Enregistrer</button><button class="bouton second" value="non">Plus tard</button></form>`), f = boite.querySelector("form");
  if (await p !== "oui") return; let n = 0; for (const h of L) { const x = f.querySelector(`[name="${h.id}"]`).value; if (x && S.classerHistorique(d, h.id, x)) n++; }
  afficher(true); garder() && dire(n ? `${s(n, "habitude classée")}.` : "Rien de changé.");
}
// Une seule fois, au passage de l'ancienne version : ce qui est repris, et pourquoi le numéro de niveau change.
async function accueillir() {
  const b = arrivee; arrivee = null; if (!b.faits && !d.habitudes.length) return;
  await ouvrir(`<form method="dialog" class="pile"><h2>Tout est là</h2><p>Sept Fois a changé. Tes ${s(b.faits, "action")} sont ${b.faits > 1 ? "reprises" : "reprise"}, une par une : cela fait déjà <b>${s(b.nouveau.cycles, "cycle terminé")}</b>.</p>${rangee({ n: 7, plein: true })}<p>Avant, l’application comptait des points. Maintenant, faire sept fois la même habitude termine un cycle. C’est tout.</p><p class="petit">Le numéro de ton niveau peut donc changer. L’ancien (niveau ${b.ancien.niveau}, « ${b.ancien.titre} », ${b.ancien.xp} points) est gardé, avec tes tenues et tes récompenses. Tes décors ont pris leur nouvelle image.</p><button class="bouton" value="oui">Continuer</button></form>`);
  if (b.habitudesAClasser) await classer();
}

/* ---------- Actions ---------- */

function poser(id, type) {
  const niveau = C.profil(d).general.n, r = S.poser(d, id, jourVu(), type); if (!r) return afficher(); neuve = r.nouveau ? id : null; if (r.nouveau && d.reglages.sons) sonner(r.cycleClos, doux() ? 0 : IMPACT); if (r.nouveau && d.reglages.vibrations) toucher(r.cycleClos, doux() ? 0 : IMPACT); if (r.nouveau && accorder(d, aujourdhui())) nouveautes = true; const haut = page.querySelector(`[data-hab="${id}"]`)?.getBoundingClientRect().top; afficher(true);
  const li = page.querySelector(`[data-hab="${id}"]`); if (li && haut !== undefined) scrollBy(0, li.getBoundingClientRect().top - haut); li?.querySelector(".valider").focus({ preventScroll: true });
  if (!garder()) return; navigator.storage?.persist?.().catch(() => {});
  const g = C.profil(d).general;
  if (!r.cycleClos) { if (r.nouveau && d.reglages.rayonnement && S.trouver(d, id).domaine === "spirituel") rayonner(); return; } const bilan = { nom: "Faire le point", faire: () => point(id) }; dire(g.n > niveau ? `Alléluia ! Niveau ${g.n}, ${g.titre}.` : "Alléluia ! Un cycle de plus.", bilan);
  if (d.droits.aVoir.length) { patienter(); attente = setTimeout(() => { attente = null; if (!boite.open && lieu() === "accueil" && !document.hidden) { rappel = bilan; decouvrir(); } }, doux() ? 1800 : 3000); }
}
async function point(id) {
  const h = S.trouver(d, id), clos = C.cyclesDe(d.faits, id).cycles.at(-1); if (!h || !clos) return; const m = memoireDe(id, clos.cloture);
  const r = await ouvrir(`<form method="dialog" class="pile fiche"><h2>Sept fois « ${sur(h.nom)} »</h2>${zoneSouvenir(m?.texte || "")}<fieldset class="choix vecu-choix"><legend>Comment tu le vis ?</legend>${[["naturel", "Ça devient naturel"], ["vient", "Ça vient, je continue"], ["dur", "C’est encore difficile"]].map(([k, t]) => `<label><input type="radio" name="vecu" value="${k}"><span>${t}</span></label>`).join("")}</fieldset><p class="petit">Tout est facultatif. Ta phrase t’attendra dans Progression.</p><button class="bouton" value="oui">Garder</button><button class="bouton second" value="non">Passer</button></form>`), e = boite.querySelector("form").elements, t = e.souvenir.value, v = e.vecu.value;
  if (r !== "oui") return; if (m || t.trim()) memoriser(id, clos.cloture, t); else if (v === "vient") dire("Continue à ton rythme.");
  if (v === "dur") return modifier(id, "courte");
  if (v === "naturel" && await demander({ titre: "La ranger dans tes acquis ?", texte: "Elle quitte ta liste du jour. Tes cycles restent, et tu peux la reprendre quand tu veux.", oui: "Ranger dans mes acquis" })) { S.changerStatut(d, id, "acquise"); if (accorder(d, aujourdhui())) nouveautes = true; afficher(true); garder() && dire("Dans tes acquis. Belle étape."); }
}
const faire = {
  async valider(id) {
    const j = jourVu(); if (!fait(id, j)) return poser(id, "normale");
    if (S.annulationDefaitUnCycle(d, id) && !await demander({ titre: "Retirer cette pierre ?", texte: "C’est elle qui terminait le cycle. Il se rouvrira avec six pierres, et tu pourras la reposer.", oui: "Retirer la pierre" })) return;
    S.annuler(d, id, j); afficher(true); garder(); page.querySelector(`.valider[data-id="${id}"]`)?.focus({ preventScroll: true });
  },
  son() { d.reglages.sons = !d.reglages.sons; afficher(true); garder(); if (d.reglages.sons) sonner(false, 0); page.querySelector(".son")?.focus({ preventScroll: true }); },
  courte: id => poser(id, "courte"), fiche, classer, domaine, reglages, joie, distinction, jour, reflexion, journee, normale, quandMeme() { quandMeme = jourVu(); const y = scrollY; afficher(true); scrollTo(0, y); page.querySelector(".hab button")?.focus({ preventScroll: true }); }, ressentir: (id, b) => ressentir(id, b.dataset.jour), souvenir: (id, b) => souvenir(id, b.dataset.jour),
  reculer(n, b) { const y = b.getBoundingClientRect().top; suivi.recul = Math.max(0, suivi.recul + +n); suivreFleche(b, y); }, annee(n, b) { const y = b.getBoundingClientRect().top; suivi.annee = +n; suivreFleche(b, y); },
  regarder, decouvrir, voirPiece(id) { vitrine.essai = PAR_ID[id]; vitrine.genre = PAR_ID[id].genre; },
  collection(g) { vitrine.genre = g; vitrine.essai = null; afficher(true); page.querySelector(`[data-faire="collection"][data-id="${g}"]`).focus({ preventScroll: true }); },
  porter(id) { const x = PAR_ID[id]; if (!aDroit(d, id)) return; d.perso[x.genre === "tenues" ? "apparence" : "lieu"] = id; vitrine.essai = x; d.droits.aVoir = d.droits.aVoir.filter(y => y !== id); const y = scrollY; afficher(true); scrollTo(0, y); garder() && dire(x.genre === "tenues" ? "C’est porté." : "Décor en place."); page.querySelector(`.planche [data-id="${id}"]`)?.focus({ preventScroll: true }); },
  tenue(n) { d.perso.tenue = +n; d.perso.apparence = ORIGINE; vitrine.essai = null; choisir("tenue", n); },
  vivre(id) { d.recompenses.find(r => r.id === id).etat = "vecue"; afficher(true); garder() && dire("Profite, c’est pour ça qu’elle est là."); },
  oterJoie(id) { const i = d.recompenses.findIndex(r => r.id === id), [r] = d.recompenses.splice(i, 1); afficher(true); garder() && dire("Retirée.", { nom: "Annuler", faire: () => { d.recompenses.splice(i, 0, r); garder(); afficher(true); } }); },
  horsDomaine: () => ouvrir(`<form method="dialog" class="pile"><h2>Des cycles d’avant</h2><p>Ils viennent d’habitudes dont le domaine n’était pas connu. Ils restent comptés dans ton niveau général.</p><button class="bouton" value="oui">D’accord</button></form>`),
  hier() { hier = !hier; afficher(); }, vu() { d.retourVu = aujourdhui(); garder(); afficher(true); },
  obstacle(i, b) { for (const x of b.parentElement.children) x.removeAttribute("aria-pressed"); b.setAttribute("aria-pressed", "true"); const p = page.querySelector(".retour .conseil"); p.hidden = false; p.textContent = typo(OBSTACLES[i][1]); const h = de("active"); if (h.length === 1) { const l = Object.assign(document.createElement("button"), { className: "lien", textContent: "Adapter mon habitude" }); l.onclick = () => modifier(h[0].id, OBSTACLES[i][2]); p.append(" ", l); } },
  async ajouter() { const r = await ouvrir(`<form method="dialog" class="pile"><h2>Ajouter</h2><button class="bouton" value="creer">Créer une habitude</button><button class="bouton second" value="plusieurs">Coller une liste ou un groupe</button><button class="bouton second" value="idees">Choisir parmi des idées</button><button class="lien" value="non">Annuler</button></form>`); if (r === "idees") { if (lieu() !== "habitudes") location.hash = "habitudes"; setTimeout(() => document.getElementById("t-idees")?.scrollIntoView({ block: "start" }), 60); } else return faire[r]?.(); },
  async creer(ici) { const r = await formulaire(null, "", C.domaineConnu(ici) ? ici : null); if (r && S.ecrireHabitude(d, r)) { afficher(true); garder() && dire(r.domaine ? `Ajoutée dans ${nomCourt(r.domaine)}.` : "Habitude ajoutée."); } },
  async plusieurs() { const L = await plusieurs(); if (L.length) { afficher(true); garder() && dire(`${s(L.length, "habitude ajoutée")}.`, { nom: "Annuler", faire: () => { for (const h of L) S.retirer(d, h.id); garder(); afficher(true); } }); } },
  exporter, importer, revenir, effacer, async installer() { await invitation?.prompt(); invitation = null; afficher(true); },
  reessayer() { charger(); afficher(); },
  secours() { let t = {}; for (const k of [S.V1, S.V2]) t[k] = stock.getItem(k); const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([JSON.stringify(t)], { type: "application/json" })), download: "sept-fois-secours.json" }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
};
// La flèche touchée reste sous le doigt. Arrivé au bout, on passe la main à l'autre.
function suivreFleche(b, haut) { const cote = b.classList.contains("apres"); afficher(true); const L = [...page.querySelectorAll(".fleche")], n = L.find(x => x.classList.contains("apres") === cote); scrollBy(0, n.getBoundingClientRect().top - haut); (n.disabled ? L.find(x => x !== n) : n).focus({ preventScroll: true }); }
function choisir(quoi, id) { afficher(true); garder(); page.querySelector(`[data-faire="${quoi}"][data-id="${id}"]`)?.focus({ preventScroll: true }); }
page.addEventListener("click", e => { const b = e.target.closest("[data-faire]"); if (b) faire[b.dataset.faire](b.dataset.id, b); });
page.addEventListener("change", e => {
  if (["teint", "cheveux"].includes(e.target.name)) { d.perso[e.target.name] = e.target.value; placerHeros(); peindreOrigine(); return void garder(); }
  if (e.target.name === "arbre") { suivi.domaine = e.target.value; afficher(true); return void page.querySelector('[name="arbre"]').focus({ preventScroll: true }); }
  if (e.target.name !== "idee") return; const { value, checked } = e.target, q = IDEES[value], ici = () => page.querySelector(`[name="idee"][value="${value}"]`), haut = ici().parentElement.getBoundingClientRect().top;
  if (checked) { const vieille = d.habitudes.find(h => h.statut === "archivee" && simple(h.nom) === simple(q.nom)); if (vieille) S.changerStatut(d, vieille.id, "active"); const n = vieille || S.ecrireHabitude(d, depuis(q)); afficher(true); garder() && dire(vieille ? "De retour, avec ses pierres." : "Habitude ajoutée.", { nom: "Annuler", faire: () => { S.retirer(d, n.id); garder(); afficher(true); } }); }
  else retirer(d.habitudes.filter(h => h.statut !== "archivee" && simple(h.nom) === simple(q.nom)).map(h => h.id));
  scrollBy(0, ici().parentElement.getBoundingClientRect().top - haut); ici().focus({ preventScroll: true });
});
page.addEventListener("toggle", e => { if (e.target.matches(".origine")) { vitrine.origine = e.target.open; peindreOrigine(); } }, true);
addEventListener("hashchange", () => { taire(); halo?.remove(); if (boite.open) boite.close(); hier = false; afficher(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && jourAffiche !== aujourdhui() && !boite.open) afficher(true); });
addEventListener("storage", e => { if (e.key === S.V2 || e.key === null) { charger(); if (!boite.open) afficher(true); } });
onglets.innerHTML = Object.entries(PAGES).filter(([, x]) => x[2]).map(([k, [t, , x]]) => `<a href="#${k}">${dessin(x)}${t}</a>`).join("");
const demarrer = () => { charger(); afficher(); if (arrivee) accueillir(); };
demarrer();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
