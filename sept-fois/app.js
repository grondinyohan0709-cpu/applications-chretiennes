import { DOMAINES, IDEES, GROUPES, CONSIGNE, TITRES, TENUES, DECORS, TEINTS, CHEVEUX, VERSETS, DU_JOUR } from "./donnees.js";
import * as R from "./regles.js";
import * as S from "./stockage.js";
import { VISUELS, visuel, simple } from "./visuels.js";
import { lireListe, MAX_LISTE } from "./liste.js";
import { peindre } from "./personnage.js";

const page = document.getElementById("page"), onglets = document.getElementById("onglets"), boite = document.getElementById("boite"), message = document.getElementById("message");
const sur = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const typo = h => h.replace(/ ([;:?!»])/g, "\u202f$1").replace(/« /g, "«\u202f"); // espaces insécables
const s = (n, mot) => `${n} ${mot.split(" ").map(m => m + (n > 1 ? "s" : "")).join(" ")}`;
const installee = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const aujourdhui = () => R.cleJour(new Date()), dire = (() => { let m; const fermer = () => message.classList.remove("visible", "action"); return (t, annuler) => { message.textContent = typo(t); if (annuler) { const b = Object.assign(document.createElement("button"), { textContent: "Annuler" }); b.onclick = () => { fermer(); annuler(); }; message.append(b); } message.classList.add("visible"); message.classList.toggle("action", !!annuler); clearTimeout(m); m = setTimeout(fermer, annuler ? 8000 : 3500); }; })();
const dateLongue = j => R.dateDe(j).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"], LETTRES = ["L", "M", "M", "J", "V", "S", "D"];
let invitation = null, hier = false, jourAffiche = aujourdhui();

const dessin = (d, c = "") => `<svg class="icone ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = { retour: dessin("M15 5l-7 7 7 7"), fait: dessin("M5 12.5l4.5 4.5L19 7.5"), plus: dessin("M12 5v14M5 12h14"), points: dessin("M5.5 12h.01M12 12h.01M18.5 12h.01", "gras"), cadenas: dessin("M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z") };
const retourSemence = () => { try { return sessionStorage.getItem("semence") ? `<a class="vers-semence" href="../">${I.retour}Semence</a>` : ""; } catch { return ""; } };
const parole = v => `<figure class="parole"><blockquote>« ${v.texte} »</blockquote><figcaption>${v.ref}</figcaption></figure>`;
const titre = n => TITRES.filter(t => t[0] <= n).pop()[1];
const tenue = n => { const auto = TENUES.filter(t => t.niveau <= n).pop().n, v = S.d.perso.tenue; return v && TENUES.find(t => t.n === v).niveau <= n ? v : auto; };
const decorActuel = n => { const x = DECORS.find(k => k.id === S.d.perso.decor); return x.niveau <= n ? x.id : "matin"; };
const personnage = (n, t = tenue(n)) => `<canvas class="perso" width="640" height="960" data-tenue="${t}" role="img" aria-label="Ton personnage, ${TENUES.find(x => x.n === t).nom}"></canvas>`;

// Le 7 de l'icône : sept vraies pierres, posées de bas en haut dans un creux gravé.
const sept = p => `<div class="sept ${p.plein ? "plein" : ""}" role="img" aria-label="${s(p.posees, "pierre posée")} sur 7"><img src="images/creux.webp" alt="" width="440" height="543">${[1, 2, 3, 4, 5, 6, 7].filter(n => n <= p.posees).map(n => `<img class="posee" src="images/pierre-${n}.webp" alt="" width="440" height="543">`).join("")}</div>`;

const image = (id, c = "") => `<img class="visuel ${c}" src="images/visuels/${id}.webp" alt="" width="168" height="168" decoding="async">`;
// La grille des 48 visuels. « nom » distingue les grilles quand il y en a plusieurs à l'écran.
const grille = (nom, choisi) => `<div class="grille" role="radiogroup" aria-label="Visuels">${Object.entries(VISUELS).map(([k, x]) => `<label title="${x.nom}"><input type="radio" name="${nom}" value="${k}" ${k === choisi ? "checked" : ""}>${image(k)}<span class="lecteur">${x.nom}</span></label>`).join("")}</div>`;

/* ---------- Aujourd'hui ---------- */

const barre = v => `<div class="jauge" role="progressbar" aria-label="Progression vers le niveau suivant" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(v.part * 100)}"><i style="width:${(v.part * 100).toFixed(1)}%"></i></div>`;
const scene = v => `<section class="scene decor-${decorActuel(v.n)}"><div class="etat"><p class="niveau">Niveau <b>${v.n}</b></p><h1 tabindex="-1">${titre(v.n)}</h1>${barre(v)}<p class="reste">${v.reste ? `Encore ${v.reste} points` : "Dernier niveau"}</p></div>${personnage(v.n)}</section>`;

function ligne(q, jour) {
  const f = S.d.faits[jour]?.[q.id], g = R.gain(q, S.d.faits[jour]), n = q.rythme.genre === "semaine" ? R.foisCetteSemaine(S.d.faits, q.id, jour) : 0;
  const detail = [f ? (f.courte ? "Version courte faite" : "Fait") : "", f ? (f.xp ? `+${f.xp} points` : "") : !q.points ? "Sans points" : g ? `${s(g, "point")}` : "Maximum du jour atteint", q.rythme.genre === "semaine" ? `${n} sur ${q.rythme.fois} cette semaine` : ""].filter(Boolean).join(", ");
  return `<li class="quete ${f ? "faite" : ""}"><button class="cocher" data-faire="cocher" data-id="${q.id}" aria-pressed="${!!f}" aria-label="${sur(q.nom)}">${image(visuel(q))}<i>${I.fait}</i></button>
<div class="corps"><b>${sur(f?.courte && q.courte ? q.courte : q.nom)}</b><small>${detail}</small>${!f && q.courte ? `<button class="courte" data-faire="courte" data-id="${q.id}"><span><span class="lecteur">Version courte. </span>Ou juste : ${sur(q.courte)}</span></button>` : ""}</div>
<button class="menu" data-faire="modifier" data-id="${q.id}" aria-label="Modifier ${sur(q.nom)}">${I.points}</button></li>`;
}

