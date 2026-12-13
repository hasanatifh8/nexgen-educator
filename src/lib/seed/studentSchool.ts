import type { Course, ExamQuestion, Program } from "../catalog";
import { kit, md } from "./kit";

/**
 * Courses for school students (Classes 6–12): using AI to learn better — safely and honestly.
 * Written for children: short sentences, everyday Indian examples, lots of “try it” moments.
 */

let examIndex = 0;
/** `options[0]` is correct; it is rotated so answers spread evenly across A–D. */
const q = (id: string, prompt: string, options: string[], explanation: string): ExamQuestion => {
  const target = [1, 3, 0, 2][examIndex++ % 4] % options.length;
  const wrong = options.slice(1);
  return { id, prompt, options: [...wrong.slice(0, target), options[0], ...wrong.slice(target)], answer: target, explanation };
};

// ───────────────────────────── Classes 6–8 ─────────────────────────────

const k1 = kit();

export const JUNIOR_PROGRAM: Program = {
  id: "young-ai-explorer",
  title: "Young AI Explorer (Classes 6–8)",
  category: "AI for School Students",
  level: "Beginner",
  price: 0,
  description: "A hands-on first course on AI for Classes 6–8: train a robot, build prompts, spot fakes and solve real situations — and learn to use AI as a study buddy while staying safe and honest.",
  exam: {
    minutes: 20,
    passPercent: 60,
    questions: [
      q("ye01", "How does AI learn?", ["By finding patterns in lots of examples (called data)", "By magic", "It is born knowing everything", "By reading one book only"], "AI looks at a huge number of examples and finds patterns — like you learn to spot a ripe mango after seeing many mangoes."),
      q("ye02", "Which of these uses AI?", ["A phone unlocking when it sees your face", "A calculator adding 25 + 17", "A light switch", "A paper notebook"], "Face unlock learned what faces look like from many examples. A calculator only follows fixed rules."),
      q("ye03", "Robo was trained only on yellow mangoes. It then said a green mango is NOT a mango. Why?", ["Its examples were missing green mangoes", "Green mangoes are not real mangoes", "Robo was being naughty", "Robots can’t see colours"], "AI only knows what its examples show. Missing examples lead to mistakes."),
      q("ye04", "How does a chatbot like ChatGPT or Gemini write its answers?", ["By predicting the most likely next words, one after another", "By phoning an expert every time", "By copying your textbook", "A person types every reply"], "Chatbots are super-powered next-word guessers. That makes them fluent — but not always correct."),
      q("ye05", "An AI confidently says something that is completely made up. This is called…", ["A hallucination", "A password", "A download", "A shortcut"], "AI can sound sure and still be wrong. That’s why we check facts."),
      q("ye06", "Which question will get the most helpful answer from an AI study buddy?", ["“I’m in Class 7. Explain why the Moon has phases in 4 short sentences with an everyday example.”", "“Moon.”", "“Tell me stuff.”", "“Answer fast.”"], "Say who you are, what you want and how you want it."),
      q("ye07", "You are stuck on a maths sum at night. What is the best way to use AI?", ["Ask for one hint at a time, then solve a similar sum on your own", "Ask for only the final answer and copy it", "Ask AI to finish the whole exercise", "Skip maths for the week"], "Hints keep you thinking. In the exam hall there is no AI — your brain has to know the steps."),
      q("ye08", "What is one of the best ways to revise a chapter?", ["Quiz yourself, then revise the questions you got wrong", "Read the chapter ten times in one night", "Copy AI notes without reading them", "Highlight every line"], "Testing yourself makes memories much stronger than re-reading."),
      q("ye09", "The AI says one thing, but your NCERT textbook says something different. What should you do?", ["Trust your textbook and check with your teacher", "Trust the AI — computers are never wrong", "Write both in the exam", "Ignore the topic"], "Your textbook and your teacher are your trusted checks."),
      q("ye10", "A forwarded message says: “FREE laptops for all students! Click this link and enter your parent’s phone number and OTP before midnight!” What do you do?", ["Don’t click — show a parent and check the official website together", "Click quickly before time runs out", "Share it in your class group", "Enter the OTP — it’s free!"], "Hurry, “free” prizes and asking for an OTP are all warning signs of a scam."),
      q("ye11", "What is a deepfake?", ["A fake photo, video or voice made with AI that looks real", "A very deep swimming pool", "A type of computer game", "A strong password"], "Deepfakes can make people seem to say or do things they never did."),
      q("ye12", "An AI picture tool draws only men when asked for “a scientist”. This is an example of…", ["Bias — AI repeating an unfair pattern from its data", "AI being perfectly fair", "A computer virus", "A spelling mistake"], "AI learns from data made by people. If the data is unfair, AI can be unfair too. Ask it for a fair mix."),
      q("ye13", "Which information should you NEVER type into an AI tool?", ["Your home address, phone number or passwords", "The name of a planet", "A maths word problem from your book", "A question about photosynthesis"], "Keep personal information private. If you are unsure, ask a parent or teacher first."),
      q("ye14", "Someone you don’t know in an online game asks for your photo and your school’s name. What do you do?", ["Don’t reply, block them and tell a trusted adult", "Send only the photo", "Send only the school name", "Keep it a secret"], "Never share personal details with strangers. You will never be in trouble for telling a trusted adult."),
      q("ye15", "Which of these is an honest way to use AI for homework?", ["Asking AI to explain a topic, then writing the answer in your own words", "Copying an AI essay and handing it in as yours", "Using AI secretly during a test", "Asking AI to do your friend’s homework"], "Use AI to learn and practise. The work you hand in should be your own — and say how you used AI."),
      q("ye16", "Which sentence about AI is true?", ["AI is a helpful tool, but people must check it and decide", "AI is always right", "AI has feelings, just like people", "AI can replace your teachers and parents"], "AI is a tool. You are the boss of your learning."),
    ],
  },
};

