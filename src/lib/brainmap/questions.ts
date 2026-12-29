import type { Picture, PartId, SkillId, TestOption, TestQuestion } from "./config";
import { bars, code, desk, dotted, folding, layouts, map, park, robot, row, sheet, single, svg, label, type ShapeName } from "./art";

/**
 * The 20 BrainMap questions. SERVER ONLY: import from server actions and pages, never from a client component.
 * `options[0]` is always the correct one; options are shuffled separately for every student before they are sent.
 * Every student gets the same 20 questions in the same order, so ranks are fair.
 */
type BankQuestion = Omit<TestQuestion, "options"> & { options: [TestOption, ...TestOption[]]; why: string };

const pic = (s: string, alt: string): Picture => ({ svg: s, alt });
const words = (...t: string[]) => t.map((text) => ({ text })) as [TestOption, ...TestOption[]];
const pics = (...p: [string, string][]) => p.map(([s, alt]) => ({ picture: pic(s, alt) })) as [TestOption, ...TestOption[]];
const shapeOption = (s: ShapeName): [string, string] => [single(s), `A ${s}`];

const q = (part: PartId, skill: SkillId, id: string, rest: Omit<BankQuestion, "part" | "skill" | "id">): BankQuestion => ({ id, part, skill, ...rest });

export const QUESTIONS: BankQuestion[] = [
  // ───────────── Part 1 · Warm-Up ─────────────
  q(1, "visual", "bm01", {
    story: "Meera is making a paper border for Diwali. The shapes repeat in a pattern.",
    prompt: "Which shape goes in the empty box?",
    picture: pic(row(["circle", "triangle", "square", "circle", "triangle", "?"]), "A row of shapes: circle, triangle, square, circle, triangle, then an empty box."),
    options: pics(shapeOption("square"), shapeOption("circle"), shapeOption("triangle"), shapeOption("star")),
    why: "The pattern is circle, triangle, square, again and again.",
  }),
  q(1, "detective", "bm02", {
    story: "Four badges follow one secret rule, except one that was made by mistake.",
    prompt: "Which badge breaks the rule?",
    options: pics([dotted("hexagon", 5), "A six-sided badge with 5 dots"], [dotted("triangle", 3), "A three-sided badge with 3 dots"], [dotted("square", 4), "A four-sided badge with 4 dots"], [dotted("pentagon", 5), "A five-sided badge with 5 dots"]),
    why: "Each badge has as many dots as sides. The six-sided badge has only 5 dots.",
  }),
  q(1, "visual", "bm03", {
    story: "Robo is standing in front of a lamp.",
    prompt: "Which shadow belongs to Robo?",
    picture: pic(robot({ antenna: "right", armUp: "left" }), "A robot. Its antenna leans to the right side of the picture. The arm on the left side of the picture is up and the arm on the right side is down."),
    options: pics(
      [robot({ antenna: "right", armUp: "left", shadow: true }), "Shadow: antenna leans right, left arm up"],
      [robot({ antenna: "left", armUp: "left", shadow: true }), "Shadow: antenna leans left, left arm up"],
      [robot({ antenna: "right", armUp: "right", shadow: true }), "Shadow: antenna leans right, right arm up"],
      [robot({ antenna: "left", armUp: "right", shadow: true }), "Shadow: antenna leans left, right arm up"],
    ),
    why: "Match the antenna first, then the raised arm.",
  }),
  q(1, "focus", "bm04", {
    study: { ...pic(desk(["star", "book", "ball", "cup", "key"]), "On the desk, from left to right: a star, a book, a ball, a cup and a key."), seconds: 8, intro: "Look carefully at this desk. It will disappear!" },
    prompt: "One thing on the desk was swapped. What happened?",
    picture: pic(desk(["star", "book", "ball", "clock", "key"]), "On the desk now, from left to right: a star, a book, a ball, a clock and a key."),
    options: words("The cup became a clock", "The book became a clock", "The ball became a clock", "The key became a clock"),
    why: "The cup stood between the ball and the key. A clock is there now.",
  }),
  q(1, "ideas", "bm05", {
    story: "You unroll a big chart paper to paint a poster, but it keeps rolling itself up. There is no tape or glue.",
    prompt: "What is the quickest way to keep it flat while you paint?",
    options: words("Put a heavy book on each corner", "Roll it up tighter the same way", "Cut the chart into small pieces", "Sprinkle water all over the chart"),
    why: "Books can be weights too: a second use for an everyday object.",
  }),
  q(1, "questioning", "bm06", {
    story: "You are at a crowded railway station. Your train leaves from Platform 5 in ten minutes. A busy helper can answer just one question.",
    prompt: "Which question should you ask?",
    options: words("“Which way is Platform 5 from here?”", "“Do you know this station well?”", "“Is it always this crowded here?”", "“Are the trains good at this station?”"),
    why: "It asks for exactly the thing you need.",
  }),
  q(1, "detective", "bm07", {
    story: "Aman wrote in his diary: “We left home at 9 in the morning. The drive took one hour, so we reached the park at 8. We had lunch at 1 and were back home by 5.”",
    prompt: "They really did leave at 9. Which part of the diary cannot be true?",
    options: words("They reached the park at 8", "The drive took one hour", "They had lunch at 1", "They were back home by 5"),
    why: "Leaving at 9 and driving for an hour means they arrived at 10.",
  }),

  // ───────────── Part 2 · Brain Strengths ─────────────
  q(2, "focus", "bm08", {
    study: {
      ...pic(
        svg(360, 170, ["1.  Go UP 2 squares", "2.  Go RIGHT 3 squares", "3.  Go DOWN 1 square", "4.  Go LEFT 1 square"].map((t, i) => `<rect x="30" y="${6 + i * 41}" width="300" height="34" rx="8" fill="#fef3c7" stroke="#0f2a4a" stroke-width="2"/>${label(180, 29 + i * 41, t, 17)}`).join("")),
        "Mission: 1, go up 2 squares. 2, go right 3 squares. 3, go down 1 square. 4, go left 1 square.",
      ),
      seconds: 14,
      intro: "Remember this 4-step treasure mission. It will disappear!",
    },
    prompt: "Begin at START and follow the mission. What do you find?",
    picture: pic(
      map([["bell", 3, 2], ["key", 4, 2], ["book", 3, 3], ["cup", 4, 3], ["ball", 2, 2], ["leaf", 1, 3], ["star", 5, 1]]),
      "A map with 5 columns and 4 rows. START is column 1, row 1, at the bottom left. Row 1: star in column 5. Row 2: ball in column 2, bell in column 3, key in column 4. Row 3: leaf in column 1, book in column 3, cup in column 4.",
    ),
    options: words("The bell", "The key", "The book", "The ball"),
    why: "Up 2, right 3, down 1, left 1 ends on the bell.",
  }),
  q(2, "questioning", "bm09", {
    story: "Kabir needs text for a school poster on how plants make food. He asked an AI app, and it sent three long pages full of difficult words.",
    prompt: "Which single message will get him what he needs next?",
    options: words(
      "“Rewrite this as 4 short points in easy words for a school poster.”",
      "“This is too long and I did not understand most of it.”",
      "“Please explain again how plants make their food.”",
      "“Make it much better and more interesting for me, please.”",
    ),
    why: "It says the length, the kind of words and what it is for.",
  }),
  q(2, "visual", "bm10", {
    story: "Your class trip: bus at 7, museum at 9, lunch at 12, park at 2, home at 5. All day, friends keep asking, “What’s next?”",
    prompt: "Which picture layout would answer them fastest?",
    options: pics(
      [layouts.timeline, "A line with five points in order, each marked with a time"],
      [layouts.pie, "A circle cut into three slices"],
      [layouts.venn, "Two circles that overlap in the middle"],
      [layouts.tree, "One box at the top joined to three boxes below"],
    ),
    why: "A timeline shows what comes next, in order.",
  }),
  q(2, "ideas", "bm11", {
    story: "Your team must carry 20 marbles across the playground in one trip. You have no bag or box. You have an umbrella, a ruler, one sheet of newspaper and a full water bottle.",
    prompt: "Which plan is most likely to work?",
    options: words(
      "Open the umbrella, turn it upside down and carry the marbles inside",
      "Hold the newspaper flat like a tray and walk with the marbles on it",
      "Line up all the marbles along the ruler and balance it carefully",
      "Drop the marbles into the full water bottle and close the cap",
    ),
    why: "An upside-down umbrella is a big bowl. Marbles roll off anything flat, and a full bottle has no room.",
  }),
  q(2, "detective", "bm12", {
    story: "A smart robot looked at this chart of library books borrowed each day and said four things.",
    prompt: "Which thing did the robot get wrong?",
    picture: pic(bars(), "A bar chart of books borrowed. Monday 4, Tuesday 6, Wednesday 9, Thursday 7, Friday 2."),
    options: words(
      "“Every day, fewer books were borrowed than the day before.”",
      "“More books were borrowed on Wednesday than on any other day.”",
      "“More books were borrowed on Thursday than on Monday.”",
      "“Fewer books were borrowed on Friday than on any other day.”",
    ),
    why: "The number went up until Wednesday before it fell.",
  }),
  q(2, "focus", "bm13", {
    study: { ...pic(park(5), "A park with a sun, three birds, a house with two windows, a dog, a flag, and a tree with five apples."), seconds: 10, intro: "Look at every corner of this park. It will disappear!" },
    prompt: "Something quietly changed. What is it?",
    picture: pic(park(4), "The park now: a sun, three birds, a house with two windows, a dog, a flag, and a tree with four apples."),
    options: words("An apple is missing from the tree", "A bird has flown away", "The house has lost a window", "The flag has moved to the other side"),
    why: "The tree had 5 apples and now has 4.",
  }),
  q(2, "questioning", "bm14", {
    story: "Your friend is thinking of one of these: sparrow, parrot, crow, eagle, lion, cow, dog, goat. You may ask one yes-or-no question before you start guessing.",
    prompt: "Which question helps you the most, whether the answer is yes or no?",
    options: words("“Is it a bird?”", "“Is it the lion?”", "“Is it smaller than an elephant?”", "“Is it an animal or a bird?”"),
    why: "Four are birds and four are not, so either answer removes half the list.",
  }),
  q(2, "ideas", "bm15", {
    story: "The class dance starts in five minutes and the speaker has stopped working. You only have a phone, and its sound is too soft for the room.",
    prompt: "Which idea will make the music louder?",
    options: words(
      "Stand the phone inside a big, empty steel bowl",
      "Wrap the phone in a thick scarf to hold the sound in",
      "Press the phone’s speaker against a soft cushion",
      "Switch the phone to aeroplane mode to save power",
    ),
    why: "A hard, hollow bowl bounces the sound out. Soft cloth soaks it up.",
  }),

  // ───────────── Part 3 · Smart Challenge ─────────────
  q(3, "detective", "bm16", {
    story: "A key is hidden in one of three boxes: red, blue or green. Three chatbots each make one claim, but only ONE of them is telling the truth.\n\nBot A: “The key is in the red box.”\nBot B: “The key is not in the blue box.”\nBot C: “The key is not in the red box.”",
    prompt: "Where is the key?",
    options: words("In the blue box", "In the red box", "In the green box", "It is impossible to know"),
    why: "A and C say opposite things, so one of them is the truth-teller. That makes B false: the key is in the blue box.",
  }),
  q(3, "visual", "bm17", {
    story: "A square paper is folded twice, as shown. Then one hole is punched through all the layers, close to the folded corner.",
    prompt: "What will the paper look like when it is opened out?",
    picture: pic(folding(), "Step 1: the right half is folded over the left half. Step 2: the top half is folded down over the bottom half. Step 3: a small square is left, at the bottom left of the original sheet. Step 4: one hole is punched near the top-right corner of the small square, which was the middle of the sheet."),
    options: pics(
      [sheet([[38, 38], [62, 38], [38, 62], [62, 62]]), "Four holes close together around the middle"],
      [sheet([[12, 12], [88, 12], [12, 88], [88, 88]]), "Four holes, one near each outer corner"],
      [sheet([[38, 62], [62, 62]]), "Two holes side by side, just below the middle"],
      [sheet([[38, 12], [62, 12], [38, 88], [62, 88]]), "Two holes near the top edge and two near the bottom edge"],
    ),
    why: "Two folds make four layers, so four holes. The folded corner is the middle of the sheet.",
  }),
  q(3, "questioning", "bm18", {
    story: "Tomorrow you must give a 3-minute assembly speech on saving water to children of Classes 1–3. You will ask an AI helper once.",
    prompt: "Which message gives the AI everything it needs, with nothing left to guess?",
    options: words(
      "“Write a 3-minute speech on saving water for Classes 1–3. Use easy words, one short story and three tips for home.”",
      "“Write a detailed speech on saving water with facts, data and famous quotes. It must impress everyone in the assembly.”",
      "“I have to speak for 3 minutes to Classes 1–3 in tomorrow’s assembly. Write something short, sweet and easy to follow.”",
      "“Write a speech on saving water with easy words, a story and tips. Make it the right length and level for my assembly.”",
    ),
    why: "Topic, time, audience and style are all there. The others leave out the topic, the audience or the length.",
  }),
  q(3, "focus", "bm19", {
    study: { ...pic(code([["triangle", 3], ["circle", 7], ["square", 1], ["star", 9], ["diamond", 4]]), "From left to right: a triangle with 3, a circle with 7, a square with 1, a star with 9, a diamond with 4."), seconds: 12, intro: "Remember the shapes, their order and their numbers. They will disappear!" },
    prompt: "Add the number on the triangle to the number that came just after the star. What do you get?",
    options: words("7", "12", "4", "11"),
    why: "The triangle had 3. The diamond, just after the star, had 4. 3 + 4 = 7.",
  }),
  q(3, "ideas", "bm20", {
    story: "You are writing a story for a competition. The rule says every idea must be your own. You are stuck on the ending, and you may use an AI helper.",
    prompt: "Which way of using AI keeps the story truly yours and still gets you unstuck?",
    options: words(
      "Ask it for five “what if…?” questions about your story, then invent your own ending",
      "Ask it for five different endings, then join the best parts into one ending",
      "Ask it to write the ending, then change the names, places and some of the words",
      "Ask it which kind of ending readers like most, then have it write that one",
    ),
    why: "Questions wake up your own ideas. In the other plans, the ending comes from the AI.",
  }),
];