function accueil() {
  const auj = aujourdhui(), jour = hier ? R.decaler(auj, -1) : auj, v = S.niv(), p = R.pierres(S.d.faits, auj), liste = S.actives();
  const dues = liste.filter(q => R.aFaire(q, S.d.faits, jour)), autres = liste.filter(q => !dues.includes(q)), faites = dues.filter(q => S.d.faits[jour]?.[q.id]).length;
  const tous = S.d.quetes.length || Object.keys(S.d.faits).length, absent = !hier && R.absence(S.d.faits, auj) >= 3 && S.d.retourVu !== auj;
  return `${retourSemence()}${scene(v)}
${absent ? `<section class="bloc carte pile retrouvailles"><h2>Te revoilà, bienvenue</h2><p>Tu n’as rien perdu : tes points, ton niveau et tes pierres sont là. Reprends avec une seule version courte.</p>${parole(VERSETS.retour)}<button class="lien" data-faire="vu">D’accord</button></section>` : ""}
<section class="bloc pile" aria-labelledby="t-quetes"><div class="rang"><h2 id="t-quetes">${hier ? "Hier" : "Aujourd’hui"}</h2><button class="lien" data-faire="hier">${hier ? "Revenir à aujourd’hui" : "Cocher pour hier"}</button></div>
<p class="petit date">${dateLongue(jour)}${dues.length ? `, ${faites} sur ${dues.length}` : ""}</p>
${dues.length ? `<ul class="quetes">${dues.map(q => ligne(q, jour)).join("")}</ul>` : liste.length ? `<p class="vide">Rien de prévu. Le repos compte aussi.</p>` : `<div class="carte pile debut"><h3>${tous ? "Aucune quête en cours" : "Bienvenue dans Sept Fois"}</h3><p>De petites habitudes, et le droit de se relever. Choisis-en une à trois pour commencer.</p></div>`}
${dues.length && faites === dues.length ? `<p class="complet">Tout est fait. Tu peux t’arrêter là.</p>` : ""}
<a class="bouton ${liste.length ? "second" : ""}" href="#quetes">${liste.length ? "Ajouter ou retirer des quêtes" : "Choisir mes quêtes"}</a>
${autres.length ? `<details><summary>Pas prévues ${hier ? "ce jour-là" : "aujourd’hui"} (${autres.length})</summary><ul class="quetes">${autres.map(q => ligne(q, jour)).join("")}</ul></details>` : ""}</section>
<section class="bloc"><div class="carte pierres">${sept(p)}<div><h2>${p.plein ? "Un 7 est terminé" : "Sept fois"}</h2><p>${p.plein ? "Sept jours où tu as agi. Prends un instant pour dire merci." : p.posees ? `${s(p.posees, "pierre")} sur 7. Chaque jour où tu agis pose une pierre.` : "Chaque jour où tu agis pose une pierre. Commence quand tu veux."}</p><p class="petit">Un jour manqué n’enlève rien.${p.finis ? ` Déjà ${p.finis} fois 7.` : ""}</p></div></div></section>
<section class="bloc pile"><p class="voix">Texte biblique</p>${parole(DU_JOUR[R.jourSemaine(auj)])}</section>
${S.d.installationVue || installee() ? "" : `<div class="bloc">${installation()}<button class="lien" data-faire="masquer">Ne plus afficher</button></div>`}`;
}

const rythme = q => { const r = q.rythme; if (r.genre === "semaine") return `${r.fois} fois par semaine`; const j = r.jours.join(""); return j === "0123456" ? "Tous les jours" : j === "01234" ? "Du lundi au vendredi" : j === "56" ? "Le week-end" : "Le " + r.jours.map(x => JOURS[x]).join(", "); };

/* ---------- Mes quêtes ---------- */

// Toujours accessible : ce qui est choisi en haut, les idées à cocher ou décocher en bas.
function quetes() {
  const L = S.d.quetes, prise = q => L.some(x => simple(x.nom) === simple(q.nom));
  return `${retourSemence()}<header class="entete"><h1 tabindex="-1">Mes quêtes</h1><p>Ajoute, change ou retire quand tu veux. Tes points restent.</p></header>
<section class="bloc pile" aria-label="Quêtes choisies">${L.length ? `<ul class="bilan">${L.map(q => `<li>${image(visuel(q))}<span>${sur(q.nom)}<small>${q.pause ? "En pause" : rythme(q)}</small></span>${q.pause ? `<button class="lien" data-faire="reprendre" data-id="${q.id}">Reprendre</button>` : ""}<button class="menu" data-faire="modifier" data-id="${q.id}" aria-label="Modifier ou retirer ${sur(q.nom)}">${I.points}</button></li>`).join("")}</ul>` : `<p class="vide">Rien de choisi pour l’instant. Coche une idée ci-dessous, ou écris la tienne.</p>`}
<button class="bouton second" data-faire="ajouter">${I.plus}Écrire une quête</button><button class="bouton second" data-faire="plusieurs">${I.plus}Coller une liste ou un groupe</button></section>
<section class="bloc pile"><h2 id="t-idees">Des idées</h2><p>Touche pour ajouter, touche encore pour retirer. Une à trois suffisent pour commencer.</p><div class="idees" role="group" aria-labelledby="t-idees">${IDEES.map((q, i) => `<label><input type="checkbox" name="idee" value="${i}" ${prise(q) ? "checked" : ""}>${image(visuel(q))}<span><b>${q.nom}</b><small>${rythme(q)}${q.domaine === "dieu" ? ", sans points" : ""}</small></span><i>${I.fait}</i></label>`).join("")}</div></section>`;
}

