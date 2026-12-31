import type { Picture, PartId, SkillId, TestOption, TestQuestion } from "./config";
import { bars, chains, code, desk, dotted, folding, label, machine, map, matrix, net, park, sheet, svg, tile } from "./art";

/**
 * The 20 BrainMap questions. SERVER ONLY: import from server actions and pages, never from a client component.
 * `options[0]` is always the correct one; options are shuffled separately for every student before they are sent.
 * Every student gets the same 20 questions in the same order, so ranks are fair.
 *
 * Each question needs two or more steps, and each wrong option is what a rushed or half-finished answer gives.
 * Arithmetic stays within Class 5, so Class 6 has a fair chance. To change the questions during a round, use new
 * ids and keep the old set (see ./questionsFirst and `bankOf` in ./store): tests already started need it.
 */
export type BankQuestion = Omit<TestQuestion, "options"> & { options: [TestOption, ...TestOption[]]; why: string };

const pic = (s: string, alt: string): Picture => ({ svg: s, alt });
const words = (...t: string[]) => t.map((text) => ({ text })) as [TestOption, ...TestOption[]];
const pics = (...p: [string, string][]) => p.map(([s, alt]) => ({ picture: pic(s, alt) })) as [TestOption, ...TestOption[]];

const q = (part: PartId, skill: SkillId, id: string, rest: Omit<BankQuestion, "part" | "skill" | "id">): BankQuestion => ({ id, part, skill, ...rest });

