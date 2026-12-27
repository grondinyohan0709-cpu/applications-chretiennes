import { PACKS, NIVEAUX } from "./mots.js";
import * as J from "./jeu.js";
import * as S from "./stockage.js";

const page = document.getElementById("page"), boite = document.getElementById("boite"), message = document.getElementById("message"), racine = document.documentElement;
const sur = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const typo = h => h.replace(/ ([;:?!»])/g, "\u202f$1").replace(/« /g, "«\u202f"); // espaces insécables avant la ponctuation
const s = n => n > 1 ? "s" : "", nb = (n, mot) => `${n} ${mot}${s(n)}`;
const installee = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let invitation = null, ouvert = false, revoir = null; // le mot affiché n'est jamais sauvegardé : au retour, le sceau est fermé
const dessin = d => `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = { retour: dessin("M15 5l-7 7 7 7"), fermer: dessin("M6 6l12 12M18 6L6 18"), plus: dessin("M12 5v14M5 12h14"), moins: dessin("M5 12h14") };
const ROLES = { civil: "Civil", intrus: "Intrus", sansmot: "Sans-mot" };
const nomDuPack = id => PACKS.find(p => p.id === id)?.nom ?? S.d.perso.find(p => p.id === id)?.nom;

const haut = (droite = "", vers = "accueil", texte = "Accueil") => `<div class="bloc haut"><a class="lien" href="#${vers}">${I.retour}${texte}</a><span>${droite}</span></div>`;
const entete = (titre, texte = "") => `<header class="bloc"><h1 tabindex="-1">${titre}</h1>${texte ? `<p class="intro">${texte}</p>` : ""}</header>`;
const pied = h => `<div class="bloc pied">${h}</div>`;
const bouton = (faire, texte, classe = "", plus = "") => `<button class="bouton ${classe}" data-faire="${faire}" ${plus}>${texte}</button>`;
const lien = (faire, texte, plus = "") => `<button class="lien" data-faire="${faire}" ${plus}>${texte}</button>`;
const compo = (n, r) => [nb(n - r.intrus - r.sansmot, "civil"), r.intrus && `${r.intrus} intrus`, r.sansmot && `${r.sansmot} sans-mot`].filter(Boolean).join(", ");

// Bouton de retour, seulement si l'on vient de la page Semence (voir semence/accueil.js)
const retourSemence = () => `<a class="vers-semence" href="../" aria-label="Retour aux démonstrations">${I.retour}Démo</a>`;

/* ---------- Pages ---------- */
const enCours = () => S.d.partie && S.d.partie.phase !== "fin";
const pages = {
  accueil: () => `${retourSemence()}<div class="v2-lobby"><header class="v2-cover"><p class="v2-kicker">3 à 20 joueurs</p><h1 tabindex="-1">Parabole</h1><div class="v2-cover-art" aria-hidden="true"><img src="images/rouleau.webp" alt=""></div><p class="intro">Chacun reçoit un mot de la Bible. L’un de vous n’a pas tout à fait le même.</p>
${enCours() ? `<a class="bouton" href="#jeu">Reprendre la partie</a><a class="bouton second" href="#partie">Nouvelle partie</a>` : `<a class="bouton" href="#partie">Nouvelle partie</a>`}<a class="v2-rules" href="#regles">Comment jouer ?</a></header>
<nav class="v2-nav" aria-label="Autres pages"><a class="v2-tile" href="#mots"><img src="images/ouvert.webp" alt=""><span><strong>Les mots</strong><small>${nb(S.nombreActif(),"paire")} · Catégories et packs</small></span>${dessin("M9 5l7 7-7 7")}</a><a class="v2-tile" href="#classement"><img src="images/epis.webp" alt=""><span><strong>Classement</strong><small>${Object.keys(S.d.scores).length?nb(Object.keys(S.d.scores).length,"joueur"):"À écrire"}</small></span>${dessin("M9 5l7 7-7 7")}</a></nav><div class="v2-install">${installation()}</div></div>`,

  partie() {
    const l = S.d.joueurs, n = l.length, r = S.reglage(), max = J.adversairesMax(n), mots = S.nombreActif();
    const compteur = (id, nom, aide) => `<div class="compteur"><span><b>${nom}</b><span class="petit">${aide}</span></span><button class="rond plein" data-faire="regler" data-id="${id}:-1" aria-label="Moins : ${nom}" ${r[id] < 1 || r.intrus + r.sansmot < 2 ? "disabled" : ""}>${I.moins}</button><output aria-label="${nom}">${r[id]}</output><button class="rond plein" data-faire="regler" data-id="${id}:1" aria-label="Plus : ${nom}" ${r.intrus + r.sansmot >= max ? "disabled" : ""}>${I.plus}</button></div>`;
    return `${haut()}${entete("Qui joue ?", "Ajoute les prénoms dans l’ordre où vous êtes assis.")}