/* ---------- Parcours ---------- */

// Les jours qui portent et ceux qui résistent. Jamais un score d'échec : une colonne basse appelle une version courte.
function rythmeSemaine(auj) {
  const actives = S.actives(), r = R.semaineType(S.d.faits, auj, i => actives.length > 0 && !actives.some(q => q.rythme.genre === "semaine" || q.rythme.jours.includes(i))), le = L => L.map(i => `le ${JOURS[i]}`).join(" et "), Maj = t => t[0].toUpperCase() + t.slice(1);
  if (r.attente) return `<section class="bloc pile"><h2>Ta semaine type</h2><p class="vide">Ici, tu verras quels jours te portent et lesquels te résistent. Il faut trois semaines pour que ce soit juste : encore ${s(r.attente, "jour")}.</p></section>`;
  const conseil = r.creux.length ? `${Maj(le(r.creux))} ${r.creux.length > 1 ? "te résistent" : "te résiste"} un peu plus. Ce jour-là, vise seulement la version courte : elle pose aussi sa pierre.` : r.forts.length ? `${Maj(le(r.forts))} ${r.forts.length > 1 ? "te portent" : "te porte"} bien. C’est le bon moment pour ta quête la plus exigeante.` : "Tes jours se ressemblent : ton rythme est régulier.";
  return `<section class="bloc pile"><h2>Ta semaine type</h2><p>${conseil}</p><ul class="colonnes">${r.jours.map((x, i) => `<li><span class="lecteur">${JOURS[i]} : ${s(x.actifs, "jour actif", "jours actifs")} sur ${x.passes}</span><i aria-hidden="true"><b style="height:${Math.round(x.actifs / x.passes * 100)}%"></b></i><strong aria-hidden="true">${LETTRES[i]}</strong><small aria-hidden="true">${x.actifs}/${x.passes}</small></li>`).join("")}</ul><p class="petit">Jours où tu as agi, sur les ${r.jours[0].passes >= 8 ? "huit " : ""}dernières semaines.</p></section>`;
}
function parcours() {
  const auj = aujourdhui(), debut = R.decaler(auj, -27), jours = Array.from({ length: 28 }, (_, i) => R.decaler(debut, i)), n = R.actifsSur(S.d.faits, auj), p = R.pierres(S.d.faits, auj), tous = R.joursActifs(S.d.faits);
  const compte = {}; for (const j of jours) for (const [i, f] of Object.entries(S.d.faits[j] || {})) (compte[i] ??= { nom: S.trouver(i)?.nom || f.nom, v: visuel(S.trouver(i) || f), n: 0 }).n++;
  const lignes = Object.values(compte).sort((a, b) => b.n - a.n || a.nom.localeCompare(b.nom, "fr"));
  return `${retourSemence()}<header class="entete"><h1 tabindex="-1">Mon parcours</h1></header>
<section class="bloc"><p class="grand"><b>${n}</b> ${n > 1 ? "jours actifs" : "jour actif"} sur les 28 derniers</p><div class="mois" role="group" aria-label="Les 28 derniers jours">${jours.slice(0, 7).map(j => `<span aria-hidden="true">${LETTRES[R.jourSemaine(j)]}</span>`).join("")}${jours.map(j => { const k = Object.keys(S.d.faits[j] || {}).length; return `<button class="${k ? "actif" : ""} ${j === auj ? "auj" : ""}" data-faire="jour" data-id="${j}" aria-label="${dateLongue(j)}, ${s(k, "quête")}">${R.dateDe(j).getDate()}</button>`; }).join("")}</div><p class="petit">Touche un jour pour voir ce que tu as fait.</p></section>
<section class="bloc chiffres"><div><b>${S.xp().toLocaleString("fr-FR")}</b><span>points</span></div><div><b>${tous.length}</b><span>${tous.length > 1 ? "jours actifs" : "jour actif"}</span></div><div><b>${p.finis}</b><span>${p.finis > 1 ? "« 7 » terminés" : "« 7 » terminé"}</span></div></section>
${rythmeSemaine(auj)}
<section class="bloc pile"><h2>Tes quêtes sur 28 jours</h2>${lignes.length ? `<ul class="bilan">${lignes.map(l => `<li>${image(l.v)}<span>${sur(l.nom)}</span><b>${l.n} fois</b></li>`).join("")}</ul>` : `<p class="vide">Ton histoire commencera ici à la première quête cochée.</p>`}</section>
`;
}

/* ---------- Personnage ---------- */

