import { QUALITES, MOMENTS, GALATES, CEP } from "./donnees.js";
import * as S from "./stockage.js";

const page = document.getElementById("page"), onglets = document.getElementById("onglets"), boite = document.getElementById("boite"), message = document.getElementById("message");
const qualite = id => QUALITES.find(q => q.id === id);
const sur = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Espaces insécables avant la ponctuation française
const typo = h => h.replace(/ ([;:?!»])/g, "\u202f$1").replace(/« /g, "«\u202f");
const maj = t => t[0].toUpperCase() + t.slice(1);
const jour = d => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const installee = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let invitation = null; // invitation d'installation proposée par Android et les ordinateurs

const dessin = d => `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  retour: dessin("M15 5l-7 7 7 7"), avance: dessin("M9 5l7 7-7 7"), fait: dessin("M5 12.5l4.5 4.5L19 7.5"), fermer: dessin("M6 6l12 12M18 6L6 18"),
  parcours: dessin("M12 3v4M7 5h10M9 11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM14.5 11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM20 11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM11.8 15.6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM17.2 15.6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM14.5 20a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z"),
  carnet: dessin("M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2zM6 17a2 2 0 0 1 2-1h11M10 8h5M10 11.5h5"),
  reperes: dessin("M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z")
};

const parole = (q, balise = "figure") => `<${balise} class="parole"><blockquote>« ${q.texte.replace(/\n/g, "<br>")} »</blockquote><figcaption>${q.ref}</figcaption></${balise}>`;
const ETATS = { vert: "à découvrir", dore: "parcouru" };
const etat = q => S.etape(q.id).fini ? "dore" : "vert";
const vignettes = (liste, titre, appel) => `<nav class="vignettes" aria-label="${titre}">${liste.map(q => `<a class="vignette" href="#${q.id}"><img src="images/${q.id}-petit.webp" alt="" loading="lazy" width="384" height="384"><i class="pastille">${etat(q) === "dore" ? I.fait : I.avance}</i>${appel?.id === q.id ? `<small>${appel.mot}</small>` : ""}<b>${q.nom}</b></a>`).join("")}</nav>`;
// Place de chaque fruit sur l'arbre, en % de l'image (centre du fruit), dans l'ordre de Galates.
const PLACES = [[45, 10], [17, 23], [50, 29], [80, 25], [14, 41], [46, 48], [83, 44], [24, 58], [78, 64]];
// La lumière n'éclaire l'arbre qu'autour des fruits terminés. Quand les neuf le sont, il est éclairé en entier.
let dejaVus = null;
const eclaire = (ids, classe = "") => {
  const tache = q => { const [x, y] = PLACES[QUALITES.findIndex(a => a.id === q)]; return `radial-gradient(calc(var(--rayon) * 33%) calc(var(--rayon) * 25%) at ${x}% ${y}%, #000 42%, transparent)`; };
  const sol = `radial-gradient(62% 48% at 45% 88%, rgb(0 0 0 / ${(ids.length / 9).toFixed(2)}) 45%, transparent)`, m = ids.length === 9 ? "none" : [...ids.map(tache), sol].join(",");
  return `<img class="tronc eclaire ${classe}" src="images/arbre.webp" alt="" width="1122" height="1402" style="-webkit-mask-image:${m};mask-image:${m}">`;
};
// Le fruit en vedette et son écho géant : la signature visuelle de l'application.
const decor = (q, classe = "") => `<div class="decor ${classe}" data-q="${q.id}" aria-hidden="true"><img class="echo" src="images/${q.id}.webp" alt=""><img class="vrai" src="images/${q.id}.webp" alt=""></div>`;
const carteNote = x => `<article class="carte note">${x.qualite ? `<img src="images/${x.qualite}-petit.webp" alt="" width="300" height="300">` : ""}<p class="voix">${[qualite(x.qualite)?.nom, { reflexion: "Réflexion", vecu: "Ce que j’ai vécu", libre: "Note libre" }[x.genre], jour(x.date)].filter(Boolean).join(", ")}</p>
<p class="texte" data-note="${sur(x.id)}"></p><div class="liens"><button class="lien" data-faire="modifier" data-id="${sur(x.id)}">Modifier</button><button class="lien danger" data-faire="supprimer" data-id="${sur(x.id)}">Supprimer</button></div></article>`;

