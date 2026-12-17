export interface FallbackSentence {
  original: string;
  translation: string;
  context: string;
  vocabulary: {
    word: string;
    translation: string;
    pos: string;
    gender?: "der" | "die" | "das" | "plural";
    plural?: string;
  }[];
}

export const FALLBACK_SENTENCES: Record<"de" | "en", Record<string, FallbackSentence[]>> = {
  de: {
    A1: [
      {
        original: "Entschuldigung, wo ist der Bahnhof?",
        translation: "Excuse me, where is the train station?",
        context: "Asking for directions in a new city",
        vocabulary: [
          { word: "Entschuldigung", translation: "excuse me", pos: "phrase" },
          { word: "wo", translation: "where", pos: "adverb" },
          { word: "Bahnhof", translation: "train station", pos: "noun", gender: "der", plural: "die Bahnhöfe" }
        ]
      },
      {
        original: "Ich möchte ein kaltes Wasser trinken, bitte.",
        translation: "I would like to drink a cold water, please.",
        context: "Ordering drinks at a restaurant",
        vocabulary: [
          { word: "möchte", translation: "would like", pos: "verb" },
          { word: "kaltes", translation: "cold", pos: "adjective" },
          { word: "Wasser", translation: "water", pos: "noun", gender: "das", plural: "— (uncountable)" }
        ]
      },
      {
        original: "Wie heißt du und woher kommst du?",
        translation: "What is your name and where do you come from?",
        context: "Getting to know someone / introducing yourself",
        vocabulary: [
          { word: "Wie", translation: "how / what", pos: "adverb" },
          { word: "heißt", translation: "is called", pos: "verb" },
          { word: "woher", translation: "where from", pos: "adverb" }
        ]
      },
      {
        original: "Das Buch ist sehr interessant und billig.",
        translation: "The book is very interesting and cheap.",
        context: "Shopping or discussing items",
        vocabulary: [
          { word: "Buch", translation: "book", pos: "noun", gender: "das", plural: "die Bücher" },
          { word: "interessant", translation: "interesting", pos: "adjective" },
          { word: "billig", translation: "cheap", pos: "adjective" }
        ]
      },
      {
        original: "Mein Bruder lernt heute Deutsch zu Hause.",
        translation: "My brother is learning German at home today.",
        context: "Talking about family daily routines",
        vocabulary: [
          { word: "Bruder", translation: "brother", pos: "noun", gender: "der", plural: "die Brüder" },
          { word: "heute", translation: "today", pos: "adverb" },
          { word: "zu Hause", translation: "at home", pos: "phrase" }
        ]
      }
    ],
    A2: [
      {
        original: "Gestern habe ich meine Großeltern auf dem Land besucht.",
        translation: "Yesterday, I visited my grandparents in the countryside.",
        context: "Talking about past weekend activities",
        vocabulary: [
          { word: "Gestern", translation: "yesterday", pos: "adverb" },
          { word: "Großeltern", translation: "grandparents", pos: "noun", gender: "plural", plural: "die Großeltern" },
          { word: "auf dem Land", translation: "in the countryside", pos: "phrase" }
        ]
      },
      {
        original: "Wir müssen im Supermarkt frisches Obst und Gemüse kaufen.",
        translation: "We have to buy fresh fruit and vegetables in the supermarket.",
        context: "Planning grocery shopping",
        vocabulary: [
          { word: "müssen", translation: "must / have to", pos: "verb" },
          { word: "Obst", translation: "fruit", pos: "noun", gender: "das", plural: "— (uncountable)" },
          { word: "Gemüse", translation: "vegetables", pos: "noun", gender: "das", plural: "die Gemüse" }
        ]
      },
      {
        original: "Ich kann heute leider nicht kommen, weil ich krank bin.",
        translation: "Unfortunately, I cannot come today because I am sick.",
        context: "Apologizing for absence / sickness",
        vocabulary: [
          { word: "leider", translation: "unfortunately", pos: "adverb" },
          { word: "weil", translation: "because", pos: "conjunction" },
          { word: "krank", translation: "sick", pos: "adjective" }
        ]
      },
      {
        original: "Der Mantel gefällt mir gut, aber er ist zu teuer.",
        translation: "I like the coat, but it is too expensive.",
        context: "Shopping for clothes",
        vocabulary: [
          { word: "Mantel", translation: "coat", pos: "noun", gender: "der", plural: "die Mäntel" },
          { word: "gefällt mir", translation: "pleases me / I like", pos: "phrase" },
          { word: "teuer", translation: "expensive", pos: "adjective" }
        ]
      }
    ],
    B1: [
      {
        original: "Wenn ich genug Geld gespart habe, möchte ich eine Weltreise machen.",
        translation: "When I have saved enough money, I would like to travel the world.",
        context: "Discussing long-term goals and dreams",
        vocabulary: [
          { word: "genug", translation: "enough", pos: "adverb" },
          { word: "gespart", translation: "saved", pos: "verb" },
          { word: "Weltreise", translation: "world trip", pos: "noun", gender: "die", plural: "die Weltreisen" }
        ]
      },
      {
        original: "Umweltschutz ist heutzutage ein wichtiges Thema in unserer Gesellschaft.",
        translation: "Environmental protection is an important topic in our society nowadays.",
        context: "Discussing current social issues",
        vocabulary: [
          { word: "Umweltschutz", translation: "environmental protection", pos: "noun", gender: "der", plural: "— (singular)" },
          { word: "heutzutage", translation: "nowadays", pos: "adverb" },
          { word: "Gesellschaft", translation: "society", pos: "noun", gender: "die", plural: "die Gesellschaften" }
        ]
      },
      {
        original: "Es wäre besser, wenn wir uns morgen am Bahnhof treffen würden.",
        translation: "It would be better if we met at the train station tomorrow.",
        context: "Making plans and suggestions with friends",
        vocabulary: [
          { word: "Es wäre", translation: "it would be", pos: "phrase" },
          { word: "treffen", translation: "to meet", pos: "verb" },
          { word: "würden", translation: "would", pos: "verb" }
        ]
      }
    ],
    B2: [
      {
        original: "Ich bin fest davon überzeugt, dass lebenslanges Lernen für den Erfolg unerlässlich ist.",
        translation: "I am firmly convinced that lifelong learning is essential for success.",
        context: "Expressing professional opinions in discussions",
        vocabulary: [
          { word: "überzeugt", translation: "convinced", pos: "adjective" },
          { word: "lebenslanges Lernen", translation: "lifelong learning", pos: "noun", gender: "das", plural: "— (uncountable)" },
          { word: "unerlässlich", translation: "essential", pos: "adjective" }
        ]
      },
      {
        original: "Wir sollten die Angelegenheit gründlich untersuchen, um Missverständnisse zu vermeiden.",
        translation: "We should examine the matter thoroughly in order to avoid misunderstandings.",
        context: "Business meeting negotiations",
        vocabulary: [
          { word: "Angelegenheit", translation: "matter / affair", pos: "noun", gender: "die", plural: "die Angelegenheiten" },
          { word: "gründlich", translation: "thoroughly", pos: "adverb" },
          { word: "Missverständnisse", translation: "misunderstandings", pos: "noun", gender: "plural", plural: "die Missverständnisse" }
        ]
      },
      {
        original: "Obwohl das Projekt riskant ist, verspricht es langfristig große Vorteile.",
        translation: "Although the project is risky, it promises great long-term advantages.",
        context: "Analyzing a business opportunity",
        vocabulary: [
          { word: "Obwohl", translation: "although", pos: "conjunction" },
          { word: "langfristig", translation: "long-term", pos: "adjective" },
          { word: "Vorteile", translation: "advantages", pos: "noun", gender: "plural", plural: "die Vorteile" }
        ]
      }
    ],
    C1: [
      {
        original: "Es gilt abzuwägen, inwiefern künstliche Intelligenz den Arbeitsmarkt nachhaltig verändern wird.",
        translation: "It is necessary to weigh up to what extent artificial intelligence will permanently alter the job market.",
        context: "Academic debate on technological advancements",
        vocabulary: [
          { word: "abzuwägen", translation: "to weigh up / balance", pos: "verb" },
          { word: "inwiefern", translation: "to what extent", pos: "conjunction" },
          { word: "nachhaltig", translation: "permanently / sustainably", pos: "adverb" }
        ]
      },
      {
        original: "Der unaufhaltsame technologische Wandel erfordert eine kontinuierliche Anpassung unserer Kompetenzen.",
        translation: "The unstoppable technological change requires a continuous adaptation of our skills.",
        context: "Corporate strategy discussion",
        vocabulary: [
          { word: "unaufhaltsame", translation: "unstoppable", pos: "adjective" },
          { word: "Wandel", translation: "change / transformation", pos: "noun", gender: "der", plural: "— (singular)" },
          { word: "Anpassung", translation: "adaptation", pos: "noun", gender: "die", plural: "die Anpassungen" }
        ]
      }
    ],
    C2: [
      {
        original: "Die differenzierte Argumentation des Autors entbehrt jeglicher wissenschaftlichen Grundlage.",
        translation: "The author's nuanced argument lacks any scientific foundation.",
        context: "Critical academic book review",
        vocabulary: [
          { word: "differenzierte", translation: "nuanced / sophisticated", pos: "adjective" },
          { word: "entbehrt", translation: "lacks / is devoid of", pos: "verb" },
          { word: "Grundlage", translation: "foundation / basis", pos: "noun", gender: "die", plural: "die Grundlagen" }
        ]
      },
      {
        original: "Es ist unbestritten, dass das Kunstwerk eine subtile Kritik an den zeitgenössischen gesellschaftlichen Missständen darstellt.",
        translation: "It is undisputed that the artwork represents a subtle critique of contemporary social grievances.",
        context: "High-level art critique and philosophical analysis",
        vocabulary: [
          { word: "unbestritten", translation: "undisputed", pos: "adjective" },
          { word: "subtile", translation: "subtle", pos: "adjective" },
          { word: "Missständen", translation: "grievances / anomalies", pos: "noun", gender: "plural", plural: "die Missstände" }
        ]
      }
    ]
  },
  en: {
    A1: [
      {
        original: "Hello, my name is John and I live in Berlin.",
        translation: "Hallo, mein Name ist John und ich wohne in Berlin.",
        context: "Introducing yourself to new acquaintances",
        vocabulary: [
          { word: "name", translation: "Name", pos: "noun" },
          { word: "live", translation: "wohnen", pos: "verb" },
          { word: "in", translation: "in", pos: "preposition" }
        ]
      },
      {
        original: "Where is the nearest supermarket, please?",
        translation: "Wo ist bitte der nächste Supermarkt?",
        context: "Asking for help in a local neighborhood",
        vocabulary: [
          { word: "nearest", translation: "nächste", pos: "adjective" },
          { word: "supermarket", translation: "Supermarkt", pos: "noun" },
          { word: "please", translation: "bitte", pos: "phrase" }
        ]
      },
      {
        original: "I would like to order a warm tea.",
        translation: "Ich möchte einen warmen Tee bestellen.",
        context: "Ordering hot beverages at a café",
        vocabulary: [
          { word: "would like", translation: "möchte", pos: "phrase" },
          { word: "order", translation: "bestellen", pos: "verb" },
          { word: "warm", translation: "warm", pos: "adjective" }
        ]
      }
    ],
    A2: [
      {
        original: "Yesterday we watched an interesting movie at the cinema.",
        translation: "Gestern haben wir einen interessanten Film im Kino angeschaut.",
        context: "Sharing leisure activities in the past tense",
        vocabulary: [
          { word: "yesterday", translation: "gestern", pos: "adverb" },
          { word: "watched", translation: "angeschaut", pos: "verb" },
          { word: "cinema", translation: "Kino", pos: "noun" }
        ]
      },
      {
        original: "Can you help me carry these heavy bags, please?",
        translation: "Kannst du mir bitte helfen, diese schweren Taschen zu tragen?",
        context: "Asking for assistance with physical items",
        vocabulary: [
          { word: "help", translation: "helfen", pos: "verb" },
          { word: "carry", translation: "tragen", pos: "verb" },
          { word: "heavy", translation: "schwer", pos: "adjective" }
        ]
      }
    ],
    B1: [
      {
        original: "I plan to improve my language skills by practicing every single day.",
        translation: "Ich plane meine Sprachkenntnisse zu verbessern, indem ich jeden Tag übe.",
        context: "Formulating self-improvement strategies",
        vocabulary: [
          { word: "improve", translation: "verbessern", pos: "verb" },
          { word: "skills", translation: "Kenntnisse / Fähigkeiten", pos: "noun" },
          { word: "practicing", translation: "üben", pos: "verb" }
        ]
      },
      {
        original: "If it rains tomorrow, we will have to cancel our outdoor picnic.",
        translation: "Wenn es morgen regnet, müssen wir unser Picknick im Freien absagen.",
        context: "Discussing hypothetical weather situations",
        vocabulary: [
          { word: "rains", translation: "regnet", pos: "verb" },
          { word: "cancel", translation: "absagen", pos: "verb" },
          { word: "outdoor", translation: "im Freien", pos: "adjective" }
        ]
      }
    ],
    B2: [
      {
        original: "Despite the high costs, investing in renewable energy is absolutely crucial.",
        translation: "Trotz der hohen Kosten ist die Investition in erneuerbare Energien absolut entscheidend.",
        context: "Debating eco-policy and sustainable growth",
        vocabulary: [
          { word: "Despite", translation: "trotz", pos: "preposition" },
          { word: "renewable", translation: "erneuerbar", pos: "adjective" },
          { word: "crucial", translation: "entscheidend", pos: "adjective" }
        ]
      },
      {
        original: "He has a tendency to exaggerate his achievements when talking to recruiters.",
        translation: "Er neigt dazu, seine Leistungen zu übertreiben, wenn er mit Personalvermittlern spricht.",
        context: "Describing job interview behavior",
        vocabulary: [
          { word: "tendency", translation: "Tendenz / Neigung", pos: "noun" },
          { word: "exaggerate", translation: "übertreiben", pos: "verb" },
          { word: "achievements", translation: "Leistungen / Erfolge", pos: "noun" }
        ]
      }
    ],
    C1: [
      {
        original: "The speaker eloquently addressed the underlying problems of systemic inflation.",
        translation: "Der Redner sprach eloquent die zugrundeliegenden Probleme der systemischen Inflation an.",
        context: "Reporting on an economic summit presentation",
        vocabulary: [
          { word: "eloquently", translation: "eloquent / wortgewandt", pos: "adverb" },
          { word: "addressed", translation: "angesprochen", pos: "verb" },
          { word: "underlying", translation: "zugrundeliegend", pos: "adjective" }
        ]
      }
    ],
    C2: [
      {
        original: "Her artistic masterpieces represent a profound exploration of human ephemeral existence.",
        translation: "Ihre künstlerischen Meisterwerke stellen eine tiefgründige Erforschung der vergänglichen menschlichen Existenz dar.",
        context: "Reviewing an avant-garde gallery exhibition",
        vocabulary: [
          { word: "profound", translation: "tiefgründig", pos: "adjective" },
          { word: "exploration", translation: "Erforschung", pos: "noun" },
          { word: "ephemeral", translation: "vergänglich", pos: "adjective" }
        ]
      }
    ]
  }
};