const nuancier = (nom, quoi, L) => `<fieldset class="nuancier"><legend>${nom}</legend><div>${Object.entries(L).map(([k, x]) => `<label title="${x.nom}"><input type="radio" name="${quoi}" value="${k}" ${S.d.perso[quoi] === k ? "checked" : ""}><i style="background:rgb(${(x.vue || x.c).join()})"></i><span class="lecteur">${x.nom}</span></label>`).join("")}</div></fieldset>`;
function heros() {
  const v = S.niv(), t = tenue(v.n), dec = decorActuel(v.n), suite = [...TENUES, ...DECORS, ...TITRES.map(([niveau, nom]) => ({ niveau, nom: `titre « ${nom} »` }))].filter(x => x.niveau > v.n).sort((a, b) => a.niveau - b.niveau)[0];
  return `${retourSemence()}<section class="scene decor-${dec} seul">${personnage(v.n)}</section><header class="entete centre"><h1 tabindex="-1">${titre(v.n)}</h1><p>Niveau ${v.n}${suite ? `. Prochaine découverte au niveau ${suite.niveau} : ${suite.nom.replace(/^[A-Z]/, l => l.toLowerCase())}` : ""}</p></header>
<section class="bloc pile">${nuancier("Teint", "teint", TEINTS)}${nuancier("Cheveux", "cheveux", CHEVEUX)}</section>
<section class="bloc pile"><h2>Tenues</h2><div class="vitrine trois">${TENUES.map(x => { const ok = x.niveau <= v.n; return `<button data-faire="tenue" data-id="${x.n}" ${ok ? `aria-pressed="${x.n === t}"` : "disabled"}><span class="cadre"><canvas class="perso" width="640" height="960" data-tenue="${x.n}" aria-hidden="true"></canvas></span><b>${x.nom}</b><small>${ok ? (x.n === t ? "Portée" : "Disponible") : `Niveau ${x.niveau}`}</small></button>`; }).join("")}</div></section>
<section class="bloc pile"><h2>Décors</h2><div class="vitrine">${DECORS.map(x => { const ok = x.niveau <= v.n; return `<button data-faire="decor" data-id="${x.id}" ${ok ? `aria-pressed="${x.id === dec}"` : "disabled"}><span class="cadre scene decor-${x.id}">${ok ? "" : I.cadenas}</span><b>${x.nom}</b><small>${ok ? (x.id === dec ? "Choisi" : "Disponible") : `Niveau ${x.niveau}`}</small></button>`; }).join("")}</div></section>
<section class="bloc pile"><h2>Mes récompenses</h2><p>Promets-toi une vraie petite joie pour un niveau à venir : un café avec un ami, une sortie, un livre.</p>${S.d.recompenses.length ? `<ul class="bilan">${[...S.d.recompenses].sort((a, b) => a.niveau - b.niveau).map(r => `<li class="${r.prise ? "prise" : ""}"><span>${sur(r.nom)}<small>${r.prise ? "Vécue" : r.niveau <= v.n ? "À toi, profites-en" : `Au niveau ${r.niveau}`}</small></span>${!r.prise && r.niveau <= v.n ? `<button class="lien" data-faire="vivre" data-id="${r.id}">C’est fait</button>` : `<button class="lien" data-faire="retirer" data-id="${r.id}" aria-label="Retirer ${sur(r.nom)}">Retirer</button>`}</li>`).join("")}</ul>` : ""}<button class="bouton second" data-faire="recompense">${I.plus}Ajouter une récompense</button></section>`;
}

/* ---------- Repères ---------- */

function installation() {
  if (installee()) return "";
  return `<section class="carte pile installation"><h2>Garde l’application à portée de main</h2>${iPhone ? `<ol><li>Ouvre cette page dans Safari.</li><li>Touche le bouton Partager (un carré avec une flèche vers le haut). Si tu ne le vois pas, touche d’abord « … ».</li><li>Choisis « Sur l’écran d’accueil », puis « Ajouter ».</li></ol>` : invitation ? `<button class="bouton second" data-faire="installer">Installer l’application</button>` : `<p>Dans le menu de ton navigateur, choisis « Ajouter à l’écran d’accueil » ou « Installer ».</p>`}<p class="petit">Installe-la avant de commencer : sur iPhone, ce que tu coches dans Safari ne passe pas tout seul dans l’application installée.</p></section>`;
}
const reperes = () => `${retourSemence()}<header class="entete"><h1 tabindex="-1">Repères</h1></header><section class="bloc pile"><p class="voix">Texte biblique</p>${parole(VERSETS.grace)}</section>
<section class="bloc pile"><h2>Ce que ton niveau veut dire</h2><p>Il montre combien de petits gestes tu as posés. Il ne mesure ni ta foi, ni ta valeur, ni l’amour de Dieu pour toi. C’est pour cela que la prière et la Bible n’y rapportent aucun point.</p></section>
<section class="bloc pile"><h2>Et si je rate un jour ?</h2><p>Rien ne baisse. Dans une étude souvent citée (Lally et ses collègues, 2010), manquer une occasion ne changeait presque rien à la formation d’une habitude. La durée variait beaucoup : de 18 à 254 jours selon les personnes et les gestes.</p></section>
<section class="bloc pile"><h2>La version courte</h2><p>Les jours difficiles, fais la version minuscule : une page, cinq minutes, trois objets. Elle garde le chemin ouvert, et elle pose aussi une pierre.</p></section>
<section class="bloc pile"><h2>Les points</h2><ul class="bilan"><li><span>Petite quête</span><b>5</b></li><li><span>Quête moyenne</span><b>10</b></li><li><span>Grande quête</span><b>20</b></li><li><span>Version courte</span><b>5 ou 10</b></li></ul><p>Cinq quêtes au maximum rapportent des points chaque jour. Au-delà, tu peux cocher, mais inutile de courir.</p></section>
<section class="bloc pile"><h2>Tes données</h2><p>Elles restent sur cet appareil, sans compte. Si tu supprimes l’application ou les données du navigateur, elles disparaissent. Garde une copie de temps en temps.</p><button class="bouton second" data-faire="exporter">Garder une copie</button><button class="bouton second" data-faire="importer">Restaurer une copie</button><button class="lien danger" data-faire="effacer">Tout effacer</button></section>
<div class="bloc">${installation()}</div><p class="bloc petit">Versets : Bible Louis Segond 1910. Cette application aide à tenir de petits gestes. Elle ne remplace ni ton Église, ni un pasteur, ni un professionnel de santé.</p>`;