<section class="bloc"><form class="ajout" data-form="joueur"><label class="lecteur" for="prenom">Prénom</label><input class="saisie" id="prenom" maxlength="20" autocomplete="off" autocapitalize="words" enterkeyhint="next" placeholder="Prénom" ${n >= J.MAX ? "disabled" : ""}><button class="bouton second court" ${n >= J.MAX ? "disabled" : ""}>Ajouter</button></form>
${n ? `<ol class="joueurs">${l.map((x, i) => `<li><i>${i + 1}</i><span class="nom">${sur(x)}</span><button class="rond" data-faire="retirer" data-id="${i}" aria-label="Retirer ${sur(x)}">${I.fermer}</button></li>`).join("")}</ol>` : ""}</section>
${n >= J.MIN ? `<section class="bloc"><h2>Les rôles</h2>${compteur("intrus", "Intrus", "Leur mot est proche, mais différent.")}${compteur("sansmot", "Sans-mot", "Ils improvisent, sans aucun mot.")}
<p class="petit" style="margin-top:12px">${n} joueurs : ${compo(n, r)}.${r.intrus + r.sansmot >= max ? " C’est le maximum pour que les civils restent plus nombreux." : ""}</p></section>
<section class="bloc"><h2>Les mots</h2><a class="ligne" href="#mots" style="text-decoration:none"><span><b>${nb(mots, "paire")} en jeu</b><span class="petit">Choisir les catégories et les niveaux</span></span><span class="lien" style="flex:none">Modifier</span></a>
<label class="ligne"><span><b>Description sous le mot</b><span class="petit">Une phrase pour rappeler qui, quoi ou où.</span></span><input class="bascule" type="checkbox" role="switch" data-regle="aide" ${S.d.aide ? "checked" : ""}></label></section>` : ""}
${pied(n < J.MIN ? `<button class="bouton" disabled>Encore ${nb(J.MIN - n, "joueur")}</button>` : mots ? bouton("lancer", "Distribuer les mots") : `<a class="bouton" href="#mots">Choisir au moins une catégorie</a>`)}`;
  },

  mots() {
    const actives = n => PACKS.filter(p => S.d.packs.includes(p.id)).reduce((t, p) => t + p.paires.filter(q => q.niveau === n).length, 0);
    const bascule = (id, nom, texte, oui) => `<label class="ligne"><span><b>${nom}</b><span class="petit">${texte}</span></span><input class="bascule" type="checkbox" role="switch" data-regle="${id}" ${oui ? "checked" : ""}></label>`;
    return `${haut(nb(S.nombreActif(), "paire") + " en jeu")}${entete("Les mots", "Garde seulement ce que ton groupe connaît.")}
<section class="bloc"><h2>Niveaux</h2>${Object.entries(NIVEAUX).map(([n, nom]) => bascule("niveau:" + n, nom, nb(actives(+n), "paire"), S.d.niveaux.includes(+n))).join("")}</section>
<section class="bloc"><h2>Catégories</h2>${PACKS.map(p => bascule("pack:" + p.id, p.nom, nb(p.paires.filter(q => S.d.niveaux.includes(q.niveau)).length, "paire"), S.d.packs.includes(p.id))).join("")}</section>
<section class="bloc fin"><h2>Mes packs</h2>${S.d.perso.map(p => `<div class="ligne"><span><b>${sur(p.nom)}</b><a class="lien" href="#pack-${sur(p.id)}">Modifier<span class="lecteur"> ${sur(p.nom)}</span></a> <span class="petit">${nb(p.paires.length, "paire")}</span></span><input class="bascule" type="checkbox" role="switch" aria-label="Utiliser ${sur(p.nom)}" data-regle="perso:${sur(p.id)}" ${p.actif ? "checked" : ""}></div>`).join("") || `<p class="petit" style="margin:12px 0 0">Une histoire étudiée ensemble, un camp, un groupe de jeunes : crée tes propres paires.</p>`}
<a class="bouton second" style="margin-top:16px" href="#pack-nouveau">Créer un pack</a></section>`;
  },

  pack(id) {
    const p = S.d.perso.find(x => x.id === id); if (!p && id !== "nouveau") return pages.mots();
    return `${haut("", "mots", "Les mots")}${entete(p ? "Modifier le pack" : "Nouveau pack")}