export const QUESTIONS: BankQuestion[] = [
  // ───────────── Part 1 · Warm-Up ─────────────
  q(1, "visual", "bm21", {
    story: "Meera is designing a tile wall. Every row follows the same two rules: one for the shapes and one for the dots.",
    prompt: "Which tile goes in the empty box?",
    picture: pic(
      matrix([["circle", 1], ["triangle", 2], ["square", 3], ["triangle", 2], ["square", 3], ["circle", 5], ["square", 1], ["circle", 4]]),
      "A grid of three rows. Row 1: circle with 1 dot, triangle with 2 dots, square with 3 dots. Row 2: triangle with 2 dots, square with 3 dots, circle with 5 dots. Row 3: square with 1 dot, circle with 4 dots, then an empty box.",
    ),
    options: pics([dotted("triangle", 5), "A triangle with 5 dots"], [dotted("triangle", 4), "A triangle with 4 dots"], [dotted("circle", 5), "A circle with 5 dots"], [dotted("square", 5), "A square with 5 dots"]),
    why: "Each row has one circle, one triangle and one square. The dots in the first two boxes add up to the dots in the third: 1 + 4 = 5.",
  }),
  q(1, "detective", "bm22", {
    story: "A number machine always follows one secret rule. It printed these five cards, but one card was printed wrong.",
    prompt: "Which card is wrong?",
    picture: pic(machine([[2, 5], [4, 11], [5, 16], [7, 20], [10, 29]]), "Five cards. 2 becomes 5. 4 becomes 11. 5 becomes 16. 7 becomes 20. 10 becomes 29."),
    options: words("5 becomes 16", "4 becomes 11", "7 becomes 20", "10 becomes 29"),
    why: "The rule is: multiply by 3, then take away 1. So 5 should become 14.",
  }),
  q(1, "visual", "bm23", {
    story: "This puzzle piece fell on the floor. It may have turned round, but it was never flipped over.",
    prompt: "Which picture shows the same piece?",
    picture: pic(tile(0), "A piece made of five squares in a 3 by 3 space. Top row: middle and right. Middle row: left and middle. Bottom row: middle."),
    options: pics(
      [tile(3), "Top row: left. Middle row: all three. Bottom row: middle."],
      [tile(0, true), "Top row: left and middle. Middle row: middle and right. Bottom row: middle."],
      [tile(1, true), "Top row: right. Middle row: all three. Bottom row: middle."],
      [tile(3, true), "Top row: middle. Middle row: all three. Bottom row: left."],
    ),
    why: "Turn the page in your mind. The other three are mirror images, so they only match if you flip the piece over.",
  }),
  q(1, "focus", "bm24", {
    study: { ...pic(desk(["bell", "leaf", "key", "ball", "clock", "cup", "star"]), "On the desk, from left to right: a bell, a leaf, a key, a ball, a clock, a cup and a star."), seconds: 10, intro: "Look carefully at the order of these seven things. They will disappear!" },
    prompt: "Two things have swapped places. Which two?",
    picture: pic(desk(["bell", "cup", "key", "ball", "clock", "leaf", "star"]), "On the desk now, from left to right: a bell, a cup, a key, a ball, a clock, a leaf and a star."),
    options: words("The leaf and the cup", "The key and the ball", "The clock and the cup", "The leaf and the star"),
    why: "The leaf was second and the cup was sixth. Now it is the other way round.",
  }),
  q(1, "ideas", "bm25", {
    story: "A small wooden ball has fallen into a deep, narrow pipe that is closed at the bottom. The pipe is only a little wider than the ball, and your arm is too short to reach it. The pipe is fixed in the ground.",
    prompt: "Which plan will bring the ball out?",
    options: words(
      "Pour water into the pipe until it is full",
      "Lower a strong magnet on a long string",
      "Slide a long ruler down and lift the ball from below",
      "Drop a heavier ball on top to make it bounce out",
    ),
    why: "Wood floats, so the water carries the ball up. A magnet doesn’t pull wood, and there is no space to get a ruler under the ball.",
  }),
  q(1, "questioning", "bm26", {
    story: "A prize is in one of eight boxes, numbered 1 to 8. You already know that it is in a box with an even number. You may ask one yes-or-no question before you choose.",
    prompt: "Which question helps you the most, whether the answer is yes or no?",
    options: words("“Is the number bigger than 5?”", "“Is it an even number?”", "“Is it box number 4?”", "“Is the number smaller than 8?”"),
    why: "The prize is in 2, 4, 6 or 8. “Bigger than 5?” always leaves just two boxes. The others can leave three or four.",
  }),
  q(1, "detective", "bm27", {
    story: "Aman wrote about his trip: “We left home at 8:45. The drive took one and a half hours, so we reached the fort at 10:15. We walked around for two hours and sat down for lunch at 12:15. Lunch took exactly one hour, and we started back at 1:15. The drive home took just as long as the drive there, so we were home at 2:30.”",
    prompt: "All the lengths of time are right, but one clock time is wrong. Which one?",
    options: words("Home at 2:30", "The fort at 10:15", "Lunch at 12:15", "Started back at 1:15"),
    why: "One and a half hours after 1:15 is 2:45, not 2:30.",
  }),

  // ───────────── Part 2 · Brain Strengths ─────────────
  q(2, "focus", "bm28", {
    study: {
      ...pic(
        svg(380, 252, ["1.  Go UP 3 squares", "2.  Go RIGHT 2 squares", "3.  Go DOWN 1 square", "4.  Go RIGHT 2 squares", "5.  Go DOWN 2 squares", "6.  Go LEFT 1 square"].map((t, i) => `<rect x="30" y="${6 + i * 41}" width="320" height="34" rx="8" fill="#fef3c7" stroke="#0f2a4a" stroke-width="2"/>${label(190, 29 + i * 41, t, 17)}`).join("")),
        "Mission: 1, go up 3 squares. 2, go right 2 squares. 3, go down 1 square. 4, go right 2 squares. 5, go down 2 squares. 6, go left 1 square.",
      ),
      seconds: 18,
      intro: "Remember this 6-step treasure mission. It will disappear!",
    },
    prompt: "Begin at START and follow the mission. What do you find?",
    picture: pic(
      map([["bell", 4, 1], ["star", 5, 1], ["key", 4, 2], ["ball", 3, 1], ["leaf", 5, 3], ["book", 3, 3], ["cup", 1, 4], ["clock", 2, 2]]),
      "A map with 5 columns and 4 rows. START is column 1, row 1, at the bottom left. Row 1: ball in column 3, bell in column 4, star in column 5. Row 2: clock in column 2, key in column 4. Row 3: book in column 3, leaf in column 5. Row 4: cup in column 1.",
    ),
    options: words("The bell", "The star", "The key", "The ball"),
    why: "Up 3, right 2, down 1, right 2, down 2, left 1 ends on the bell.",
  }),
  q(2, "questioning", "bm29", {
    story: "Riya’s exams in Maths, Science and Hindi start in 5 days. She can study for one hour every evening, and Maths is her weakest subject. She wants an AI helper to make a revision plan that fits her.",
    prompt: "Which message will get the plan that fits her best?",
    options: words(
      "“Plan my revision for Maths, Science and Hindi. I have 5 evenings, one hour each. Give Maths the most time.”",
      "“Plan my revision for Maths, Science and Hindi. My exams start in 5 days. Give my weakest subject, Maths, the most time.”",
      "“Plan my revision for Maths, Science and Hindi. I can study one hour every evening. Give Maths the most time.”",
      "“Plan my revision for Maths, Science and Hindi. I have 5 evenings, one hour each. Give every subject the same time.”",
    ),
    why: "It has the subjects, the days, the hours and the weak subject. Each of the others misses one of these or gets it wrong.",
  }),
  q(2, "visual", "bm30", {
    story: "These six squares are cut out as one piece of card and folded along the lines to make a closed box.",
    prompt: "On the finished box, which shape is exactly opposite the star?",
    picture: pic(
      net(["circle", "star", "triangle", "square", "diamond", "hexagon"]),
      "Six joined squares like stairs, in a grid of 4 columns and 3 rows. Row 1: circle in column 1, star in column 2. Row 2: triangle in column 2, square in column 3. Row 3: diamond in column 3, hexagon in column 4.",
    ),
    options: words("The diamond", "The square", "The hexagon", "The circle"),
    why: "The circle and the triangle touch the star, so they are its neighbours. Fold on, and the square and the hexagon become neighbours too. Only the diamond is left for the opposite side.",
  }),
  q(2, "ideas", "bm31", {
    story: "A truck carrying a tall steel box is stuck just before a low bridge. It is only one centimetre too tall. The box cannot be opened, tilted or taken off, and there is no other road.",
    prompt: "Which plan will get the truck under the bridge?",
    options: words(
      "Let a little air out of all the tyres and drive through slowly",
      "Take all the bags and people off the truck to make it lighter",
      "Pour water on the road so that the truck slides under",
      "Go back a little and drive through as fast as possible",
    ),
    why: "Softer tyres make the whole truck a little lower. A lighter truck would sit higher, not lower.",
  }),
  q(2, "detective", "bm32", {
    story: "A smart robot looked at this chart of library books borrowed each day and said four things. Three are true.",
    prompt: "Which thing did the robot get wrong?",
    picture: pic(bars(), "A bar chart of books borrowed. Monday 4, Tuesday 6, Wednesday 9, Thursday 7, Friday 2."),
    options: words(
      "“If the week’s books were shared equally over the 5 days, each day would get at least 6.”",
      "“More than half of the week’s books were borrowed on Wednesday and Thursday.”",
      "“The biggest change from one day to the next was between Thursday and Friday.”",
      "“Tuesday’s number was exactly three times Friday’s number.”",
    ),
    why: "The total is 28, and 5 days with 6 books each would need 30. The other three are true: 16 is more than half of 28, the drop from 7 to 2 is the biggest change, and 6 is three times 2.",
  }),
  q(2, "focus", "bm33", {
    study: { ...pic(park(5), "A park with a yellow sun, three birds, a house with two windows, a dog, a pink flag, and a tree with five apples."), seconds: 12, intro: "Look at every corner of this park, and count things too. It will disappear!" },
    prompt: "Three of these have changed. Which one is still the same?",
    picture: pic(park(4, { flag: "#8b5cf6", windows: 1 }), "The park now: a yellow sun, three birds, a house with one window, a dog, a purple flag, and a tree with four apples."),
    options: words("The number of birds", "The number of apples", "The number of windows", "The colour of the flag"),
    why: "There are still three birds. An apple and a window are gone, and the pink flag is now purple.",
  }),
  q(2, "questioning", "bm34", {
    story: "Two robots look exactly the same. One always tells the truth and the other always lies. You are standing in front of one of them and may ask it just one yes-or-no question.",
    prompt: "Which question will show you which robot it is?",
    options: words("“Does a cat have four legs?”", "“Are you the robot that tells the truth?”", "“Are you the robot that lies?”", "“Will it rain here next week?”"),
    why: "You already know the answer is yes, so a “no” means it is the liar. Both robots would say yes to “Do you tell the truth?” and no to “Do you lie?”.",
  }),
  q(2, "ideas", "bm35", {
    story: "A cake must bake for exactly 10 minutes, but the clock is broken. You only have two sand timers: one runs for 4 minutes and the other for 7 minutes.",
    prompt: "You put the cake in and begin at once. Which plan stops at exactly 10 minutes?",
    options: words(
      "Start both. When the 4 runs out, turn it over. When the 7 runs out, turn the 4 over again. Stop when the 4 runs out.",
      "Start both. When the 4 runs out, turn both of them over. Stop when the 7 runs out.",
      "Start the 7 alone. When it runs out, start the 4. Stop when the 4 runs out.",
      "Start the 4 alone. When it runs out, turn it over, and then once more. Stop when it runs out.",
    ),
    why: "At 7 minutes, the 4-minute timer has been running again for 3 minutes. Turn it over and those 3 minutes run back: 7 + 3 = 10. The other plans take 8, 11 and 12 minutes.",
  }),

  // ───────────── Part 3 · Smart Challenge ─────────────
  q(3, "detective", "bm36", {
    story: "Asha, Bilal, Chitra and Dev ran a race. There were no ties. Each of them said one thing, and exactly ONE of the four is not true.\n\nAsha: “I came first.”\nBilal: “I finished before Chitra.”\nChitra: “I came third.”\nDev: “I came last.”",
    prompt: "Who won the race?",
    options: words("Bilal", "Asha", "Chitra", "Dev"),
    why: "If Asha really won, then either all four are true or at least two are false. So hers is the false one. Chitra is third, Dev is last and Asha did not win, so Bilal did.",
  }),
  q(3, "visual", "bm37", {
    story: "A square paper is folded twice, as shown. Then two holes are punched through all the layers.",
    prompt: "What will the paper look like when it is opened out?",
    picture: pic(folding([[12, 62], [38, 88]]), "Step 1: the right half is folded over the left half. Step 2: the top half is folded down over the bottom half. Step 3: a small square is left, at the bottom left of the original sheet. Step 4: two holes are punched in the small square, one near its top-left corner and one near its bottom-right corner."),
    options: pics(
      [sheet([[12, 62], [88, 62], [12, 38], [88, 38], [38, 88], [62, 88], [38, 12], [62, 12]]), "Eight holes: a pair near the middle of each of the four edges"],
      [sheet([[12, 62], [88, 62], [38, 88], [62, 88]]), "Four holes, all in the bottom half: one near the left edge, one near the right edge and two near the bottom edge"],
      [sheet([[12, 62], [88, 62], [12, 38], [88, 38], [12, 88], [88, 88], [12, 12], [88, 12]]), "Eight holes: four down the left edge and four down the right edge"],
      [sheet([[38, 62], [62, 62], [38, 38], [62, 38], [38, 88], [62, 88], [38, 12], [62, 12]]), "Eight holes in two columns, close to the middle fold"],
    ),
    why: "Two folds make four layers, so two holes become eight. Each hole is mirrored left to right and top to bottom.",
  }),
  q(3, "questioning", "bm38", {
    story: "An AI app says: “In one school, students who ate breakfast scored higher marks than students who didn’t. So breakfast is what raised their marks.”\n\nYou think that something else may be the real reason.",
    prompt: "Which question is the best way to check that?",
    options: words(
      "“Did the two groups also differ in other ways, such as sleep or study time?”",
      "“How many marks higher did the breakfast group score than the other group?”",
      "“Did every single student who ate breakfast score higher marks?”",
      "“Which breakfast foods did the students with the highest marks eat?”",
    ),
    why: "If the breakfast group also slept or studied more, that could be the real reason. The other questions only tell you more about breakfast and marks.",
  }),
  q(3, "focus", "bm39", {
    study: { ...pic(code([["triangle", 3], ["circle", 7], ["square", 2], ["star", 9], ["diamond", 4], ["pentagon", 6]]), "From left to right: a triangle with 3, a circle with 7, a square with 2, a star with 9, a diamond with 4, a pentagon with 6."), seconds: 15, intro: "Remember the shapes, their order and their numbers. They will disappear!" },
    prompt: "Take the number just before the star. Multiply it by the number on the triangle. Then add the last number in the row. What do you get?",
    options: words("12", "18", "10", "33"),
    why: "Just before the star was 2, the triangle had 3 and the last number was 6. 2 × 3 + 6 = 12.",
  }),
  q(3, "ideas", "bm40", {
    story: "You have four pieces of chain with three links each. You want to join them into one closed ring that uses all 12 links. A link must be cut open to join it to another, and then it is closed again.",
    prompt: "What is the smallest number of links you need to cut open?",
    picture: pic(chains(4), "Four separate pieces of chain. Each piece has three links."),
    options: words("3", "4", "2", "6"),
    why: "Cut open all three links of ONE piece. Use them to join the other three pieces into a ring: three joins, three links.",
  }),
];