/* ---------- Affichage ---------- */

const PAGES = { accueil: ["Aujourd’hui", accueil, "M5 12.5l4.5 4.5L19 7.5"], quetes: ["Quêtes", quetes, "M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"], parcours: ["Parcours", parcours, "M5 6h14v13H5zM5 10h14M9 4v3M15 4v3"], personnage: ["Personnage", heros, "M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20c.6-4 3.3-6 7-6s6.4 2 7 6"], reperes: ["Repères", reperes, "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z"] };
const lieu = () => { const h = location.hash.slice(1); return PAGES[h] ? h : "accueil"; };
let premiere = true;
function afficher(garder = false) {
  if (jourAffiche !== aujourdhui()) { jourAffiche = aujourdhui(); hier = false; }
  const l = lieu(), ouverts = garder && !!page.querySelector("details[open]");
  page.innerHTML = typo(PAGES[l][1]()); page.className = "page-" + l;
  if (ouverts) page.querySelector("details")?.setAttribute("open", "");
  for (const a of onglets.children) a.getAttribute("href") === "#" + l ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  document.title = l === "accueil" ? "Sept Fois" : `${PAGES[l][0]}, Sept Fois`; colorier();
  if (!garder) { void page.offsetWidth; page.classList.add("arrivee"); scrollTo(0, 0); if (!premiere) page.querySelector("h1")?.focus({ preventScroll: true }); }
  premiere = false;
}
const colorier = (ou = page) => { for (const c of ou.querySelectorAll("canvas.perso")) peindre(c, +c.dataset.tenue, S.d.perso.teint, S.d.perso.cheveux); };
const garde = () => { if (!S.sauvegardeActive) dire("Ce navigateur refuse la sauvegarde. Tes changements seront perdus à la fermeture."); return S.sauvegardeActive; };

/* ---------- Fenêtres ---------- */

const ouvrir = () => { boite.returnValue = ""; boite.showModal(); boite.scrollTop = 0; return new Promise(r => boite.addEventListener("close", () => r(boite.returnValue), { once: true })); };
const demander = ({ titre, texte, oui, danger }) => { boite.innerHTML = typo(`<form method="dialog" class="pile"><h2>${titre}</h2><p>${texte}</p><button class="bouton${danger ? " danger" : ""}" value="oui">${oui}</button><button class="bouton second" value="non" autofocus>Annuler</button></form>`); return ouvrir().then(r => r === "oui"); };

async function formulaire(q) {
  const v = q || { nom: "", courte: "", visuel: "", domaine: "corps", taille: 1, rythme: { genre: "jours", jours: [0, 1, 2, 3, 4, 5, 6] } }, sem = v.rythme.genre === "semaine", jours = sem ? [0, 1, 2, 3, 4, 5, 6] : v.rythme.jours;
  const prises = new Set(S.d.quetes.map(x => x.nom)), idees = IDEES.map((x, i) => [x, i]).filter(([x]) => !prises.has(x.nom));
  boite.innerHTML = typo(`<form method="dialog" class="pile fiche"><h2>${q ? "Modifier la quête" : "Nouvelle quête"}</h2>
${!q && idees.length ? `<label class="case"><span>Partir d’une idée</span><select name="idee"><option value="">Choisir</option>${idees.map(([x, i]) => `<option value="${i}">${x.nom}</option>`).join("")}</select></label>` : ""}
<label class="case"><span>Ce que je veux faire</span><input name="nom" maxlength="60" required autocomplete="off" value="${sur(v.nom)}"></label>
<details class="choisir"><summary>${image(visuel(v))}<span>Changer le visuel</span></summary>${grille("visuel", v.visuel)}</details>
<label class="case"><span>Version courte, pour les jours difficiles</span><input name="courte" maxlength="60" autocomplete="off" placeholder="Facultatif" value="${sur(v.courte)}"></label>
<label class="case"><span>Domaine</span><select name="domaine">${Object.entries(DOMAINES).map(([k, x]) => `<option value="${k}" ${k === v.domaine ? "selected" : ""}>${x.nom}</option>`).join("")}</select></label>
<fieldset class="choix" data-si="points"><legend>Effort</legend>${["Petit", "Moyen", "Grand"].map((t, i) => `<label><input type="radio" name="taille" value="${i + 1}" ${v.taille === i + 1 ? "checked" : ""}><span>${t}</span></label>`).join("")}</fieldset><p class="petit" data-si="dieu">Cette quête se coche et pose une pierre, mais ne rapporte pas de points : ta relation avec Dieu n’est pas un score.</p>
<fieldset class="choix"><legend>Rythme</legend><label><input type="radio" name="genre" value="jours" ${sem ? "" : "checked"}><span>Certains jours</span></label><label><input type="radio" name="genre" value="semaine" ${sem ? "checked" : ""}><span>Fois par semaine</span></label></fieldset>
<fieldset class="choix jours" data-si="jours"><legend class="lecteur">Jours</legend>${LETTRES.map((t, i) => `<label><input type="checkbox" name="jour" value="${i}" ${jours.includes(i) ? "checked" : ""}><span aria-hidden="true">${t}</span><span class="lecteur">${JOURS[i]}</span></label>`).join("")}</fieldset>
<fieldset class="choix jours" data-si="semaine"><legend class="lecteur">Nombre de fois par semaine</legend>${[1, 2, 3, 4, 5, 6].map(n => `<label><input type="radio" name="fois" value="${n}" ${(sem ? v.rythme.fois : 2) === n ? "checked" : ""}><span>${n}</span></label>`).join("")}</fieldset>
<button class="bouton" value="oui">Enregistrer</button><button class="bouton second" value="non" formnovalidate>Annuler</button>
${q ? `<div class="liens"><button class="lien" value="pause" formnovalidate>Mettre en pause</button><button class="lien danger" value="supprimer" formnovalidate>Retirer</button></div>` : ""}</form>`);
  const f = boite.querySelector("form"), e = f.elements, montrer = () => { f.querySelector("summary .visuel").src = `images/visuels/${visuel({ nom: e.nom.value, domaine: e.domaine.value, visuel: e.visuel.value })}.webp`; };
  f.addEventListener("input", montrer);
  const ajuster = () => { for (const x of f.querySelectorAll("[data-si]")) x.hidden = !{ points: e.domaine.value !== "dieu", dieu: e.domaine.value === "dieu", jours: e.genre.value === "jours", semaine: e.genre.value === "semaine" }[x.dataset.si]; };
  f.addEventListener("change", x => {
    if (x.target.name === "idee" && x.target.value) { const y = IDEES[x.target.value]; e.nom.value = y.nom; e.courte.value = y.courte; e.domaine.value = y.domaine; e.taille.value = y.taille; e.genre.value = y.rythme.genre; if (y.rythme.fois) e.fois.value = y.rythme.fois; else e.jour.forEach((c, i) => (c.checked = y.rythme.jours.includes(i))); }
    if (x.target.name === "visuel") f.querySelector(".choisir").open = false;
    ajuster(); montrer();
  }); ajuster();
  const r = await ouvrir(); if (r !== "oui") return r;
  if (!e.nom.value.trim()) return "non";
  return S.ecrireQuete({ ...q, nom: e.nom.value, courte: e.courte.value, domaine: e.domaine.value, visuel: e.visuel.value, taille: +e.taille.value, rythme: e.genre.value === "semaine" ? { genre: "semaine", fois: +e.fois.value } : { genre: "jours", jours: [...e.jour].filter(c => c.checked).map(c => +c.value) } });
}

