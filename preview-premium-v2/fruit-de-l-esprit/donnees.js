// Tout le contenu de l'application. Pour corriger un texte, c'est ici.
// Versets : Bible Louis Segond 1910 (domaine public).
// "aussi" ne contient que des références : le lecteur les ouvre dans sa Bible.

export const GALATES = {
  ref: "Galates 5.22-23",
  texte: "Mais le fruit de l’Esprit, c’est l’amour, la joie, la paix, la patience, la bonté, la bénignité, la fidélité, la douceur, la tempérance ; la loi n’est pas contre ces choses."
};
export const CEP = {
  ref: "Jean 15.5",
  texte: "Je suis le cep, vous êtes les sarments. Celui qui demeure en moi et en qui je demeure porte beaucoup de fruit, car sans moi vous ne pouvez rien faire."
};

export const QUALITES = [
  {
    id: "amour", fruit: "grenade", teinte: "#8A2C22", nom: "Amour", avec: "l’amour", grec: "agapè",
    pourquoi: ["Ouverte, la grenade offre tous ses grains. Dans l’Exode, des grenades ornent le bas de la robe du grand prêtre.", "Exode 28.33-34"],
    idee: "Aimer, c’est transmettre un amour reçu en premier.",
    ref: "1 Jean 4.11",
    verset: "Bien-aimés, si Dieu nous a ainsi aimés, nous devons aussi nous aimer les uns les autres.",
    explication: [
      "Un arbre ne fabrique pas l’eau qu’il boit. Ses racines la reçoivent, puis elle monte jusqu’aux fruits. L’amour dont parle Jean suit le même chemin : il commence chez Dieu, il nous rejoint, puis il passe par nous vers quelqu’un d’autre.",
      "Regarde l’ordre de la phrase. Jean ne dit pas : « Aimez, et Dieu vous aimera. » Il dit : Dieu nous a aimés, donc aimons. Juste avant, il précise de quel amour il parle : Dieu a envoyé son Fils pour nous.",
      "Cet amour est plus qu’un sentiment. On peut aimer quelqu’un un jour où l’on ne ressent pas grand-chose, en cherchant son bien par un geste, une écoute ou une vérité dite avec soin."
    ],
    motGrec: "Agapè : dans le Nouveau Testament, ce mot désigne souvent un amour qui se donne et cherche le bien de l’autre.",
    aussi: [["Éphésiens 3.17-19", "être enraciné dans l’amour"], ["1 Corinthiens 13.4-7", "l’amour décrit par ses actes"]],
    priere: "Père, merci de m’avoir aimé avant que je fasse quoi que ce soit pour toi. J’ai parfois du mal à le croire, et du mal à aimer certaines personnes. Enracine-moi dans ton amour, et montre-moi à qui le transmettre aujourd’hui. Au nom de Jésus, amen.",
    actions: [
      "Écrire un message à une personne précise pour lui dire ce que j’apprécie chez elle.",
      "Écouter quelqu’un pendant cinq minutes, téléphone rangé, sans préparer ma réponse.",
      "Rendre un service à une personne avec qui c’est moins facile."
    ],
    difficile: "Si aimer te semble au-dessus de tes forces, commence par recevoir. Relis le verset en t’arrêtant sur « Dieu nous a ainsi aimés ». Et aimer quelqu’un n’oblige pas à rester exposé à ce qui te fait du mal.",
    question: "Où ai-je déjà reçu un amour que je n’avais pas mérité, et qui pourrait en recevoir un peu à travers moi ?"
  },
  {
    id: "joie", fruit: "grappe de raisin", teinte: "#5B3A74", nom: "Joie", avec: "la joie", grec: "chara",
    pourquoi: ["Dans une parabole de l’Ancien Testament, la vigne parle de son vin, qui réjouit Dieu et les hommes.", "Juges 9.13"],
    idee: "Une joie reçue de Jésus, capable de tenir même les jours gris.",
    ref: "Jean 15.11",
    verset: "Je vous ai dit ces choses, afin que ma joie soit en vous, et que votre joie soit parfaite.",
    explication: [
      "Le soleil ne disparaît pas quand le ciel se couvre. Les nuages changent ce que l’on voit, pas la présence de la lumière. La joie dont parle Jésus ressemble à cela : elle ne dépend pas seulement de la météo de nos journées.",
      "Jésus dit « ma joie ». Il prononce ces mots peu avant son arrestation. Il ne parle donc pas d’une bonne humeur permanente. Dans ce passage, sa joie est liée à l’amour du Père, dans lequel il demeure et nous invite à demeurer.",
      "La joie ne demande pas de faire semblant. La Bible laisse une vraie place aux larmes. On peut être triste et garder, plus bas, une confiance qui ne s’éteint pas."
    ],
    motGrec: "Chara : la joie. Ce mot est proche, en grec, de charis, la grâce.",
    aussi: [["Habacuc 3.17-18", "se réjouir quand le figuier ne fleurit pas"], ["Romains 15.13", "la joie liée à l’espérance"]],
    priere: "Seigneur Jésus, tu connais ce qui me réjouit et ce qui me pèse en ce moment. Je ne veux pas faire semblant devant toi. Fais grandir en moi ta joie, celle qui vient de ta présence. Ouvre mes yeux sur ce que tu me donnes aujourd’hui. Amen.",
    actions: [
      "Noter trois choses reçues aujourd’hui, même petites, et remercier Dieu pour chacune.",
      "Raconter une bonne nouvelle à quelqu’un, ou me réjouir sincèrement de la sienne.",
      "Écouter ou chanter un chant qui me rappelle ce que Dieu a fait."
    ],
    difficile: "Si la joie est loin, tu n’as pas échoué. Dis simplement à Dieu où tu en es. Si la tristesse dure ou t’empêche de vivre, parles-en à un proche et à un médecin : demander de l’aide n’est pas un manque de foi.",
    question: "Qu’est-ce qui nourrit ma joie en profondeur, et qu’est-ce qui ne fait que me distraire un moment ?"
  },
  {
    id: "paix", fruit: "rameau d’olivier", teinte: "#61713A", nom: "Paix", avec: "la paix", grec: "eirènè",
    pourquoi: ["Après le déluge, la colombe revient vers Noé avec une feuille d’olivier. Les eaux baissent, la vie reprend.", "Genèse 8.11"],
    idee: "Une présence qui garde le cœur, même quand tout n’est pas réglé.",
    ref: "Jean 14.27",
    verset: "Je vous laisse la paix, je vous donne ma paix. Je ne vous donne pas comme le monde donne. Que votre cœur ne se trouble point, et ne s’alarme point.",
    explication: [
      "Un enfant a peur dans le noir. Son père entre et lui prend la main. La chambre est toujours sombre, pourtant quelque chose a changé : il n’est plus seul. La paix de Jésus commence là, par une présence.",
      "Jésus donne cette paix à des amis qui vont vivre des heures très dures. Il ne leur promet pas l’absence de problèmes. Il promet, dans le même passage, que l’Esprit saint sera avec eux.",
      "Cette paix reçue peut ensuite circuler. Celui qui n’a plus besoin d’avoir le dernier mot peut faire le premier pas. Ce n’est pas fuir les conflits, c’est les aborder sans vouloir écraser l’autre."
    ],
    motGrec: "Eirènè : la paix. Derrière ce mot, on entend souvent l’hébreu shalom, qui évoque une vie entière, réconciliée, en bon état.",
    aussi: [["Philippiens 4.6-7", "confier ses inquiétudes à Dieu"], ["Romains 12.18", "la paix, autant qu’il dépend de nous"]],
    priere: "Jésus, voici ce qui trouble mon cœur aujourd’hui. Je te le nomme et je le dépose devant toi. Donne-moi ta paix, celle que je ne sais pas fabriquer. Et là où je peux apaiser une relation, donne-moi le courage du premier pas. Amen.",
    actions: [
      "Écrire une inquiétude sur un papier, la confier à Dieu, puis noter la seule chose que je peux faire.",
      "Faire un premier pas simple vers une personne avec qui la relation est tendue.",
      "Prendre cinq minutes de silence, sans écran, en relisant lentement le verset."
    ],
    difficile: "Si l’inquiétude revient, ce n’est pas une preuve que ta prière a échoué. Tu peux la confier à nouveau, dix fois s’il le faut. Et une paix vraie ne demande pas de se taire devant une injustice.",
    question: "Qu’est-ce qui trouble mon cœur en ce moment, et qu’est-ce que j’essaie de porter seul ?"
  },
  {
    id: "patience", fruit: "épis de blé", teinte: "#94712C", nom: "Patience", avec: "la patience", grec: "makrothumia",
    pourquoi: ["Le laboureur sème, puis il attend le précieux fruit de la terre. C’est l’image choisie par Jacques.", "Jacques 5.7"],
    idee: "Faire sa part, puis laisser à Dieu et aux autres le temps de la croissance.",
    ref: "Jacques 5.7",
    verset: "Soyez donc patients, frères, jusqu’à l’avènement du Seigneur. Voici, le laboureur attend le précieux fruit de la terre, prenant patience à son égard, jusqu’à ce qu’il ait reçu les pluies de la première et de l’arrière-saison.",
    explication: [
      "Tirer sur une plante ne la fait pas pousser plus vite. Le cultivateur le sait : il prépare la terre, il sème, il arrose, puis il attend. Son attente n’est pas de la paresse, car il a fait sa part.",
      "Jacques écrit à des croyants qui souffrent d’injustices. Il ne leur dit pas que tout ira vite. Il leur donne une raison de tenir : le Seigneur vient, l’attente a un horizon.",
      "La patience vaut aussi envers les personnes, et envers toi-même. Dieu est patient avec nous. Nous pouvons laisser à quelqu’un le temps de comprendre, de changer ou de guérir."
    ],
    motGrec: "Makrothumia : littéralement, quelque chose comme « avoir le souffle long ». C’est la capacité de ne pas s’enflammer trop vite.",
    aussi: [["Psaume 103.8", "Dieu lent à la colère"], ["Colossiens 3.12-13", "se supporter les uns les autres"]],
    priere: "Seigneur, tu es patient avec moi, bien plus que je ne le suis avec les autres. Tu connais ce que j’attends et ce qui m’agace. Apprends-moi à faire ma part, puis à te confier le reste. Donne-moi un souffle plus long aujourd’hui. Amen.",
    actions: [
      "Dans une attente aujourd’hui (file, trajet, réponse), laisser le téléphone et prier pour une personne.",
      "Avant de répondre à ce qui m’agace, respirer lentement trois fois.",
      "Choisir un projet qui avance lentement et faire seulement le prochain petit pas."
    ],
    difficile: "Si tu t’es emporté, tout n’est pas perdu. Reconnaître « j’ai parlé trop vite, pardon » fait aussi partie du chemin. La croissance d’un arbre ne se voit pas d’un jour à l’autre.",
    question: "Avec qui, ou avec quoi, suis-je en train de tirer sur la plante ? Quelle est ma part, et qu’est-ce qui ne dépend pas de moi ?"
  },
  {
    id: "bienveillance", fruit: "pomme dorée", teinte: "#96802E", nom: "Bienveillance", avec: "la bienveillance", grec: "chrèstotès",
    pourquoi: ["Le livre des Proverbes compare une parole dite au bon moment à des pommes d’or.", "Proverbes 25.11"],
    idee: "Une bonté qui se fait proche, comme l’ombre d’un arbre à midi.",
    ref: "Éphésiens 4.32",
    verset: "Soyez bons les uns envers les autres, compatissants, vous pardonnant réciproquement, comme Dieu vous a pardonné en Christ.",
    explication: [
      "En plein soleil, un grand arbre offre son ombre à celui qui passe. Il ne demande pas s’il la mérite. La bienveillance fait la même chose : près d’elle, on peut souffler.",
      "Dans ce verset, Paul la relie au pardon et à une source précise : « comme Dieu vous a pardonné en Christ ». Nous ne sommes pas bienveillants pour obtenir la grâce. Nous le devenons parce que nous l’avons reçue.",
      "Être bienveillant n’est pas être seulement poli, ni dire oui à tout. C’est regarder l’autre comme une personne, avec son histoire, et choisir les mots et les gestes qui lui font du bien."
    ],
    motGrec: "Chrèstotès : une bonté concrète, douce et utile. Le verset d’Éphésiens emploie un mot de la même famille, traduit ici par « bons ».",
    aussi: [["Luc 6.35", "Dieu est bon envers les ingrats"], ["Romains 2.4", "la bonté de Dieu qui conduit au changement"]],
    priere: "Père, tu m’accueilles avec bonté alors que tu me connais entièrement. Garde-moi des paroles dures et des jugements rapides. Donne-moi de voir ce que l’autre porte. Que quelqu’un puisse souffler un peu près de moi aujourd’hui. Au nom de Jésus, amen.",
    actions: [
      "Dire une parole d’encouragement précise à quelqu’un : ce qu’il a fait et ce que cela a apporté.",
      "Demander « Comment tu vas, vraiment ? » et prendre le temps d’écouter la réponse.",
      "Faire discrètement un petit geste qui allège la journée d’un proche ou d’un collègue."
    ],
    difficile: "Le pardon peut être un long chemin. Il ne veut pas dire oublier, ni accepter que la blessure recommence. Tu peux demander à Dieu, et à une personne de confiance, de t’accompagner pas à pas.",
    question: "Près de qui est-ce que je peux souffler ? Et qui peut souffler près de moi ?"
  },
  {
    id: "bonte", fruit: "dattes", teinte: "#874A22", nom: "Bonté", avec: "la bonté", grec: "agathôsunè",
    pourquoi: ["Un psaume compare les justes au palmier, qui porte encore des fruits dans la vieillesse.", "Psaume 92.13-15"],
    idee: "Chercher le bien, et le faire quand l’occasion se présente.",
    ref: "Galates 6.10",
    verset: "Ainsi donc, pendant que nous en avons l’occasion, pratiquons le bien envers tous, et surtout envers les frères en la foi.",
    explication: [
      "Une grenade paraît simple de l’extérieur. Quand on l’ouvre, elle est pleine de grains à partager. La bonté, c’est ce qui est à l’intérieur et qui finit par se donner.",
      "Paul écrit ces mots quelques lignes après la liste du fruit de l’Esprit. Il devient très concret : « pratiquons le bien », « envers tous », « pendant que nous en avons l’occasion ». La bonté a une adresse et un moment.",
      "Elle est proche de la bienveillance, avec une nuance possible : la bienveillance touche surtout notre manière d’être avec l’autre, la bonté nous pousse à agir pour ce qui est juste et bon, même quand cela coûte. Nos bonnes actions n’achètent pas le salut, elles en sont un fruit."
    ],
    motGrec: "Agathôsunè : la bonté active. Dans le Nouveau Testament, seul Paul emploie ce mot, et rarement.",
    aussi: [["Éphésiens 2.8-10", "sauvés par grâce, créés pour de bonnes œuvres"], ["Luc 10.30-37", "le bon Samaritain"]],
    priere: "Dieu bon, tout ce que j’ai de meilleur vient de toi. Ouvre mes yeux sur une occasion de faire le bien aujourd’hui. Libère-moi du besoin d’être vu ou remercié. Que mes mains suivent ce que tu mets dans mon cœur. Amen.",
    actions: [
      "Donner quelque chose d’utile : du temps, un repas, un objet, une compétence.",
      "Faire une bonne action sans en parler à personne.",
      "Prendre la défense d’une personne absente dont on parle mal, avec calme."
    ],
    difficile: "Tu ne peux pas répondre à tous les besoins, et cela ne t’est pas demandé. Une seule occasion, à ta mesure, suffit pour aujourd’hui. Si tu es épuisé, accepte aussi que quelqu’un te fasse du bien.",
    question: "Quelle occasion de faire le bien est déjà là, sous mes yeux, et qu’est-ce qui me retient ?"
  },
  {
    id: "fidelite", fruit: "amandes", teinte: "#84603F", nom: "Fidélité", avec: "la fidélité", grec: "pistis",
    pourquoi: ["Jérémie voit une branche d’amandier, et Dieu lui dit : « je veille sur ma parole ».", "Jérémie 1.11-12"],
    idee: "Tenir dans la durée, parce que Dieu tient le premier.",
    ref: "Lamentations 3.22-23",
    verset: "Les bontés de l’Éternel ne sont pas épuisées,\nSes compassions ne sont pas à leur terme ;\nElles se renouvellent chaque matin.\nOh ! que ta fidélité est grande !",
    explication: [
      "Quand on coupe un tronc, on découvre ses cernes, ces cercles qui racontent les années. Certains sont larges, d’autres très minces. L’arbre a connu des saisons difficiles, mais il a continué à vivre.",
      "Ces versets ont été écrits au milieu des ruines, après la chute de Jérusalem. L’auteur ne nie pas le malheur. Il s’accroche à une réalité : la fidélité de Dieu recommence chaque matin.",
      "Notre fidélité est une réponse à la sienne. Elle se construit dans des choses modestes : tenir une promesse, être présent, revenir après s’être éloigné. Être fidèle, ce n’est pas ne jamais tomber. C’est savoir vers qui revenir."
    ],
    motGrec: "Pistis : ce mot signifie à la fois foi, confiance et fidélité. Ici, dans la liste de Galates, beaucoup de traductions choisissent « fidélité ».",
    aussi: [["2 Timothée 2.13", "le Christ demeure fidèle"], ["Luc 16.10", "la fidélité dans les petites choses"]],
    priere: "Seigneur, tu es fidèle, même quand je ne le suis pas. Merci pour ta bonté qui recommence ce matin. Montre-moi une petite chose dans laquelle être fiable aujourd’hui. Et quand je m’éloigne, rappelle-moi que je peux revenir. Amen.",
    actions: [
      "Tenir une petite promesse que j’ai laissée traîner.",
      "Prendre des nouvelles d’une personne que je n’ai pas contactée depuis longtemps.",
      "Choisir un rendez-vous simple avec Dieu demain : une heure, un lieu, cinq minutes."
    ],
    difficile: "Si tu penses à une promesse non tenue, la honte n’aura pas le dernier mot. Reconnais-la, répare ce qui peut l’être, et recommence petit. Les compassions de Dieu se renouvellent aussi pour toi.",
    question: "Où ai-je vu la fidélité de Dieu dans mon histoire, même dans une année difficile ?"
  },
  {
    id: "douceur", fruit: "figue ouverte", teinte: "#6A4270", nom: "Douceur", avec: "la douceur", grec: "prautès",
    pourquoi: ["Dans une parabole de l’Ancien Testament, le figuier refuse de renoncer à sa douceur et à son excellent fruit.", "Juges 9.11"],
    idee: "Une force qui n’a pas besoin d’écraser.",
    ref: "Matthieu 11.29",
    verset: "Prenez mon joug sur vous et recevez mes instructions, car je suis doux et humble de cœur ; et vous trouverez du repos pour vos âmes.",
    explication: [
      "Pour tenir un oiseau blessé, il faut des mains sûres. Trop lâches, il tombe. Trop serrées, il étouffe. La douceur n’est pas l’absence de force, c’est une force qui fait attention.",
      "Quand Jésus décrit son propre cœur, il choisit ces mots : doux et humble. Pourtant il a su parler avec fermeté et défendre les petits. Sa douceur n’était pas de la faiblesse.",
      "Il commence par nous l’offrir : « vous trouverez du repos ». C’est souvent en étant accueillis avec douceur que nous apprenons à parler plus doucement aux autres, et à nous-mêmes."
    ],
    motGrec: "Prautès : douceur et humilité à la fois. Jésus emploie un mot de la même famille quand il se dit « doux ».",
    aussi: [["Ésaïe 42.3", "le roseau cassé qu’il ne brise pas"], ["Galates 6.1", "relever quelqu’un avec douceur"]],
    priere: "Jésus, toi qui es doux et humble de cœur, je viens à toi avec ma fatigue. Apprends-moi ta manière d’être fort. Adoucis ma voix, mes gestes et le regard que je porte sur moi. Donne-moi ton repos. Amen.",
    actions: [
      "Dans une discussion, baisser d’un ton et ralentir, surtout si je ne suis pas d’accord.",
      "Reformuler une critique : dire ce que j’ai vu et ce dont j’ai besoin, sans attaquer la personne.",
      "Me parler aujourd’hui comme je parlerais à un ami fatigué."
    ],
    difficile: "La douceur n’interdit ni de dire non, ni de poser une limite. Si une parole dure t’a échappé, tu peux revenir vers la personne. Jésus ne brise pas le roseau abîmé, et cela vaut aussi pour toi.",
    question: "Dans quelle situation est-ce que je durcis ma voix ou mon cœur, et qu’est-ce que j’essaie de protéger ?"
  },
  {
    id: "maitrise", fruit: "grappe de raisin blanc", teinte: "#74832F", nom: "Maîtrise de soi", avec: "la maîtrise de soi", grec: "enkrateia",
    pourquoi: ["Le vigneron taille le sarment qui porte du fruit, pour qu’il en porte encore plus.", "Jean 15.2"],
    idee: "Une liberté qui grandit : pouvoir dire non pour un oui plus grand.",
    ref: "Tite 2.11-12",
    verset: "Car la grâce de Dieu, source de salut pour tous les hommes, a été manifestée. Elle nous enseigne à renoncer à l’impiété et aux convoitises mondaines, et à vivre dans le siècle présent selon la sagesse, la justice et la piété.",
    explication: [
      "Une vigne laissée à elle-même s’étale dans tous les sens. Le vigneron l’attache à un support et taille certaines branches. Il ne le fait pas contre la vigne, mais pour qu’elle porte du fruit.",
      "Dans ce texte, le professeur est surprenant : c’est la grâce qui « nous enseigne » à renoncer. Pas la peur, ni la honte. Dieu ne nous aime pas parce que nous nous maîtrisons. Son amour nous apprend peu à peu à être libres.",
      "La maîtrise de soi est un fruit de l’Esprit, donc bien plus que de la volonté. Mais nous y prenons part, par des choix simples : prévoir, s’éloigner d’un piège, demander de l’aide, recommencer."
    ],
    motGrec: "Enkrateia : le pouvoir d’agir sur soi. Louis Segond traduit par « tempérance ». Paul prend ailleurs l’image de l’athlète qui s’entraîne.",
    aussi: [["1 Corinthiens 9.25", "l’image de l’athlète"], ["Proverbes 25.28", "une ville sans murailles"]],
    priere: "Père, merci pour ta grâce, qui m’accueille avant de me transformer. Tu connais l’endroit où je me sens faible. Conduis-moi par ton Esprit et apprends-moi un non qui me rend libre. Si je tombe, aide-moi à revenir vers toi sans attendre. Au nom de Jésus, amen.",
    actions: [
      "Choisir une heure ce soir où j’éteins mon téléphone, et m’y tenir.",
      "Attendre dix minutes avant de céder à une envie que je connais bien, et prier pendant ce temps.",
      "Éloigner physiquement une tentation : ranger, supprimer, changer de pièce."
    ],
    difficile: "Une rechute ne raconte pas toute ton histoire. Reviens à la grâce, puis fais le prochain bon choix. Si une habitude ou une dépendance te dépasse, en parler à une personne de confiance et à un professionnel est un acte de courage.",
    question: "Quel « oui » important est caché derrière le « non » que j’ai du mal à dire ?"
  }
];

export const MOMENTS = ["Lire", "Comprendre", "Prier", "Vivre", "Écrire"];