export const JUNIOR_COURSE: Course = {
  id: "ai-explorers-classes-6-8",
  programId: JUNIOR_PROGRAM.id,
  price: 0,
  title: "AI Explorers: Learn Smarter and Stay Safe with AI (Classes 6–8)",
  category: "AI for School Students",
  subject: "all",
  hours: 3,
  level: "Beginner",
  blurb: "Train a robot, build super prompts, catch AI mistakes and solve real-life situations — a hands-on course on using AI to study smarter while staying safe and honest. For Classes 6–8.",
  overview: md(`
    AI is everywhere — in your phone, your games and your search results. In this course you won’t just read about AI, you’ll **play with it**:

    - **Teach a robot** to spot mangoes — and watch it make mistakes
    - Play the **next-word game** to see how chatbots really “think”
    - **Build super prompts** for your own subjects and turn AI into a tutor, not an answer key
    - Be a **fact detective** — catch AI’s mistakes and spot fake photos and messages
    - Decide **what you would do** when a stranger, a scam call or a mean fake picture shows up

    14 short lessons, packed with games and real-life situations. No coding needed.
  `),
  outcomes: [
    "Explain what AI is and how it learns from examples — with your own everyday examples",
    "Write clear prompts that make AI explain things at your level",
    "Use AI as a tutor for maths, science, English, languages and social science — without copying",
    "Revise smarter with AI-made quizzes and flashcards",
    "Catch AI mistakes, spot deepfakes and scam messages, and notice unfair (biased) answers",
    "Keep personal information safe and know exactly what to do when something online feels wrong",
    "Use AI honestly and write a simple note saying how you used it",
  ],
  modules: [
    k1.mod("ye-m1", "Meet AI", [
      k1.lesson("ye-l1", "AI is all around you", 8, [
        k1.text(`
          ## Hello, {{name}}! Let’s meet AI

          **AI** stands for **Artificial Intelligence**. It means computers that can do things that usually need human thinking — recognising faces, understanding speech, translating languages or answering questions.

          The big difference: ordinary machines follow **fixed rules** that people wrote. AI **learns patterns from examples**.

          - A **calculator** follows fixed maths rules. It never learns anything new. **Not AI.**
          - Your **phone keyboard** learned which word usually comes next from millions of messages. **AI!**
        `),
        k1.sort("AI or not AI?", "Read each card and decide: does it use AI, or does it just follow fixed rules?", ["Uses AI 🤖", "No AI ❌"], [
          ["Your phone keyboard guessing your next word", 0, "It learned from millions of messages which word usually comes next."],
          ["A calculator adding 25 + 17", 1, "It follows fixed maths rules that people programmed. It doesn’t learn."],
          ["YouTube suggesting videos you might like", 0, "It learns from what you and millions of other people watch."],
          ["A ceiling fan with a speed regulator", 1, "You turn the knob, the fan changes speed. No learning involved."],
          ["Google Maps finding a way around traffic", 0, "It learns traffic patterns from lots of phones moving on the roads."],
          ["A phone unlocking when it sees your face", 0, "Face unlock learned what faces look like from a huge number of examples."],
          ["A digital clock showing the time", 1, "It just counts seconds. Clever, but not AI."],
          ["Google Translate turning Hindi into English", 0, "It learned from millions of sentences written in both languages."],
          ["A torch you switch on and off", 1, "On or off — no thinking, no learning."],
          ["A chatbot like ChatGPT or Gemini answering a question", 0, "Chatbots learned from huge amounts of text. You’ll see how in Lesson 3!"],
        ]),
        k1.quiz("What is the main difference between a calculator and AI?", ["AI learns patterns from examples; a calculator follows fixed rules", "A calculator is bigger", "AI can only do maths", "There is no difference"], "AI learns from examples. Ordinary machines only do exactly what they were programmed to do."),
        k1.activity("AI hunt at home (5 minutes)", `
          Look around your home. Find **three** things that use AI — a phone app, a TV, a smart speaker, a game.

          For each one, write:
          1. What it does that seems “smart”
          2. What examples you think it learned from

          Bonus: ask a family member which AI they use most. You might be surprised!
        `),
      ]),
      k1.lesson("ye-l2", "How does AI learn? Teach a robot!", 8, [
        k1.text(`
          ## Learning from examples

          How did you learn to recognise a ripe mango? You saw **many** mangoes — yellow ones, green ones, big ones, small ones — and slowly you learned the pattern.

          AI learns the same way, but with **millions** of examples. These examples are called **data**. Show an AI lots of cat photos and it learns what a cat looks like.

          But what happens if the examples are **missing** something? Let’s find out. Meet Robo!
        `),
        k1.demo("train-robot"),
        k1.text(`
          ### What Robo taught us
          1. **AI learns only from its examples (data).** It knows nothing else.
          2. **Missing examples cause mistakes.** Robo never saw a green mango, so it thought green mangoes weren’t mangoes.
          3. **AI finds patterns — it doesn’t truly understand.** Robo can’t smell or taste. It only knew colour and shape, so an eraser fooled it.
        `),
        k1.tip("Remember", "Real AI is much bigger than Robo, but it has the same weaknesses. When AI gets something wrong, a good question is: **“What examples was it missing?”**"),
        k1.quiz("Robo said a raw green mango was “not a mango”. Why?", ["It had only been shown yellow mangoes", "Green mangoes aren’t real mangoes", "Robo was tired", "Robo was being naughty on purpose"], "AI only learns from the examples it is given. More varied examples make it smarter."),
        k1.reflect("What is something you learned by seeing many examples? (Hint: recognising a friend’s handwriting, a bird’s call, a cricket shot…)"),
      ]),
      k1.lesson("ye-l9", "How chatbots talk: the next-word game", 7, [
        k1.text(`
          ## The secret inside a chatbot

          Chatbots like **ChatGPT, Gemini, Claude, Copilot** and **Meta AI** read an enormous amount of text — books, websites, articles. From all that reading they became very, very good at one thing:

          **Guessing the next word.**

          When you ask a question, the chatbot picks a likely next word, then the next, then the next — until an answer appears. Let’s play the game and see how it works.
        `),
        k1.demo("next-word"),
        k1.warn("Sounding sure is not the same as being right", "Because a chatbot is guessing likely words, it can write something that **sounds** perfect but is **completely wrong**. This is called a **hallucination**. It doesn’t mean the chatbot is lying — it simply doesn’t know what’s true."),
        k1.quiz("Why can a chatbot give a wrong answer that sounds very sure?", ["It predicts likely words — it doesn’t check if they are true", "It wants to trick you", "It only works in English", "It copies the first website it finds"], "Fluent is not the same as correct. That’s why we always check."),
        k1.quiz("A chatbot answers “After school, I like to play cricket.” Does it know what YOU like to play?", ["No — it picked the most common pattern, not anything about you", "Yes, it read your mind", "Yes, it saw you playing", "Yes, chatbots know everything about everyone"], "Chatbots don’t know you. They predict what usually comes next in lots of text."),
      ]),
    ]),
    k1.mod("ye-m2", "AI as your study buddy", [
      k1.lesson("ye-l3", "Build a super prompt", 10, [
        k1.text(`
          ## The secret: clear questions

          A **prompt** is the question or instruction you give an AI. An AI study buddy is like a very well-read friend who knows nothing about **you**. The clearer your prompt, the better its answer.

          ### The super-prompt recipe
          1. **Who you are** — “I’m in Class 7 in India…”
          2. **What you want** — “…explain why the Moon has phases…”
          3. **How you want it** — “…in simple words with an everyday example…”
          4. **Check me** — “…then ask me one question to check I understood.”

          Try it below: pick one piece from each row and watch your prompt grow.
        `),
        k1.builder("Build your study-buddy prompt", [
          ["Who I am", ["I am in Class 6 in India.", "I am in Class 7 in India.", "I am in Class 8 in India."]],
          ["What I want", ["Explain why the Moon has phases.", "Explain what a fraction is.", "Explain how plants make their own food.", "Explain the difference between ‘its’ and ‘it’s’.", "Explain why we have day and night."]],
          ["How I want it", ["Use simple words and an everyday Indian example.", "Explain it in 5 short bullet points.", "Explain it like a short story.", "Compare it to something from cricket."]],
          ["Check me", ["Then ask me one question to check I understood.", "Then give me 3 quick quiz questions, without the answers.", "Then ask me to explain it back to you in my own words."]],
        ]),
        k1.choices("The confusing answer", `
          {{name}}, you type just one word — **“photosynthesis”** — into a chatbot. It replies with a long paragraph full of difficult words you don’t understand. What do you do next?
        `, [
          ["Ask again: “I’m in Class 7. Explain photosynthesis in 4 simple sentences, with an example of a plant at home.”", "best", "Yes! Now the AI knows who you are and how to explain. You’ll get an answer made for you."],
          ["Type “simpler please”", "okay", "That helps a little — but the AI still doesn’t know your class or what kind of example you like. Tell it more!"],
          ["Copy the long paragraph into your notebook", "risky", "If you don’t understand it, copying it won’t help you learn — and it might not even be correct."],
          ["Give up — AI is too hard", "risky", "Don’t give up! The answer just wasn’t made for you yet. A clearer prompt fixes that."],
        ]),
        k1.quiz("Which prompt is the clearest?", ["“I’m in Class 6. Explain what a fraction is using a roti, in 3 sentences.”", "“Fractions?”", "“Help me.”", "“Maths.”"], "It says who you are, what you want and how you want it."),
        k1.warn("Ask an adult first", "Many AI apps have **age rules** — some are only for 13+ or 18+. Always use AI with a parent’s or teacher’s permission, and never type personal details."),
        k1.activity("Try your prompt (5 minutes)", `
          With a parent or teacher, open a free AI assistant. Paste the prompt you built above.

          Then **change the topic** to something from **your** textbook this week. Did the answer make sense? Did the AI ask you a question back?
        `),
      ]),
      k1.lesson("ye-l4", "Make AI your tutor, not your answer key", 8, [
        k1.text(`
          ## Tutor or answer key?

          An **answer key** just gives you the answer. A **tutor** helps **you** find it. Only one of them makes you smarter — and in the exam hall, there is no AI!

          ### Magic tutor phrases
          - “**Don’t give me the answer** — give me a hint.”
          - “**Show me the steps**, one at a time.”
          - “**Check my working** and tell me which line is wrong.”
          - “**Explain it like I’m 12.**”
          - “Give me a **similar question** to practise.”
        `),
        k1.prompt(`
          I'm in Class 7. I'm stuck on this maths problem: [type the problem here]. Don't tell me the answer. Give me one hint at a time and wait for me to try. If I get it wrong, tell me which step to look at again.
        `, "Tutor prompt to copy"),
        k1.choices("The tricky sum", `
          {{name}}, it’s 9 pm. Your maths homework has a word problem about sharing ¾ of a pizza among 3 friends, and you are completely stuck. What do you do?
        `, [
          ["Ask AI for one hint at a time, try each step myself, then solve a similar sum without help", "best", "Perfect! You did the thinking, so tomorrow you can explain it — and solve it in the exam."],
          ["Note it down and ask my teacher tomorrow", "okay", "Good thinking — teachers love questions! You could also try the hint method tonight, so you come to class with a clearer question."],
          ["Ask AI for the final answer and write it down", "risky", "Your homework looks done, but your brain didn’t learn the method. What if your teacher asks you to explain it on the board?"],
          ["Ask AI to solve all 10 sums in the exercise", "risky", "That’s copying, not learning. And it’s not honest to hand it in as your own work."],
        ]),
        k1.sort("Tutor or answer key?", "Does each request help you learn, or does it just copy?", ["Helps me learn 🧠", "Just copies ✋"], [
          ["“Show me the steps for this sum, one at a time.”", 0, "Seeing the steps teaches you the method."],
          ["“Write my essay on ‘My favourite festival’.”", 1, "The AI does all the thinking and writing — you learn nothing."],
          ["“Here is my paragraph. Tell me 2 things I can improve.”", 0, "Feedback helps you improve your own writing."],
          ["“Give me the answers to Exercise 4.2.”", 1, "Just answers, no learning."],
          ["“Quiz me on the parts of a flower.”", 0, "Quizzing yourself is one of the best ways to learn."],
          ["“Explain the water cycle with an example from my kitchen.”", 0, "A new explanation helps you understand."],
          ["“Make my science project so I can submit it.”", 1, "That’s the AI’s project, not yours — and not honest."],
        ]),
      ]),
      k1.lesson("ye-l5", "Quiz yourself: the smartest way to revise", 8, [
        k1.text(`
          ## Testing yourself beats re-reading

          Scientists who study learning have found something surprising: **testing yourself** helps you remember much better than reading the chapter again and again. Every time your brain pulls out an answer, the memory gets stronger.

          **Flashcards** are a famous way to do this. Try a quick round now — say the answer in your head **before** you flip each card.
        `),
        k1.cards("Quick-fire round: science & more", [
          ["Photosynthesis", "How green plants make their own food using sunlight, water and carbon dioxide."],
          ["Evaporation", "When water turns into water vapour (a gas) as it gets heated."],
          ["Herbivore", "An animal that eats only plants — like a cow, a goat or a deer."],
          ["Friction", "A force that slows things down when two surfaces rub against each other."],
          ["¾ (three-quarters)", "3 parts out of 4 equal parts."],
          ["Noun", "A naming word for a person, place, animal or thing."],
        ]),
        k1.text(`
          ### Now let AI make quizzes for YOUR chapters
          AI can make practice questions and flashcards on any chapter in seconds. **You** answer them — then you check.
        `),
        k1.prompt(`
          I am in Class 8. Make 5 multiple-choice questions on the chapter [chapter name] from my NCERT science book. Ask me one question at a time. Wait for my answer, then tell me if I'm right and explain why.
        `, "Quiz-maker prompt"),
        k1.prompt(`
          Make 8 flashcards for the chapter [chapter name], Class [6, 7 or 8]. Put the key word on the front and a short, simple meaning on the back. Show them as a table.
        `, "Flashcard-maker prompt"),
        k1.activity("Your 3-day revision plan", `
          Pick one chapter you have a test on soon.

          1. **Day 1:** Use the quiz-maker prompt. Write down every question you got wrong.
          2. **Day 2:** Make flashcards for just those questions and practise them.
          3. **Day 3:** Ask for a new quiz on the same chapter. Did your score go up?

          Always check AI’s questions against your textbook — AI can make mistakes too!
        `),
        k1.quiz("Why is quizzing yourself a good way to revise?", ["Pulling out answers from memory makes the memory stronger", "It is faster than learning", "Because AI does the learning for you", "It isn’t — re-reading is always better"], "Practising recall makes memories stronger. Spreading it over a few days helps even more."),
      ]),
      k1.lesson("ye-l10", "AI helpers for every subject", 10, [
        k1.text(`
          ## A different helper for every subject

          The same AI can help you in very different ways. Here are some prompts to try (with an adult’s permission):

          ### 🔢 Maths
          - “Check my working: [your steps]. **Don’t solve it** — tell me which line has a mistake.”
          - “Give me 3 sums like this one, from easy to hard.”

          ### 🔬 Science
          - “Explain [topic] with an example from an Indian home.”
          - “Suggest one simple, safe experiment I can do with an adult to see [topic] in action.”

          ### ✍️ English
          - “Here is my paragraph. **Don’t rewrite it.** Point out 3 mistakes and let me fix them.”

          ### 🗣️ Hindi or another language
          - “Let’s practise Hindi. Ask me simple questions about my day, and gently correct my mistakes.”

          ### 🌍 Social science
          - “Make a timeline of 5 important events in [topic], then mix them up and ask me to put them in order.”
        `),
        k1.choices("The “better” essay", `
          {{name}}, you wrote a paragraph about your favourite festival for English homework. You ask AI for feedback, and it says: “Here’s a much better version!” and rewrites the whole thing in fancy words. What do you do?
        `, [
          ["Ask it: “Don’t rewrite it — just point out my mistakes,” then fix them myself", "best", "Great! Your writing gets better, and it’s still yours. That’s how you improve for the exam."],
          ["Keep my paragraph, but borrow a couple of its sentences", "okay", "Okay, but then part of it isn’t your writing. If you do this, tell your teacher how you used AI."],
          ["Hand in the AI’s version — it’s better", "risky", "It might be ‘better’, but it isn’t yours. Your teacher wants to see your writing, and you miss the chance to improve."],
        ]),
        k1.warn("AI and your textbook disagree?", "Your **NCERT or board textbook** and your **teacher** win. AI can make mistakes, and it doesn’t always know your syllabus."),
        k1.activity("Make your subject toolkit (5 minutes)", `
          Pick your **hardest subject**. In your notebook, write **one** prompt for it using the super-prompt recipe (who you are, what you want, how you want it, check me).

          Keep it at the back of your notebook so it’s ready when you need it.
        `),
        k1.quiz("Which is the best way to get AI’s help with your English homework?", ["Ask it to point out mistakes, then fix them yourself", "Ask it to write the whole answer", "Copy the first answer it gives", "Ask it to make your writing sound like an adult’s"], "Feedback plus your own fixing is how your writing grows."),
      ]),
    ]),
    k1.mod("ye-m3", "Think like a fact detective", [
      k1.lesson("ye-l6", "AI can be wrong — be a fact detective", 8, [
        k1.text(`
          ## Remember the next-word game?

          A chatbot guesses likely words. Most of the time that works — but sometimes it **mixes up facts** or **makes things up**, and still sounds completely sure.

          ### The fact-detective steps
          1. **Does it sound surprising?** That’s your signal to check.
          2. **Check your textbook.**
          3. **Check a trusted website** with an adult — for example, sites ending in **.gov.in**, **ISRO** or **NCERT**.
          4. **Ask your teacher.**
        `),
        k1.spot("The Moon-mission mix-up", `
          {{name}} asked a chatbot: *“Tell me about India’s Moon missions.”* Here is what it said. Some sentences are true… and some are not!
        `, [
          "India’s space agency is called ISRO.",
          ["Chandrayaan-3 landed on the Moon in 2019.", "Chandrayaan-3 landed on 23 August 2023. (In 2019, Chandrayaan-2’s lander crash-landed.)"],
          "It landed near the Moon’s south pole.",
          "The rover on Chandrayaan-3 was called Pragyan.",
          ["India was the first country ever to land on the Moon.", "India was the 4th country to land gently on the Moon — after the USSR, the USA and China. But it was the first to land near the south pole!"],
          ["Rakesh Sharma was the first Indian to walk on the Moon.", "No Indian has walked on the Moon yet. Rakesh Sharma was the first Indian to travel to space, in 1984."],
          "India now celebrates 23 August as National Space Day.",
        ]),
        k1.sort("Myth or fact?", "Things people say about AI. Which are true?", ["Fact ✅", "Myth ❌"], [
          ["AI can make up facts that sound true.", 0, "Yes — that’s a hallucination."],
          ["AI is always right because it’s a computer.", 1, "Computers can be wrong, especially when they’re guessing words."],
          ["If an answer is long and detailed, it must be correct.", 1, "Long answers can be wrong too. Detail isn’t proof."],
          ["AI learns from lots of examples made by people.", 0, "Yes — and that’s why it can pick up people’s mistakes too."],
          ["AI has feelings, just like you.", 1, "AI can write words about feelings, but it doesn’t feel anything."],
          ["You should check surprising AI facts in your textbook.", 0, "Exactly — that’s what fact detectives do!"],
        ]),
        k1.quiz("AI tells you a surprising fact. What should you do first?", ["Check it in a trusted source", "Share it with all your friends", "Write it in your exam", "Believe it — AI is never wrong"], "Always check surprising facts before you use them."),
      ]),
      k1.lesson("ye-l11", "Real or fake? Photos, videos and viral messages", 8, [
        k1.text(`
          ## Not everything you see is real

          AI can now make **fake photos, voices and videos** that look completely real. These are called **deepfakes**. Some are just for fun — but some are used to trick people, spread lies or steal money.

          Fake messages also spread fast on WhatsApp and social media. Before you believe or share anything, remember:

          ### 🛑 STOP – 🤔 THINK – 🔍 CHECK
          - **STOP** — Does it make you feel very scared, angry or excited? That’s a reason to pause.
          - **THINK** — Who made it? Why do they want me to share it or click it?
          - **CHECK** — Look for it on trusted news sites. Show a parent or teacher.

          **Clues in fake pictures and videos:** strange hands or fingers, blurry edges, messy writing in the background, and lips that don’t match the words.
        `),
        k1.sort("Warning sign or okay?", "Each card describes a message or post. Is it a warning sign 🚩, or does it seem okay?", ["🚩 Warning sign", "✅ Seems okay"], [
          ["“Hurry! Only 10 minutes left!”", 0, "Scammers rush you so you don’t have time to think."],
          ["It asks for an OTP or a password", 0, "Nobody genuine ever needs your OTP or password. Never share them."],
          ["Lots of spelling mistakes and “!!!!!”", 0, "Real organisations check their messages carefully."],
          ["“Forwarded many times”", 0, "Forwarded many times means nobody knows where it came from."],
          ["It’s announced on an official website ending in .gov.in", 1, "Only the government can use .gov.in websites, so that’s a trusted source."],
          ["A video where the person’s lips don’t match the words", 0, "That’s a common clue for a deepfake."],
          ["“Share with 10 people or something bad will happen!”", 0, "That’s a chain message. Nothing bad happens if you don’t share — so don’t."],
          ["The same news is reported by several trusted newspapers", 1, "When many trusted sources say the same thing, it’s much more likely to be true."],
        ]),
        k1.choices("The free-laptop message", `
          {{name}}, a message arrives in your class WhatsApp group: *“Government is giving FREE laptops to all students!!! Click this link and enter your parent’s phone number and OTP before midnight!”* What do you do?
        `, [
          ["Don’t click — show a parent and check the official government website together", "best", "Smart! Asking for an OTP, a rush deadline and “free” prizes are all signs of a scam. You protected your family."],
          ["Ignore it and delete it", "okay", "Safe for you! But telling an adult — and warning your class group — could protect others too."],
          ["Share it in other groups so friends get laptops too", "risky", "Sharing a scam spreads it to more people who could lose money."],
          ["Click the link and fill it in — it’s free!", "risky", "With the OTP, scammers could take money from your parent’s bank account. Never share an OTP."],
        ]),
        k1.quiz("What is a deepfake?", ["A fake photo, video or voice made with AI that looks real", "A very deep swimming pool", "A computer game", "A strong password"], "Deepfakes can make people seem to say or do things they never did."),
        k1.tip("You don’t have to decide alone", "Not sure if something is real? **Show a trusted adult.** Checking together is always the smart move."),
      ]),
      k1.lesson("ye-l12", "Is AI fair to everyone?", 6, [
        k1.text(`
          ## AI can be unfair too

          Remember Robo? It only saw yellow mangoes, so it was unfair to green ones. Real AI can make the same kind of mistake about **people**.

          AI learns from data made by people. If that data **leaves some people out**, or contains **unfair ideas**, the AI can repeat them. This is called **bias**.

          ### Examples of bias
          - Ask an AI picture tool to draw “a scientist” and it may draw **mostly men** — because of the pictures it learned from.
          - A voice assistant may understand some **accents or languages** better than others, if it heard fewer examples of the rest.
        `),
        k1.choices("The class poster", `
          {{name}}, your group uses an AI picture tool to make a poster called **“Scientists of India”**. Every picture it makes shows a man in a lab coat. What do you do?
        `, [
          ["Change the prompt to ask for women and men scientists from different parts of India, and add real examples like Dr Tessy Thomas", "best", "Brilliant! You noticed the bias and fixed it. Dr Tessy Thomas helped lead India’s Agni missile projects — she’s known as the “Missile Woman of India”."],
          ["Stop using AI forever", "okay", "AI can still help! You just need to notice when it’s unfair and ask it to do better."],
          ["Use it as it is — it’s only a poster", "risky", "Posters teach people what a scientist ‘looks like’. If only men appear, girls might feel science isn’t for them — and that isn’t true!"],
        ]),
        k1.quiz("An AI only draws men when asked for “a doctor”. What is this called?", ["Bias — the AI is repeating an unfair pattern from its data", "A virus", "A hallucination about the weather", "Perfect fairness"], "AI learns from data made by people. You can ask it for a fair mix."),
        k1.reflect("Have you ever seen an app or AI get something wrong about people like you — your language, name, accent or region?"),
      ]),
    ]),
    k1.mod("ye-m4", "Stay safe online", [
      k1.lesson("ye-l7", "Your personal information is precious", 8, [
        k1.text(`
          ## Keep your personal information private

          What you type into an AI chat may be **saved** by the company that made it, and sometimes read by people who work there. So treat an AI chat like a **public place**.

          **Personal information** is anything that tells someone who you are or where to find you — and things that unlock your family’s accounts.
        `),
        k1.sort("Okay to type, or keep private?", "Would you type this into an AI chatbot?", ["✅ Okay to type", "🔒 Keep private"], [
          ["“Explain the water cycle for Class 6.”", 0, "A study question — perfect for an AI study buddy."],
          ["My home address", 1, "Never share where you live online."],
          ["A maths question from my textbook", 0, "Questions from your studies are fine."],
          ["My full name, school name and class — all together", 1, "Together, these details can help a stranger find you."],
          ["My email or game password", 1, "Passwords are for you (and your parents) only. Never type them into a chat."],
          ["A photo of my face", 1, "Photos of you or your family should stay private."],
          ["My parent’s Aadhaar or bank card number", 1, "These must never be shared online — they can be used to steal money."],
          ["“What is the capital of Japan?”", 0, "A general knowledge question is fine. (It’s Tokyo!)"],
          ["My paragraph about my favourite festival (without names or addresses)", 0, "Fine — as long as it has no personal details in it."],
          ["My phone number", 1, "Keep phone numbers private."],
        ]),
        k1.warn("Age rules", "Many AI tools are only for people aged **13+ or 18+**. Always ask a parent or teacher before you start using a new app or website."),
        k1.quiz("Which of these is safe to type into an AI study buddy?", ["“Explain the water cycle for Class 6.”", "Your home address", "Your password", "Your phone number"], "Ask about your studies — keep personal details private."),
      ]),
      k1.lesson("ye-l13", "Tricky situations: what would you do?", 8, [
        k1.text(`
          ## The golden rule

          If anything online makes you feel **uncomfortable, scared or confused**, stop and **tell a trusted adult** — a parent, a teacher, an older family member.

          **You will never be in trouble for telling.**

          ### Helplines in India
          - **1098** — Childline: free help for children, any time, day or night
          - **1930** — the cyber-crime helpline, if someone has been cheated of money online
        `),
        k1.choices("The friendly stranger", `
          {{name}}, you’re playing an online game. Another player messages you: *“You’re really good! Which school do you go to? Send me a photo and I’ll give you 1,000 free coins.”* What do you do?
        `, [
          ["Don’t reply, block them, and tell a trusted adult", "best", "Exactly right. Free gifts from strangers are a trick to get your details. Blocking and telling keeps you safe."],
          ["Keep chatting, but don’t share anything", "okay", "Better than sharing — but strangers can be patient and very tricky. It’s safest to block and tell an adult."],
          ["Tell them only my school’s name — that’s harmless", "risky", "Even small details help a stranger find you. Your school’s name is personal information."],
          ["Send the photo — I really want the coins", "risky", "Never send photos to strangers. Once shared, a photo can be copied and misused — and you can’t take it back."],
        ]),
        k1.choices("The OTP phone call", `
          You’re home and your parents are out. The landline rings: *“I’m calling from the bank. Your father’s card will be blocked today! Quickly tell me the OTP that just came on his phone.”* What do you do?
        `, [
          ["Say “I’ll ask my parents”, hang up, and tell them as soon as possible", "best", "Perfect. Real banks **never** ask for an OTP on a call. This is a scam — and you stopped it."],
          ["Ask the caller to prove they’re from the bank", "okay", "Good instinct to doubt them — but scammers are very good at lying. Just hang up and tell your parents."],
          ["Read out the OTP — I don’t want the card blocked", "risky", "With the OTP, the scammer could take money from the account. Never share an OTP with anyone."],
        ]),
        k1.choices("The mean AI picture", `
          A classmate uses an AI app to make a silly fake picture of another student and posts it in the class group. Everyone is sending laughing emojis. What do you do?
        `, [
          ["Don’t share or laugh along, tell a teacher, and be kind to the student", "best", "That takes courage. Fake pictures of real people can really hurt — and making or sharing them can even be against the law."],
          ["Quietly ignore it", "okay", "At least you didn’t spread it. But telling a trusted adult can help stop it — and help the student who’s being hurt."],
          ["Forward it — it’s just a joke", "risky", "It’s not a joke to the person in the picture. Every share spreads the hurt further."],
        ]),
        k1.quiz("You are never in trouble for…", ["Telling a trusted adult when something online feels wrong", "Sharing your password with a friend", "Sending photos to people you met in a game", "Keeping scary messages secret"], "Telling a trusted adult is always the right move."),
      ]),
    ]),
    k1.mod("ye-m5", "Be honest, be the boss", [
      k1.lesson("ye-l8", "Be honest with AI", 8, [
        k1.text(`
          ## Your work, your words

          Using AI to **learn** is great. Handing in AI’s work as **your own** is not honest — and you miss the learning.

          Different teachers have different rules, so use this **traffic light** to decide.
        `),
        k1.sort("Traffic light: is this honest?", "Sort each use of AI into green, yellow or red.", ["🟢 Go ahead", "🟡 Ask your teacher first", "🔴 Not okay"], [
          ["Asking AI to explain a topic I didn’t understand", 0, "Learning from an explanation is a great use of AI."],
          ["Asking AI to quiz me before a test", 0, "Practising with quizzes is smart revision."],
          ["Asking AI for ideas, then writing the story myself", 0, "The ideas got you started, but the writing is yours. Mention that you used AI for ideas."],
          ["Asking AI to check the spelling in my homework", 1, "Some teachers are fine with it; others want to see your own spelling. Ask first!"],
          ["Using AI to make pictures for a school project", 1, "Ask your teacher — and always say which pictures were made by AI."],
          ["Copying an AI essay and handing it in as mine", 2, "That’s not your work. It isn’t honest, and you don’t learn."],
          ["Using AI during a test", 2, "Tests check what you know. Using AI there is cheating."],
          ["Asking AI to do my friend’s homework for them", 2, "That doesn’t help your friend learn — and it isn’t honest."],
        ]),
        k1.text(`
          ### Write an “AI note”
          When you use AI for schoolwork, add a short note at the end. Teachers love this — it shows you’re honest.

          *“I used AI to **explain how volcanoes erupt** and to **quiz me on the key words**. I wrote all the answers myself.”*
        `),
        k1.activity("Write your AI note", `
          Think of a piece of homework where you could use AI. Write an AI note for it:

          *“I used AI to ____. I did ____ myself.”*
        `),
        k1.quiz("Which is the honest way to use AI for a project?", ["Use it to learn and get ideas, do the work yourself, and say how you used AI", "Let AI make the project and put your name on it", "Use AI secretly so nobody knows", "Copy an AI answer and change a few words"], "Be open about how you used AI. The work you hand in should be your own."),
      ]),
      k1.lesson("ye-l14", "You’re the boss of AI", 7, [
        k1.text(`
          ## AI is a tool. You are the boss.

          - **Brain first, AI second.** Try for 5 minutes on your own before asking AI. Struggling a little is how your brain grows!
          - **AI is not a person.** It can write kind words, but it has no feelings and doesn’t know what’s best for you.
          - **Real people matter most.** When you’re worried or sad, talk to a parent, a teacher or a friend.
          - **Take breaks.** Look away from screens, move around and play outside.
        `),
        k1.choices("A bad day", `
          {{name}}, you had a really bad day at school and you feel upset. You don’t feel like talking to anyone, so you think about telling a chatbot everything instead. What could you do?
        `, [
          ["Talk to someone I trust — a parent, teacher, friend or older cousin", "best", "Real people who care about you can listen, hug you and actually help. If you ever have nobody to talk to, call 1098 — it’s free, any time."],
          ["Write my feelings in a diary first, then talk to someone", "okay", "Writing feelings down can really help! Just make sure a real person knows how you feel too."],
          ["Only talk to the chatbot, every night, and keep it secret", "risky", "A chatbot can’t care about you or keep you safe. Keeping big feelings secret makes them heavier. Please tell someone you trust."],
        ]),
        k1.cards("Your AI word bank", [
          ["AI", "Artificial Intelligence: computers that learn patterns from examples to do things that usually need human thinking."],
          ["Data", "The examples an AI learns from — like Robo’s mango pictures."],
          ["Prompt", "The question or instruction you give an AI."],
          ["Chatbot", "An AI you talk to by typing, which writes answers by predicting the next words."],
          ["Hallucination", "When AI makes up something false but says it like it’s true."],
          ["Deepfake", "A fake photo, video or voice made with AI that looks real."],
          ["Bias", "When AI is unfair to some people because of the data it learned from."],
          ["OTP", "A one-time password sent to a phone. Never share it with anyone."],
        ]),
        k1.points([
          "AI learns patterns from examples — missing examples cause mistakes",
          "Chatbots guess the next word, so check surprising facts",
          "Super prompts: who you are, what you want, how you want it, check me",
          "Use AI as a tutor, not an answer key — and quiz yourself",
          "STOP – THINK – CHECK before believing or sharing",
          "Keep personal information private, and tell a trusted adult when something feels wrong",
          "Be honest about how you used AI",
        ], "You did it, AI Explorer! Remember"),
        k1.activity("My AI Explorer pledge", `
          Write this pledge in your notebook, sign it, and show it to your family:

          1. I will **check** surprising facts.
          2. I will keep my **personal information private**.
          3. I will use AI to **learn**, not to copy.
          4. I will be **kind** online and never share fake pictures of people.
          5. I will **tell a trusted adult** when something feels wrong.
        `),
        k1.reflect("What is one way you will use AI to learn better this week?"),
      ]),
    ]),
  ],
};