<section class="bloc pile" data-pack="${sur(id)}"><div><label class="voix" for="nom-pack">Nom du pack</label><input class="saisie" id="nom-pack" maxlength="40" autocomplete="off" value="${p ? sur(p.nom) : ""}" placeholder="Exemple : Livre des Actes"></div>
<div><label class="voix" for="liste">Une paire par ligne</label><textarea class="champ" id="liste" spellcheck="false" autocapitalize="sentences" placeholder="Moïse ; Aaron&#10;Bethléhem ; Nazareth">${p ? sur(J.ecrireListe(p.paires)) : ""}</textarea></div>
<div class="liens">${lien("fichier", "Importer un fichier CSV ou TXT")}${lien("copierPrompt", "Copier le prompt pour une IA")}</div>
<details><summary>Ajouter des descriptions</summary><p class="petit">Écris les deux descriptions à la suite, dans le même ordre : <br>Moïse ; Aaron ; description de Moïse ; description d’Aaron. <br>Sans description, le jeu utilise la sienne quand il connaît déjà le mot. Évite de nommer l’autre mot dans une description.</p></details>
<div id="bilan" class="bilan" aria-live="polite"></div>${p ? `<button class="lien danger" data-faire="supprimerPack" data-id="${sur(id)}">Supprimer ce pack</button>` : ""}</section>
${pied(bouton("garderPack", "Enregistrer", "", `id="valider" data-id="${sur(id)}"`))}`;
  },

  classement() {
    const l = S.classement();
    return `${haut()}${entete("Classement", l.length ? "Les points s’ajoutent de partie en partie." : "Il se remplira à la fin de ta première partie.")}
${l.length ? `<section class="bloc"><ol class="ordre">${l.map(x => `<li><i>${x.rang}</i><span class="nom">${sur(x.nom)}<br><span class="petit">${nb(x.victoires, "victoire")} en ${nb(x.parties, "partie")}</span></span><small>${nb(x.points, "point")}</small></li>`).join("")}</ol></section><div class="bloc fin">${lien("effacerScores", "Remettre le classement à zéro")}</div>` : `<div class="bloc verdict"><img src="images/epis.webp" alt=""><a class="bouton" href="#partie">Nouvelle partie</a></div>`}`;
  },

  regles: () => `${haut()}${entete("Comment jouer", "Un seul téléphone, qui passe de main en main. De 3 à 20 joueurs.")}
<section class="bloc regles fin"><h2>Une manche</h2><ol><li><b>Le secret.</b> Chacun ouvre son sceau, seul, et retient son mot.</li><li><b>L’indice.</b> À tour de rôle, chacun dit un mot ou une courte phrase, sans dire son mot. Trop clair, tu aides l’intrus. Trop vague, on te soupçonne.</li><li><b>Le vote.</b> Vous discutez, puis chacun vote en secret. Le joueur le plus désigné sort.</li></ol>
<h2>Les rôles</h2><ul><li><b>Civil :</b> il a le même mot que la majorité.</li><li><b>Intrus :</b> il a un mot proche. Il ne sait pas qu’il est l’intrus !</li><li><b>Sans-mot :</b> il n’a rien reçu. Il écoute, il improvise, et s’il sort, il peut encore deviner le mot des civils.</li></ul>
<h2>Qui gagne ?</h2><ul><li><b>Les civils</b> (2 points chacun) quand tous leurs adversaires sont sortis.</li><li><b>Les intrus</b> (2 points chacun) quand il reste au moins un intrus, et que les civils ne sont plus majoritaires.</li><li><b>Les Sans-mot</b> (3 points chacun) si l’un d’eux devine le mot des civils, ou s’il ne reste plus d’intrus et un seul civil au maximum.</li></ul>
<h2>Égalité</h2><p style="margin-top:12px">On revote entre les joueurs à égalité. Si l’égalité continue, personne ne sort et une nouvelle manche commence.</p>
<h2>L’esprit du jeu</h2><p style="margin-top:12px">On bluffe pour rire, le temps d’une partie. Quand un mot est inconnu, prenez une minute pour ouvrir sa référence ensemble.</p></section>`,

  jeu() { const p = S.d.partie; if (!p) return pages.accueil(); return revoir !== null ? secret(p, revoir) : ecrans[p.phase](p); }
};

/* ---------- Écrans de la partie ---------- */
const quitter = p => `<div class="bloc haut"><span>Manche ${p.manche}</span>${lien("abandonner", "Quitter")}</div>`;
function secret(p, i) {
  const j = p.joueurs[i], suivant = p.joueurs[i + 1];
  const place = revoir === null ? `${i + 1} sur ${p.joueurs.length}` : "";
  if (!ouvert) return `<div class="bloc haut"><span>${place}</span>${revoir === null ? lien("abandonner", "Quitter") : lien("finRevoir", "Annuler")}</div><div class="bloc scelle"><div><p>Passe le téléphone à</p><h1 tabindex="-1">${sur(j.nom)}</h1></div>