function installation() {
  if (installee()) return "";
  const comment = iPhone ? `<ol><li>Ouvre cette page dans Safari.</li><li>Touche le bouton Partager (un carré avec une flèche vers le haut). Si tu ne le vois pas, touche d’abord « … ».</li><li>Choisis « Sur l’écran d’accueil », puis « Ajouter ».</li></ol>`
    : invitation ? `<button class="bouton second" data-faire="installer">Installer l’application</button>`
    : `<p>Dans le menu de ton navigateur, choisis « Ajouter à l’écran d’accueil » ou « Installer ».</p>`;
  return `<section class="carte pile installation"><h2>Garde l’application à portée de main</h2>${comment}<p class="petit">Installe-la avant d’écrire : sur iPhone, les notes prises dans Safari ne passent pas toutes seules dans l’application installée.</p></section>`;
}

// Bouton de retour, seulement si l'on vient de la page Semence (voir semence/accueil.js)
const retourSemence = () => `<a class="vers-semence" href="../" aria-label="Retour aux démonstrations">${I.retour}Démo</a>`;

/* ---------- Pages ---------- */

function accueil() {
  const tout = QUALITES.every(q => S.etape(q.id).fini);
  const vecue = QUALITES.filter(q => { const e = S.etape(q.id); return e.fini && !e.encours && e.action !== null && !e.retourVu; }).sort((a, b) => (S.etape(b.id).finiLe || "").localeCompare(S.etape(a.id).finiLe || ""))[0];
  const suite = QUALITES.find(q => S.etape(q.id).encours) || QUALITES.find(q => !S.etape(q.id).fini), e = suite && S.etape(suite.id);
  const finis = QUALITES.filter(q => S.etape(q.id).fini).map(q => q.id), neufs = dejaVus ? finis.filter(x => !dejaVus.includes(x)) : [], anciens = finis.filter(x => !neufs.includes(x));
  dejaVus = finis;
  const debut = suite ? QUALITES.indexOf(suite) : 0;
  return `${retourSemence()}<div class="salon"><div class="bloc v2-heading"><p class="voix">Galates 5.22-23</p><h1 id="titre" tabindex="-1">Le fruit de l’Esprit</h1><p>${tout ? "L’arbre est en pleine lumière. Reviens à chaque fruit quand tu veux." : finis.length ? "La lumière gagne à chaque étape. Touche un fruit pour continuer." : "Neuf qualités, un seul fruit. Touche un fruit, et la lumière commencera à se lever."}</p></div><section class="scene" aria-labelledby="titre"><div class="ciel" aria-hidden="true"></div>
<div class="arbre"><img class="tronc ombre" src="images/arbre.webp" alt="" width="1122" height="1402">${anciens.length ? eclaire(anciens) : ""}${neufs.length ? eclaire(neufs, "neuf") : ""}${QUALITES.map((q, i) => `<a class="fruit ${etat(q)}" href="#${q.id}" style="left:${PLACES[i][0]}%;top:${PLACES[i][1]}%;--i:${i}" aria-label="${q.nom}, ${ETATS[etat(q)]}"><img src="images/${q.id}-petit.webp" alt="" width="384" height="384">${q === suite ? `<span class="appel" aria-hidden="true">${e.encours ? "Reprendre" : "Commencer"}</span>` : ""}</a>`).join("")}</div></section>
<section class="v2-progress" aria-label="Progression du parcours"><div class="v2-progress-head"><span>Ton parcours</span><strong>${finis.length} / 9</strong></div><div class="v2-progress-bar" aria-hidden="true">${QUALITES.map(q=>`<i class="${S.etape(q.id).fini?"fait":""}"></i>`).join("")}</div><p class="petit">Étapes parcourues, pas une mesure de ta foi.</p></section>
${suite ? `<section class="v2-next"><img src="images/${suite.id}-petit.webp" alt=""><div><p class="voix">Prochaine étape</p><h2>${suite.nom}</h2><a class="bouton" href="#${suite.id}">${e.encours?"Reprendre":"Découvrir"}</a></div></section>` : ""}
<div class="v2-atlas-heading"><h2>Les neuf qualités</h2></div>
${vignettes(QUALITES,"Les neuf qualités",suite&&{id:suite.id,mot:e.encours?"Reprendre":"Commencer"}).replace('class="vignettes"','class="vignettes atlas"')}
${vecue ? `<section class="bloc carte pile"><p class="voix">${vecue.nom}, l’action que tu as choisie</p><p class="action">${vecue.actions[S.etape(vecue.id).action]}</p><div class="liens"><button class="lien" data-faire="vecu" data-id="${vecue.id}">Raconter ce que j’ai vécu</button><button class="lien" data-faire="passer" data-id="${vecue.id}">Passer</button></div></section>` : ""}
<section class="bloc pile"><p class="voix">Texte biblique</p>${parole(GALATES)}</section>
<section class="bloc pile"><p class="voix">Explication</p><h2>Neuf qualités, un seul fruit</h2><p>Paul n’écrit pas « les fruits », mais « le fruit », au singulier. Les neuf fruits de l’arbre sont des images pour aider à retenir. Elles décrivent une seule vie, celle que l’Esprit fait grandir en nous.</p><p class="petit">Au départ, l’arbre est dans la nuit. À chaque étape terminée, un fruit s’éclaire et le jour se lève un peu plus. C’est une image de ton parcours dans l’application : elle ne mesure ni ta foi, ni ta valeur.</p>${tout ? `<button class="bouton second" data-faire="recommencer">Recommencer le parcours</button>` : ""}</section>
${S.installationVue() || !installation() ? "" : `<div class="bloc">${installation()}<button class="lien" data-faire="masquer">Ne plus afficher</button></div>`}</div>`;
}

