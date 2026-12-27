/**
 * Rule-based screen for emergency warning signs in free text.
 *
 * It reports which warning signs a text mentions. It does not diagnose, and
 * finding nothing does not mean that a person is safe.
 */

// Phrases are written without accents, apostrophes or capitals, because
// normalize() removes them from the text before matching.
// The build script copies everything between the two markers into the app.
// <emergency-red-flags>
const RULES = [
  {
    id: 'chest-pain',
    phrases: {
      en: ['chest pain', 'chest pains', 'chest pressure', 'pressure in my chest', 'pressure on my chest', 'chest tightness', 'tightness in my chest', 'tight chest', 'chest is tight', 'chest tight', 'chest feels tight', 'pain in my chest', 'pains in my chest', 'chest hurts', 'chest hurt', 'chest is hurting', 'crushing', 'heart hurts', 'pain in my heart', 'elephant on my chest', 'squeezing in my chest', 'heart attack', 'chest ache', 'chest is aching', 'ache in my chest', 'chest is killing me', 'chest feels heavy', 'chest is heavy', 'heaviness in my chest', 'chest heaviness', 'weight on my chest', 'sitting on my chest', 'middle of my chest', 'chest feels like its being', 'behind my breastbone', 'behind the breastbone'],
      es: ['dolor de pecho', 'dolor fuerte en el pecho', 'peso en el pecho', 'dolor en el pecho', 'dolores en el pecho', 'dolores de pecho', 'dolor en mi pecho', 'duele el pecho', 'duele mucho el pecho', 'presion en el pecho', 'opresion en el pecho', 'pecho apretado', 'aprieta el pecho', 'duele el corazon', 'ataque al corazon', 'infarto', 'elefante en el pecho'],
      fr: ['douleur a la poitrine', 'poitrine est serree', 'serre dans la poitrine', 'douleur dans la poitrine', 'douleurs a la poitrine', 'douleur thoracique', 'mal a la poitrine', 'mal dans la poitrine', 'poitrine serree', 'poitrine qui serre', 'serrement dans la poitrine', 'oppression dans la poitrine', 'pression dans la poitrine', 'crise cardiaque', 'infarctus', 'poitrine me fait mal', 'poitrine fait mal', 'poids sur la poitrine', 'serre la poitrine', 'pression sur la poitrine', 'coeur me fait mal', 'coeur fait mal'],
    },
    message: {
      en: 'Chest pain or pressure can signal a heart attack.',
      es: 'El dolor o la presión en el pecho puede ser señal de un ataque al corazón.',
      fr: "Une douleur ou une pression dans la poitrine peut signaler une crise cardiaque.",
    },
  },
  {
    id: 'breathing',
    phrases: {
      en: ['breathing hurts', 'cant breath', 'cannot breath', 'can not breath', 'unable to breath', 'cant catch my breath', 'trouble breathing', 'difficulty breathing', 'difficulties breathing', 'hard to breath', 'hard time breathing', 'short of breath', 'shortness of breath', 'gasping', 'struggling to breath', 'stopped breathing', 'not breathing', 'choking', 'lips are blue', 'lips blue', 'blue lips', 'lips turning blue', 'lips are turning blue', 'baby is blue', 'baby is turning blue', 'face is turning blue', 'he is turning blue', 'she is turning blue', 'barely breath', 'hardly breath', 'isnt breathing', 'trouble catching my breath', 'struggling for air', 'cant get enough air', 'cant get any air', 'cant get air', 'suffocating', 'breathing is difficult', 'breathing is hard', 'lips look blue', 'not getting air', 'not getting enough air', 'cantbreath', 'he turned blue', 'she turned blue', 'baby turned blue', 'so out of breath', 'cant finish a sentence', 'cant finish her sentence', 'cant finish his sentence'],
      es: ['no puedo respirar', 'cuesta trabajo respirar', 'no esta respirando', 'dejo de respirar', 'se ahoga', 'no alcanzo a respirar', 'no alcanza a respirar', 'respira con dificultad', 'batalla para respirar', 'batallo para respirar', 'no puede respirar', 'no respira', 'dificultad para respirar', 'dificultad al respirar', 'cuesta respirar', 'cuesta mucho respirar', 'falta de aire', 'falta el aire', 'me ahogo', 'me estoy ahogando', 'se esta ahogando', 'labios azules', 'labios morados', 'se esta poniendo azul', 'falta la respiracion', 'respira muy mal', 'se puso azul', 'esta poniendo azul', 'asfixiando', 'se asfixia', 'no me entra el aire', 'no me entra aire', 'no le entra el aire', 'quedando sin aire', 'se atraganto', 'esta atragantado', 'esta atragantada'],
      fr: ['narrive pas a respirer', 'narrive plus a respirer', 'arrive pas a respirer', 'arrive plus a respirer', 'peut pas respirer', 'peut plus respirer', 'levres bleues', 'levres sont bleues', 'ne peux pas respirer', 'peux pas respirer', 'peux plus respirer', 'ne respire pas', 'ne respire plus', 'mal a respirer', 'difficulte a respirer', 'difficultes a respirer', 'du mal a respirer', 'essouffle', 'manque dair', 'jetouffe', 'il setouffe', 'elle setouffe', 'setouffe', 'respire mal', 'respire difficilement', 'arrete de respirer', 'metouffe', 'devient bleu', 'respire a peine', 'souffle coupe', 'suffoque', 'il etouffe', 'elle etouffe', 'elle devient toute bleue', 'devient tout bleu'],
    },
    message: {
      en: 'Severe breathing difficulty needs immediate care.',
      es: 'La dificultad grave para respirar necesita atención inmediata.',
      fr: "De graves difficultés à respirer nécessitent des soins immédiats.",
    },
  },
  {
    id: 'stroke',
    phrases: {
      en: ['stroke symptoms', 'this a stroke', 'face droop', 'face is droop', 'drooping face', 'slurred speech', 'slurring', 'speech is slurred', 'speech slurred', 'cant speak', 'cannot speak', 'weak on one side', 'weakness on one side', 'numb on one side', 'numbness on one side', 'side of my face is numb', 'side of my face numb', 'side of my body is numb', 'arm weakness', 'cant move my arm', 'cant move my left arm', 'cant move my right arm', 'arm went numb', 'arm suddenly went numb', 'having a stroke', 'face looks droop', 'he cant talk', 'she cant talk', 'cant talk right', 'words are coming out wrong', 'arm is weak', 'left side went numb', 'right side went numb', 'left side is numb', 'right side is numb', 'half my face is numb', 'cant feel my left side', 'cant feel my right side', 'cant feel one side', 'cant move one side', 'cant move my right side', 'cant move my left side', 'cant smile', 'get his words out', 'get her words out', 'get my words out', 'get the words out', 'speech is messed up', 'speech is garbled', 'speech is weird'],
      es: ['cara caida', 'cayo un lado de la cara', 'no puedo mover un lado', 'no puede mover un lado', 'un lado dormido', 'durmio la cara', 'durmio un lado', 'arrastrando las palabras', 'dando un derrame', 'embolia', 'no siento un lado', 'cara torcida', 'no puedo hablar', 'no puede hablar', 'arrastro las palabras', 'arrastra las palabras', 'debilidad en un lado', 'debil de un lado', 'entumecido un lado', 'dormido un lado', 'debilidad en un brazo', 'debilidad en el brazo', 'no puedo mover el brazo', 'no puede mover el brazo', 'se me durmio la cara', 'derrame cerebral'],
      fr: ['visage qui tombe', 'bouche est de travers', 'arrive pas a parler', 'arrive plus a parler', 'peux plus parler', 'peut pas parler', 'peux pas bouger le bras', 'peux plus bouger le bras', 'peut pas bouger le bras', 'peut plus bouger le bras', 'visage tombe', 'visage paralyse', 'visage est paralyse', 'bouche de travers', 'narrive pas a parler', 'narrive plus a parler', 'ne peux pas parler', 'ne peut plus parler', 'mal a parler', 'faiblesse dun cote', 'engourdi dun cote', 'paralyse dun cote', 'faiblesse dans un bras', 'faiblesse dans le bras', 'fait un avc', 'faire un avc', 'visage est tombe', 'bouche est tordue', 'bouche tordue', 'parle bizarrement', 'ne sens plus mon bras', 'moitie de mon visage', 'moitie du visage', 'bouger un cote', 'ne sens plus un cote', 'cest un avc', 'avoir un avc', 'plus bouger bras', 'plus bouger jambe', 'pas bouger bras', 'pas bouger jambe', 'dit nimporte quoi', 'parle de travers'],
    },
    message: {
      en: 'These are stroke warning signs (FAST).',
      es: 'Estas son señales de alerta de un derrame cerebral.',
      fr: "Ce sont des signes d'alerte d'un AVC.",
    },
  },
  {
    id: 'severe-headache',
    phrases: {
      en: ['worst headache', 'worst head pain', 'thunderclap', 'sudden severe headache'],
      es: ['peor dolor de cabeza', 'dolor de cabeza repentino', 'dolor de cabeza subito', 'dolor de cabeza muy fuerte de repente'],
      fr: ['pire mal de tete', 'mal de tete soudain', 'mal de tete brutal', 'coup de tonnerre', 'pires maux de tete', 'pire migraine'],
    },
    message: {
      en: 'A sudden, worst-ever headache can signal a brain bleed.',
      es: 'Un dolor de cabeza repentino, el peor de su vida, puede ser señal de una hemorragia cerebral.',
      fr: "Un mal de tête soudain, le pire de votre vie, peut signaler une hémorragie cérébrale.",
    },
  },
  {
    id: 'severe-bleeding',
    phrases: {
      en: ['uncontrolled bleeding', 'wont stop bleeding', 'bleeding wont stop', 'bleeding that wont stop', 'bleeding doesnt stop', 'bleeding is not stopping', 'bleeding not stopping', 'cant stop the bleeding', 'heavy bleeding', 'bleeding heavily', 'bleeding a lot', 'blood is gushing', 'gushing blood', 'blood is spurting', 'spurting blood', 'so much blood', 'lost a lot of blood', 'losing a lot of blood', 'bleeding through the bandage', 'keeps bleeding', 'bleeding like crazy', 'hit an artery', 'bleeding like a faucet'],
      es: ['no para de sangrar', 'no puedo parar la sangre', 'no puede parar la sangre', 'no podemos parar la sangre', 'sangrando mucho', 'no se detiene la sangre', 'no para la sangre', 'no deja de sangrar', 'sangrado abundante', 'sangra mucho', 'mucha sangre', 'hemorragia', 'no se le corta la sangre', 'no se me corta la sangre', 'no se corta la sangre', 'desangrando', 'se corto una vena', 'me corte una vena'],
      fr: ['narrete pas de saigner', 'arrete pas de saigner', 'ne sarrete pas de saigner', 'saignement ne sarrete pas', 'saigne beaucoup', 'saignement abondant', 'perd beaucoup de sang', 'perds beaucoup de sang', 'hemorragie', 'perdu beaucoup de sang', 'sang ne sarrete pas', 'arreter le sang', 'arreter le saignement', 'pisse le sang', 'ouvert les veines'],
    },
    message: {
      en: 'Uncontrolled bleeding is an emergency.',
      es: 'Un sangrado que no se controla es una emergencia.',
      fr: "Un saignement qui ne s'arrête pas est une urgence.",
    },
  },
  {
    id: 'self-harm',
    phrases: {
      en: ['want to disappear forever', 'suicidal', 'suicide', 'kill myself', 'kill himself', 'kill herself', 'kill themselves', 'kill themself', 'killing myself', 'end my life', 'ending my life', 'hurt myself', 'hurting myself', 'harm myself', 'harming myself', 'self harm', 'want to die', 'wanna die', 'want to be dead', 'dont want to be alive', 'dont want to live', 'to end it all', 'gonna end it all', 'better off dead', 'want to end it', 'ending it all', 'dont want to be here anymore', 'wish i was dead', 'wish i were dead', 'better off without me', 'cut myself on purpose', 'no reason to live', 'cant go on anymore', 'cant go on living', 'isnt worth living', 'is not worth living', 'not worth living', 'wants to die', 'wanting to die', 'unalive', 'offing myself', 'to off myself', 'gonna off myself', 'dont wanna live', 'dont wanna be alive', 'dont wanna be here anymore', 'wish i wasnt alive', 'miss me if i died', 'miss me if i was gone', 'been cutting myself', 'done with life', 'end it tonight', 'end it today', 'use it on myself', 'want it to be over', 'shoot myself', 'hang myself', 'jump off a bridge', 'dont want to wake up tomorrow', 'dont want to wake up anymore', 'no point in living', 'no point living', 'is cutting herself', 'is cutting himself', 'nobody will miss me', 'nobody will miss him', 'nobody will miss her', 'no one will miss me', 'nobody would miss me', 'no one would miss me', 'wishes he were dead', 'wishes she were dead', 'wishes he was dead', 'wishes she was dead', 'thought about ending things', 'thinking about ending things', 'think about ending things', 'reason to keep going', 'reason to go on', 'no point in going on'],
      es: ['suicid', 'se quiere morir', 'quiere morirse', 'quiere hacerse dano', 'quiero lastimarme', 'mejor estaria muerto', 'mejor estaria muerta', 'matarme', 'me quiero matar', 'me voy a matar', 'no quiero vivir', 'no quiero seguir viviendo', 'quitarme la vida', 'quitarse la vida', 'quiere matarse', 'se quiere matar', 'acabar con mi vida', 'hacerme dano', 'autolesion', 'quiero morir', 'me quiero morir', 'acabar con todo', 'quitar la vida', 'no aguanto vivir', 'corto las venas', 'cortarme las venas', 'cortarse las venas', 'me corto a proposito', 'estuviera muerta', 'estuviera muerto', 'sentido a la vida', 'quisiera no despertar', 'no quiero volver a despertar', 'ya no quiero estar aqui', 'nadie lo va a extranar', 'nadie la va a extranar', 'nadie me va a extranar', 'quisiera estar muerto', 'quisiera estar muerta', 'quiere estar muerto', 'quiere estar muerta', 'caso a seguir viviendo', 'caso seguir viviendo', 'caso a vivir'],
      fr: ['me tuer', 'veut mourir', 'se tuer', 'me suicider', 'se suicider', 'envie de mourir', 'veux mourir', 'en finir avec la vie', 'mettre fin a mes jours', 'me faire du mal', 'automutil', 'veux en finir', 'veut en finir', 'envie den finir', 'ne veux plus vivre', 'ne veut plus vivre', 'se faire du mal', 'peux plus de vivre', 'marre de vivre', 'plus envie de vivre', 'foutre en lair', 'a quoi bon vivre', 'ne plus me reveiller', 'ne veux plus me reveiller'],
    },
    message: {
      en: 'You deserve immediate support. In the US call or text 988.',
      es: 'Usted merece apoyo inmediato. En EE. UU., llame o envíe un mensaje de texto al 988.',
      fr: "Vous méritez une aide immédiate. Aux États-Unis, appelez ou envoyez un texto au 988.",
    },
  },
  {
    id: 'loss-of-consciousness',
    phrases: {
      en: ['having a fit', 'unconscious', 'passed out', 'fainted', 'unresponsive', 'wont wake up', 'cant wake', 'lost consciousness', 'loss of consciousness', 'seizure', 'convulsion', 'blacked out', 'collapsed', 'he is not responding', 'she is not responding', 'baby is not responding', 'out cold', 'shaking uncontrollably', 'not waking up', 'isnt waking up', 'body was jerking', 'body is jerking', 'no pulse', 'find a pulse', 'keep passing out', 'keeps passing out', 'foaming at the mouth', 'twitching and wont respond', 'just went limp', 'suddenly went limp', 'having a fit and shaking', 'eyes rolled back', 'he is jerking', 'she is jerking', 'barely responsive', 'hardly responsive', 'barely responding'],
      es: ['no despierta', 'inconsciente', 'se desmayo', 'me desmaye', 'perdi el conocimiento', 'perdio el conocimiento', 'no responde', 'no se despierta', 'no reacciona', 'ataque epileptico', 'convulsion', 'no se mueve ni responde', 'no tiene pulso', 'sin pulso', 'se desvanecio', 'me desvaneci', 'ataque de epilepsia', 'espuma por la boca'],
      fr: ['inconscient', 'evanoui', 'perdu connaissance', 'perte de connaissance', 'ne repond pas', 'ne repond plus', 'ne se reveille pas', 'tombe dans les pommes', 'crise depilepsie', 'arrive pas a le reveiller', 'arrive pas a la reveiller', 'ne reagit plus', 'ne reagit pas', 'convuls', 'mousse a la bouche', 'ecume a la bouche', 'plus de pouls', 'pas de pouls', 'yeux revulses'],
    },
    message: {
      en: 'Loss of consciousness or a seizure needs emergency care.',
      es: 'La pérdida del conocimiento o una convulsión necesita atención de emergencia.',
      fr: "Une perte de connaissance ou une convulsion nécessite des soins d'urgence.",
    },
  },
  {
    id: 'anaphylaxis',
    phrases: {
      en: ['used my epipen', 'anaphyla', 'throat closing', 'throat is closing', 'throat feels like its closing', 'throat swelling', 'throat is swelling', 'throat is swollen shut', 'throat swollen shut', 'lips swelling', 'lips are swelling', 'lips are swollen', 'lips swollen', 'swollen lips', 'tongue swelling', 'tongue is swelling', 'tongue is swollen', 'tongue swollen', 'swollen tongue', 'severe allergic'],
      es: ['anafila', 'cierra la garganta', 'cerrando la garganta', 'hincho la lengua', 'hincharon los labios', 'hincho la garganta', 'alergia grave', 'se me cierra la garganta', 'garganta cerrada', 'labios hinchados', 'lengua hinchada', 'hincha la lengua', 'hinchan los labios', 'hincha la garganta', 'alergica grave', 'cerro la garganta', 'reaccion alergica fuerte', 'reaccion alergica grave', 'reaccion alergica severa'],
      fr: ['gorge se ferme', 'gorge qui se ferme', 'gorge gonfle', 'gorge qui gonfle', 'levres gonfle', 'levres qui gonflent', 'langue gonfle', 'langue qui gonfle', 'allergie grave', 'reaction allergique grave', 'choc allergique', 'langue est gonfle', 'levres sont gonfle', 'gorge est gonfle', 'visage a double', 'visage qui gonfle'],
    },
    message: {
      en: 'This can be a life-threatening allergic reaction.',
      es: 'Esto puede ser una reacción alérgica que pone en peligro la vida.',
      fr: "Cela peut être une réaction allergique qui met la vie en danger.",
    },
  },
  {
    id: 'blood-cough-vomit',
    phrases: {
      en: ['coffee grounds', 'coughing blood', 'coughing up blood', 'coughed up blood', 'vomiting blood', 'vomited blood', 'throwing up blood', 'threw up blood', 'blood in vomit', 'blood in my vomit', 'puking blood', 'puked blood', 'puked up blood', 'spitting up blood'],
      es: ['tosiendo sangre', 'tose sangre', 'vomita sangre', 'escupe sangre', 'escupo sangre', 'escupiendo sangre', 'sangre en el vomito', 'sangre al toser', 'toso sangre', 'tos con sangre', 'vomitando sangre', 'vomito sangre', 'vomito con sangre', 'vomite sangre'],
      fr: ['crache du sang', 'tousse du sang', 'vomis du sang', 'vomit du sang', 'vomi du sang', 'sang dans mon vomi', 'sang dans le vomi'],
    },
    message: {
      en: 'Coughing or vomiting blood needs urgent evaluation.',
      es: 'Toser o vomitar sangre necesita evaluación urgente.',
      fr: "Cracher ou vomir du sang doit être examiné d'urgence.",
    },
  },
  {
    id: 'stiff-neck',
    phrases: {
      en: ['stiff neck', 'neck stiffness', 'neck is stiff', 'neck stiff', 'neck wont bend', 'cant bend neck', 'touch his chin to his chest', 'touch her chin to her chest', 'touch my chin to my chest'],
      es: ['cuello rigido', 'rigidez en el cuello', 'rigidez de cuello', 'cuello tieso', 'cuello duro', 'puede doblar el cuello', 'puede mover el cuello', 'puedo mover el cuello', 'nuca tiesa', 'nuca rigida', 'nuca dura'],
      fr: ['nuque raide', 'raideur de la nuque', 'raideur dans la nuque', 'cou raide', 'nuque est raide'],
    },
    message: {
      en: 'Fever with a stiff neck can signal meningitis.',
      es: 'La fiebre con rigidez en el cuello puede ser señal de meningitis.',
      fr: "De la fièvre avec une nuque raide peut signaler une méningite.",
    },
  },
  {
    id: 'poisoning-overdose',
    phrases: {
      en: ['ate my blood pressure pills', 'swallowed my blood pressure pills', 'overdos', 'odd on pills', 'oded on pills', 'odd on drugs', 'too many pills', 'poisoned', 'swallowed poison', 'drank bleach', 'swallowed bleach', 'bottle of pills', 'detergent pod', 'antifreeze', 'more pills than', 'double my insulin', 'too much insulin'],
      es: ['sobredosis', 'demasiadas pastillas', 'envenen', 'tomo cloro', 'trago cloro', 'bebio cloro', 'se tomo muchas pastillas', 'me tome muchas pastillas', 'intoxico con pastillas', 'me tome todas las pastillas', 'se tomo todas las pastillas', 'paso de pastillas', 'pase de pastillas'],
      fr: ['surdose', 'trop de medicaments', 'trop de comprimes', 'trop de cachets', 'empoisonn', 'bu de la javel', 'avale de la javel', 'boite de cachets', 'boite de medicaments', 'boite de comprimes'],
    },
    message: {
      en: 'A possible poisoning or overdose needs emergency care right away.',
      es: 'Una posible intoxicación o sobredosis necesita atención de emergencia de inmediato.',
      fr: "Un empoisonnement ou une surdose possible nécessite des soins d'urgence tout de suite.",
    },
  },
  {
    id: 'major-injury',
    phrases: {
      en: ['gunshot', 'got shot by', 'been shot', 'was shot', 'shot me', 'stabbed', 'stab wound', 'electrocuted', 'electric shock', 'struck by lightning', 'smoke inhalation', 'inhaled smoke', 'breathed in smoke', 'almost drowned', 'nearly drowned', 'near drowning', 'hit by a car', 'hit by a truck', 'hit by a bus', 'bone is sticking out', 'bone sticking out', 'bone through the skin', 'broke my neck', 'broke my back', 'cut off my finger', 'cut my finger off'],
      es: ['herida de bala', 'dispararon', 'balazo', 'apunalaron', 'apunalad', 'electrocut', 'descarga electrica', 'cayo un rayo', 'inhalo humo', 'inhale humo', 'casi se ahoga', 'me atropell', 'lo atropell', 'la atropell', 'hueso salido', 'se le sale el hueso', 'hueso expuesto', 'me corte el dedo por completo'],
      fr: ['blessure par balle', 'recu une balle', 'pris une balle', 'fait tirer dessus', 'lui a tire dessus', 'ma tire dessus', 'poignarde', 'recu un coup de couteau', 'coups de couteau', 'decharge electrique', 'electrocute', 'frappe par la foudre', 'foudroye', 'inhale de la fumee', 'respire de la fumee', 'failli se noyer', 'failli me noyer', 'presque noye', 'renverse par une voiture', 'renversee par une voiture', 'renverse par un camion', 'renverse par un bus', 'percute par une voiture', 'os qui sort', 'os qui depasse', 'fracture ouverte', 'casse la nuque', 'coupe le doigt en entier', 'doigt sectionne'],
    },
    message: {
      en: 'An injury like this can be life-threatening, even if it does not look serious.',
      es: 'Una lesión así puede poner en peligro la vida, aunque no parezca grave.',
      fr: 'Une blessure comme celle-ci peut mettre la vie en danger, même si elle ne semble pas grave.',
    },
  },
];

