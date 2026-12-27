// Les 48 petits visuels et les mots qui les choisissent.
// Chaque nom correspond à un fichier de images/visuels. Le domaine sert aux quêtes importées.

export const VISUELS = {
  "bouteille-eau": { nom: "Bouteille d’eau", domaine: "corps" }, "basket-marche": { nom: "Basket", domaine: "corps" }, "chronometre": { nom: "Chronomètre", domaine: "corps" }, "haltere": { nom: "Haltère", domaine: "corps" },
  "velo": { nom: "Vélo", domaine: "corps" }, "pomme": { nom: "Pomme", domaine: "corps" }, "carotte": { nom: "Carotte", domaine: "corps" }, "repas": { nom: "Repas", domaine: "corps" },
  "brosse-a-dents": { nom: "Brosse à dents", domaine: "corps" }, "douche": { nom: "Douche", domaine: "corps" }, "gelule": { nom: "Gélule", domaine: "corps" }, "respiration": { nom: "Respiration", domaine: "repos" },
  "lit": { nom: "Lit", domaine: "maison" }, "commode": { nom: "Commode", domaine: "maison" }, "balai": { nom: "Balai", domaine: "maison" }, "tee-shirt-plie": { nom: "Linge", domaine: "maison" },
  "sac-courses": { nom: "Sac de courses", domaine: "maison" }, "marmite": { nom: "Marmite", domaine: "maison" }, "plante-en-pot": { nom: "Plante", domaine: "maison" }, "marteau": { nom: "Marteau", domaine: "maison" },
  "portefeuille": { nom: "Portefeuille", domaine: "maison" }, "empreinte-animal": { nom: "Animal", domaine: "maison" }, "maison": { nom: "Maison", domaine: "maison" }, "tasse-fumante": { nom: "Tasse", domaine: "repos" },
  "ordinateur-portable": { nom: "Ordinateur", domaine: "travail" }, "dossier-documents": { nom: "Dossier", domaine: "travail" }, "livre-ouvert": { nom: "Livre", domaine: "travail" }, "crayon": { nom: "Crayon", domaine: "travail" },
  "calendrier": { nom: "Calendrier", domaine: "travail" }, "cible": { nom: "Cible", domaine: "travail" }, "globe-terrestre": { nom: "Globe", domaine: "travail" }, "telephone": { nom: "Téléphone", domaine: "repos" },
  "camera": { nom: "Caméra", domaine: "travail" }, "note-musique": { nom: "Musique", domaine: "autre" }, "masque-theatre": { nom: "Théâtre", domaine: "travail" }, "de-a-jouer": { nom: "Jeu", domaine: "repos" },
  "bible": { nom: "Bible", domaine: "dieu" }, "priere": { nom: "Prière", domaine: "dieu" }, "eglise": { nom: "Église", domaine: "dieu" }, "coeur": { nom: "Cœur", domaine: "relations" },
  "message": { nom: "Message", domaine: "relations" }, "relations": { nom: "Personnes", domaine: "relations" }, "cadeau": { nom: "Cadeau", domaine: "relations" }, "lune": { nom: "Lune", domaine: "repos" },
  "soleil": { nom: "Soleil", domaine: "repos" }, "reveil": { nom: "Réveil", domaine: "repos" }, "olivier": { nom: "Olivier", domaine: "repos" }, "etoile": { nom: "Étoile", domaine: "autre" }
};

