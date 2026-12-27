// Bibliothèque de mots. Pour chaque catégorie :
//   MOTS   : Mot | description légère | référence
//   PAIRES : Mot ; Mot ; niveau (1 facile, 2 intermédiaire, 3 expert)
// Après une modification, lancer : node tests/parabole-mots.mjs
const SOURCE = {
personnages: ["Personnages", `
Adam|Le premier homme, placé dans le jardin d’Éden.|Genèse 2
Ève|La première femme, mère de tous les vivants.|Genèse 3
Caïn|Le frère aîné, cultivateur, qui tue son frère.|Genèse 4
Abel|Le berger tué par son propre frère.|Genèse 4
Noé|Il construit une arche avant le déluge.|Genèse 6
Hénoc|Il marche avec Dieu, puis Dieu le prend.|Genèse 5
Mathusalem|L’homme le plus âgé de la Bible : 969 ans.|Genèse 5
Abraham|Il quitte son pays et reçoit la promesse d’un fils.|Genèse 17
Sara|Elle rit en apprenant qu’elle aura un fils, malgré son âge.|Genèse 18
Agar|La servante égyptienne, mère d’Ismaël.|Genèse 16
Lot|Le neveu d’Abraham, qui échappe à la destruction de Sodome.|Genèse 19
Melchisédek|Le roi de Salem qui bénit Abram.|Genèse 14
Isaac|Le fils promis à Abraham et Sara.|Genèse 21
Ismaël|Le fils d’Abraham et d’Agar.|Genèse 16
Rebecca|Elle donne à boire aux chameaux, puis épouse Isaac.|Genèse 24
Jacob|Il reçoit la bénédiction prévue pour son frère.|Genèse 27
Ésaü|Le chasseur qui vend son droit d’aînesse pour un plat.|Genèse 25
Rachel|La bergère que Jacob aime et épouse.|Genèse 29
Léa|L’aînée des deux filles de Laban, première épouse de Jacob.|Genèse 29
Joseph|Vendu par ses frères, il gouverne l’Égypte.|Genèse 41
Benjamin|Le plus jeune fils de Jacob.|Genèse 35
Moïse|Il conduit Israël hors d’Égypte.|Exode 14
Aaron|Le premier grand prêtre d’Israël.|Exode 28
Miriam|La sœur de Moïse, prophétesse, qui chante après la traversée.|Exode 15
Jéthro|Le beau-père de Moïse, qui lui apprend à déléguer.|Exode 18
Josué|Il fait entrer le peuple en Canaan.|Josué 1
Caleb|L’un des deux espions qui font confiance à Dieu.|Nombres 14
Rahab|Elle cache les espions à Jéricho.|Josué 2
Débora|Prophétesse et juge en Israël.|Juges 4
Jaël|Elle tue Sisera, le chef ennemi, dans sa tente.|Juges 4
Gédéon|Il gagne une bataille avec trois cents hommes.|Juges 7
Samson|Le juge à la force extraordinaire et aux longs cheveux.|Juges 16
Dalila|Payée par les Philistins, elle arrache un secret à l’homme qui l’aime.|Juges 16
Ruth|La Moabite qui reste fidèle à sa belle-mère.|Ruth 1
Naomi|Veuve, elle rentre à Bethléhem avec sa belle-fille.|Ruth 1
Anne|Elle prie pour avoir un enfant, et Samuel naît.|1 Samuel 1
Samuel|Enfant, il entend Dieu l’appeler dans la nuit.|1 Samuel 3
Éli|Le vieux prêtre de Silo, qui élève un enfant au sanctuaire.|1 Samuel 3
Saül|Le premier roi d’Israël.|1 Samuel 10
David|Le berger devenu roi d’Israël.|1 Samuel 16
Jonathan|Le fils d’un roi, connu pour son amitié fidèle.|1 Samuel 18
Goliath|Le géant philistin vaincu par une fronde.|1 Samuel 17
Abigaïl|L’épouse de Nabal, qui apaise la colère de David.|1 Samuel 25
Bath-Schéba|L’épouse d’Urie, qui devient celle de David.|2 Samuel 11
Nathan|Le prophète qui reprend David en lui racontant une histoire.|2 Samuel 12
Absalom|Le fils de David qui se révolte contre lui.|2 Samuel 15
Salomon|Le roi qui demande à Dieu la sagesse.|1 Rois 3
Élie|Le prophète nourri par des corbeaux.|1 Rois 17
Élisée|Le prophète qui ramasse le manteau de son maître.|2 Rois 2
Achab|Le roi d’Israël opposé au prophète Élie.|1 Rois 18
Jézabel|La reine qui veut la mort d’Élie.|1 Rois 19
Ézéchias|Le roi de Juda qui prie et reçoit quinze ans de vie.|2 Rois 20
Josias|Roi à huit ans, il remet plus tard la loi à l’honneur.|2 Rois 22
Esdras|Le scribe qui lit la loi devant le peuple.|Néhémie 8
Néhémie|Il fait reconstruire la muraille de Jérusalem.|Néhémie 2
Esther|La reine qui risque sa vie pour sauver son peuple.|Esther 4
Vasthi|La reine qui refuse de se présenter devant le roi.|Esther 1
Mardochée|Il a élevé sa cousine Esther.|Esther 2
Haman|Le ministre qui veut faire périr les Juifs.|Esther 3
Job|Il perd tout, mais continue de parler à Dieu.|Job 1
Ésaïe|Le prophète qui répond : « Me voici, envoie-moi. »|Ésaïe 6
Jérémie|Appelé très jeune, il avertit Jérusalem.|Jérémie 1
Ézéchiel|Le prophète qui voit des ossements reprendre vie.|Ézéchiel 37
Daniel|Il passe une nuit dans la fosse aux lions.|Daniel 6
Nebucadnetsar|Le roi de Babylone qui rêve d’une grande statue.|Daniel 2
Darius|Le roi qui fait jeter Daniel aux lions, à regret.|Daniel 6
Jonas|Il fuit sa mission et se retrouve dans un grand poisson.|Jonas 2
Marie|La mère de Jésus.|Luc 1
Élisabeth|La mère de Jean-Baptiste.|Luc 1
Zacharie|Le prêtre muet jusqu’à la naissance de son fils Jean.|Luc 1
Gabriel|L’ange qui annonce à Marie la naissance de Jésus.|Luc 1
Michel|L’ange qui combat le dragon.|Apocalypse 12
Siméon|L’homme qui prend l’enfant Jésus dans ses bras au temple.|Luc 2
Hérode|Le roi qui fait tuer les enfants de Bethléhem.|Matthieu 2
Jean-Baptiste|Il baptise dans le Jourdain et annonce Jésus.|Matthieu 3
Pierre|Le pêcheur qui renie Jésus trois fois.|Matthieu 26
André|Pêcheur, l’un des premiers à suivre Jésus, il amène son frère.|Jean 1
Jacques|L’un des fils de Zébédée, tué par l’épée sur ordre d’Hérode.|Actes 12
Jean|L’un des fils de Zébédée. Il laisse sa barque pour suivre Jésus.|Marc 1
Matthieu|Le collecteur d’impôts devenu disciple.|Matthieu 9
Zachée|Le chef des collecteurs d’impôts, monté dans un arbre.|Luc 19
Thomas|Il veut voir la marque des clous pour croire.|Jean 20
Judas|Il livre Jésus pour trente pièces d’argent.|Matthieu 26
Nicodème|Le pharisien qui vient voir Jésus de nuit.|Jean 3
Marthe|Elle s’active pour servir Jésus dans sa maison.|Luc 10
Marie de Magdala|Elle voit Jésus ressuscité près du tombeau.|Jean 20
Caïphe|Le souverain sacrificateur qui interroge Jésus.|Matthieu 26
Pilate|Le gouverneur romain qui se lave les mains.|Matthieu 27
Barabbas|Le prisonnier relâché à la place de Jésus.|Matthieu 27
Simon de Cyrène|Il est forcé de porter la croix de Jésus.|Marc 15
Joseph d’Arimathée|Il dépose le corps de Jésus dans son propre tombeau.|Matthieu 27
Étienne|Il est lapidé à cause de sa foi en Jésus.|Actes 7
Philippe|Il explique l’Écriture à un Éthiopien sur la route.|Actes 8
Corneille|Le centenier romain qui accueille Pierre chez lui.|Actes 10
Paul|Il persécute les croyants, puis rencontre Jésus sur la route.|Actes 22
Barnabas|Un homme de bien, plein de foi, connu pour encourager.|Actes 11
Silas|Il chante en prison avec Paul.|Actes 16
Timothée|Le jeune collaborateur de Paul.|Actes 16
Tite|Le collaborateur que Paul laisse en Crète.|Tite 1
Lydie|La marchande de pourpre qui ouvre sa maison à Paul.|Actes 16
Priscille|Elle fabrique des tentes et enseigne avec son mari.|Actes 18
Aquilas|Un Juif chassé de Rome, qui fabrique des tentes avec sa femme.|Actes 18
Luc|Le médecin, compagnon de Paul.|Colossiens 4
`, `
Adam;Noé;1
Adam;Ève;1
Caïn;Abel;1
Moïse;Abraham;1
Moïse;Aaron;1
Moïse;Josué;1
Abraham;Sara;1
Jacob;Ésaü;1
Joseph;Daniel;1
Samson;Goliath;1
Samson;Dalila;1
David;Salomon;1
David;Goliath;1
Esther;Ruth;1
Jonas;Noé;1
Marie;Ève;1
Pierre;Paul;1
Pierre;Judas;1
Pilate;Hérode;1
Isaac;Ismaël;2
Rachel;Léa;2
Rebecca;Rachel;2
Sara;Agar;2
Lot;Noé;2
Benjamin;Joseph;2
Job;Joseph;2
Gédéon;Josué;2
Débora;Esther;2
Ruth;Naomi;2
Anne;Élisabeth;2
Samuel;Éli;2
Saül;David;2
David;Jonathan;2
Élie;Élisée;2
Élie;Jean-Baptiste;2
Jézabel;Dalila;2
Achab;Hérode;2
Ésaïe;Jérémie;2
Esdras;Néhémie;2
Esther;Vasthi;2
Mardochée;Haman;2
Marie;Élisabeth;2
Gabriel;Michel;2
Pierre;André;2
Jacques;Jean;2
Matthieu;Zachée;2
Thomas;Nicodème;2
Marthe;Marie de Magdala;2
Caïphe;Pilate;2
Judas;Barabbas;2
Paul;Barnabas;2
Étienne;Jean-Baptiste;2
Luc;Matthieu;2
Hénoc;Élie;3
Hénoc;Mathusalem;3
Melchisédek;Jéthro;3
Miriam;Débora;3
Caleb;Josué;3
Rahab;Lydie;3
Jaël;Débora;3
Abigaïl;Bath-Schéba;3
Nathan;Samuel;3
Absalom;Jonathan;3
Ézéchias;Josias;3
Ézéchiel;Jérémie;3
Nebucadnetsar;Darius;3
Siméon;Zacharie;3
Joseph d’Arimathée;Nicodème;3
Joseph d’Arimathée;Simon de Cyrène;3
Philippe;Étienne;3
Corneille;Zachée;3
Silas;Barnabas;3
Timothée;Tite;3
Priscille;Lydie;3
Priscille;Aquilas;3
`],
lieux: ["Lieux", `
Éden|Le premier jardin, où vivent Adam et Ève.|Genèse 2
Ararat|Les montagnes où l’arche de Noé s’arrête.|Genèse 8
Sodome|La ville que Lot doit fuir.|Genèse 19
Gomorrhe|L’une des deux villes détruites par le feu du ciel.|Genèse 19
Canaan|Le pays promis à Abraham et à ses descendants.|Genèse 17
Béthel|Le lieu où Jacob rêve d’une échelle.|Genèse 28
Égypte|Le pays où Israël est esclave.|Exode 1
Nil|Le fleuve où Moïse bébé est déposé dans une caisse.|Exode 2
Mer Rouge|La mer qui s’ouvre devant Israël.|Exode 15
Sinaï|La montagne où Moïse reçoit la loi.|Exode 19
Tabernacle|La tente où Dieu demeure au milieu du peuple.|Exode 40
Désert|Le lieu où Israël marche pendant quarante ans.|Nombres 14
Nebo|La montagne d’où Moïse voit le pays promis.|Deutéronome 34
Jéricho|La ville dont la muraille s’écroule.|Josué 6
Jérusalem|La ville dont David fait sa capitale.|2 Samuel 5
Temple|La maison que Salomon bâtit pour Dieu.|1 Rois 6
Carmel|La montagne où Élie affronte les prophètes de Baal.|1 Rois 18
Babylone|La grande ville où une partie du peuple est exilée.|2 Rois 25
Ninive|La grande ville où Jonas est envoyé.|Jonas 3
Bethléhem|Le village où naît Jésus.|Matthieu 2
Judée|La région de Jérusalem et de Bethléhem.|Matthieu 2
Nazareth|Le village où Jésus grandit.|Luc 2
Jourdain|Le fleuve où Jésus est baptisé.|Matthieu 3
Galilée|La région du nord où Jésus commence à enseigner.|Matthieu 4
Capernaüm|La ville au bord du lac où Jésus s’installe.|Matthieu 4
Synagogue|Le lieu où l’on se réunit pour lire les Écritures.|Luc 4
Cana|Le village où l’eau devient du vin.|Jean 2
Samarie|La région où Jésus parle à une femme près d’un puits.|Jean 4
Béthesda|La piscine où Jésus guérit un homme malade depuis 38 ans.|Jean 5
Mer de Galilée|Le lac où Jésus rejoint ses disciples en marchant sur l’eau.|Jean 6
Siloé|La piscine où un aveugle se lave et retrouve la vue.|Jean 9
Béthanie|Le village de Marthe, Marie et Lazare.|Jean 11
Gethsémané|Le lieu où Jésus prie avant son arrestation.|Matthieu 26
Golgotha|Le lieu où Jésus est crucifié.|Matthieu 27
Emmaüs|Le village vers lequel marchent deux disciples.|Luc 24
Mont des Oliviers|La colline proche de Jérusalem, liée au départ de Jésus au ciel.|Actes 1
Damas|La ville où Saul perd la vue, puis la retrouve.|Actes 9
Antioche|La ville où les disciples sont appelés chrétiens pour la première fois.|Actes 11
Philippes|La ville où Paul et Silas sont emprisonnés.|Actes 16
Athènes|La ville où Paul voit un autel « à un dieu inconnu ».|Actes 17
Corinthe|La ville où Paul rencontre Aquilas et Priscille.|Actes 18
Éphèse|La ville célèbre pour son temple de Diane.|Actes 19
Malte|L’île où Paul arrive après un naufrage.|Actes 28
Rome|La capitale de l’Empire, où Paul est conduit prisonnier.|Actes 28
Patmos|L’île où Jean reçoit l’Apocalypse.|Apocalypse 1
`, `
Bethléhem;Nazareth;1
Jérusalem;Babylone;1
Jérusalem;Jéricho;1
Égypte;Babylone;1
Égypte;Désert;1
Éden;Gethsémané;1
Éden;Canaan;1
Sodome;Gomorrhe;1
Jourdain;Nil;1
Jourdain;Mer Rouge;1
Mer Rouge;Mer de Galilée;1
Sinaï;Carmel;2
Sinaï;Ararat;2
Golgotha;Gethsémané;2
Temple;Tabernacle;2
Temple;Synagogue;2
Ninive;Babylone;2
Ninive;Sodome;2
Galilée;Judée;2
Galilée;Samarie;2
Capernaüm;Nazareth;2
Cana;Béthanie;2
Rome;Athènes;2
Damas;Emmaüs;2
Nebo;Sinaï;3
Mont des Oliviers;Golgotha;3
Béthel;Béthanie;3
Béthesda;Siloé;3
Antioche;Damas;3
Éphèse;Corinthe;3
Éphèse;Philippes;3
Patmos;Malte;3
`],
objets: ["Objets", `
Arche de Noé|Le grand bateau construit avant le déluge.|Genèse 6
Autel|On y offre les sacrifices.|Genèse 8
Tour de Babel|Les hommes veulent la bâtir jusqu’au ciel.|Genèse 11
Échelle de Jacob|Des anges y montent et y descendent.|Genèse 28
Tunique de Joseph|Le vêtement offert par son père, qui rend ses frères jaloux.|Genèse 37
Bâton|Moïse le tend au-dessus de la mer.|Exode 14
Manne|La nourriture que Dieu donne chaque matin dans le désert.|Exode 16
Arche de l’alliance|Le coffre recouvert d’or, gardé dans le lieu très saint.|Exode 25
Chandelier|Un objet d’or à sept branches, placé dans le tabernacle.|Exode 25
Éphod|Un vêtement du grand prêtre.|Exode 28
Tables de la loi|Les commandements gravés dans la pierre.|Exode 31
Veau d’or|L’idole fabriquée pendant l’absence de Moïse.|Exode 32
Serpent d’airain|Ceux qui le regardent restent en vie.|Nombres 21
Trompette|Elle sonne autour de Jéricho.|Josué 6
Cruche|Les hommes de Gédéon la brisent dans la nuit.|Juges 7
Harpe|David en joue pour apaiser Saül.|1 Samuel 16
Fronde|L’arme de David face à Goliath.|1 Samuel 17
Manteau d’Élie|Élisée le ramasse après le départ de son maître.|2 Rois 2
Or|L’un des trois cadeaux des mages, un métal précieux.|Matthieu 2
Encens|L’un des trois cadeaux des mages, que l’on fait brûler.|Matthieu 2
Myrrhe|L’un des trois cadeaux des mages, une résine parfumée.|Matthieu 2
Crèche|La mangeoire où l’on couche Jésus.|Luc 2
Lampe|On la place en hauteur pour éclairer toute la maison.|Matthieu 5
Filet|Il se remplit de poissons après une nuit sans rien prendre.|Luc 5
Barque|Jésus y dort pendant la tempête.|Marc 4
Drachme|La pièce perdue qu’une femme cherche partout.|Luc 15
Talent|La grosse somme confiée aux serviteurs.|Matthieu 25
Parfum|Une femme le verse sur la tête de Jésus.|Marc 14
Pain|Jésus le partage lors de son dernier repas.|Matthieu 26
Coupe|Jésus la fait passer à ses disciples.|Matthieu 26
Pièces d’argent|Trente, le prix payé à Judas.|Matthieu 26
Vin|Jésus en donne lors d’un mariage à Cana.|Jean 2
Couronne d’épines|Les soldats la posent sur la tête de Jésus.|Jean 19
Croix|Jésus y meurt.|Jean 19
Voile du temple|Il se déchire à la mort de Jésus.|Matthieu 27
Tombeau|On le trouve vide le premier jour de la semaine.|Jean 20
Bouclier|Dans l’armure de Dieu, il représente la foi.|Éphésiens 6
Casque|Dans l’armure de Dieu, il représente le salut.|Éphésiens 6
Épée|Dans l’armure de Dieu, elle représente la parole de Dieu.|Éphésiens 6
`, `
Arche de Noé;Barque;1
Arche de Noé;Arche de l’alliance;1
Croix;Couronne d’épines;1
Pain;Vin;1
Pain;Manne;1
Fronde;Épée;1
Épée;Bouclier;1
Barque;Filet;1
Or;Encens;1
Harpe;Trompette;1
Crèche;Tombeau;1
Lampe;Chandelier;2
Encens;Myrrhe;2
Parfum;Encens;2
Casque;Bouclier;2
Tables de la loi;Veau d’or;2
Tables de la loi;Arche de l’alliance;2
Coupe;Pain;2
Tunique de Joseph;Manteau d’Élie;2
Tour de Babel;Échelle de Jacob;2
Bâton;Fronde;2
Croix;Autel;2
Pièces d’argent;Or;2
Voile du temple;Éphod;3
Veau d’or;Serpent d’airain;3
Bâton;Serpent d’airain;3
Drachme;Talent;3
Drachme;Pièces d’argent;3
Cruche;Trompette;3
Autel;Chandelier;3
`],
recits: ["Récits", `
Création|Dieu fait le ciel et la terre.|Genèse 1
Déluge|La pluie tombe quarante jours et quarante nuits.|Genèse 7
Sacrifice d’Isaac|Un bélier est offert à la place du fils.|Genèse 22
Buisson ardent|Il est en feu, mais il ne se consume pas.|Exode 3
Dix plaies|Les fléaux qui frappent l’Égypte.|Exode 9
Pâque|Un agneau est mangé la nuit du départ d’Égypte.|Exode 12
Traversée de la mer Rouge|Le peuple passe entre deux murailles d’eau.|Exode 14
Chute de Jéricho|Le peuple fait le tour de la ville pendant sept jours.|Josué 6
Fournaise ardente|Trois hommes jetés dans le feu en sortent indemnes.|Daniel 3
Festin de Belschatsar|Une main écrit sur le mur du palais.|Daniel 5
Fosse aux lions|Daniel y passe la nuit sans être blessé.|Daniel 6
Naissance de Jésus|Des bergers accourent à Bethléhem.|Luc 2
Baptême de Jésus|Les cieux s’ouvrent au-dessus du Jourdain.|Matthieu 3
Tentation au désert|Jésus jeûne quarante jours et résiste au diable.|Matthieu 4
Noces de Cana|De l’eau devient du vin.|Jean 2
Tempête apaisée|Jésus parle au vent et à la mer.|Marc 4
Multiplication des pains|Cinq pains et deux poissons nourrissent une foule.|Jean 6
Marche sur l’eau|Pierre sort de la barque pour rejoindre Jésus.|Matthieu 14
Transfiguration|Le visage de Jésus resplendit sur une montagne.|Matthieu 17
Semeur|La semence tombe sur quatre sortes de terrains.|Matthieu 13
Grain de moutarde|Une toute petite semence devient un arbre.|Matthieu 13
Bon Samaritain|Un étranger prend soin d’un homme blessé.|Luc 10
Brebis perdue|Le berger laisse les 99 autres pour la chercher.|Luc 15
Fils prodigue|Un père court à la rencontre de son fils qui revient.|Luc 15
Dix vierges|Cinq ont pris de l’huile, cinq l’ont oubliée.|Matthieu 25
Entrée à Jérusalem|Jésus arrive sur un ânon et la foule l’acclame.|Jean 12
Lavement des pieds|Jésus prend la place d’un serviteur.|Jean 13
Dernier repas|Jésus partage le pain et la coupe avec ses disciples.|Luc 22
Crucifixion|Jésus meurt entre deux brigands.|Matthieu 27
Résurrection|Le tombeau est vide, Jésus est vivant.|Matthieu 28
Ascension|Jésus est élevé au ciel devant ses disciples.|Actes 1
Pentecôte|Le Saint-Esprit descend sur les disciples.|Actes 2
`, `
Création;Déluge;1
Déluge;Traversée de la mer Rouge;1
Naissance de Jésus;Baptême de Jésus;1
Crucifixion;Résurrection;1
Multiplication des pains;Noces de Cana;1
Tempête apaisée;Marche sur l’eau;1
Fils prodigue;Brebis perdue;1
Fosse aux lions;Fournaise ardente;1
Résurrection;Ascension;2
Ascension;Pentecôte;2
Dernier repas;Pâque;2
Dernier repas;Lavement des pieds;2
Fils prodigue;Bon Samaritain;2
Semeur;Grain de moutarde;2
Dix plaies;Déluge;2
Baptême de Jésus;Tentation au désert;2
Buisson ardent;Fournaise ardente;2
Naissance de Jésus;Entrée à Jérusalem;2
Buisson ardent;Pentecôte;3
Entrée à Jérusalem;Chute de Jéricho;3
Transfiguration;Ascension;3
Dix vierges;Noces de Cana;3
Festin de Belschatsar;Dernier repas;3
Sacrifice d’Isaac;Pâque;3
`],
nature: ["Nature et animaux", `
Serpent|Il trompe Ève dans le jardin.|Genèse 3
Figuier|Ses feuilles servent de ceintures à Adam et Ève.|Genèse 3
Corbeau|Le premier oiseau que Noé lâche de l’arche.|Genèse 8
Colombe|Elle revient à l’arche avec une feuille d’olivier.|Genèse 8
Vigne|Noé en plante une après le déluge.|Genèse 9
Grenouille|Elle envahit l’Égypte, jusque dans les maisons.|Exode 8
Sauterelle|Elle dévore les plantes de l’Égypte.|Exode 10
Caille|L’oiseau qui nourrit Israël dans le désert.|Exode 16
Ânesse|Celle de Balaam se met à parler.|Nombres 22
Lion|Samson en tue un à mains nues.|Juges 14
Ours|David en a tué un pour défendre son troupeau.|1 Samuel 17
Cèdre|L’arbre du Liban choisi pour bâtir le temple.|1 Rois 5
Fourmi|Un modèle de travail dans les Proverbes.|Proverbes 6
Lis|Jésus le dit mieux vêtu que le roi Salomon.|Matthieu 6
Passereau|Un petit oiseau que Dieu n’oublie pas.|Matthieu 10
Blé|Le bon grain qui pousse au milieu de la mauvaise herbe.|Matthieu 13
Ivraie|La mauvaise herbe semée par l’ennemi.|Matthieu 13
Chameau|Trop grand pour passer par le trou d’une aiguille.|Matthieu 19
Bouc|Le berger le place à sa gauche.|Matthieu 25
Coq|Il chante après le reniement de Pierre.|Matthieu 26
Sycomore|L’arbre où grimpe Zachée.|Luc 19
Agneau|Jean-Baptiste donne ce nom à Jésus.|Jean 1
Brebis|Elle reconnaît la voix de son berger.|Jean 10
Loup|Il disperse le troupeau.|Jean 10
Olivier|Paul en parle : des branches y sont greffées.|Romains 11
`, `
Colombe;Corbeau;1
Lion;Ours;1
Lion;Loup;1
Brebis;Agneau;1
Brebis;Loup;1
Ânesse;Chameau;1
Blé;Vigne;1
Figuier;Olivier;1
Blé;Ivraie;2
Vigne;Figuier;2
Sauterelle;Grenouille;2
Coq;Colombe;2
Brebis;Bouc;2
Agneau;Colombe;2
Serpent;Ânesse;3
Caille;Corbeau;3
Sycomore;Figuier;3
Cèdre;Olivier;3
Lis;Passereau;3
Fourmi;Sauterelle;3
`],
foi: ["Foi et vie chrétienne", `
Alliance|L’engagement de Dieu envers son peuple.|Genèse 9
Obéissance|Écouter Dieu et faire ce qu’il dit.|1 Samuel 15
Sagesse|Savoir bien vivre et bien choisir, avec l’aide de Dieu.|1 Rois 3
Joie|Une force intérieure qui vient de Dieu.|Néhémie 8
Louange|Dire à Dieu combien il est grand et bon.|Psaumes 100
Offrande|Un don que l’on présente à Dieu.|Genèse 4
Dîme|La dixième partie, mise à part pour Dieu.|Malachie 3
Jeûne|Se priver de nourriture pour chercher Dieu.|Joël 2
Disciple|Celui qui suit Jésus et apprend de lui.|Matthieu 28
Apôtre|Un envoyé, choisi par Jésus.|Luc 6
Royaume de Dieu|Là où Dieu règne.|Luc 17
Paradis|Jésus le promet à l’un des brigands.|Luc 23
Paix|Jésus la laisse à ses disciples avant de partir.|Jean 14
Miracle|Une action que Dieu seul peut accomplir.|Actes 19
Salut|Être sauvé par Dieu.|Actes 4
Évangile|La bonne nouvelle de Jésus.|Romains 1
Justification|Être déclaré juste par Dieu.|Romains 5
Baptême|Le signe, dans l’eau, d’une vie nouvelle.|Romains 6
Péché|Ce qui nous éloigne de Dieu.|Romains 6
Espérance|Attendre avec confiance ce que Dieu promet.|Romains 8
Sainte Cène|Le pain et la coupe pris en mémoire de Jésus.|1 Corinthiens 11
Prophétie|Un message reçu de Dieu et transmis aux autres.|1 Corinthiens 14
Repentance|Changer de direction pour revenir à Dieu.|2 Corinthiens 7
Promesse|Ce que Dieu s’engage à accomplir.|Galates 3
Patience|Savoir attendre et supporter sans abandonner.|Galates 5
Rédemption|Être racheté et rendu libre.|Éphésiens 1
Grâce|Un cadeau de Dieu que l’on ne peut pas mériter.|Éphésiens 2
Miséricorde|La bonté de Dieu envers ceux qui sont en faute.|Éphésiens 2
Humilité|Ne pas se croire au-dessus des autres.|Philippiens 2
Prière|Parler à Dieu.|Philippiens 4
Pardon|Ne plus retenir une faute contre quelqu’un.|Colossiens 3
Sanctification|Se laisser transformer pour vivre comme Dieu le veut.|1 Thessaloniciens 4
Sacrifice|Donner quelque chose qui coûte vraiment.|Hébreux 10
Foi|Faire confiance à Dieu, même sans voir.|Hébreux 11
Tentation|Être attiré vers ce qui est mal.|Jacques 1
Amour|Vouloir et faire le bien de l’autre.|1 Jean 4
`, `
Foi;Espérance;1
Prière;Louange;1
Prière;Jeûne;1
Péché;Tentation;1
Paix;Joie;1
Amour;Pardon;1
Baptême;Sainte Cène;1
Apôtre;Disciple;1
Grâce;Miséricorde;2
Grâce;Pardon;2
Pardon;Repentance;2
Alliance;Promesse;2
Offrande;Dîme;2
Offrande;Sacrifice;2
Royaume de Dieu;Paradis;2
Prophétie;Miracle;2
Patience;Espérance;2
Sagesse;Humilité;2
Foi;Obéissance;2
Justification;Sanctification;3
Justification;Rédemption;3
Rédemption;Salut;3
Miséricorde;Patience;3
Évangile;Alliance;3
`],
livres: ["Livres de la Bible", `
Genèse|Le premier livre : les commencements.|Ancien Testament
Exode|La sortie d’Égypte et le don de la loi.|Ancien Testament
Lévitique|Les règles du culte, des sacrifices et des prêtres.|Ancien Testament
Nombres|Le peuple est compté, puis marche dans le désert.|Ancien Testament
Livre de Josué|L’entrée dans le pays promis.|Ancien Testament
Livre des Juges|Des chefs délivrent le peuple avant l’époque des rois.|Ancien Testament
Livre de Ruth|Une étrangère fidèle devient l’ancêtre de David.|Ancien Testament
Livre d’Esther|Une reine sauve son peuple en Perse.|Ancien Testament
Livre de Job|Un homme souffre et questionne Dieu.|Ancien Testament
Psaumes|Cent cinquante prières et chants.|Ancien Testament
Proverbes|Des conseils courts pour vivre avec sagesse.|Ancien Testament
Ecclésiaste|« Vanité des vanités » : quel est le sens de la vie ?|Ancien Testament
Cantique des cantiques|Des poèmes d’amour.|Ancien Testament
Livre d’Ésaïe|Un long livre prophétique qui annonce un serviteur souffrant.|Ancien Testament
Livre de Jérémie|Un prophète avertit Jérusalem avant sa chute.|Ancien Testament
Livre de Daniel|Des récits à Babylone et des visions.|Ancien Testament
Évangile de Matthieu|Il s’ouvre sur la généalogie de Jésus.|Nouveau Testament
Évangile de Marc|Le plus court des quatre évangiles.|Nouveau Testament
Évangile de Luc|Il raconte la naissance de Jésus et les bergers.|Nouveau Testament
Actes des apôtres|Les débuts de l’Église, après le départ de Jésus.|Nouveau Testament
Lettre aux Romains|Paul explique le salut par la foi.|Nouveau Testament
Lettre aux Galates|Paul y parle de liberté et du fruit de l’Esprit.|Nouveau Testament
Lettre aux Éphésiens|Elle parle de l’unité et de l’armure de Dieu.|Nouveau Testament
Lettre aux Colossiens|Elle montre la grandeur du Christ.|Nouveau Testament
Lettre de Jacques|Une foi qui se voit dans les actes.|Nouveau Testament
Apocalypse|Le dernier livre, rempli de visions.|Nouveau Testament
`, `
Genèse;Exode;1
Genèse;Apocalypse;1
Psaumes;Proverbes;1
Évangile de Matthieu;Évangile de Marc;1
Livre de Ruth;Livre d’Esther;1
Évangile de Luc;Actes des apôtres;2
Proverbes;Ecclésiaste;2
Psaumes;Cantique des cantiques;2
Livre de Josué;Livre des Juges;2
Livre d’Ésaïe;Livre de Jérémie;2
Lévitique;Nombres;3
Livre de Job;Ecclésiaste;3
Livre de Daniel;Apocalypse;3
Lettre aux Romains;Lettre aux Galates;3
Lettre aux Éphésiens;Lettre aux Colossiens;3
Lettre de Jacques;Proverbes;3
`]
};
const lignes = t => t.trim().split("\n");
export const NIVEAUX = { 1: "Facile", 2: "Intermédiaire", 3: "Expert" };
export const PACKS = Object.entries(SOURCE).map(([id, [nom, mots, paires]]) => ({
  id, nom,
  mots: Object.fromEntries(lignes(mots).map(l => { const [mot, texte, ref] = l.split("|"); return [mot, { texte, ref }]; })),
  paires: lignes(paires).map(l => { const [a, b, n] = l.split(";"); return { a, b, niveau: +n }; })
}));