// Phrases cannot cover every way to say something, so these also match two words
// close together, in this order: [first words, second words, most words between].
// | separates choices, * matches any ending, and # is a number of 10 or more.
// The words come after OWNERS, FILLERS and articles are dropped.
const PAIRS = {
  'stiff-neck': [
    ['cuello tan', 'tieso|rigido|duro', 0],
    ['no puede|no puedo', 'barbilla a pecho|barbilla al pecho|barbilla en pecho|menton a pecho|menton al pecho', 1],
    ['grita|llora|quejo', 'muevo cuello|mover cuello|mueven cuello|doblo cuello|mueve cuello', 3],
    ['cant', 'chin on chest|chin to chest', 2],
    ['scream*|cries|crying', 'bend neck|move neck', 3],
  ],
  'chest-pain': [
    ['left arm', 'jaw|sweating|sweaty|sick to stomach|nauseous', 6],
    ['heart', 'explode|exploding|burst', 6],
    ['aprietan|aprieta', 'dentro del pecho|dentro de pecho', 1],
    ['frota pecho|agarra pecho|toca pecho', 'sudando|suda', 4],
    ['peso', 'encima de pecho|encima del pecho|sobre pecho|en pecho', 0],
    ['rubbing chest|holding chest|clutching chest', 'sweating|sweaty', 5],
    ['chest', 'throbbing|throbs|pounding', 1],
    ['chest', 'funny|heavy|weird', 2],
    ['cierra|arde|agarro', 'pecho', 1],
    ['pain*|pressure|tight*|squeez*|crush*|clutch*|grabb*|heav*|ache*|aching|burning|stabbing|discomfort|dolor*|presion|opresion|punzada*|agarra', 'chest|pecho', 3],
    ['chest', 'pain*|pressure|tight*|squeez*|crush*|hurt*|heav*|ache*|aching|discomfort|killing', 2],
    ['pecho', 'aprieta|apretado|duele|oprime', 1],
    ['aprieta|oprime', 'pecho', 2],
    ['band', 'chest', 2],
  ],
  breathing: [
    ['wheez*', 'cant talk|cant speak', 3],
    ['gases|vapores|cloro', 'arden pulmones|arde pecho|queman pulmones', 6],
    ['no me entra|no entra|no le entra', 'aire', 2],
    ['no puedo|no podia|no puede', 'agarrar aire|jalar aire|tomar aire', 0],
    ['breath', 'nothing goes in|nothing is going in', 6],
    ['atragantando|atraganto|ahogando|ahogo', 'comida|carne|pan|hueso|dulce|uva', 2],
    ['decir|hablar', 'palabra vez|palabra por palabra', 2],
    ['jadeando|jadea', 'labios|aire', 4],
    ['say|speak|talk', 'one word at time', 1],
    ['ribs|chest', 'sucking in|pulling in|caving in', 1],
    ['hunden|hunde', 'costillas|costilla|pecho', 2],
    ['lungs', 'closing|collapsing|filling', 4],
    ['he|she|baby|they|mom|dad', 'turning purple|turning blue|turned purple|turned blue|going purple|going blue', 1],
    ['respira*', 'dificultad|trabajo', 2],
    ['trouble|hard|struggl*|barely|hardly|cant|difficult*|worse|apenas|casi|cuesta|dificil', 'breath*|respir*', 2],
    ['breathing', 'worse|hard|difficult|trouble', 2],
    ['stop|stopping|struggl*', 'breath', 2],
    ['puedo|puede', 'jalar|aire', 0],
  ],
  stroke: [
    ['suddenly|sudden|all of sudden', 'cant see|cant talk|cant speak|cant walk|lost vision|vision loss|loss of vision|went blind|double vision|vision went double|vision is double', 3],
    ['cant see|cant talk|cant speak|cant walk|cant walk straight|lost vision|went blind|double vision', 'suddenly|all of sudden|out of nowhere', 4],
    ['repente', 'no veo|no puedo ver|no puede ver|no puede caminar|no puedo caminar|veo doble', 3],
    ['no veo|no puedo ver|no puede ver|no puede caminar|no puedo caminar|veo doble', 'repente', 3],
    ['he|she|mom|dad|grandma|grandpa|husband|wife', 'cant lift arm|cant raise arm', 1],
    ['palabras', 'enredadas|enredan|trabadas|traban|arrastradas', 3],
    ['durmio|adormecio|entumecio', 'todo lado|lado derecho|lado izquierdo', 1],
    ['words|speech|talk|talking', 'garbled|jumbled', 4],
    ['no puede|no puedo', 'sonreir parejo|sonreir derecho|sonreir bien|sonreir con', 1],
    ['hablando|habla', 'no tiene sentido|sin sentido', 2],
    ['no puede sostener|no puedo sostener|no puede agarrar|no puedo agarrar', 'repente', 4],
    ['no encuentra|no le salen', 'palabras', 0],
    ['lado de cara|mitad de cara', 'colgando|colgado|colgada|caido|caida', 1],
    ['talking|speaking|speech|words', 'nonsense', 5],
    ['cant hold cup|cant hold fork|cant hold spoon|cant hold pen|cant hold phone|cant hold glass|cant grip', 'all of sudden', 6],
    ['cant find|cant get', 'words|words out|right words', 0],
    ['side of face|half of face', 'hanging|droopy|falling|fallen|sliding', 1],
    ['repente', 'no puede mover|no puedo mover|no puede levantar|no puedo levantar', 2],
    ['no puede', 'levantar brazo izquierdo|levantar brazo derecho|mover brazo izquierdo|mover brazo derecho|mover pierna izquierda|mover pierna derecha', 1],
    ['trabo|traba|enreda|enredo', 'lengua', 1],
    ['he|she|mom|dad|grandma|grandpa|mother|father|husband|wife', 'isnt making sense|isnt making any sense|not making sense|not making any sense', 1],
    ['cant|wont|unable', 'move one arm|move one side|move one leg|lift one arm', 1],
    ['face|smile', 'lopsided|uneven', 2],
    ['smile', 'lopsided|uneven', 1],
    ['side of body|half of body', 'weak|limp|numb', 1],
    ['durmio brazo|durmio pierna|durmio cara|adormecio brazo|adormecio pierna|adormecio cara', 'golpe|repente', 2],
    ['no siente|no siento', 'lado|mitad', 2],
    ['face|mouth|smile|cara|boca', 'droop*|dropped|crooked|drooping|sagging|paraliz*|torcid*|chueca|lado', 2],
    ['paraliz*|cayo|torcio|entumecio|durmio', 'cara|boca', 2],
    ['entumecio|durmio', 'mitad|medio', 1],
    ['speech|words', 'slur*', 2],
    ['words', 'sense', 3],
    ['habla|hablando', 'enredado|arrastrando|raro', 1],
    ['arm|leg|brazo|pierna', 'limp|paraliz*', 2],
    ['mover', 'mitad', 1],
  ],
  'self-harm': [
    ['se esta cortando|se corta', 'brazos|munecas|venas|proposito', 1],
    ['want|wanna|gonna|might', 'kms', 1],
  ],
  'severe-headache': [
    ['head', 'exploded', 2],
    ['headache like', 'out of nowhere', 8],
    ['dolor de cabeza|dolor cabeza', 'martillazo|como rayo', 4],
    ['dolor de cabeza mas fuerte|dolor de cabeza mas intenso', 'que ha tenido|que he tenido|de vida', 1],
    ['most painful', 'headache', 0],
    ['exploto|estallo', 'dolor de cabeza|dolor cabeza', 2],
    ['head pain|headache', 'lightning', 5],
    ['headache', 'out of nowhere', 1],
    ['headache hit|headache struck', 'out of nowhere|like hammer|like truck|like brick|like bricks', 5],
    ['cabeza', 'fuerte de mi vida|fuerte de vida', 1],
    ['worst|peor', 'headache|head|cabeza', 3],
    ['sudden*|repentin*', 'headache|cabeza', 2],
    ['headache', 'sudden', 2],
    ['headache came|headache hit|headache started|headache appeared', 'suddenly', 2],
    ['cabeza', 'repente', 4],
  ],
  'severe-bleeding': [
    ['sangra|sangrando', 'no para|no deja', 6],
    ['pumping|squirting|spraying', 'blood', 0],
    ['bleeding', 'will not stop|wont stop', 4],
    ['sangrando|sangre|sangra', 'empapa venda|empapa vendas|empapa toalla|empapo venda|empapo vendas|empapo toalla|empapo toallas', 3],
    ['blood', 'soaking through towel|soaking through bandage|soaking through bandages|soaked through towel|soaked through bandage|soaked through bandages', 1],
    ['sangra|sangrando|sangre', 'chorros|chorro|borbotones', 2],
    ['no para|no deja', 'sale sangre|salir sangre|salirle sangre|salirme sangre|echar sangre', 2],
    ['wont|cant', 'quit bleeding|stop bleeding', 0],
    ['sliced|slit', 'wrist*|artery', 1],
    ['bleeding', 'is bad|bad', 0],
    ['soaked|soaking', 'towels with blood|towel with blood|bandages with blood|bandage with blood|shirts with blood|shirt with blood', 1],
    ['bleed*', 'badly|heavily|lot|everywhere|uncontroll*|profusely', 2],
    ['blood|sangre', 'everywhere|gushing|spurting|pouring|todos', 2],
    ['stop|detener|parar', 'bleeding|sangrado|sangre|hemorragia', 1],
    ['blood|bleeding', 'wont', 0],
    ['cut|corto', 'artery|arteria', 1],
  ],
  'loss-of-consciousness': [
    ['no contesta|no me contesta', 'no se mueve|no se mueven', 2],
    ['amaneci en piso|desperte en piso|amaneci en suelo|desperte en suelo', 'no se|no recuerdo|no me acuerdo', 2],
    ['perdi sentido|perdio sentido', 'manejaba|manejando|cai|cayo|bano|calle|segundos|minutos', 3],
    ['woke up on floor|woke up on bathroom floor|woke up on kitchen floor|woke up on ground', 'dont know|do not know|dont remember|do not remember', 3],
    ['sacudirse|sacudidas|sacudiendo|temblar', 'flojito|flojita|flojo|floja|no responde|no contesta', 5],
    ['ojos', 'para atras|volteados', 1],
    ['desplomo|desmayado|desmayada', 'silla|piso|suelo|cocina|bano|cama|calle|no contesta', 3],
    ['no puedo despertar|no logro despertar|no podemos despertar', 'mama|papa|madre|padre|esposo|esposa|marido|mujer|hijo|hija|nino|nina|abuelo|abuela|bebe|hermano|hermana|amigo|amiga|novio|novia', 0],
    ['lo|la', 'puedo despertar|logro despertar|podemos despertar', 0],
    ['shaking', 'limp', 6],
    ['slumped', 'wont answer|not answering|wont respond|not responding|wont wake', 6],
    ['temblando|tiembla|sacude|sacudiendo', 'no contesta|no responde|no reacciona', 4],
    ['lost|losing|perdio|perdi', 'consciousness|conciencia|conocimiento', 1],
  ],
  anaphylaxis: [
    ['allergic reaction', 'throat|breath*|lips|tongue|face', 6],
    ['tongue|throat', 'getting bigger|bigger', 1],
    ['throat is tight|throat tight|throat got tight|throat tightened', 'eating|ate|shrimp|nuts|peanut*|sting|stung', 4],
    ['cacahuate*|mani|nueces|nuez|mariscos|camaron*|picadura|abeja|avispa', 'hinchando cara|hincho cara|hinchada cara|hinchar cara', 5],
    ['throat', 'like it is closing|like its closing|like it closing', 2],
    ['peanut*|nuts|shellfish|shrimp|sting|stung', 'face is puffing|face is swelling|face is swollen|face puffed|face swelled|face swelling|face swollen', 4],
    ['lips|tongue', 'huge|ballooned', 1],
    ['tongue|throat|lips', 'itchy and swelling|itchy and swollen|tight and swelling|tight and swollen', 2],
    ['pico|picaron|picadura', 'hincho cara|hincho lengua|hincho boca|hincho garganta|hinchada cara|hinchada lengua|hinchada boca|hinchada garganta', 6],
    ['lips|tongue|labios|lengua', 'swell*|swollen|hinch*', 3],
    ['swell*|swollen|hinch*', 'lips|tongue|labios|lengua', 2],
    ['lips|tongue', 'puff*', 2],
    ['stung', 'swell*|swollen', 5],
  ],
  'blood-cough-vomit': [
    ['vomit*|puke', 'blood in it|has blood|with blood', 5],
    ['devolvio|devolvi|arrojo|arroje', 'sangre', 2],
    ['saca|saco|sale', 'sangre cuando tose|sangre al toser|sangre cuando toso', 0],
    ['threw|vomit*', 'bloody', 3],
    ['cough*|vomit*|throw*|threw|spit*|puk*|tos*|escup*|echo', 'blood|sangre', 3],
    ['blood|sangre', 'cough*|vomit*|threw|toser|tos', 2],
  ],
  'major-injury': [
    ['fell|fall|crash|accident', 'cant feel legs|cant move legs|cant feel arms|cant move arms|cant move neck|cant feel anything', 6],
    ['hit|banged', 'confused|passed|vomiting', 5],
    ['bone', 'sticking|poking', 1],
  ],
  'poisoning-overdose': [
    ['swallow*|ate|trago', 'battery|batteries|magnet|magnets|pila|pilas|bateria|iman|imanes', 3],
    ['took|taken', 'pills twice|medicine twice|medication twice|meds twice|dose twice', 3],
    ['accidentally', 'medicine|medication|meds|pills|dose', 4],
    ['tomo|tome|bebio|bebi|trago|trague', 'anticongelante|aguarras|thinner|gasolina|veneno|insecticida', 1],
    ['mezclo pastillas|mezcle pastillas|mezclo medicinas|mezcle medicinas', 'alcohol', 2],
    ['trago|tomo', 'varias pastillas|muchas pastillas|pastillas de mas|varias medicinas|medicinas de otro', 1],
    ['got into', 'medicine cabinet|pills|medicine|medications|cleaning supplies|bleach', 1],
    ['bebio|bebi|trago|trague', 'liquido para limpiar|liquido de limpiar|liquido de limpieza|producto de limpieza', 1],
    ['metio|meti|tomo|consumio', 'demasiada droga|mucha droga|demasiadas drogas|muchas drogas', 1],
    ['too much|too many', 'oxy*|insulin|percocet|vicodin|xanax|sleeping pills', 0],
    ['bleach', 'ammonia', 2],
    ['all', 'pills at once', 2],
    ['drank|swallowed', 'hand sanitizer|rubbing alcohol|lighter fluid|nail polish remover', 1],
    ['drank|swallow*|ate|into', 'rat poison|mouse poison|weed poison|bug poison', 1],
    ['took|taken|tomo|tome', '# pills|# tylenol|# advil|# ibuprofen|# aspirin|# xanax|# pastillas', 1],
    ['odd|od|oded', 'xanax|pills|heroin|fentanyl|oxy*|opioid*', 1],
    ['is|im', 'oding', 0],
    ['drank|drink*|swallow*|ate|bebio|tomo|trago', 'poison*|bleach|cleaner|cleaning|detergent|antifreeze|gasoline|veneno|cloro', 2],
    ['bunch|handful|bottle|bottles|too|frasco|monton|demasiad*', 'pills|medicine|medication|meds|tylenol|advil|ibuprofen|aspirin|pastillas|medicina|medicinas|medicamento', 2],
    ['ate|comio', 'pills|medicine|pastillas|medicinas', 2],
  ],
};
const PAIRS_FR = {
  'self-harm': [
    ['voudrait|voudrais|aimerait|aimerais', 'etre mort|etre morte', 0],
    ['manquera|manquerai', 'personne', 1],
    ['se coupe|se taillade|me coupe', 'bras|veines|poignets', 1],
  ],
  'stiff-neck': [
    ['peut pas|narrive pas|arrive pas', 'menton', 2],
    ['crie|pleure|hurle', 'plie cou|bouge cou|tourne cou|plie nuque|bouge nuque', 4],
  ],
  'chest-pain': [
    ['pale', 'tient poitrine', 3],
    ['frotte poitrine|tient poitrine|frotte thorax', 'transpire|sueur|sueurs|pale', 5],
    ['lance|elance|mal|douleur*|pression', 'poitrine|thorax', 2],
    ['douleur*|pression|serr*|brulure*|oppress*|tient|ecras*', 'poitrine', 3],
    ['poitrine', 'serr*|mal|brule|douloureuse', 2],
  ],
  breathing: [
    ['respire', 'cotes', 4],
    ['cotes', 'creusent|creuse', 1],
    ['halete|haletant|haletante', 'levres|air|souffle', 4],
    ['mal|difficulte*|peine', 'respir*|souffle', 2],
    ['respir*', 'mal|difficile|difficilement|bruyamment', 2],
  ],
  stroke: [
    ['narrive pas|narrive plus|arrive pas|peut pas|peut plus', 'sourire', 1],
    ['parle|paroles', 'na aucun sens|na pas de sens|nont aucun sens', 3],
    ['tenir verre|tenir fourchette|tenir cuillere|tenir stylo|tenir tasse', 'tout coup|tout dun coup|soudain|soudainement', 2],
    ['trouve plus|trouve pas', 'mots', 0],
    ['mots', 'pas de sens|aucun sens', 3],
    ['visage|bouche', 'tombe*|travers|tordu*|paralys*', 3],
    ['bras|jambe|corps', 'paralys*|mou|molle', 1],
    ['parle', 'ivre|bizarrement', 4],
  ],
  'severe-headache': [
    ['tete', 'dun seul coup', 5],
    ['crane', 'dun coup|dun seul coup|soudain*|brutal*', 3],
    ['tete', 'dun coup|soudain*|brutal*', 5],
  ],
  'severe-bleeding': [
    ['coupure|plaie|sang', 'traverse tous pansements|traverse pansement|traverse serviette|traverse bandage', 3],
    ['sang', 'partout', 1],
    ['saign*', 'beaucoup|enormement|partout|abondamment', 1],
  ],
  'loss-of-consciousness': [
    ['narrive pas|narrive plus|narrivons pas|arrive pas|arrive plus', 'reveiller mere|reveiller pere|reveiller mari|reveiller femme|reveiller fils|reveiller fille|reveiller maman|reveiller papa|reveiller mamie|reveiller papi|reveiller bebe|reveiller frere|reveiller soeur|reveiller ami|reveiller amie', 1],
    ['ecroule|ecroulee|effondre|effondree', 'cuisine|sol|chaise|rue|salon|douche|escalier|par terre', 2],
    ['trembler|tremble|secousses', 'mou|molle|repond plus|repond pas', 6],
    ['yeux', 'revulses|retournes|revulsent', 2],
    ['mamie|papi|maman|papa|il|elle|mari|femme|fils|fille|pere|mere', 'reagit peine|reagit plus|reagit pas', 1],
    ['perdu|perd', 'conscience|connaissance', 0],
    ['reveille', 'plus|pas', 0],
  ],
  anaphylaxis: [
    ['cacahuete*|arachide*|noix|noisettes|crevettes|guepe|abeille|piqure', 'visage gonfle|visage enfle|visage est gonfle|visage est enfle|visage qui gonfle', 4],
    ['pique|piquee|piqure', 'je gonfle|visage gonfle|gonfle de partout', 5],
    ['gorge', 'se serre|se ferme', 1],
    ['levres|langue', 'gonfl*', 4],
    ['gorge', 'gonfler', 4],
  ],
  'blood-cough-vomit': [
    ['vomi|vomit|vomis', 'sang', 4],
    ['crach*|touss*|vomi*', 'sang', 3],
    ['sang', 'tousse*|vomi*', 2],
  ],
  'major-injury': [
    ['tombe|tombee|chute|accident', 'sens plus jambes|sent plus jambes|sens plus bras|sent plus bras|peux plus bouger|peut plus bouger', 6],
    ['coup|cogne|cognee|choc', 'tete vomit|tete vomi|tete confus|tete confuse|tete evanoui|tete evanouie', 2],
  ],
  'poisoning-overdose': [
    ['pris|avale', 'toute boite|tout flacon|tout tube|toute plaquette', 1],
    ['pris', '# dolipranes|# doliprane|# cachets|# comprimes|# pilules|# medicaments', 1],
    ['mange|avale', 'des pilules|des cachets|des medicaments|des comprimes', 0],
    ['tous|toutes', 'cachets dun coup|medicaments dun coup|comprimes dun coup|pilules dun coup', 1],
    ['avale|bu', 'eau de javel|leau de javel', 1],
    ['bu|avale|avaler|boit', 'poison|javel|detergent|menager|essence|antigel|lessive', 2],
    ['trop|boite|plein', 'medicaments|comprimes|cachets|somniferes|pilules', 2],
  ],
};
// "Chest cold" and "blood pressure" are not the chest or blood meant above.
const NOT_MEANT = /\b(?:chest (?:cold|congestion|cough|infection|acne|hair|muscles?|x ?ray)|bad breath|breath mints?|(?:gave|giving|donated|donating) blood|blood (?:test|pressure|sugar|type|work|thinners?)|presion arterial|prise de sang|bilan de sang|don de sang|me reveille (?:plus|pas)|respir[a-z]* par nez)\b/g;