function fiche(q) {
  const e = S.etape(q.id), anciennes = S.notes().filter(x => x.qualite === q.id);
  const boutons = e.encours ? `<a class="bouton court" href="#${q.id}-${e.moment || 1}">Reprendre l’étape</a><button class="lien" data-faire="refaire" data-id="${q.id}">Reprendre depuis le début</button>`
    : e.fini ? `<button class="bouton court" data-faire="refaire" data-id="${q.id}">Refaire cette étape</button>` : `<a class="bouton court" href="#${q.id}-1">Commencer l’étape</a>`;
  return `<div class="tete"><a class="rond" href="#accueil" aria-label="Retour au parcours">${I.retour}</a><div class="points" aria-hidden="true">${QUALITES.map(x => `<i${x === q ? ' class="actif"' : ""}></i>`).join("")}</div>${decor(q)}</div>
<div class="bloc fiche"><h1 tabindex="-1">${q.nom}</h1><p class="idee">${q.idee}</p><div class="actions">${boutons}${e.fini ? `<button class="lien" data-faire="zero" data-id="${q.id}">Remettre ce fruit à zéro</button>` : ""}</div></div>
${vignettes([1, 2, 3, 4, 5, 6, 7, 8].map(n => QUALITES[(QUALITES.indexOf(q) + n) % 9]), "Les autres qualités")}
<section class="bloc pile"><p class="voix">Texte biblique</p>${parole({ texte: q.verset, ref: q.ref })}</section>
<section class="bloc pile"><h2>Des gestes pour vivre ${q.avec}</h2><ul class="gestes">${q.actions.map((a, i) => `<li${e.action === i ? ' class="choisi"' : ""}>${a}${e.action === i ? ' <span class="voix">Ton choix</span>' : ""}</li>`).join("")}</ul></section>
<section class="bloc pile"><h2>Pourquoi ce fruit ?</h2><p>${q.pourquoi[0]}</p><p class="voix">${q.pourquoi[1]}</p><p class="petit">Une image pour aider à retenir. La Bible ne relie pas elle-même ce fruit à cette qualité.</p></section>
<section class="bloc pile"><h2>À lire aussi</h2>${lectures(q)}</section>
${anciennes.length ? `<section class="bloc pile"><h2>Tes notes</h2>${anciennes.map(carteNote).join("")}</section>` : ""}`;
}
const lectures = q => `<ul class="lectures">${q.aussi.map(([r, t]) => `<li><b>${r}</b><span>${t}</span></li>`).join("")}</ul>`;

