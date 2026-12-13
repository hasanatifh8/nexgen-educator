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
  description: "Use AI as a personal 24/7 tutor for board exams and entrance prep: solve doubts step by step, build revision kits, practise competency-based questions with marking schemes — and stay honest, safe and future-ready.",
  exam: {
    minutes: 25,
    passPercent: 70,
    questions: [
      q("ar01", "Why can an AI chatbot sometimes give you a wrong formula or a wrong historical date with complete confidence?", ["It predicts likely word patterns instead of checking facts like a human expert", "It deliberately tries to trick students before exams", "Its internet connection is slow", "It only works properly for English literature"], "Chatbots generate the most likely next words. That makes them fluent — but fluent is not the same as correct."),
      q("ar02", "When an AI states something false as if it were a fact, this is called…", ["A hallucination", "A firewall", "A plug-in", "A cache"], "Always verify facts, dates, formulas and quotations — especially anything you will write in an exam."),
      q("ar03", "You are stuck on a tricky Class 10 maths problem. Which prompt prepares you best for the board exam?", ["“Act as my maths tutor. Don’t give me the full solution — give me the first hint and wait for my next step.”", "“Give me the final answer immediately.”", "“Solve this and write it so I can copy it into my notebook.”", "“Tell me why maths is so hard.”"], "Hints keep you doing the thinking — and in the exam hall, your own brain has to know the steps."),
      q("ar04", "Why does copy-pasting AI answers into your notebook hurt you on exam day?", ["You never practise recalling and applying the method yourself, so it isn’t in your memory", "Teachers can always see that AI was used", "AI answers are always wrong", "Notebooks are not checked in board exams"], "Memory gets stronger when you generate the answer yourself. Copying feels productive but leaves nothing behind."),
      q("ar05", "AI explains a physics derivation, but one step doesn’t match your NCERT textbook. What should you do?", ["Treat the textbook as the reference and check the step with your teacher", "Memorise the AI’s version — it sounds more detailed", "Assume your textbook has a printing error", "Skip the derivation"], "For board exams, your NCERT or board textbook and your teacher are the reference."),
      q("ar06", "You made a mistake in a long maths solution but can’t find it. What is the most useful thing to ask AI?", ["Paste your own working and ask which step the logic first goes wrong in — without solving it for you", "Ask for a fresh full solution and copy it", "Ask AI to grade it 10/10", "Ask for a different, easier question instead"], "Finding your exact mistake fixes the misunderstanding, so you don’t repeat it in the exam."),
      q("ar07", "A Biology paragraph on the nephron is too dense to follow. Which request helps you understand it?", ["“Explain this paragraph with an everyday analogy, then list the key terms I must use in a board answer.”", "“Rewrite this paragraph in longer sentences.”", "“Translate it word for word.”", "“Summarise the whole Biology syllabus.”"], "An analogy helps you understand; the key terms are what examiners look for. Use both."),
      q("ar08", "Which is the most effective way to revise a chapter with AI?", ["Ask AI for recall questions, answer them from memory, then revise what you got wrong", "Ask AI for a long summary and read it many times", "Highlight every line of AI-generated notes", "Ask AI to remember the chapter for you"], "Testing yourself (active recall) builds much stronger memory than re-reading."),
      q("ar09", "How can you best use AI to practise competency-based questions for a Science chapter?", ["Ask for 5 case-study questions with a step-wise marking scheme, answer them yourself, then ask AI to grade your steps", "Ask AI to write a 2,000-word essay on the chapter", "Memorise the first paragraph AI generates", "Ask AI to predict the exact board paper"], "Attempt first, then check against a marking scheme. That’s exactly how board answers are marked."),
      q("ar10", "In an assertion–reason question, both statements are true, but the reason does NOT explain the assertion. Which option do you choose?", ["Both A and R are true, but R is not the correct explanation of A", "Both A and R are true, and R is the correct explanation of A", "A is true, but R is false", "A is false, but R is true"], "First check if each statement is true. Then ask: does R actually explain why A happens?"),
      q("ar11", "Assertion (A): Pasting your own written answer into AI and asking it to grade you against a board marking scheme can improve your exam performance. Reason (R): Board examiners award marks for specific keywords, diagrams and logical steps — not just the final line. Choose the correct option.", ["Both A and R are true, and R is the correct explanation of A", "Both A and R are true, but R is not the correct explanation of A", "A is true, but R is false", "A is false, but R is true"], "Because marks are given step by step, practising against a marking scheme shows you exactly where marks are lost."),
      q("ar12", "AI grades your answer 5/5, but your teacher gives it 3/5. What is the best conclusion?", ["AI marking is only a practice guide; the official marking scheme and your teacher decide", "Your teacher must be wrong", "AI is always stricter than teachers", "Marking schemes don’t matter"], "Use AI grading for practice, and compare it with official sample-paper marking schemes and your teacher’s feedback."),
      q("ar13", "Which of these is an honest use of AI for a school holiday project?", ["Asking AI to suggest project angles and help organise an outline, then researching and writing it yourself", "Generating the whole report with AI and printing it under your name", "Copying AI-generated references without checking that the books exist", "Using AI to paraphrase a friend’s assignment"], "AI can help you start; the research, thinking and writing must be yours — and say how you used AI."),
      q("ar14", "AI gives you three references for your project. Before using them, you should…", ["Check that each source really exists and says what AI claims", "Use them — AI always cites real books", "Add more references AI suggests to look thorough", "Remove the author names"], "AI can invent books, papers and links that look real. Never cite what you haven’t checked."),
      q("ar15", "A forwarded video shows an official announcing that board exams are cancelled, but the lip movements look slightly blurry. What should you do first?", ["Treat it as a possible deepfake and check the official board website", "Forward it to all your classmates", "Stop studying for the exam", "Ask a chatbot whether the video is legally binding"], "Official announcements appear on the board’s own website (for CBSE, cbse.gov.in). Verify before you believe or share."),
      q("ar16", "You get a call in your cousin’s voice asking you to urgently send money to a new UPI ID. What is the safest step?", ["Hang up and call your cousin back on their known number, and tell a parent", "Send the money quickly — it’s an emergency", "Share your UPI PIN so they can take it themselves", "Ask them to send a voice note to prove it’s them"], "AI can clone voices from short clips. Always verify through a number you already know."),
      q("ar17", "Which detail is safe to include when you ask AI for feedback on an essay?", ["The essay text itself, with no personal details", "Your home address", "Your Aadhaar number", "Your account passwords"], "Share only what the task needs — never personal identifiers."),
      q("ar18", "Which statement about AI and careers is most accurate?", ["AI is changing medicine, commerce, law, design and science, so people who use it well and think critically will stay ahead", "AI will do every job, so studying is pointless", "Only computer engineers need to understand AI", "AI skills only matter after you finish college"], "AI is becoming a tool in almost every field. Judgement, communication and subject knowledge still matter most."),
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
  blurb: "Turn AI into a personal 24/7 tutor — master tough chapters, practise competency-based questions and score higher without taking shortcuts. For Classes 9–12.",
  overview: md(`
    Board exams, competitive entrance tests and a heavy syllabus — while AI tools are everywhere. Most students use AI the wrong way: they copy homework answers and find they’ve learned nothing when exam day arrives.

    This course shows you how to flip that and use AI as a **personal study coach, not a shortcut machine**:

    - **Solve doubts step by step** in Maths and Science — with hints, not ready-made answers
    - **Decode tough textbook paragraphs** with everyday analogies, and find the exact step where your working went wrong
    - **Turn any NCERT or board chapter** into a one-page blueprint, recall questions and flashcards
    - **Practise competency-based and case-study questions**, then grade yourself like a strict board examiner
    - **Spot deepfakes and fake exam circulars**, use AI honestly in projects, and see where AI fits into your future career

    12 short lessons with hands-on activities and real exam situations. No coding needed.
  `),
  outcomes: [
    "Explain how generative AI works — and why it sometimes invents wrong answers",
    "Use AI as a patient tutor that guides you to the answer in Maths and Science instead of handing it over",
    "Turn any textbook chapter into crisp summaries, rapid-fire recall questions and flashcards",
    "Practise competency-based and case-study questions, and grade your answers against step-wise marking schemes",
    "Identify deepfakes, AI-generated misinformation, fake exam circulars and unreliable sources",
    "Use AI honestly in projects and assignments, and explore how AI is reshaping future careers",
  ],
  modules: [
    k2.mod("ar-m1", "Inside the AI brain (and why it makes mistakes)", [
      k2.lesson("ar-l1", "How generative AI actually works", 8, [
        k2.text(`
          ## What really happens when you ask a chatbot
          {{name}}, tools like **ChatGPT, Gemini, Claude, Copilot** and **Meta AI** are called **large language models**. They were trained on an enormous amount of text — books, websites, articles — and learned one skill extremely well:

          **Predicting the next word.**

          When you ask a question, the model picks a likely next word, then the next, then the next, until an answer appears. It isn’t looking up your NCERT book. It isn’t “thinking” about your syllabus. It is matching patterns — very, very fast.

          Play the game below to see it for yourself.
        `),
        k2.demo("next-word"),
        k2.text(`
          ### Why this matters for your exams
          - **Fluent ≠ correct.** A pattern-matcher can write a beautiful answer that is completely wrong.
          - **It doesn’t know your syllabus.** Boards revise syllabi and marking patterns; a model may not know the latest changes.
          - **It doesn’t understand like you do.** It can explain photosynthesis perfectly and still mix up a formula in the next line.
        `),
        k2.tip("The golden rule", "For board exams, your **NCERT / board textbook** and your **teacher** are the reference. Use AI to understand and practise — and check anything you will write in the exam."),
        k2.quiz("Why can a chatbot give a fluent answer that is wrong?", ["It predicts likely words rather than checking facts", "It is designed to trick students", "It only works in English", "It copies Wikipedia exactly"], "Fluent is not the same as correct."),
      ]),
      k2.lesson("ar-l2", "The “confident liar” trap: hallucinations", 9, [
        k2.text(`
          ## When AI makes things up
          Because a chatbot predicts likely words, it sometimes produces something that **sounds perfect but is false** — a fake formula, a wrong date, a flawed maths step, even a book that doesn’t exist. This is called a **hallucination**.

          It doesn’t mean the AI is lying on purpose. It simply has no built-in way of knowing what is true.

          ### Catch it like a topper
          1. **Surprised? Check.** Anything new or surprising gets checked in your textbook.
          2. **Numbers, dates, formulas, names** — always verify. These are where hallucinations hide.
          3. **Ask for the source**, then check the source really exists.
        `),
        k2.spot("The AI revision sheet", `
          {{name}} asked a chatbot for a quick revision sheet mixing Physics, Chemistry and History. It looks great — but some lines are wrong. Tap every line you think is a mistake.
        `, [
          ["The first equation of motion is v = u − at.", "It is v = u + at. When a body slows down, the acceleration a is simply negative — the formula stays the same."],
          "The SI unit of force is the newton (N).",
          ["The SI unit of acceleration is m/s.", "It is m/s² (metres per second squared) — the change in velocity every second."],
          "A solution with pH less than 7 is acidic.",
          ["The Dandi March took place in 1942.", "The Dandi March (Salt Satyagraha) was in 1930. 1942 was the Quit India Movement."],
          "The Constitution of India came into effect on 26 January 1950.",
          ["Dr B. R. Ambedkar was India’s first Prime Minister.", "Jawaharlal Nehru was the first Prime Minister. Dr Ambedkar chaired the Drafting Committee of the Constitution."],
        ]),
        k2.sort("Can you trust AI with this?", "Which jobs is a chatbot usually good at, and which need extra checking?", ["👍 Usually good at", "⚠️ Check carefully"], [
          ["Explaining a concept in a new way, with an example", 0, "Re-explaining ideas is one of AI’s strengths."],
          ["Exact dates, numbers and statistics", 1, "Precise facts are where hallucinations hide. Check them."],
          ["Making practice questions and flashcards", 0, "Great for revision — but check the answers against your book."],
          ["Long multi-step maths without showing working", 1, "Small slips early on can ruin the whole answer. Ask it to show every step, and check them."],
          ["Feedback on the structure and clarity of your writing", 0, "Helpful — as long as you do the rewriting yourself."],
          ["Your board’s latest syllabus and marking rules", 1, "Syllabi change. Check the official board website and your teacher."],
          ["Book titles, research papers and website links", 1, "AI can invent sources that look completely real."],
        ]),
        k2.quiz("Which of these should you ALWAYS verify before writing it in an exam?", ["Formulas, dates and numbers from AI", "Your own handwriting", "The question paper’s instructions", "Nothing — AI checks itself"], "Precise facts are exactly where AI slips. A quick textbook check saves marks."),
      ]),
      k2.lesson("ar-l9", "Tutor vs. shortcut machine", 8, [
        k2.text(`
          ## Why copying feels good and works badly
          Copying an AI answer into your notebook *feels* like progress. The page is full; the homework is done. But on exam day there is no AI — only you, a pen and three hours.

          Learning research is clear: your memory gets stronger when **you** pull out the answer — when you struggle a little, try, get it wrong and fix it. Reading a ready-made answer skips exactly the part that builds memory.

          - 📄 **Shortcut machine:** “Give me the answer.” You read it. Feels fast. Gone by exam day.
          - 🧠 **Personal tutor:** “Give me a hint.” You produce it. Feels harder. Still there in the exam hall.
        `),
        k2.sort("Builds marks or just looks done?", "Sort each way of using AI.", ["🧠 Builds real marks", "📄 Just looks done"], [
          ["Asking for one hint at a time on a numerical", 0, "You still do the thinking — that’s what the exam tests."],
          ["Pasting all of Exercise 5.3 and copying the solutions", 1, "The notebook is full, but your brain practised nothing."],
          ["Answering AI’s recall questions from memory", 0, "Pulling answers out of memory is the strongest way to revise."],
          ["Asking AI for “notes” and highlighting them", 1, "Highlighting someone else’s notes feels busy but builds very little."],
          ["Writing your answer first, then asking AI to check it", 0, "Attempt first, then feedback — the topper’s method."],
          ["Asking AI to write your lab record conclusions", 1, "You lose the chance to understand your own experiment — and it isn’t honest."],
        ]),
        k2.choices("The night before the test", `
          {{name}}, it’s 10 pm and you have a Chemistry test tomorrow on *Chemical Reactions and Equations*. You haven’t revised. What do you do?
        `, [
          ["Ask AI to quiz me with 10 quick questions, answer from memory, then revise only what I got wrong", "best", "Smart — you’re practising recall and focusing your limited time on your weak spots."],
          ["Read my textbook chapter once, carefully", "okay", "Better than nothing! But testing yourself afterwards would make it stick far better."],
          ["Ask AI for a summary and read it three times", "risky", "Re-reading feels productive but fades fast — and you don’t know if the summary is accurate."],
          ["Ask AI to write answers to likely questions and memorise them word for word", "risky", "Memorised answers break the moment the question is phrased differently — and board questions often are."],
        ]),
        k2.quiz("Why does producing the answer yourself help more than reading AI’s answer?", ["Pulling information out of memory makes it much stronger", "It is faster", "AI answers are always wrong", "Teachers prefer messy handwriting"], "Effortful recall is what builds lasting memory."),
      ]),
    ]),
    k2.mod("ar-m2", "Your 24/7 step-by-step doubt solver", [
      k2.lesson("ar-l3", "The “guide me, don’t tell me” method", 10, [
        k2.text(`
          ## Make AI coach you, not do it for you
          Stuck on a Physics numerical or a Maths proof? Don’t ask for the answer. Ask AI to **guide** you — one hint at a time — so you reach the answer yourself. That’s the skill the board exam actually tests.

          ### The coaching recipe
          1. **Context** — your class, board and chapter
          2. **The problem** — paste it exactly
          3. **The rule** — “Don’t give me the solution”
          4. **The pace** — “One hint at a time; wait for my reply”

          Build your own coaching prompt below.
        `),
        k2.builder("Build your coaching prompt", [
          ["Context", ["I’m a Class 10 CBSE student studying Quadratic Equations.", "I’m a Class 12 student preparing for boards and JEE, studying Electrostatics.", "I’m a Class 11 student studying Laws of Motion for my school exam."]],
          ["The problem", ["Here is the problem: [paste it exactly].", "Here is the proof I’m stuck on: [paste it].", "Here is the numerical with the given values: [paste it]."]],
          ["The rule", ["Don’t give me the full solution.", "Don’t solve it for me — I want to work it out myself.", "Don’t show the final answer even if I ask once."]],
          ["The pace", ["Give me one hint at a time and wait for my reply.", "Ask me one guiding question at a time, and only give a hint if I’m stuck twice.", "Tell me which concept or formula to start with, then wait."]],
        ]),
        k2.choices("The numerical at midnight", `
          {{name}}, you’re stuck on a Class 11 numerical about a ball thrown upwards. You ask AI for a hint, it gives one, and you’re still stuck. What next?
        `, [
          ["Tell AI exactly what I tried and where I’m confused, and ask for the next hint", "best", "Perfect. Showing your attempt lets the hint target your real confusion — that’s how a good tutor works."],
          ["Note the doubt and ask my teacher tomorrow", "okay", "Good habit! Teachers are the best tutors. Try one more targeted hint tonight so your question tomorrow is sharper."],
          ["Say “just give me the answer”", "risky", "You’ll finish the question, but you won’t be able to solve the next one on your own — which is what the exam needs."],
        ]),
        k2.activity("Solve one real doubt (10 minutes)", `
          Pick one doubt from this week’s homework. Use the prompt you built above.

          When you finish, solve **one similar problem without AI** to prove you’ve really got it.
        `),
        k2.quiz("Why ask AI for hints instead of the full solution?", ["You do the thinking, so you can solve similar questions alone in the exam", "Hints are faster than solutions", "AI can’t write full solutions", "Teachers check your chat history"], "The exam tests whether you can do it — so practise doing it."),
      ]),
      k2.lesson("ar-l10", "Decoding tough textbook paragraphs", 9, [
        k2.text(`
          ## When a paragraph makes no sense
          Some textbook paragraphs are dense: the nephron in Biology, opportunity cost in Economics, the causes of a revolution in History. AI is excellent at **re-explaining** — with an analogy, a flowchart or simpler words.

          But remember: the exam still wants the **textbook terms**. So always ask for two things:
          1. An explanation you **understand** (analogy, story, flowchart)
          2. The **key terms** you must use in a board answer
        `),
        k2.prompt(`
          I'm a Class [9/10/11/12] student. Here is a paragraph from my [subject] textbook: [paste paragraph]. Explain it using an everyday analogy from Indian life. Then turn it into a simple step-by-step flowchart in text. Finally, list the 5 key terms I must use when I write about this in a board exam.
        `, "Decode-a-paragraph prompt"),
        k2.choices("The Economics chapter", `
          {{name}}, your Class 11 Economics chapter explains **opportunity cost** in a long, technical paragraph. You ask AI to simplify it. It replies with a lovely story about choosing between a cricket match and a movie — but doesn’t use the textbook definition at all. What do you do?
        `, [
          ["Keep the story to understand it, then ask AI for the precise textbook definition and key terms to use in an answer", "best", "Exactly. The story builds understanding; the definition and key terms earn the marks."],
          ["Write the cricket story in my exam answer", "risky", "The examiner is looking for the definition and the right terms. A story alone can lose most of the marks."],
          ["Ignore AI and just memorise the textbook paragraph", "okay", "That can work for the definition — but understanding it first makes it far easier to remember and apply."],
        ]),
        k2.cards("Analogies that unlock concepts", [
          ["Mitochondria", "Analogy: the cell’s power station. Exam terms: site of aerobic respiration; the energy released is stored as ATP."],
          ["Opportunity cost", "Analogy: choosing the movie means losing the match. Exam terms: value of the next best alternative forgone."],
          ["Electric current", "Analogy: water flowing through a pipe. Exam terms: rate of flow of charge; I = Q/t; unit ampere."],
          ["Separation of powers", "Analogy: a cricket match’s players, umpires and rule-makers. Exam terms: legislature, executive and judiciary."],
          ["Enzyme", "Analogy: a key that fits one lock. Exam terms: biological catalyst; specific to its substrate."],
        ]),
        k2.quiz("AI explains a concept with a great analogy. What should you add before writing it in an exam?", ["The precise textbook definition and key terms", "More analogies", "Nothing — analogies get full marks", "A drawing of the analogy"], "Analogies help you understand; board answers are marked on correct terms and steps."),
      ]),
      k2.lesson("ar-l11", "Finding your exact mistake", 9, [
        k2.text(`
          ## Don’t just get the right answer — find the wrong step
          When your answer doesn’t match the answer key, the worst thing to do is copy the correct solution. You’ll make the **same mistake again** in the exam.

          Instead, paste **your own rough working** into AI and ask: *“Where does my logic first go wrong?”* Then fix that step yourself.

          ### Try it: spot the broken step
          A student solved this equation:

          **Solve: 3(x − 2) = 2x + 5**

          1. 3(x − 2) = 2x + 5
          2. 3x − 2 = 2x + 5
          3. 3x − 2x = 5 + 2
          4. x = 7

          They checked: 3(7 − 2) = 15, but 2(7) + 5 = 19. It doesn’t work! So where did it break?
        `),
        k2.quiz("In which step does the logic FIRST go wrong?", ["Step 2 — the 3 must multiply both terms: 3x − 6, not 3x − 2", "Step 1 — the question was copied wrongly", "Step 3 — moving terms across the equals sign", "Step 4 — the subtraction"], "Steps 3 and 4 follow correctly from step 2 — the mistake is the bracket. Done right: 3x − 6 = 2x + 5, so x = 11. Check: 3(9) = 27 and 2(11) + 5 = 27. ✓"),
        k2.prompt(`
          I'm a Class [10] student. Here is my working for this question: [paste question]. My steps: [paste every step exactly as you wrote it]. Don't give me the correct solution. Tell me the number of the first step where my logic goes wrong, and give me a hint about why — then let me fix it myself.
        `, "Find-my-mistake prompt"),
        k2.tip("Keep a mistake log", "Make a page at the back of each notebook called **My Mistakes**. Every time you find a broken step, write the mistake and the fix in one line. Revise this page before every exam — it’s the most personal revision sheet you’ll ever have."),
        k2.activity("Find one real mistake (10 minutes)", `
          Take a question you got wrong in a recent test or homework.

          1. Paste your **own** working into AI with the prompt above.
          2. Fix the step yourself.
          3. Add one line to your **My Mistakes** log.
        `),
      ]),
    ]),
    k2.mod("ar-m3", "Active revision & board exam mastery", [
      k2.lesson("ar-l4", "One-page chapter blueprints", 9, [
        k2.text(`
          ## A whole chapter on one page
          Before an exam you don’t have time to re-read 30 pages. A **chapter blueprint** fits everything that matters onto one page:

          - **Key definitions** (in textbook language)
          - **Formulas, equations and diagrams** to know
          - **Common exam traps** — where students usually lose marks
          - **5 recall questions** to test yourself

          AI can draft a blueprint in a minute. **You** check it against the textbook and fill the gaps — that checking *is* revision.
        `),
        k2.prompt(`
          I'm a Class [10] CBSE student. Create a one-page blueprint of the NCERT chapter "[chapter name]". Include: key definitions in textbook language, all formulas or chemical equations, the diagrams I must know, 3 common exam traps where students lose marks, and 5 short recall questions without answers. Keep it to one page.
        `, "Chapter-blueprint prompt"),
        k2.cards("Sample blueprint: Acids, Bases and Salts (Class 10)", [
          ["pH scale", "From 0 to 14. Below 7 is acidic, 7 is neutral, above 7 is basic."],
          ["Neutralisation", "Acid + base → salt + water."],
          ["Baking soda", "Sodium hydrogencarbonate, NaHCO₃."],
          ["Plaster of Paris", "Calcium sulphate hemihydrate, CaSO₄·½H₂O."],
          ["Bleaching powder", "CaOCl₂ — made by passing chlorine through dry slaked lime."],
          ["Exam trap", "Diluting an acid: always add acid to water slowly, never water to acid — the reaction gives out a lot of heat."],
        ]),
        k2.sort("Active or passive revision?", "Which of these actually build memory?", ["⚡ Active", "😴 Passive"], [
          ["Covering the blueprint and writing the formulas from memory", 0, "Recall from memory — the strongest revision there is."],
          ["Reading the chapter again from the start", 1, "Feels safe, but fades fast."],
          ["Answering 5 recall questions, then checking", 0, "Testing yourself shows what you really know."],
          ["Colouring the headings neatly", 1, "Pretty notes, little learning."],
          ["Explaining the chapter aloud to a friend without notes", 0, "Teaching forces you to recall and organise."],
          ["Watching a summary video at 2× speed", 1, "Easy to watch, easy to forget — unless you test yourself after."],
        ]),
        k2.quiz("AI made your chapter blueprint. What’s the most important next step?", ["Check it against your textbook and fix anything wrong or missing", "Print it and frame it", "Trust it fully — AI read the whole chapter", "Memorise it without reading the chapter"], "Checking the blueprint against the book catches AI’s mistakes — and is itself great revision."),
      ]),
      k2.lesson("ar-l5", "Competency-based & case-study drills", 10, [
        k2.text(`
          ## The questions boards ask now
          Board papers increasingly test **competency** — whether you can *apply* what you learned, not just repeat it. A large share of marks now comes from:

          - **Case-based / source-based questions** — a passage, table or situation, followed by questions
          - **Assertion–reason questions** — two statements; you judge each and the link between them
          - **Application questions** — real-life problems that use the concept

          AI can generate unlimited practice in these styles. The rule: **attempt first, check later.**
        `),
        k2.text(`
          ### How to crack assertion–reason
          1. Is the **Assertion (A)** true?
          2. Is the **Reason (R)** true?
          3. If both are true — does R **explain why** A happens?

          Try one:

          **Assertion (A):** Respiration is an exothermic process.
          **Reason (R):** Energy is released during respiration.
        `),
        k2.quiz("Choose the correct option for the assertion–reason question above.", ["Both A and R are true, and R is the correct explanation of A", "Both A and R are true, but R is not the correct explanation of A", "A is true, but R is false", "A is false, but R is true"], "Respiration releases energy, and a process that releases heat energy is exothermic — so R explains A."),
        k2.sort("Name that question type", "Sort each question into its board-exam type.", ["Assertion–reason", "Case / source-based", "Direct recall"], [
          ["“A: Copper does not react with dilute HCl. R: Copper is less reactive than hydrogen.”", 0, "Two statements to judge, and the link between them."],
          ["“Read the passage about a farmer’s soil test report and answer the questions that follow.”", 1, "A real-life situation followed by questions."],
          ["“Define power. State its SI unit.”", 2, "Straight recall of a definition."],
          ["“Study the table of rainfall data for four states and answer…”", 1, "Data to interpret — a source-based question."],
          ["“State Ohm’s law.”", 2, "Recall of a law."],
          ["“A: The Moon has no atmosphere. R: The Moon’s gravity is too weak to hold gases.”", 0, "Judge A, judge R, then check if R explains A."],
        ]),
        k2.prompt(`
          Create 3 competency-based questions for Class [10] [Science], chapter "[chapter name]", in the latest CBSE style: one case-based question with 3 sub-parts, one assertion-reason question with the four standard options, and one 3-mark application question. Give a step-wise marking scheme, but hide it until I reply with my answers.
        `, "Competency-drill prompt"),
        k2.warn("Check against official papers", "AI questions are practice, not predictions — and AI can get answers wrong. Compare with your board’s **official sample papers and marking schemes** (CBSE publishes them on cbseacademic.nic.in), and ask your teacher when in doubt."),
      ]),
      k2.lesson("ar-l12", "Grading yourself with marking schemes", 9, [
        k2.text(`
          ## Think like the examiner
          Board answers are marked **step by step**. Examiners look for specific things:

          - The **key terms** from the textbook
          - **Correct steps** and **units** in numericals
          - **Labelled diagrams** where asked
          - A **clear final answer**

          You can lose half a mark for a missing unit, even with the right number. So practise like this: write your answer **on paper**, type it in (or describe your diagram), and ask AI to mark it like a strict examiner.
        `),
        k2.prompt(`
          Act as a strict CBSE Class [10] [Science] board examiner. Here is the question: [paste question] ([3] marks). Here is my answer: [paste your answer]. Mark it step by step using a typical CBSE marking scheme. Tell me exactly where I lost marks — half marks too — and what keyword, step, unit or diagram label was missing. Don't rewrite the full answer for me.
        `, "Strict-examiner prompt"),
        k2.choices("The generous AI", `
          {{name}}, you write a 3-mark answer on *why we need a separate double circulation in humans*. AI gives you **3/3** and says “Excellent!” — but you’re not sure you mentioned oxygenated and deoxygenated blood. What do you do?
        `, [
          ["Ask AI to mark again strictly against the marking scheme, list the expected points, and compare them with my answer myself", "best", "Exactly. AI can be too kind. Checking the expected points yourself shows where real examiners would cut marks."],
          ["Show the answer to my teacher too", "okay", "Great idea — your teacher’s feedback is the real benchmark. Do it alongside your own check."],
          ["Take the 3/3 and move on", "risky", "AI grading can be generous or simply wrong. If the key terms are missing, the board examiner won’t give 3/3."],
        ]),
        k2.activity("One answer, two drafts (15 minutes)", `
          1. Pick a 3-mark question from a recent sample paper and write your answer on paper.
          2. Get it marked with the strict-examiner prompt.
          3. Rewrite it yourself, fixing only what was missing.
          4. Compare your draft with the **official marking scheme** if one is available.
        `),
        k2.quiz("Why practise with step-wise marking?", ["Board examiners award marks for specific steps, keywords and units — not just the final answer", "It makes answers longer", "AI always marks exactly like the board", "Only the final answer is marked"], "Knowing where the marks are lets you make sure every one of them is on your paper."),
      ]),
    ]),
    k2.mod("ar-m4", "Digital safety, academic honesty & future careers", [
      k2.lesson("ar-l6", "Deepfakes & exam rumours", 9, [
        k2.text(`
          ## Not everything that looks official is real
          AI can now create **realistic fake videos, cloned voices and official-looking documents**. Around exam season, fake circulars and “paper leak” messages spread fast in class WhatsApp groups.

          ### Before you believe or share
          - **Pause** — panic, shock and urgency are warning signs.
          - **Go to the source** — exam news appears on the board’s official website (for CBSE, **cbse.gov.in**; for ICSE/ISC, **cisce.org**) and your school.
          - **Check fact-checkers** — the government’s **PIB Fact Check** regularly flags fake circulars.
          - **Look closely** — blurry lip movements, odd hands, strange logos, spelling mistakes, wrong dates.
          - **Don’t forward** what you haven’t verified.
        `),
        k2.sort("Red flag or reliable?", "Each card describes something you see during exam season.", ["🚩 Red flag", "✅ Reliable"], [
          ["A “circular” shared as a forwarded image, with no link to the board’s website", 0, "Anyone can make an official-looking image. Check the board’s site."],
          ["A notice listed on cbse.gov.in", 1, "The board’s own website is the official source."],
          ["“Leaked paper — pay ₹499 on this UPI ID to get it tonight!”", 0, "Classic scam. Real papers are not sold — and buying a ‘leak’ can get you in serious trouble."],
          ["A video of an official where the lips don’t quite match the words", 0, "A common sign of a deepfake."],
          ["Your school’s principal announces the date change in assembly", 1, "An official announcement from your own school."],
          ["“Forwarded many times — share with all students urgently!!”", 0, "Nobody knows where it came from, and urgency is a pressure tactic."],
        ]),
        k2.choices("The “exams cancelled” video", `
          {{name}}, a video lands in your class group showing a famous official announcing that this year’s board exams are **cancelled**. The lip movements look slightly blurry. Everyone is celebrating. What do you do?
        `, [
          ["Treat it as a possible deepfake, check the official board website, and tell the group what I found", "best", "Exactly right. Checking the official source takes a minute — and you stop a rumour spreading."],
          ["Keep studying and ignore it", "okay", "Smart to keep studying! But checking and sharing the truth could stop your classmates from losing study time."],
          ["Forward it to other groups", "risky", "Forwarding an unverified video spreads panic and misinformation — even if you didn’t make it."],
          ["Stop studying — exams are off!", "risky", "Never act on an unverified video. If it’s fake, you lose precious revision days."],
        ]),
        k2.choices("The cloned voice", `
          Your phone rings. It sounds exactly like your cousin: *“I’m in trouble — please send ₹5,000 to this new UPI ID right now, and don’t tell anyone!”*
        `, [
          ["Hang up, call my cousin back on their known number, and tell a parent", "best", "Perfect. AI can clone a voice from a short clip online. Calling back on a known number beats any clone."],
          ["Ask a personal question only my cousin would know", "okay", "A good instinct — but scammers can find a lot online. Calling back on a known number is safer."],
          ["Send the money — it’s an emergency", "risky", "Urgency plus secrecy plus a new UPI ID is a classic scam pattern. If it happens, report it on 1930 or cybercrime.gov.in."],
        ]),
        k2.quiz("Where should you check if a board-exam notice is genuine?", ["The board’s official website and your school", "A forwarded WhatsApp image", "A chatbot", "The comments section of the video"], "Official announcements come from official sources."),
      ]),
      k2.lesson("ar-l7", "The golden rules of project honesty", 9, [
        k2.text(`
          ## Brainstorm with AI. Build it yourself.
          There’s a clear line between **using AI to think better** and **submitting AI’s work as your own**. Teachers set different rules, so always follow your teacher’s and your board’s guidelines first.

          ### The golden rules
          1. **AI can help you start** — ideas, angles, an outline, feedback.
          2. **You do the research, thinking and writing** — in your own words.
          3. **Never fake** data, survey results, experiments or sources.
          4. **Check every reference** — AI can invent books and links that look real.
          5. **Declare it** — add a short note saying how you used AI.
        `),
        k2.sort("Traffic light: project edition", "Sort each use of AI for a school project.", ["🟢 Go ahead", "🟡 Check with teacher", "🔴 Not okay"], [
          ["Asking AI for 5 project angles on water conservation", 0, "Brainstorming is a great use — you still choose and develop the idea."],
          ["Asking AI for feedback on the structure of my draft", 0, "Feedback on your own work helps you improve it."],
          ["Using AI-generated images in my project file", 1, "Some teachers allow it — ask first, and label them as AI-generated."],
          ["Asking AI to fix grammar in my final report", 1, "Rules differ. Check with your teacher, and mention it in your AI note."],
          ["Asking AI to make up survey results because I ran out of time", 2, "Fabricating data is dishonest — and it can get the whole project rejected."],
          ["Submitting an AI-written report under my name", 2, "That isn’t your work. It’s dishonest, and you won’t be able to answer viva questions on it."],
          ["Copying AI’s references without checking them", 2, "AI often invents sources. Citing a book that doesn’t exist is a serious academic mistake."],
        ]),
        k2.choices("The deadline", `
          {{name}}, your Social Science project on *Sustainable development* is due tomorrow. A friend says: “Just let AI write it — no one will know.” What do you do?
        `, [
          ["Use AI for an outline and feedback, write it myself tonight, and add an AI note", "best", "Honest and smart. You submit your own work, and you can explain every line in the viva."],
          ["Ask my teacher for one extra day", "okay", "A reasonable option — many teachers prefer an honest request to a rushed or copied project."],
          ["Let AI write it and change a few words", "risky", "It’s still not your work, and teachers increasingly ask questions that reveal it. You also lose the learning."],
        ]),
        k2.text(`
          ### Write your AI note
          *“I used AI to **suggest three possible project angles** and to **give feedback on the structure of my first draft**. All research, analysis and writing are my own. I checked every source myself.”*
        `),
        k2.quiz("Which is an honest use of AI for a project?", ["Using AI for ideas and feedback, writing it yourself and declaring how you used AI", "Submitting AI’s report as your own", "Asking AI to invent survey data", "Copying AI’s references without checking"], "Your work, your words — and be open about how AI helped."),
      ]),
      k2.lesson("ar-l8", "AI & your career path (beyond engineering)", 9, [
        k2.text(`
          ## AI is in almost every career now
          AI isn’t only for coders. It is becoming a tool in nearly every field — and the people who use it **well, critically and responsibly** will stay ahead.

          Flip through the cards to see how.
        `),
        k2.cards("AI across careers", [
          ["Medicine", "AI helps doctors spot patterns in X-rays and scans. The doctor still makes the diagnosis and talks to the patient."],
          ["Commerce & finance", "AI flags unusual transactions to catch fraud and helps analyse markets. Humans still make the decisions and take responsibility."],
          ["Law", "AI searches thousands of past judgments in seconds. Lawyers still build the argument and represent the client."],
          ["Design & media", "AI drafts ideas, images and layouts quickly. Designers bring taste, originality and understanding of people."],
          ["Agriculture", "AI apps can identify crop diseases from leaf photos and help with weather planning. Farmers combine it with local knowledge."],
          ["Science & research", "AI helps analyse huge datasets and suggest experiments. Scientists still ask the questions and check the results."],
        ]),
        k2.text(`
          ### The human skills that keep you ahead
          - **Subject knowledge** — you can only check AI if you know the subject
          - **Critical thinking** — spotting when AI is wrong
          - **Communication** — explaining, persuading, listening
          - **Ethics and judgement** — deciding what *should* be done
          - **Curiosity** — asking better questions than anyone else

          Interested in AI itself? CBSE offers **Artificial Intelligence** as a subject in many schools from Class 9 to 12 — ask your school if it’s available.
        `),
        k2.choices("The career worry", `
          {{name}}, you want to become a doctor. A relative says: *“Why study so hard? AI will replace doctors anyway.”* What do you think?
        `, [
          ["Keep going — learn the subject deeply and learn to use AI as a tool, because doctors who use AI well will be in demand", "best", "Exactly. AI supports experts; it needs people who understand the subject to check it and take responsibility."],
          ["Switch to computer science, just in case", "okay", "A fine career if it interests you — but don’t choose out of fear. AI is changing every field, including computer science."],
          ["Stop studying — AI will do everything", "risky", "AI makes mistakes and can’t take responsibility for a patient. Deep knowledge matters more, not less."],
        ]),
        k2.points([
          "Chatbots predict words — fluent is not the same as correct",
          "Verify formulas, dates, numbers and sources against your textbook",
          "Ask for hints, not answers — and find your exact mistake",
          "Revise actively: blueprints, recall questions and flashcards",
          "Attempt competency questions first, then grade yourself like an examiner",
          "Verify before you share; never forward fake circulars",
          "Brainstorm with AI, build it yourself, and declare how you used it",
        ], "Key takeaways"),
        k2.reflect("Which career interests you most, and what is one way AI is changing it?"),
      ]),
    ]),
  ],
};