// Plusieurs quêtes d'un coup : coller ou choisir un groupe, vérifier, ajouter.
async function plusieurs() {
  let texte = "", note = "";
  for (;;) {
    boite.innerHTML = typo(`<form method="dialog" class="pile fiche"><h2>Ajouter plusieurs quêtes</h2>${note ? `<p class="complet" role="alert">${note}</p>` : ""}
<label class="case"><span>Colle ta liste, une habitude par ligne</span><textarea name="liste" rows="6" maxlength="6000" required placeholder="Boire de l’eau&#10;Courir 3 fois par semaine&#10;Appeler maman le dimanche">${sur(texte)}</textarea></label>
<button class="bouton" value="voir">Voir l’aperçu</button>
<fieldset class="groupes"><legend>Ou pars d’un groupe</legend>${GROUPES.map((g, i) => `<button value="${i}" formnovalidate>${image(g.visuel)}${g.nom}</button>`).join("")}</fieldset>
<details class="aide"><summary>Faire ma liste avec une IA</summary><p>Copie cette consigne dans ton IA, réponds à ses questions, puis colle sa liste ici.</p><textarea name="consigne" rows="5" readonly aria-label="Consigne pour une IA">${CONSIGNE}</textarea><button type="button" class="bouton second" data-copier>Copier la consigne</button></details>
<button class="bouton second" value="non" formnovalidate>Annuler</button></form>`);
    const e = boite.querySelector("form").elements;
    boite.querySelector("[data-copier]").onclick = async x => { const b = x.currentTarget; try { await navigator.clipboard.writeText(CONSIGNE); b.textContent = "Consigne copiée"; } catch { e.consigne.focus(); e.consigne.select(); b.textContent = "Sélectionnée : touche Copier"; } };
    const r = await ouvrir(); texte = e.liste.value; if (r !== "voir" && !GROUPES[r]) return [];
    const lot = lireListe(GROUPES[r]?.quetes || texte, S.d.quetes.map(q => q.nom));
    if (!lot.quetes.length) { note = lot.doublons ? "Ces quêtes sont déjà dans ta liste." : "Je n’ai trouvé aucune habitude. Écris-en une par ligne."; continue; }
    note = ""; const L = await verifier(lot); if (L) return L;
  }
}
// Renvoie les quêtes ajoutées, une liste vide si on annule, null pour revenir à la liste.
async function verifier({ quetes: Q, doublons, trop }) {
  const mis = [doublons ? `${s(doublons, "doublon")} de côté.` : "", trop ? `${MAX_LISTE} quêtes au maximum à la fois : ${trop} en trop.` : ""].filter(Boolean).join(" ");
  boite.innerHTML = typo(`<form method="dialog" class="pile fiche apercu"><h2>${Q.length > 1 ? "Vérifie tes quêtes" : "Vérifie ta quête"}</h2><p>Décoche ce qui peut attendre. Touche un visuel pour le changer.${mis ? " " + mis : ""}</p>
<ul class="lot">${Q.map((q, i) => `<li><button type="button" class="changer" data-i="${i}" aria-expanded="false" aria-label="Changer le visuel de ${sur(q.nom)}">${image(visuel(q))}</button><label><span><b>${sur(q.nom)}</b><small>${[rythme(q), q.domaine === "dieu" ? "sans points" : ["petit", "moyen", "grand"][q.taille - 1] + " effort"].join(", ")}</small></span><input type="checkbox" name="garde" value="${i}" checked><i>${I.fait}</i></label></li>`).join("")}</ul>
<p class="petit conseil" aria-live="polite"></p><button class="bouton" value="oui"></button><button class="bouton second" value="retour">Revenir à la liste</button><button class="lien" value="non">Annuler</button></form>`);
  const f = boite.querySelector("form"), gardees = () => [...f.querySelectorAll('[name="garde"]:checked')].map(c => Q[c.value]);
  const compter = () => { const n = gardees().length, b = f.querySelector('[value="oui"]'); b.disabled = !n; b.textContent = n ? `Ajouter ${s(n, "quête")}` : "Rien à ajouter"; f.querySelector(".conseil").textContent = n > 3 ? "Trois nouvelles habitudes à la fois, c’est souvent plus facile à tenir. Tu pourras ajouter les autres plus tard." : ""; };
  const fermer = () => { f.querySelector(".grille")?.remove(); f.querySelector('[aria-expanded="true"]')?.setAttribute("aria-expanded", "false"); };
  f.addEventListener("click", x => { const b = x.target.closest(".changer"); if (!b) return; const ouvert = b.getAttribute("aria-expanded") === "true"; fermer(); if (!ouvert) { b.setAttribute("aria-expanded", "true"); b.parentElement.insertAdjacentHTML("beforeend", grille("visuel", visuel(Q[b.dataset.i]))); } });
  f.addEventListener("change", x => { if (x.target.name === "visuel") { const b = f.querySelector('[aria-expanded="true"]'); Q[b.dataset.i].visuel = x.target.value; b.querySelector("img").src = `images/visuels/${x.target.value}.webp`; fermer(); b.focus(); } compter(); });
  compter(); const r = await ouvrir(); if (r === "retour") return null;
  return r === "oui" ? gardees().map(S.ecrireQuete) : [];
}