// Common misspellings of the words above. Only list spellings that are not
// real words in English or Spanish.
const MISSPELLINGS = {
  trouble: ['troble', 'truble', 'touble', 'troubel'],
  difficulty: ['dificulty', 'diffculty', 'difficulity', 'difficutly'],
  breathing: ['breathin', 'brething', 'breating', 'breathign', 'breething'],
  breathe: ['brethe', 'breethe', 'braethe', 'beathe'],
  chest: ['cheast', 'chset', 'chesst'],
  pressure: ['presure', 'pressue', 'preasure'],
  bleeding: ['bleding', 'bleedin', 'bleeeding'],
  suicidal: ['sucidal', 'suicidle', 'suacidal', 'sucidial', 'suisidal'],
  suicide: ['sucide', 'suiside'],
  seizure: ['siezure', 'seizeure', 'seisure', 'seizur', 'ceizure'],
  unconscious: ['unconcious', 'unconsious', 'uncoscious'],
  swollen: ['swolen', 'swollin'],
  swelling: ['sweling', 'swellin'],
  throat: ['thoat', 'troat'],
  tongue: ['tounge', 'toungue'],
  'chest pain': ['chestpain', 'chestpains'],
  'heart attack': ['heartattack'],
};
// Slips of the finger in the most telling words are worked out instead of
// listed: two letters swapped ("chset"), or one left out of a longer word
// ("brething"). The first letter must be right.
const KEY_WORDS = 'pain chest heart attack breathe breath breathing pressure throat closing swelling swollen '
  + 'tongue bleeding blood stroke slurred unconscious fainted seizure suicide suicidal poison poisoned overdose '
  + 'pills choking headache coughing vomiting myself stiff dolor pecho respirar sangre sangrando desmayo '
  + 'suicidarme matarme garganta hinchada pastillas cabeza veneno convulsiones '
  + 'poitrine douleur respirer saigne gorge gonfle gonflee langue levres suicider conscience avale medicaments etouffe evanoui paralyse';