function moment(q, m) {
  const e = S.etape(q.id);
  const corps = [
    () => `<h1 tabindex="-1">Lis lentement</h1><p class="voix">Texte biblique</p>${parole({ texte: q.verset, ref: q.ref })}<p>Relis-le une deuxième fois. Quel mot retient ton attention ?</p>`,
    () => `<h1 tabindex="-1">${q.idee}</h1><p class="voix">Explication</p>${q.explication.map(p => `<p>${p}</p>`).join("")}<details><summary>Le mot grec</summary><p>${q.motGrec}</p></details><h2>À lire aussi</h2>${lectures(q)}`,
    () => `<h1 tabindex="-1">Parle à Dieu</h1><p class="voix">Proposition de prière</p><p class="priere">${q.priere}</p><p class="petit">C’est une suggestion, pas une formule. Change les mots, prie avec les tiens ou reste simplement en silence.</p>`,
    () => `<h1 tabindex="-1">Choisis un geste</h1><p>Un seul suffit pour aujourd’hui.</p><fieldset class="choix"><legend class="lecteur">Actions possibles</legend>${q.actions.map((a, i) => `<label><input type="radio" name="action" value="${i}"${e.action === i ? " checked" : ""}><span>${a}</span></label>`).join("")}</fieldset><section class="pile"><h2>Et si c’est difficile ?</h2><p>${q.difficile}</p></section>`,
    () => `<h1 tabindex="-1">Prends un moment pour toi</h1><p class="question" id="question">${q.question}</p><textarea class="champ" id="reflexion" aria-labelledby="question" placeholder="Écris comme cela vient. Quelques mots suffisent."></textarea><p class="petit" id="etat-note">Tes mots restent sur cet appareil. Tu peux aussi laisser cette page vide.</p>`
  ][m - 1]();
  return `<div class="guide ${m === 1 || m === 3 ? "contemple" : ""}"><header class="barre"><a class="rond" href="#${q.id}" aria-label="Quitter l’étape">${I.fermer}</a><nav aria-label="Moments de l’étape">${MOMENTS.map((t, i) => `<a href="#${q.id}-${i + 1}"${i + 1 === m ? ' aria-current="step"' : ""}>${t}</a>`).join("")}</nav></header>
${decor(q)}
<div class="${m === 1 || m === 3 ? "" : "feuille"} contenu"><div class="bloc pile">${corps}</div>
<footer class="pied">${m > 1 ? `<a class="bouton second" href="#${q.id}-${m - 1}" aria-label="Moment précédent">${I.retour}</a>` : ""}${m < 5 ? `<a class="bouton" href="#${q.id}-${m + 1}">Continuer</a>` : `<button class="bouton" data-faire="terminer" data-id="${q.id}">Terminer l’étape</button>`}</footer></div></div>`;
}

function fin(q) {
  const e = S.etape(q.id), suite = QUALITES.find(x => !S.etape(x.id).fini);
  return `<div class="fin">${decor(q)}<div class="bloc"><div class="collier" role="img" aria-label="${QUALITES.filter(x => S.etape(x.id).fini).map(x => x.nom).join(", ")} : parcouru">${QUALITES.map(x => `<img class="${S.etape(x.id).fini ? "dore" : ""}" src="images/${x.id}-petit.webp" alt="">`).join("")}</div><h1 tabindex="-1">${suite ? "Va en paix, à ton rythme" : "Neuf qualités, un seul fruit"}</h1>
${e.action !== null ? `<p class="petit">Aujourd’hui, tu as choisi :</p><p class="action">${q.actions[e.action]}</p>` : `<p>Garde simplement le verset avec toi aujourd’hui.</p>`}
<p class="petit">${suite ? "Si tu oublies ou si tu n’y arrives pas, tu peux revenir et recommencer." : "Le parcours est terminé, la croissance continue. Tu peux revenir à chaque qualité quand tu veux."}</p>
<a class="bouton" href="#accueil">Revenir au parcours</a>${suite ? `<a class="lien" href="#${suite.id}">Découvrir ${suite.avec}</a>` : ""}</div></div>`;
}