async function feter() {
  const n = S.niv().n, avant = S.d.niveauVu; if (n <= avant) return; S.d.niveauVu = n; S.garder();
  const gagne = [...TITRES.map(([niveau, nom]) => ({ niveau, nom: `Titre : ${nom}` })), ...TENUES.map(t => ({ niveau: t.niveau, nom: `Tenue : ${t.nom}` })), ...DECORS.map(t => ({ niveau: t.niveau, nom: `Décor : ${t.nom}` })), ...S.d.recompenses.filter(r => !r.prise).map(r => ({ niveau: r.niveau, nom: `Ta récompense : ${sur(r.nom)}` }))].filter(x => x.niveau > avant && x.niveau <= n);
  if (TENUES.some(t => t.niveau > avant && t.niveau <= n)) { S.d.perso.tenue = 0; S.garder(); afficher(true); }
  boite.innerHTML = typo(`<form method="dialog" class="pile fete"><div class="scene decor-${decorActuel(n)}">${personnage(n)}</div><h2>Niveau ${n}</h2><p>Des petits gestes, répétés. Voilà où ils t’amènent.</p>${gagne.length ? `<ul class="bilan">${gagne.map(g => `<li><span>${g.nom}</span></li>`).join("")}</ul>` : ""}<button class="bouton" value="oui">Continuer</button></form>`);
  colorier(boite); await ouvrir();
}

function marquer(id, courte, bouton) {
  const jour = hier ? R.decaler(aujourdhui(), -1) : aujourdhui(), avant = R.pierres(S.d.faits, aujourdhui()).posees, f = S.cocher(id, jour, courte); if (!f) return afficher();
  const place = bouton.closest(".quete").getBoundingClientRect(); afficher(true); if (!garde()) return;
  if (f.xp) { const p = Object.assign(document.createElement("div"), { className: "gain", textContent: `+${f.xp}` }); p.style.top = place.top + "px"; document.body.append(p); setTimeout(() => p.remove(), 1200); }
  const p = R.pierres(S.d.faits, aujourdhui()); if (p.posees !== avant) page.querySelectorAll(".sept .posee")[p.posees - 1]?.classList.add("neuve");
  if (p.plein && avant !== 7) dire("Septième pierre posée. Ton 7 est terminé.");
  page.querySelector(`.cocher[data-id="${id}"]`)?.focus({ preventScroll: true }); navigator.storage?.persist?.().catch(() => {}); return feter();
}

/* ---------- Actions ---------- */

// Retirer se rattrape d'un geste : la quête revient à sa place. Les points et l'historique ne bougent jamais.
function oter(ids, texte = "Quête retirée. Tes points restent.") {
  const avant = S.d.quetes.filter(q => ids.includes(q.id)).map(q => [S.d.quetes.indexOf(q), q]); for (const i of ids) S.supprimerQuete(i); afficher(true);
  if (garde()) dire(texte, texte.startsWith("Ajout") ? null : () => { for (const [i, q] of avant) if (!S.trouver(q.id)) S.d.quetes.splice(i, 0, q); S.garder(); afficher(true); });
}