<button class="sceau" aria-label="Ouvrir le sceau de ${sur(j.nom)}"><img src="images/sceau.webp" alt="" draggable="false"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" pathLength="100"/></svg></button>
<div><p class="consigne">Garde le doigt sur le sceau pour lire ton mot</p><p class="petit" style="margin-top:8px" id="sans-maintien">Les autres regardent ailleurs.</p></div></div>`;
  const mot = J.motDe(p, i), x = S.d.aide && mot && (p.descriptions || []).find(y => y[0] === mot)?.[1];
  return `<div class="bloc haut"><span>${sur(j.nom)}</span><span>${place}</span></div><div class="bloc" style="margin-block:auto"><div class="parchemin">${mot
    ? `<p class="voix">${x?.genre || "Ton mot secret"}</p><h1 class="mot ${mot.length > 11 ? "long" : ""}" style="text-transform:none;letter-spacing:0" tabindex="-1">${sur(mot)}</h1>${x ? `<p class="aide">${sur(x.texte)}</p>${x.ref ? `<p class="ref">${sur(x.ref)}</p>` : ""}` : ""}`
    : `<p class="voix">Pas de mot pour toi</p><h1 class="mot long" style="text-transform:none;letter-spacing:0" tabindex="-1">Tu es Sans-mot</h1><p class="aide">Écoute les indices, improvise le tien, et devine le mot des civils.</p>`}</div></div>
${pied(revoir !== null ? bouton("finRevoir", "Refermer") : bouton("motVu", suivant ? `Refermer et passer à ${sur(suivant.nom)}` : "Refermer et commencer"))}`;
}
const verdict = (p, titre, corps, action) => `${quitter(p)}<div class="bloc verdict" style="margin-block:auto">${titre}${corps}</div>${pied(action)}`;
const ecrans = {
  mots: p => secret(p, p.rang),
  indices: p => `${quitter(p)}${entete("Donnez un indice", "Un mot ou une courte phrase chacun, dans cet ordre. Puis discutez.")}
<section class="bloc"><ol class="ordre">${J.ordre(p).map((i, k) => `<li><i>${k + 1}</i><span class="nom">${sur(p.joueurs[i].nom)}</span>${k ? "" : "<small>commence</small>"}</li>`).join("")}</ol><p class="petit" style="margin-top:12px">Encore en jeu : ${compo(J.vivants(p).length, { intrus: J.combien(p, "intrus"), sansmot: J.combien(p, "sansmot") })}.</p></section>
${pied(`${bouton("voter", "Passer au vote")}<div class="liens">${lien("revoir", "Revoir un mot")}</div>`)}`,
  vote(p) {
    const v = J.votant(p);
    return `<div class="bloc haut"><span>${p.candidats ? "Second vote" : "Vote secret"}</span><span>${p.rang + 1} sur ${J.vivants(p).length}</span></div>${entete(`${sur(p.joueurs[v].nom)}, qui soupçonnes-tu ?`, p.candidats ? "On choisit seulement entre les joueurs à égalité." : "Cache l’écran : personne ne verra ton choix.")}