// ───────────────────────────── Classes 9–12 ─────────────────────────────

const k2 = kit();

export const SENIOR_PROGRAM: Program = {
  id: "ai-ready-student",
  title: "AI-Ready Student (Classes 9–12)",
  category: "AI for School Students",
  level: "Intermediate",
  price: 0,
  description: "Study smarter for board exams with AI — revision, practice and doubt-solving done right — plus how AI works, deepfakes, careers and academic honesty.",
  exam: {
    minutes: 25,
    passPercent: 70,
    questions: [
      q("ar01", "How do chatbots like ChatGPT or Gemini mainly produce answers?", ["By predicting likely next words from patterns in their training", "By looking up a verified encyclopedia every time", "A human types each reply", "By copying the first search result"], "Language models predict text. That makes them fluent — but not always correct."),
      q("ar02", "An AI gives a confident but false fact. This is called a…", ["Hallucination", "Firewall", "Plug-in", "Cache"], "Always verify facts, dates, formulas and quotations."),
      q("ar03", "Which prompt makes AI work as a tutor rather than an answer machine?", ["“Don’t give me the answer. Ask me one question at a time to help me solve it myself.”", "“Give me all the answers.”", "“Write my assignment.”", "“Solve quickly.”"], "A Socratic prompt makes you do the thinking — that is what builds exam skill."),
      q("ar04", "You want practice for a Class 10 board exam chapter. The most useful request is…", ["Competency-based questions with a marking scheme, which you attempt before seeing answers", "A summary you copy into your notebook", "Only the final answers", "A long essay about the chapter"], "Attempting questions first and then checking against a marking scheme is how you improve."),
      q("ar05", "AI explains a physics derivation, but one step looks odd. You should…", ["Check that step against your NCERT textbook or ask your teacher", "Memorise it anyway", "Assume your textbook is wrong", "Skip the topic"], "Your syllabus textbook is the reference for board exams."),
      q("ar06", "Which use of AI for a school project is honest?", ["Using it to brainstorm and get feedback, then writing in your own words and saying how you used it", "Submitting AI’s report as your own work", "Asking AI to fake survey data", "Copying an AI essay and changing a few words"], "Be transparent; the thinking and writing must be yours."),
      q("ar07", "What is a deepfake?", ["A realistic fake image, video or audio made with AI", "A very deep ocean photo", "A computer virus", "A type of exam"], "Deepfakes can make people appear to say or do things they never did."),
      q("ar08", "A shocking video of a famous person goes viral. The smart response is…", ["Check trusted news sources before believing or sharing it", "Share it fast before it’s deleted", "Comment angrily", "Believe it because it looks real"], "Pause, verify and don’t spread unverified content."),
      q("ar09", "Which detail is safe to include when you ask AI for feedback on an essay?", ["The essay text itself", "Your home address", "Your Aadhaar number", "Your account passwords"], "Share only what is needed for the task — never personal identifiers."),
      q("ar10", "Why might AI-written notes still need your effort?", ["Writing and testing yourself is what builds memory and understanding", "AI notes are always wrong", "Teachers ban all notes", "Notes are useless"], "Active learning — summarising, recalling, practising — is what sticks."),
      q("ar11", "A good way to use AI to improve your English writing is to…", ["Ask for specific feedback on grammar and structure, then revise it yourself", "Ask it to rewrite everything and submit that", "Translate a Hindi essay and submit it unchanged", "Avoid writing practice"], "Feedback plus your own revision builds real skill."),
      q("ar12", "Which statement about AI and careers is most accurate?", ["Many careers now use AI tools, so knowing how to use them well is a useful skill", "AI will do every job, so studying is pointless", "Only computer engineers need to know about AI", "AI skills are only for adults"], "AI is becoming part of many fields — medicine, design, law, business and more."),
      q("ar13", "Your school says AI tools are not allowed in a particular assignment. You should…", ["Follow the rule — it was set for a reason", "Use AI secretly", "Use AI but delete the history", "Ask a friend to use AI for you"], "Each teacher or board sets its own rules. Respect them."),
      q("ar14", "What is the best way to use AI when you have a doubt in maths at night?", ["Ask for a step-by-step explanation, then solve a similar problem on your own", "Copy the full solution into your homework", "Ask it to do the whole exercise", "Ignore the doubt"], "Understanding the method is what you need in the exam."),
      q("ar15", "Which is TRUE about AI tools and age?", ["Many AI tools have minimum age rules and need a parent’s permission for minors", "Anyone of any age can use any AI tool", "Age rules never apply to education", "Only teachers can use AI"], "Check the rules with a parent or teacher before using a new tool."),
    ],
  },
};