const faire = {
  cocher(id, b) { const jour = hier ? R.decaler(aujourdhui(), -1) : aujourdhui(); if (S.d.faits[jour]?.[id]) { S.decocher(id, jour); afficher(true); garde(); page.querySelector(`.cocher[data-id="${id}"]`)?.focus({ preventScroll: true }); } else return marquer(id, false, b); },
  courte: (id, b) => marquer(id, true, b),
  hier() { hier = !hier; afficher(true); }, vu() { S.d.retourVu = aujourdhui(); S.garder(); afficher(true); },
  async ajouter() { const q = await formulaire(); if (q?.id) { afficher(true); garde() && dire("Quête ajoutée."); } },
  async plusieurs() { const L = await plusieurs(); if (L.length) { afficher(true); garde() && dire(`${s(L.length, "quête ajoutée")}.`, () => { for (const q of L) S.supprimerQuete(q.id); afficher(true); dire("Ajout annulé."); }); } },
  async modifier(id) {
    const q = S.trouver(id), r = await formulaire(q);
    if (r === "pause") { S.ecrireQuete({ ...q, pause: true }); dire("En pause. Tu la retrouves dans Quêtes."); }
    else if (r === "supprimer") { return oter([id]); }
    afficher(true); garde();
  },
  reprendre(id) { S.ecrireQuete({ ...S.trouver(id), pause: false }); afficher(true); dire("La quête est de retour."); },
  async jour(j) { const f = Object.entries(S.d.faits[j] || {}); boite.innerHTML = typo(`<form method="dialog" class="pile"><h2>${dateLongue(j)}</h2>${f.length ? `<ul class="bilan">${f.map(([i, x]) => `<li>${image(visuel(S.trouver(i) || x))}<span>${sur(x.nom)}${x.courte ? "<small>Version courte</small>" : ""}</span><b>${x.xp ? "+" + x.xp : ""}</b></li>`).join("")}</ul>` : `<p>Rien de noté ce jour-là, et ce n’est pas grave.</p>`}<button class="bouton second" value="non">Fermer</button></form>`); await ouvrir(); },
  tenue(n) { S.d.perso.tenue = +n; S.garder(); afficher(true); }, decor(x) { S.d.perso.decor = x; S.garder(); afficher(true); },
  async recompense() {
    const n = S.niv().n; boite.innerHTML = typo(`<form method="dialog" class="pile fiche"><h2>Une récompense pour moi</h2><label class="case"><span>Laquelle ?</span><input name="nom" maxlength="80" required autocomplete="off"></label><label class="case"><span>À quel niveau ?</span><select name="niveau">${[1, 2, 3, 4, 5, 7, 10, 15].filter(k => n + k <= 99).map(k => `<option value="${n + k}">Niveau ${n + k}</option>`).join("")}</select></label><button class="bouton" value="oui">Enregistrer</button><button class="bouton second" value="non" formnovalidate>Annuler</button></form>`);
    const e = boite.querySelector("form").elements; if (await ouvrir() === "oui" && e.nom.value.trim()) { S.d.recompenses.push({ id: S.nouvelId(), nom: e.nom.value.trim(), niveau: +e.niveau.value, prise: false }); S.garder(); afficher(true); garde(); }
  },
  vivre(id) { S.d.recompenses.find(r => r.id === id).prise = true; S.garder(); afficher(true); dire("Belle récompense, bien méritée."); },
  retirer(id) { S.d.recompenses = S.d.recompenses.filter(r => r.id !== id); S.garder(); afficher(true); },
  masquer() { S.d.installationVue = true; S.garder(); afficher(true); }, async installer() { await invitation?.prompt(); invitation = null; afficher(true); },
  async exporter() {
    const fichier = new File([S.exporter()], `sept-fois-${aujourdhui()}.json`, { type: "application/json" });
    if (iPhone && navigator.canShare?.({ files: [fichier] })) { try { await navigator.share({ files: [fichier] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(fichier), download: fichier.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); dire("Copie préparée.");
  },
  importer() {
    const c = Object.assign(document.createElement("input"), { type: "file", accept: ".json,application/json" });
    c.onchange = async () => { let n; try { n = S.preparerImport(await c.files[0].text()); } catch { return dire("Ce fichier n’est pas une copie de Sept Fois."); }
      if ((S.d.quetes.length || Object.keys(S.d.faits).length) && !await demander({ titre: "Remplacer tes données ?", texte: `La copie contient ${s(n.quetes.length, "quête")} et ${s(R.joursActifs(n.faits).length, "jour actif")}. Elle remplace tout ce qui est sur cet appareil.`, oui: "Remplacer", danger: true })) return;
      S.remplacer(n); afficher(); garde() && dire("Copie restaurée."); };
    c.click();
  },
  async effacer() { if (await demander({ titre: "Tout effacer ?", texte: "Tes quêtes, tes points et ton historique seront supprimés de cet appareil. Garde une copie avant si tu y tiens.", oui: "Tout effacer", danger: true })) { S.toutEffacer(); hier = false; lieu() === "accueil" ? afficher() : (location.hash = "accueil"); dire("Tes données ont été effacées."); } }
};

page.addEventListener("click", e => { const b = e.target.closest("[data-faire]"); if (b) faire[b.dataset.faire](b.dataset.id, b); });
page.addEventListener("change", e => {
  const { name, value } = e.target;
  if (name === "teint" || name === "cheveux") { S.d.perso[name] = value; S.garder(); colorier(); garde(); }
  if (name === "idee") {
    const q = IDEES[value], lieuIdee = () => page.querySelector(`[name="idee"][value="${value}"]`), haut = lieuIdee().parentElement.getBoundingClientRect().top;
    if (e.target.checked) { const n = S.ecrireQuete(q); if (garde()) dire(S.actives().length > 3 && !S.xp() ? "Ajoutée. Trois suffisent souvent pour commencer." : "Quête ajoutée.", () => oter([n.id], "Ajout annulé.")); }
    else oter(S.d.quetes.filter(x => simple(x.nom) === simple(q.nom)).map(x => x.id));
    afficher(true); scrollBy(0, lieuIdee().parentElement.getBoundingClientRect().top - haut); lieuIdee().focus({ preventScroll: true }); // la page ne saute pas
  }
});
addEventListener("hashchange", () => { message.classList.remove("visible", "action"); if (boite.open) boite.close(); hier = false; afficher(); });
addEventListener("beforeinstallprompt", e => { e.preventDefault(); invitation = e; });
document.addEventListener("visibilitychange", () => { if (!document.hidden && jourAffiche !== aujourdhui() && !boite.open) afficher(true); });
S.surAutreOnglet(() => { if (!boite.open) afficher(true); });
onglets.innerHTML = Object.entries(PAGES).map(([k, [t, , d]]) => `<a href="#${k}">${dessin(d)}${t}</a>`).join("");
afficher();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