<form class="bloc" data-form="vote"><fieldset class="choix"><legend class="lecteur">Joueurs</legend>${J.choixPossibles(p).map(i => `<label><input type="radio" name="cible" value="${i}"><span class="nom">${sur(p.joueurs[i].nom)}</span></label>`).join("")}</fieldset></form>${pied(bouton("sceller", "Sceller mon vote", "", "disabled id=sceller"))}`;
  },
  depouillement: p => verdict(p, `<img src="images/rouleau.webp" alt=""><h1 tabindex="-1">Les votes sont scellés</h1>`, "<p>Pose le téléphone au milieu, pour que tout le monde voie.</p>", bouton("depouiller", "Ouvrir les votes")),
  egalite: p => verdict(p, `<h1 tabindex="-1">Égalité</h1>`, `${voix(p)}<p>Vous revotez, seulement entre ces joueurs.</p>`, bouton("revoter", "Revoter")),
  personne: p => verdict(p, `<h1 tabindex="-1">Encore égalité</h1>`, `${voix(p)}<p>Personne ne sort. On repart pour un tour d’indices.</p>`, bouton("continuer", "Manche suivante")),
  sortie(p) { const j = p.joueurs[p.sorti]; return verdict(p, `<img src="images/sceau.webp" alt=""><div><h1 tabindex="-1">${sur(j.nom)}</h1><p class="role">${{ civil: "était un civil", intrus: "était un intrus", sansmot: "était un Sans-mot" }[j.role]}</p></div>`, voix(p), bouton("suite", j.role === "sansmot" ? "Une dernière chance" : "Continuer")); },
  devine: p => `${quitter(p)}${entete(`${sur(p.joueurs[p.sorti].nom)}, quel est le mot des civils ?`, "Un seul essai. Si tu trouves, les Sans-mot gagnent.")}<form class="bloc" data-form="deviner"><label class="lecteur" for="essai">Ta réponse</label><input class="saisie" id="essai" maxlength="60" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" placeholder="Ta réponse"><p class="petit" style="margin-top:12px">Les accents et une petite faute de frappe ne comptent pas.</p></form>${pied(bouton("deviner", "Valider ma réponse"))}`,
  rate: p => verdict(p, `<h1 tabindex="-1">Ce n’est pas le mot</h1>`, `<p>${sur(p.devine.nom)} a proposé « ${sur(p.devine.essai || "rien")} ».</p>`, bouton("continuer", "Continuer")),
  fin(p) {
    const seul = p.joueurs.filter(j => j.role === p.gagnant).length < 2, titre = { civil: "Les civils gagnent", intrus: seul ? "L’intrus gagne" : "Les intrus gagnent", sansmot: seul ? "Le Sans-mot gagne" : "Les Sans-mot gagnent" }[p.gagnant];
    const raison = p.devine?.juste ? `${sur(p.devine.nom)} a trouvé le mot des civils.` : { civil: "Tous leurs adversaires sont sortis.", intrus: "Les civils ne sont plus majoritaires.", sansmot: "Il ne reste plus d’intrus, et les civils ont presque tous disparu." }[p.gagnant];
    const g = J.gains(p), carte = r => { const x = (p.descriptions || []).find(y => y[0] === p.mots[r])?.[1]; return `<div><span class="voix">${r === "civil" ? "Mot des civils" : p.joueurs.some(j => j.role === "intrus") ? "Mot des intrus" : "Mot proche"}</span><b>${sur(p.mots[r])}</b>${x ? `<p class="petit">${sur(x.texte)}${x.ref ? ` <br>${sur(x.ref)}` : ""}</p>` : ""}</div>`; };
    return `${haut(`Manche ${p.manche}`)}${entete(titre, raison)}<section class="bloc duo">${carte("civil")}${carte("intrus")}</section>
<section class="bloc"><ol class="ordre">${p.joueurs.map((j, i) => `<li><span class="nom">${sur(j.nom)}<br><span class="petit">${ROLES[j.role]}</span></span><small>${g[i].points ? `+ ${g[i].points} points` : ""}</small></li>`).join("")}</ol></section>
${pied(`${bouton("lancer", "Rejouer avec les mêmes joueurs")}<div class="liens"><a class="lien" href="#classement">Classement</a><a class="lien" href="#partie">Changer les joueurs</a></div>`)}`;
  }
};
const voix = p => `<ul class="ordre" style="width:100%">${Object.entries(p.compte).sort((a, b) => b[1] - a[1]).map(([i, n]) => `<li><span class="nom">${sur(p.joueurs[i].nom)}</span><small>${n} voix</small></li>`).join("")}</ul>`;

function installation() {
  if (installee()) return "";
  return `<details><summary>Installer l’application</summary>${iPhone ? `<ol><li>Ouvre cette page dans Safari.</li><li>Touche le bouton Partager (un carré avec une flèche vers le haut). Si tu ne le vois pas, touche d’abord « … ».</li><li>Choisis « Sur l’écran d’accueil », puis « Ajouter ».</li></ol>`
    : invitation ? bouton("installer", "Installer", "second") : `<p>Dans le menu de ton navigateur, choisis « Ajouter à l’écran d’accueil » ou « Installer ».</p>`}<p class="petit">Fais-le avant de créer tes packs : sur iPhone, l’application installée ne récupère pas ce qui a été enregistré dans Safari.</p></details>`;
}