export const SENIOR_COURSE: Course = {
  id: "ai-smarter-studying-classes-9-12",
  programId: SENIOR_PROGRAM.id,
  price: 0,
  title: "AI for Smarter Studying & Board Exam Success (Classes 9–12)",
  category: "AI for School Students",
  subject: "all",
  hours: 4,
  level: "Intermediate",
  blurb: "Use AI the right way for revision, practice questions and doubt-solving — and understand deepfakes, careers and academic honesty. For Classes 9–12.",
  overview: md(`
    Board exams, entrance tests, projects — and AI everywhere. This course shows you how to use AI as a **tutor**, not an answer machine: building revision notes you actually remember, practising competency-based questions with marking schemes, and solving doubts step by step.

    You will also learn how generative AI works, how to spot deepfakes, where AI fits into future careers, and how to stay on the right side of academic honesty.
  `),
  outcomes: [
    "Explain how generative AI works and why it can be wrong",
    "Use AI as a Socratic tutor for doubts in maths and science",
    "Turn a chapter into active revision: summaries, recall questions and flashcards",
    "Practise competency-based questions with a marking scheme",
    "Recognise deepfakes and misinformation",
    "Use AI honestly in projects and assignments",
  ],
  modules: [
    k2.mod("ar-m1", "How generative AI works", [
      k2.lesson("ar-l1", "Prediction machines", 6, [
        k2.text(`
          ## What really happens when you ask a chatbot

          Tools like ChatGPT, Gemini, Claude and Copilot are **large language models**. They learned from huge amounts of text and work by **predicting the next likely words**.

          That is why they write so fluently — and why they can produce **confident nonsense** (a *hallucination*). They don’t look facts up unless they are connected to search, and even then they can misread sources.
        `),
        k2.tip("The golden rule", "For board exams, your **NCERT / board textbook** and your teacher are the reference. Use AI to understand and practise; check anything you will write in the exam."),
        k2.quiz("Why can a chatbot give a fluent answer that is wrong?", ["It predicts likely words rather than checking facts", "It is designed to trick students", "It only works in English", "It copies Wikipedia exactly"], "Fluent is not the same as correct."),
      ]),
      k2.lesson("ar-l2", "What AI is good — and bad — at", 5, [
        k2.text(`
          ### Usually good at
          - Explaining a concept in a new way, with examples
          - Making practice questions and flashcards
          - Giving feedback on structure, grammar and clarity

          ### Often weak at
          - Exact numbers, dates, citations and quotations
          - Multi-step maths without showing working
          - Knowing your board’s latest syllabus and marking rules
        `),
        k2.scenario("The wrong formula", `
          {{name}}, AI gives you revision notes for Class 11 kinematics. One equation of motion has a sign error. Because you checked it against your textbook, you caught it before the test.
        `),
        k2.quiz("Which task is AI usually weakest at?", ["Exact numbers, dates and citations", "Explaining a concept with an example", "Making flashcards", "Suggesting a clearer sentence"], "Always verify precise facts."),
      ]),
    ]),
    k2.mod("ar-m2", "Study smarter with AI", [
      k2.lesson("ar-l3", "Make AI your tutor, not your answer key", 6, [
        k2.text(`
          ## The Socratic prompt

          Instead of asking for the answer, ask AI to **guide** you. You do the thinking — which is exactly what the exam tests.
        `),
        k2.prompt(`
          I'm a Class 10 student preparing for CBSE boards. I'm stuck on this problem: [paste problem]. Don't give me the answer. Ask me one guiding question at a time, wait for my reply, and only give a hint if I'm stuck twice.
        `),
        k2.activity("Solve one doubt the right way (10 minutes)", `
          Pick one doubt from this week. Use the Socratic prompt. When you finish, solve **one similar problem** without AI to prove you’ve got it.
        `),
        k2.quiz("Why use a Socratic prompt?", ["It makes you do the thinking, which builds exam skill", "It is faster than reading the question", "AI refuses other prompts", "It gives the answer straight away"], "Learning happens when you think it through."),
      ]),
      k2.lesson("ar-l4", "Revision that actually sticks", 6, [
        k2.text(`
          ## Active recall beats re-reading

          Re-reading feels productive but fades fast. **Testing yourself** and **spacing out revision** make memories last.

          Use AI to turn a chapter into:
          - 10 **recall questions** (answer them from memory)
          - **Flashcards** for definitions and formulas
          - A one-page **summary you write yourself**, which AI then checks for gaps
        `),
        k2.prompt(`
          I'm in Class 12 studying the chapter "Electrochemistry". Give me 10 short recall questions, one at a time. After each answer I give, tell me if I'm right and what I missed.
        `),
        k2.quiz("Which revision method helps memory most?", ["Testing yourself and spacing revision over days", "Re-reading the chapter many times in one night", "Highlighting everything", "Copying AI notes"], "Recall and spacing are proven study strategies."),
      ]),
      k2.lesson("ar-l5", "Practise like the board exam", 6, [
        k2.text(`
          ## Competency-based questions

          Boards increasingly test **application**: case studies, assertion–reason and real-life problems. AI can generate practice in this style — but **you** must attempt it before looking at answers.
        `),
        k2.prompt(`
          Create 3 competency-based questions for Class 10 Science, chapter "Life Processes": one case-study question, one assertion-reason question and one 3-mark application question. Give a marking scheme, but hide it until I reply with my answers.
        `),
        k2.warn("Check the marking scheme", "AI marking schemes are a guide, not the official one. Compare with your board’s sample papers and ask your teacher when in doubt."),
        k2.quiz("When practising with AI-made questions, you should…", ["Attempt them first, then check against the marking scheme", "Read the answers first", "Memorise the AI’s answers word for word", "Skip the hard ones"], "Attempt, then check — that is how you improve."),
      ]),
    ]),
    k2.mod("ar-m3", "Truth, honesty and your future", [
      k2.lesson("ar-l6", "Deepfakes and misinformation", 5, [
        k2.text(`
          ## Not everything you see is real

          AI can create **realistic fake photos, videos and voices** — called *deepfakes*. They are used for jokes, but also for scams and lies.

          ### Before you believe or share
          - **Pause** — strong emotions are a warning sign.
          - **Check** trusted news sources.
          - **Look** for odd details: blurry edges, strange hands, mismatched lip movements.
          - **Don’t share** what you haven’t verified.
        `),
        k2.quiz("A shocking celebrity video goes viral. What should you do?", ["Check trusted news sources before believing or sharing", "Share it quickly", "Assume it is real because it looks real", "Send it to everyone in your class group"], "Verify first. Spreading fakes causes real harm."),
      ]),
      k2.lesson("ar-l7", "Honest use in projects and assignments", 5, [
        k2.text(`
          ## Use AI, stay honest

          - Follow **your teacher’s and your board’s rules** for each task.
          - Use AI to brainstorm, plan and get feedback — then **write in your own words**.
          - **Never** fake data, sources or experiments.
          - Be **transparent**: note how you used AI (“I used AI to suggest a structure and check grammar”).
        `),
        k2.scenario("The project report", `
          {{name}}, your project report is due tomorrow. A friend suggests letting AI write it. Instead, you ask AI for a clear structure and feedback on your draft, and you add a note saying how you used it. Your teacher appreciates your honesty — and you can explain every line in the viva.
        `),
        k2.quiz("Which is an honest use of AI in a project?", ["Using AI for feedback, writing in your own words and saying how you used it", "Submitting AI’s report as your own", "Asking AI to invent survey results", "Copying an AI answer and changing a few words"], "Transparency and your own work are the rule."),
      ]),
      k2.lesson("ar-l8", "AI and your career", 5, [
        k2.text(`
          ## AI is part of almost every field now

          Doctors use AI to read scans, designers to sketch ideas, lawyers to search cases, farmers to predict weather. Knowing **how to use AI well and responsibly** is a skill for any career — not only computer science.

          CBSE also offers **Artificial Intelligence** as a skill subject in some classes — ask your school whether it is available.
        `),
        k2.points([
          "Chatbots predict text — verify facts against your textbook",
          "Use Socratic prompts so you do the thinking",
          "Active recall and spaced revision make learning stick",
          "Attempt practice questions before checking answers",
          "Verify before you share; be honest about how you used AI",
        ], "Key takeaways"),
        k2.reflect("Which career interests you, and how might AI be used in it?"),
      ]),
    ]),
  ],
};