function carnet() {
  const liste = S.notes();
  return `<header class="entete gauche"><h1 tabindex="-1">Mon carnet</h1><p>Un espace pour toi. Rien n’est envoyé sur internet.</p></header><div class="bloc pile"><button class="bouton" data-faire="libre">Écrire une note</button>
${liste.length ? liste.map(carteNote).join("") : `<p class="vide">Ton carnet est encore vide. Tes réflexions viendront ici à la fin de chaque étape.</p>`}
${liste.length ? `<p class="petit">Pense à garder une copie de tes notes de temps en temps, depuis la page Repères.</p>` : ""}</div>`;
}

function reperes() {
  return `<header class="entete gauche"><h1 tabindex="-1">Repères</h1><p>Ce que cette application propose, et ses limites.</p></header>
<section class="bloc pile"><p class="voix">Texte biblique</p>${parole(CEP)}</section>
<div class="feuille suite">
<section class="bloc pile"><h2>Grandir n’est pas réussir un examen</h2><p>Ici, il n’y a ni note, ni série à tenir, ni retard. Le fruit vient de l’Esprit. Notre part est de rester proches de Jésus, d’accueillir sa grâce et de faire le prochain petit pas.</p></section>
<section class="bloc pile"><h2>Reconnaître qui parle</h2><p>Les textes bibliques sont entre guillemets, avec leur référence. Les explications sont des interprétations humaines : compare-les avec la Bible. Les prières sont des propositions pour parler à Dieu. Elles ne sont jamais présentées comme des paroles de Dieu.</p></section>
<section class="bloc pile"><h2>La traduction</h2><p>Les versets viennent de la Bible Louis Segond 1910, du domaine public. Dans Galates 5, elle dit « bonté », « bénignité » et « tempérance ». L’application utilise les mots plus actuels bienveillance, bonté et maîtrise de soi, dans l’ordre du texte grec.</p></section>
<section class="bloc pile"><h2>Tes notes t’appartiennent</h2><p>Elles sont gardées seulement sur cet appareil, sans compte. Si tu effaces les données du navigateur ou l’application, elles disparaissent. Une copie te protège.</p>
<button class="bouton second" data-faire="exporter">Garder une copie de mes notes</button><button class="bouton second" data-faire="importer">Restaurer une copie</button><p class="petit">La copie n’est pas chiffrée : range-la dans un endroit privé.</p><div class="liens"><button class="lien" data-faire="copier">Copier mes notes en texte</button></div></section>
<section class="bloc pile"><h2>Recommencer</h2><p>Tu peux reprendre le parcours depuis le début en gardant ton carnet.</p><button class="bouton second" data-faire="recommencer">Recommencer le parcours</button><button class="lien danger" data-faire="effacer">Effacer toutes mes données</button></section>
<div class="bloc">${installation()}</div>
<p class="bloc petit">Cette application accompagne, elle ne remplace ni la lecture de ta Bible, ni ton Église, ni l’aide d’un pasteur ou d’un professionnel de santé. Contenu à relire avec discernement.</p></div>`;
}

/* ---------- Affichage ---------- */