/* ---------- Affichage ---------- */
let route = "";
function afficher(garderPlace = false) {
  const [nom, ...reste] = (location.hash.slice(1) || "accueil").split("-"), r = Object.hasOwn(pages, nom) ? nom : "accueil"; route = r;
  if (r !== "jeu") { ouvert = false; revoir = null; }
  let h; try { h = pages[r](reste.join("-")); } catch (e) { console.error(e); S.d.partie = null; S.garder(); location.hash = "accueil"; return; } // partie illisible : on repart proprement
  page.innerHTML = typo(h);
  const p = S.d.partie, cache = r === "jeu" && p && !ouvert && (revoir !== null || p.phase === "mots"), clair = r === "jeu" && ouvert;
  racine.className = cache ? "nuit" : clair ? "jour" : ""; document.querySelector('meta[name="theme-color"]').content = cache ? "#220C10" : clair ? "#FFF3D6" : "#FFFBF2";
  if (document.getElementById("liste")) analyser();
  if (!garderPlace) { scrollTo(0, 0); page.classList.remove("arrivee"); void page.offsetWidth; page.classList.add("arrivee"); page.querySelector("h1")?.focus({ preventScroll: true }); }
}
let minuteur; function dire(t) { message.textContent = typo(t); message.classList.add("visible"); clearTimeout(minuteur); minuteur = setTimeout(() => message.classList.remove("visible"), 3600); }
function garder(ok) { if (!S.garder()) dire("Ce navigateur refuse la sauvegarde. Tout sera perdu en fermant la page."); else if (ok) dire(ok); }
const demander = (titre, texte, oui, danger = true) => new Promise(r => {
  boite.innerHTML = typo(`<form method="dialog" class="pile"><h2>${titre}</h2><p>${texte}</p><button class="bouton ${danger ? "danger" : ""}" value="oui">${oui}</button><button class="bouton second" value="">Annuler</button></form>`);
  boite.returnValue = ""; boite.onclose = () => r(boite.returnValue === "oui"); boite.showModal();
});
// Fait avancer la partie, compte les points une seule fois, sauvegarde et affiche.
function avancer(f) {
  const p = S.d.partie, avant = p.phase; ouvert = false; revoir = null; f(p);
  if (p.phase === "fin" && avant !== "fin") S.compterPoints(J.gains(p));
  garder(); afficher();
}
function analyser() {
  const l = J.lireListe(document.getElementById("liste").value), id = page.querySelector("[data-pack]").dataset.pack, b = document.getElementById("valider"), n = l.paires.length;
  const ailleurs = new Set([...PACKS, ...S.d.perso.filter(p => p.id !== id)].flatMap(p => p.paires.map(q => J.clePaire(q.a, q.b)))), communes = l.paires.filter(q => ailleurs.has(J.clePaire(q.a, q.b))).length;
  document.getElementById("bilan").innerHTML = typo(!n && !l.erreurs.length ? "" : `<p><b>${n} paire${s(n)} prête${s(n)}.</b>${communes ? ` ${communes > 1 ? `${communes} existent` : "1 existe"} déjà dans un autre pack : ${communes > 1 ? "elles ne sortiront" : "elle ne sortira"} qu’une fois.` : ""}</p>${l.erreurs.length ? `<p class="ko">${nb(l.erreurs.length, "ligne")} à corriger, sinon ${l.erreurs.length > 1 ? "elles ne seront pas enregistrées" : "elle ne sera pas enregistrée"} :</p><ul>${l.erreurs.slice(0, 8).map(e => `<li>Ligne ${e.ligne} : ${e.raison} <span class="petit">(${sur(e.texte)})</span></li>`).join("")}${l.erreurs.length > 8 ? `<li>et ${nb(l.erreurs.length - 8, "autre")}</li>` : ""}</ul>` : ""}`);
  b.textContent = n ? `Enregistrer ${nb(n, "paire")}` : "Enregistrer"; b.disabled = !n;
  return l;
}
const PROMPT = theme => `Tu m'aides à créer des paires de mots pour « Parabole », un jeu de déduction biblique en français.

Principe : la plupart des joueurs reçoivent un mot, un intrus reçoit un mot proche. Chacun donne un indice. Les deux mots doivent donc se ressembler assez pour semer le doute, mais rester clairement différents.

Thème : ${theme || "[écris ici ton thème, par exemple : le livre des Actes]"}
Nombre de paires : 30

Règles :
1. Les deux mots sont de même nature (deux personnages, deux lieux, deux objets, deux récits).
2. Ils partagent au moins deux points communs, et un indice doit pouvoir convenir aux deux.
3. Pas de synonymes, pas d'associations trop éloignées, pas de paire répétée, même à l'envers.
4. Des mots réellement présents dans la Bible ou courants dans la vie chrétienne, avec l'orthographe de la Bible Louis Segond.
5. Une description de 80 caractères maximum pour chaque mot, exacte, sans jamais nommer l'autre mot de la paire, et sans point-virgule.
6. Relis chaque paire, vérifie-la dans le texte biblique, et supprime celles dont tu n'es pas sûr.

Format : une paire par ligne, sans numéro, sans titre et sans autre texte :
mot 1 ; mot 2 ; description du mot 1 ; description du mot 2

Exemple :
Moïse ; Josué ; Il conduit Israël hors d'Égypte. ; Il fait entrer le peuple en Canaan.`;

