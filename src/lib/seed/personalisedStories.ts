/**
 * One-time content update: rewrites course stories so they speak to the learner by name ({{name}}) and,
 * where it fits, about their own class ({{class}}). Applied once to the stored catalog. A field is only
 * replaced if it still holds its original text, so admin edits are never overwritten.
 */
export type ContentEdit = { course: string; block: string; title?: [from: string, to: string]; body?: [from: string, to: string] };

export const PERSONALISED_STORIES: ContentEdit[] = [
  {
    "course": "introduction-to-ai-for-class-teachers",
    "block": "how-chatbots-work-4",
    "body": [
      "Mrs. Kapoor asked an AI for a short history of the Indian Constitution. The text was excellent — but it gave the wrong year for one event. She caught it because she checked one fact against the NCERT textbook. Now she always does a quick “fact check” before printing.",
      "{{name}}, you ask an AI for a short history of the Indian Constitution for your {{class}}. The text is excellent — but it gives the wrong year for one event. You catch it because you check one fact against the NCERT textbook. From now on, you do a quick “fact check” before printing anything."
    ]
  },
  {
    "course": "introduction-to-ai-for-class-teachers",
    "block": "every-learner-4",
    "body": [
      "Mr. Iyer’s Class 8 had students reading at very different levels. He asked AI to rewrite a passage on the Mughal Empire at three levels. Everyone learned the same key facts, then discussed together — and quieter students joined in because they understood the text.",
      "{{name}}, your {{class}} has students reading at very different levels. You ask AI to rewrite a passage on the Mughal Empire at three levels. Everyone learns the same key facts, then discusses together — and quieter students join in because they understand the text."
    ]
  },
  {
    "course": "introduction-to-ai-for-class-teachers",
    "block": "students-and-ai-2",
    "body": [
      "Riya’s essay was far more polished than her usual work. Instead of accusing her, Ms. Fernandes asked Riya to explain her main argument and how she wrote it. Riya admitted she’d used AI for most of it. Together they agreed she would rewrite one section in her own words — and Riya learned more than a punishment would have taught.",
      "Riya’s essay is far more polished than her usual work. Instead of accusing her, you — {{name}} — ask Riya to explain her main argument and how she wrote it. Riya admits she used AI for most of it. Together you agree she will rewrite one section in her own words — and Riya learns more than a punishment would have taught."
    ]
  },
  {
    "course": "joyful-classroom-playgroup-to-class-5",
    "block": "play-is-work-1",
    "body": [
      "You announce it’s time to learn shapes. Three children run to the block corner, two are playing with plastic animals, and nobody wants to sit on the carpet.",
      "{{name}}, you announce it’s time to learn shapes. Three children run to the block corner, two are playing with plastic animals, and nobody wants to sit on the carpet."
    ]
  },
  {
    "course": "joyful-classroom-playgroup-to-class-5",
    "block": "phonics-1",
    "body": [
      "You are teaching the sound /m/, but children keep saying the letter name “em”, and half the class is bored after 3 minutes of repeating after you.",
      "{{name}}, you are teaching the sound /m/, but children keep saying the letter name “em”, and half the class is bored after 3 minutes of repeating after you."
    ]
  },
  {
    "course": "joyful-classroom-playgroup-to-class-5",
    "block": "storytelling-1",
    "body": [
      "Your class is obsessed with muddy trucks, but your library only has fairy tales and animal books. Children are losing interest during story time.",
      "{{name}}, your class is obsessed with muddy trucks, but your library only has fairy tales and animal books. Children are losing interest during story time."
    ]
  },
  {
    "course": "joyful-classroom-playgroup-to-class-5",
    "block": "cpa-1",
    "body": [
      "Children can recite 1 to 10 like a song, but when you hand them 4 crayons, they count to 7 — they don’t yet understand that each number is one real object.",
      "{{name}}, the children in your class can recite 1 to 10 like a song, but when you hand them 4 crayons, they count to 7 — they don’t yet understand that each number is one real object."
    ]
  },
  {
    "course": "joyful-classroom-playgroup-to-class-5",
    "block": "big-emotions-1",
    "body": [
      "Two children are screaming and crying over a single red fire engine. One starts throwing blocks, and circle time is completely derailed.",
      "{{name}}, two children in your class are screaming and crying over a single red fire engine. One starts throwing blocks, and circle time is completely derailed."
    ]
  },
  {
    "course": "joyful-classroom-playgroup-to-class-5",
    "block": "differentiation-1",
    "body": [
      "You planned a scissor-cutting craft. Three children cut easily, four cannot hold scissors yet, and one child with high sensory sensitivity cries when their fingers touch sticky glue.",
      "{{name}}, you planned a scissor-cutting craft. Three children cut easily, four cannot hold scissors yet, and one child with high sensory sensitivity cries when their fingers touch sticky glue."
    ]
  },
  {
    "course": "joyful-classroom-playgroup-to-class-5",
    "block": "ai-safe-start-1",
    "body": [
      "A teacher wants to use AI to save time but worries: “Will this replace me? Will it leak my students’ names? How do I even open it?”",
      "{{name}}, you want to use AI to save time, but you worry: “Will this replace me? Will it leak my students’ names? How do I even open it?”"
    ]
  },
  {
    "course": "joyful-classroom-playgroup-to-class-5",
    "block": "lesson-machine-1",
    "body": [
      "You need a complete, exciting 5-day theme on “Under the Sea” for tomorrow morning, but you are exhausted and have no ideas.",
      "{{name}}, you need a complete, exciting 5-day theme on “Under the Sea” for tomorrow morning, but you are exhausted and have no ideas."
    ]
  },
  {
    "course": "joyful-classroom-playgroup-to-class-5",
    "block": "parents-1",
    "body": [
      "Little Kabir bit a classmate during free play. You need to write to Kabir’s parents without making them defensive, and a reassuring note to the other child’s parents without causing panic.",
      "Little Kabir bit a classmate during free play. {{name}}, you need to write to Kabir’s parents without making them defensive, and a reassuring note to the other child’s parents without causing panic."
    ]
  },
  {
    "course": "joyful-classroom-playgroup-to-class-5",
    "block": "one-hour-sunday-1",
    "body": [
      "Every Sunday evening you spend 4 hours cutting flashcards, searching for activities and feeling overwhelmed. You want your weekends back.",
      "{{name}}, every Sunday evening you spend 4 hours cutting flashcards, searching for activities and feeling overwhelmed. You want your weekends back."
    ]
  },
  {
    "course": "empowering-indian-science-educators",
    "block": "genai-for-science-3",
    "body": [
      "Mr. Iyer asked AI for revision notes on Chemical Reactions and Equations for Class 10. The notes looked perfect — until a student noticed that one equation had 2 oxygen atoms on the left and 3 on the right. Mr. Iyer now asks AI to “show the atom count on each side” for every equation, and checks it himself.",
      "{{name}}, you ask AI for revision notes on Chemical Reactions and Equations for Class 10. The notes look perfect — until a student notices that one equation has 2 oxygen atoms on the left and 3 on the right. Now you ask AI to “show the atom count on each side” for every equation, and you check it yourself."
    ]
  },
  {
    "course": "ai-powered-english-pedagogy",
    "block": "how-llms-work-3",
    "body": [
      "Ms. D’Souza asked an AI for five key quotations from Act III of *Julius Caesar*. Four were perfect. The fifth sounded Shakespearean — but wasn’t in the play. A sharp student spotted it. Now she asks the AI to give the **act and scene** for each quote and checks them herself before class.",
      "{{name}}, you ask an AI for five key quotations from Act III of *Julius Caesar*. Four are perfect. The fifth sounds Shakespearean — but isn’t in the play. A sharp student spots it. Now you ask the AI to give the **act and scene** for each quote and check them yourself before class."
    ]
  },
  {
    "course": "ai-powered-english-pedagogy",
    "block": "three-tiers-1",
    "body": [
      "In your Class 7 section, some students read fluently, many read slowly, and a few are still building basic decoding in English. The textbook passage is the same for all of them.",
      "{{name}}, in your Class 7 section, some students read fluently, many read slowly, and a few are still building basic decoding in English. The textbook passage is the same for all of them."
    ]
  },
  {
    "course": "ai-powered-english-pedagogy",
    "block": "detection-1",
    "body": [
      "An AI detector flags a Class 11 student’s article as “90% AI-generated”. The student, who writes in English as a second language, insists it is her own work. The parents are upset.",
      "{{name}}, an AI detector flags a Class 11 student’s article as “90% AI-generated”. The student, who writes in English as a second language, insists it is her own work. The parents are upset — and they want to hear from you."
    ]
  },
  {
    "course": "start-here-orientation",
    "block": "or-l1-2",
    "title": [
      "Meet Meena ma’am",
      "{{name}}, your story starts here"
    ],
    "body": [
      "Meena has taught Class 5 for 15 years. Her students love her. But in a recent interview, the panel asked: “How do you use AI in your teaching?” — and she had no answer.\n\nSix weeks later, after short lessons in her free periods, she plans lessons faster with AI, knows how to keep student data safe, and has a QR-verified certificate on her CV. **Your story can start the same way — today.**",
      "Imagine you have taught for years, {{name}}. Your students love you. But in an interview, the panel asks: “How do you use AI in your teaching?” — and you have no answer.\n\nSix weeks later, after short lessons in your free periods, you plan lessons faster with AI, know how to keep student data safe, and have a QR-verified certificate on your CV. **That story can start today.**"
    ]
  },
  {
    "course": "start-here-orientation",
    "block": "or-l5-3",
    "body": [
      "You ask an AI assistant for the year India’s first satellite was launched. It answers confidently, but you are not sure. What do you do?\n\n**Best choice:** check it in your textbook or a trusted source before teaching it. (Aryabhata was launched in 1975.)",
      "{{name}}, you ask an AI assistant for the year India’s first satellite was launched. It answers confidently, but you are not sure. What do you do?\n\n**Best choice:** check it in your textbook or a trusted source before teaching it. (Aryabhata was launched in 1975.)"
    ]
  }
];