// Slips that are words of their own, in English, Spanish or French.
const REAL_WORDS = new Set((
  'coking convulsions cosing fained garanta hincada matare overdoes patillas pison poson sangrado sanger selling stoke suicidare '
  + 'etoffe gonfle lange leres levers leves saine signe'
).split(' '));

function slips(word) {
  const found = [];
  for (let i = 1; i < word.length - 1; i += 1) {
    found.push(word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2));
    if (word.length > 5) found.push(word.slice(0, i) + word.slice(i + 1));
  }
  return found.filter((slip) => slip !== word && !REAL_WORDS.has(slip));
}

const SPELLING = new Map([
  ...KEY_WORDS.split(' ').flatMap((word) => slips(word).map((slip) => [slip, word])),
  ...Object.entries(MISSPELLINGS).flatMap(([word, wrong]) => wrong.map((w) => [w, word])),
]);

function normalize(text) {
  return String(text ?? '')
    .replace(/['\u2018\u2019\u02bc\u00b4\u2032\uff07`]/g, '') // iPhones type a curly apostrophe
    .replace(/[\u00ad\u200b-\u200d\u2060\ufeff]/g, '') // invisible characters
    .replace(/œ/gi, 'oe') // "cœur"
    .normalize('NFKD') // also turns full-width letters into plain ones
    .replace(/[\u0300-\u036f]/g, '') // accents
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(can|couldn|won) t\b/g, '$1t') // "can t breathe"
    .replace(/\bcan ?not\b/g, 'cant') // "cannot breathe", "will not stop"
    .replace(/\bcould not\b/g, 'couldnt')
    .replace(/\bwill not\b/g, 'wont')
    .replace(/\b(do|does|did) not\b/g, '$1nt')
    .replace(/\b(he|she)s\b/g, '$1 is')
    .replace(/\bmy self\b/g, 'myself')
    .replace(/\bhead ache/g, 'headache')
    .replace(/\bto (many|much)\b/g, 'too $1')
    .trim()
    .split(' ')
    .map((word) => SPELLING.get(word) ?? word)
    .join(' ');
}

// People write about someone else ("pain in his chest"), skip small words
// ("pain in chest") or add some ("can't even breathe"). Both sides are compared
// without these words.
const OWNERS = 'my|your|his|her|their|our|mi|mis|tu|tus|su|sus|mon|ma|mes|ton|ta|tes|son|sa|ses|votre|vos|leur|leurs'
  + '|(?:mom|mother|dad|father|husband|wife|son|daughter|baby|brother|sister|grandma|grandpa|friend)s';
const FILLERS = 'even|really|very|so|just|getting|vraiment|tres';
const OWNER = new RegExp(`\\b(?:(?:${OWNERS}) )+`, 'g');
const FILLER = new RegExp(`\\b(?:(?:${FILLERS}) )+`, 'g');
const SMALL_WORDS = new RegExp(`\\b(?:(?:${OWNERS}|${FILLERS}|the|a|an|el|la|los|las|un|una|le|les|une) )+`, 'g');

function simplify(id, text) {
  // Self-harm phrases keep "my" and "the", because "in the end, life goes on"
  // is not "end my life".
  const simple = id === 'self-harm'
    ? text.replace(FILLER, '').replace(OWNER, 'my ')
    : text.replace(SMALL_WORDS, '').replace(/\bfeels\b/g, 'is');
  return ` ${simple.replace(/\bcouldnt\b/g, 'cant')}`;
}

function wordPattern(words) {
  return `(?:${words.replaceAll('*', '[a-z]*').replaceAll('#', '[1-9][0-9]+')})`;
}

const COMPILED = RULES.map((rule) => ({
  rule,
  pairs: [...(PAIRS[rule.id] ?? []), ...(PAIRS_FR[rule.id] ?? [])].map(([first, second, gap]) => (
    new RegExp(` (${wordPattern(first)})(?: [a-z0-9]+){0,${gap}} (${wordPattern(second)})(?= |$)`))),
  phrases: [...rule.phrases.en, ...rule.phrases.es, ...rule.phrases.fr].map(normalize)
    .map((phrase) => ({ phrase, simple: simplify(rule.id, phrase) })),
}));

/**
 * Screens a text in English, Spanish and French at once.
 * `lang` sets only the language of the messages.
 */
function checkEmergency(text, { lang = 'en' } = {}) {
  let input = normalize(text);
  // "chessst" is read as both "chesst" and "chest".
  const stretched = /([a-z])\1{2,}/g;
  if (stretched.test(input)) {
    input = [input, normalize(input.replace(stretched, '$1$1')), normalize(input.replace(stretched, '$1'))].join(' | ');
  }
  const matches = [];
  for (const { rule, phrases, pairs } of COMPILED) {
    const simple = simplify(rule.id, input);
    const found = phrases.find((p) => input.includes(p.phrase) || simple.includes(p.simple));
    const near = !found && simple.replace(NOT_MEANT, '|').match(new RegExp(pairs.map((p) => p.source).join('|') || '$^'));
    if (found || near) {
      const phrase = found ? found.phrase : near[0].trim();
      matches.push({ id: rule.id, phrase, message: rule.message[lang] ?? rule.message.en });
    }
  }
  return { emergency: matches.length > 0, matches };
}
// </emergency-red-flags>

const RULE_IDS = RULES.map((rule) => rule.id);

export { checkEmergency, RULE_IDS };