/* ---------- Actions ---------- */
const faire = {
  retirer(i) { S.d.joueurs.splice(+i, 1); garder(); afficher(true); },
  regler(x) { const [id, k] = x.split(":"), r = S.reglage(); r[id] += +k; S.d.reglage = J.borner(r, S.d.joueurs.length); garder(); afficher(true); page.querySelector(`[data-id="${x}"]:not(:disabled)`)?.focus({ preventScroll: true }); },
  async lancer() {
    if (enCours() && !await demander("Abandonner la partie en cours ?", "Elle sera remplacée par la nouvelle. Le classement ne change pas.", "Nouvelle partie")) return;
    const t = J.tirerPaire(S.pairesActives(), S.d.jouees); if (!t || S.d.joueurs.length < J.MIN) { location.hash = "partie"; return; }
    const q = t.paire, k = J.clePaire(q.a, q.b);
    if (t.recommence) { const a = new Set(S.pairesActives().map(x => J.clePaire(x.a, x.b))); S.d.jouees = S.d.jouees.filter(x => !a.has(x)); }
    S.d.jouees.push(k);
    S.d.partie = J.creerPartie(S.d.joueurs, S.reglage(), { ...q, descriptions: [[q.a, S.decrire(q.a, q.pack, q.da)], [q.b, S.decrire(q.b, q.pack, q.db)]] });
    ouvert = false; revoir = null; garder(t.recommence ? "Toutes les paires ont été jouées. On recommence la liste." : ""); route === "jeu" ? afficher() : (location.hash = "jeu");
  },
  ouvrir() { ouvert = true; afficher(); },
  motVu: () => avancer(J.motVu),
  voter: () => avancer(p => J.ouvrirVote(p)),
  sceller() { const c = page.querySelector("[name=cible]:checked"); if (c) avancer(p => J.voter(p, +c.value)); },
  depouiller: () => avancer(J.depouiller),
  revoter: () => avancer(p => J.ouvrirVote(p, p.egalite)),
  suite: () => avancer(J.apresSortie),
  continuer: () => avancer(J.continuer),
  deviner() { const t = document.getElementById("essai").value; if (!t.trim()) return dire("Écris une réponse, même au hasard."); avancer(p => J.deviner(p, t)); },
  revoir() {
    const p = S.d.partie;
    boite.innerHTML = typo(`<form method="dialog" class="pile"><h2>Qui veut revoir son mot ?</h2>${J.vivants(p).map(i => `<button class="bouton second" value="${i}">${sur(p.joueurs[i].nom)}</button>`).join("")}<button class="lien" value="">Annuler</button></form>`);
    boite.returnValue = ""; boite.onclose = () => { if (boite.returnValue) { revoir = +boite.returnValue; ouvert = false; afficher(); } }; boite.showModal();
  },
  finRevoir() { revoir = null; ouvert = false; afficher(); },
  async abandonner() { if (await demander("Quitter la partie ?", "Elle sera effacée, et le classement ne changera pas. Pour faire une simple pause, ferme l’application : tu pourras reprendre.", "Quitter")) { S.d.partie = null; garder(); location.hash = "accueil"; } },
  async effacerScores() { if (await demander("Remettre le classement à zéro ?", "Tous les points seront effacés de cet appareil.", "Remettre à zéro")) { S.d.scores = {}; garder("Classement remis à zéro."); afficher(true); } },
  garderPack(id) {
    const l = analyser(); if (!l.paires.length) return;
    const nom = document.getElementById("nom-pack").value.trim() || "Mon pack", p = S.d.perso.find(x => x.id === id);
    p ? Object.assign(p, { nom, paires: l.paires }) : S.d.perso.push({ id: S.nouvelId(), nom, actif: true, paires: l.paires });
    garder(`« ${nom} » : ${nb(l.paires.length, "paire")} enregistrée${s(l.paires.length)}.`); location.hash = "mots";
  },
  async supprimerPack(id) { if (await demander("Supprimer ce pack ?", "Ses paires ne pourront pas être retrouvées.", "Supprimer")) { S.d.perso = S.d.perso.filter(p => p.id !== id); garder("Pack supprimé."); location.hash = "mots"; } },
  fichier() {
    const c = Object.assign(document.createElement("input"), { type: "file", accept: ".csv,.txt,text/csv,text/plain" });
    c.onchange = async () => {
      const f = c.files[0]; if (!f) return; if (f.size > 1e6) return dire("Ce fichier est trop gros pour une liste de mots.");
      const o = await f.arrayBuffer(); let t; try { t = new TextDecoder("utf-8", { fatal: true }).decode(o); } catch { t = new TextDecoder("windows-1252").decode(o); } // anciens fichiers Excel
      if (t.includes("\0")) return dire("Ce fichier n’est pas un texte. Enregistre ton tableau au format CSV.");
      const z = document.getElementById("liste"), n = document.getElementById("nom-pack"); z.value = (z.value.trim() ? z.value.trimEnd() + "\n" : "") + t.replace(/^\uFEFF/, "").trim(); if (!n.value.trim()) n.value = f.name.replace(/\.[^.]*$/, "").slice(0, 40); analyser(); dire("Fichier ajouté. Vérifie le bilan, puis enregistre.");
    };
    c.click();
  },
  async copierPrompt() {
    const t = PROMPT(document.getElementById("nom-pack").value.trim());
    try { await navigator.clipboard.writeText(t); dire("Prompt copié. Colle-le dans ton IA, puis rapporte sa liste ici."); }
    catch { boite.innerHTML = `<form method="dialog" class="pile"><h2>Copie ce texte</h2><textarea class="champ" readonly>${sur(t)}</textarea><button class="bouton">Fermer</button></form>`; boite.onclose = null; boite.showModal(); boite.querySelector("textarea").select(); }
  },
  async installer() { await invitation?.prompt(); invitation = null; }
};
const formulaires = {
  joueur() {
    const c = document.getElementById("prenom"), nom = c.value.trim().replace(/\s+/g, " "); if (!nom) return;
    if (S.d.joueurs.some(x => (J.cle(x) || x) === (J.cle(nom) || nom))) return dire(`${nom} est déjà dans la liste. Ajoute une initiale.`);
    S.d.joueurs.push(nom); garder(); afficher(true); document.getElementById("prenom").focus({ preventScroll: true });
  },
  vote: () => faire.sceller(), deviner: () => faire.deviner()
};
function regler(x, oui) {
  const [genre, id] = x.split(":"), d = S.d, mettre = (l, v) => oui ? [...new Set([...l, v])] : l.filter(y => y !== v);
  if (genre === "aide") d.aide = oui; else if (genre === "niveau") d.niveaux = mettre(d.niveaux, +id); else if (genre === "pack") d.packs = mettre(d.packs, id); else d.perso.find(p => p.id === id).actif = oui;
  garder(); afficher(true); page.querySelector(`[data-regle="${x}"]`)?.focus({ preventScroll: true });
}