let premiere = true;
function afficher(garderPosition = false) {
  const [, id, m] = location.hash.match(/^#([a-z]+)(?:-(\d|fin))?$/) || [], q = qualite(id);
  let html, onglet = "accueil", titre = "Fruit de l’Esprit";
  if (q && m === "fin" && S.etape(id).fini) { html = fin(q); onglet = null; titre = q.nom; }
  else if (q && +m >= 1 && +m <= 5) {
    const e = S.etape(id);
    S.majEtape(id, { moment: +m, encours: true, ...(e.encours || !e.fini ? {} : { note: null, action: null, retourVu: true }) });
    html = moment(q, +m); onglet = null; titre = `${q.nom} : ${MOMENTS[m - 1]}`;
  }
  else if (q) { html = fiche(q); titre = q.nom; }
  else if (id === "carnet") { html = carnet(); onglet = id; titre = "Mon carnet"; }
  else if (id === "reperes") { html = reperes(); onglet = id; titre = "Repères"; }
  else html = accueil();

  page.innerHTML = typo(html);
  // Les mots de l'utilisateur sont toujours insérés comme du texte, jamais comme du code.
  for (const p of page.querySelectorAll("[data-note]")) p.textContent = S.note(p.dataset.note)?.texte ?? "";
  const champ = document.getElementById("reflexion");
  if (champ) brancherReflexion(champ, q);
  page.style.setProperty("--teinte", q ? q.teinte : "#D9AE55");
  if (dejaVus) page.style.setProperty("--clarte", dejaVus.length / 9);
  onglets.hidden = !onglet;
  for (const a of onglets.children) a.getAttribute("href") === `#${onglet}` ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  document.title = titre + " · Démo";
  if (!garderPosition) {
    page.classList.remove("arrivee"); void page.offsetWidth; page.classList.add("arrivee");
    scrollTo(0, 0);
    if (!premiere) page.querySelector("h1")?.focus({ preventScroll: true });
  }
  premiere = false;
}

function brancherReflexion(champ, q) {
  champ.value = S.note(S.etape(q.id).note)?.texte ?? "";
  champ.addEventListener("input", () => {
    S.majEtape(q.id, { note: S.ecrireNote({ id: S.etape(q.id).note, qualite: q.id, genre: "reflexion", texte: champ.value }) });
    document.getElementById("etat-note").textContent = !S.sauvegardeActive ? "Attention : ce navigateur refuse la sauvegarde. Copie ton texte avant de quitter." : champ.value.trim() ? "Enregistré sur cet appareil." : "Tu peux aussi laisser cette page vide.";
  });
}

let minuterie;
function dire(t) { message.textContent = typo(t); message.classList.add("visible"); clearTimeout(minuterie); minuterie = setTimeout(() => message.classList.remove("visible"), 3500); }

/* ---------- Fenêtres ---------- */

function demander({ titre, texte, oui, danger = false }) {
  boite.innerHTML = typo(`<form method="dialog" class="pile"><h2>${titre}</h2><p>${texte}</p><button class="bouton${danger ? " danger" : ""}" value="oui">${oui}</button><button class="bouton second" value="non" autofocus>Annuler</button></form>`);
  return ouvrir().then(r => r === "oui");
}
function rediger({ titre, aide = "", texte = "" }) {
  boite.innerHTML = typo(`<form method="dialog" class="pile"><h2 id="titre-boite">${titre}</h2>${aide ? `<p>${aide}</p>` : ""}<textarea class="champ" id="redaction" aria-labelledby="titre-boite"></textarea><button class="bouton" value="oui">Enregistrer</button><button class="bouton second" value="non">Annuler</button></form>`);
  const champ = boite.querySelector("textarea"); champ.value = texte;
  const p = ouvrir().then(r => (r === "oui" ? champ.value : null));
  champ.focus();
  return p;
}
function ouvrir() { boite.returnValue = ""; boite.showModal(); return new Promise(r => boite.addEventListener("close", () => r(boite.returnValue), { once: true })); }

/* ---------- Actions ---------- */

const faire = {
  async terminer(id) { S.majEtape(id, { encours: false, fini: true, finiLe: new Date().toISOString(), retourVu: false }); location.hash = `${id}-fin`; navigator.storage?.persist?.().catch(() => {}); },
  async zero(id) { const q = qualite(id); if (await demander({ titre: "Remettre ce fruit à zéro ?", texte: `Le fruit « ${q.nom} » perd sa lumière sur l’arbre. Tes notes restent dans ton carnet.`, oui: "Remettre à zéro" })) { S.remettreAZero(id); location.hash = "accueil"; dire("C’est fait. Tes notes sont conservées."); } },
  refaire(id) { S.refaireEtape(id); location.hash = `${id}-1`; },
  async libre() { const t = await rediger({ titre: "Nouvelle note" }); if (t?.trim()) { S.ecrireNote({ texte: t }); garde(); afficher(true); } },
  async vecu(id) {
    const q = qualite(id), t = await rediger({ titre: "Qu’est-ce que tu as vécu ?", aide: q.actions[S.etape(id).action] + " Réussi, raté ou reporté, tout peut se dire ici." });
    if (t?.trim()) { S.ecrireNote({ qualite: id, genre: "vecu", texte: t }); S.majEtape(id, { retourVu: true }); garde(); afficher(true); }
  },
  passer(id) { S.majEtape(id, { retourVu: true }); afficher(true); },
  async modifier(id) { const x = S.note(id), t = await rediger({ titre: "Modifier la note", texte: x.texte }); if (t?.trim()) { S.ecrireNote({ id, texte: t }); garde(); afficher(true); } },
  async supprimer(id) { if (await demander({ titre: "Supprimer cette note ?", texte: "Elle ne pourra pas être retrouvée.", oui: "Supprimer", danger: true })) { S.supprimerNote(id); afficher(true); dire("Note supprimée."); } },
  async recommencer() { if (await demander({ titre: "Recommencer le parcours ?", texte: "Les neuf fruits perdent leur lumière et la nuit revient sur l’arbre. Toutes les notes de ton carnet sont conservées.", oui: "Recommencer" })) { S.recommencer(); location.hash === "#accueil" || !location.hash ? afficher() : (location.hash = "accueil"); dire("Le parcours recommence. Ton carnet est intact."); } },
  async effacer() { if (await demander({ titre: "Tout effacer ?", texte: "Ton parcours et toutes tes notes seront supprimés de cet appareil. Garde une copie avant si tu y tiens.", oui: "Tout effacer", danger: true })) { S.toutEffacer(); location.hash = "accueil"; dire("Tes données ont été effacées."); } },
  masquer() { S.masquerInstallation(); afficher(true); },
  async installer() { await invitation?.prompt(); invitation = null; },
  async exporter() {
    const d = new Date(), nom = `fruit-de-l-esprit-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}.json`;
    const fichier = new File([S.exporter()], nom, { type: "application/json" });
    if (iPhone && navigator.canShare?.({ files: [fichier] })) { try { await navigator.share({ files: [fichier] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(fichier), download: nom });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); dire("Copie préparée. Range-la dans un endroit privé.");
  },
  importer() {
    const c = Object.assign(document.createElement("input"), { type: "file", accept: ".json,application/json" });
    c.onchange = async () => { try { const k = S.importer(await c.files[0].text()); afficher(true); S.sauvegardeActive ? dire(k ? `Copie restaurée : ${k} note${k > 1 ? "s" : ""} ajoutée${k > 1 ? "s" : ""}.` : "Copie restaurée. Aucune nouvelle note à ajouter.") : garde(); } catch { dire("Ce fichier n’est pas une copie de Fruit de l’Esprit."); } };
    c.click();
  },
  async copier() {
    const t = S.notes().map(x => `${maj(jour(x.date))}${x.qualite ? `, ${qualite(x.qualite)?.nom ?? ""}` : ""}\n${x.texte}`).join("\n\n");
    if (!t) return dire("Ton carnet est encore vide.");
    try { await navigator.clipboard.writeText(t); dire("Notes copiées. Colle-les où tu veux."); } catch { dire("La copie n’a pas fonctionné sur ce navigateur."); }
  }
};
const garde = () => dire(S.sauvegardeActive ? "Note enregistrée sur cet appareil." : "Ce navigateur refuse la sauvegarde. Copie ton texte ailleurs.");

page.addEventListener("click", e => { const b = e.target.closest("[data-faire]"); if (b) faire[b.dataset.faire](b.dataset.id); });
page.addEventListener("change", e => { if (e.target.name === "action") S.majEtape(location.hash.slice(1).split("-")[0], { action: +e.target.value }); });
addEventListener("hashchange", () => { if (boite.open) boite.close(); afficher(); });
addEventListener("beforeinstallprompt", e => { e.preventDefault(); invitation = e; });
S.surAutreOnglet(() => { if (!document.activeElement?.matches("textarea")) afficher(true); });

onglets.innerHTML = [["accueil", "Parcours", I.parcours], ["carnet", "Carnet", I.carnet], ["reperes", "Repères", I.reperes]].map(([h, t, i]) => `<a href="#${h}">${i}${t}</a>`).join("");
afficher();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