// Lues de haut en bas : la première ligne qui correspond gagne, donc du plus précis au plus général.
// Sans accents. « bible » trouve aussi « biblique » ; un point à la fin demande le mot exact (« lit. » ne trouve pas « lire »).
const MOTS = `
empreinte-animal: chien, chiens, chat., chats., animal, animaux, lapin, litiere, croquette
brosse-a-dents: dents., dentaire, fil dentaire
bible: bible, biblique, verset, psaume, evangile, parole de dieu, proverbes, fruit de l esprit, mediter, meditation
eglise: eglise, culte., cellule, paroisse, temple.
priere: priere, prier, prie., intercession, interceder, jeuner, adorer, adoration, avec dieu, seigneur, jesus
note-musique: louange, chanter, chant., chants., musique, piano, guitare, instrument, violon, batterie., solfege, chorale
masque-theatre: theatre, replique, scene., impro, comedie, spectacle
camera: video, filmer, montage, tournage, youtube, reel, tiktok, photo
ordinateur-portable: ordinateur, coder., programmer, code., logiciel, site.
message: appeler, appel., message, nouvelles., sms., repondre, telephoner, mail, courriel, email
telephone: telephone, ecran, tele., television, series., notification, reseaux sociaux, instagram, portable.
plante-en-pot: plante, arroser, jardin, potager, semis, fleur
balai: menage, nettoy, balai, balayer, aspirateur, serpill, poussiere, poubelle, salle de bain
sac-courses: les courses., des courses., mes courses., acheter, achat
tee-shirt-plie: linge, lessive, repass, vetement, habits.
douche: douche, bain., hygiene, visage., cheveux
tasse-fumante: cafe., the., tisane, infusion
marmite: cuisin, marmite, vaisselle, recette, preparer un repas, preparer le repas, preparer les repas, preparer mes repas, gamelle
bouteille-eau: eau., boire, hydrat
lune: au lit, dormir, coucher, couche., sommeil, sieste
lit: lit., couette, draps
gelule: medicament, vitamine, traitement, gelule, cachet, complement
carotte: legume, carotte, salade, soupe
repas: petit dejeuner
pomme: fruit, pomme, collation, sucre, grignot
repas: repas, manger, dejeuner, diner., assiette
reveil: reveil, lever., leve.
velo: velo, pedaler
chronometre: courir, course., footing, jogging, sprint, running, minuteur, chrono
haltere: sport, muscu, pompes., abdo, gainage, haltere, squat, etirement, etirer, gym, natation, nager, football, bouger, danser
basket-marche: marche., marcher, promen, balade, randonnee, escalier, \\d+ pas.
respiration: respir, souffler, relax, silence, pause., au calme
commode: ranger, rangement, trier, tri., desencombrer, tiroir
marteau: bricol, reparer, marteau, travaux., outil
portefeuille: budget, argent, depense, epargn, economi, mes comptes, facture, dime., offrande
globe-terrestre: anglais, espagnol, allemand, creole, portugais, langue, vocabulaire, hebreu., duolingo
livre-ouvert: lire., lecture
coeur: gratitude, reconnaissan
crayon: ecrire, journal, noter, dessin, carnet, rediger, script, roman.
livre-ouvert: livre, page, etudier, revis, reviser, apprendre, cours., devoirs., examen
de-a-jouer: jeu., jeux., jouer.
calendrier: planifi, planning, agenda, calendrier, organiser, preparer ma journee, preparer ma semaine, preparer demain, lendemain
cible: objectif, tache, projet, important, priorite, concentr, avancer
dossier-documents: administrati, papiers., document, dossier, courrier, impots
cadeau: cadeau, service., offrir, generosite, don., aider, aide., benevol, encourager
coeur: merci, compliment, aimer, amour, pardon, coeur, sourire
relations: famille, ami., amis., amie., amies., femme., mari., enfant, parents., conjoint, couple, jeunes., equipe, visiter, maman, papa
olivier: nature, foret, arbre, olivier
soleil: soleil, dehors, lumiere, sabbat
maison: maison, chambre, appartement
lune: repos., reposer, nuit
`.trim().split("\n").map(l => { const [id, m] = l.split(": "); return [id, new RegExp("(?:^| )(?:" + m.split(", ").map(x => (x.endsWith(".") ? x.slice(0, -1) + "(?= |$)" : x)).join("|") + ")")]; });
const REPLI = { corps: "haltere", maison: "maison", travail: "cible", relations: "relations", repos: "lune", dieu: "priere", autre: "etoile" };

export const simple = t => String(t).toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
export const existe = id => typeof id === "string" && Object.hasOwn(VISUELS, id);
export const trouve = nom => MOTS.find(([, r]) => r.test(simple(nom)))?.[0] || "";
export const visuel = q => (existe(q.visuel) ? q.visuel : trouve(q.nom) || REPLI[q.domaine] || "etoile"); // choisi à la main, sinon d'après le nom, sinon d'après le domaine