/* ---------- Le sceau : on garde le doigt dessus ---------- */
let appui;
const lacher = () => { clearTimeout(appui); page.querySelector(".sceau.presse")?.classList.remove("presse"); };
page.addEventListener("pointerdown", e => { const b = e.target.closest(".sceau"); if (!b || e.button) return; b.classList.add("presse"); appui = setTimeout(faire.ouvrir, 650); });
for (const t of ["pointerup", "pointercancel"]) addEventListener(t, lacher);
page.addEventListener("contextmenu", e => { if (e.target.closest(".sceau")) e.preventDefault(); });
// Si l'on change d'application pendant qu'un mot est affiché, le sceau se referme.
document.addEventListener("visibilitychange", () => { if (document.hidden) { lacher(); if (ouvert) { ouvert = false; afficher(); } } });

page.addEventListener("click", e => {
  if (e.target.closest(".sceau")) { // clavier : ouverture directe ; appui trop court : on propose une autre façon
    if (e.detail === 0) faire.ouvrir(); else document.getElementById("sans-maintien").innerHTML = lien("ouvrir", "Ouvrir sans maintenir le doigt");
    return;
  }
  const b = e.target.closest("[data-faire]"); if (b) { e.preventDefault(); faire[b.dataset.faire](b.dataset.id); }
});
page.addEventListener("submit", e => { e.preventDefault(); formulaires[e.target.dataset.form]?.(); });
page.addEventListener("change", e => { if (e.target.dataset.regle) regler(e.target.dataset.regle, e.target.checked); if (e.target.name === "cible") document.getElementById("sceller").disabled = false; });
page.addEventListener("input", e => { if (e.target.id === "liste") analyser(); });
addEventListener("hashchange", () => { if (boite.open) boite.close(); afficher(); });
addEventListener("beforeinstallprompt", e => { e.preventDefault(); invitation = e; });
S.surAutreOnglet(() => { if (!document.activeElement?.matches("textarea,input")) afficher(true); });

afficher();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
