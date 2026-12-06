import type { Course, ExamQuestion, Program } from "../catalog";
import { kit, md } from "./kit";

/**
 * Advanced course for college students: how LLMs work, prompt engineering, AI tools, building with APIs,
 * responsible AI and careers. Provider-neutral: examples work with any major AI platform.
 */

let examIndex = 0;
const q = (id: string, prompt: string, options: string[], explanation: string): ExamQuestion => {
  const target = [3, 1, 2, 0][examIndex++ % 4] % options.length;
  const wrong = options.slice(1);
  return { id, prompt, options: [...wrong.slice(0, target), options[0], ...wrong.slice(target)], answer: target, explanation };
};

const k = kit();

export const COLLEGE_PROGRAM: Program = {
  id: "applied-ai-practitioner",
  title: "Applied AI Practitioner (College)",
  category: "AI for College Students",
  level: "Advanced",
  price: 0,
  description: "An advanced, hands-on programme for college students: how large language models work, prompt engineering, AI tools, building with APIs, responsible AI and AI careers.",
  exam: {
    minutes: 35,
    passPercent: 70,
    questions: [
      q("ap01", "What is a token in a large language model?", ["A chunk of text (a word or part of a word) the model reads and generates", "A password for the API", "A unit of model accuracy", "A type of GPU"], "Models process text as tokens; limits and pricing are usually counted in tokens."),
      q("ap02", "What does the context window limit?", ["How much text (in tokens) the model can consider at once", "How many users can chat at once", "The model’s training data size", "The number of languages supported"], "Everything in the conversation — instructions, documents and replies — must fit in the context window."),
      q("ap03", "Raising the temperature setting usually makes outputs…", ["More varied and creative, but less predictable", "Shorter", "Always more accurate", "Faster"], "Lower temperature is better for factual or structured tasks; higher for brainstorming."),
      q("ap04", "What is retrieval-augmented generation (RAG)?", ["Fetching relevant documents and giving them to the model so it answers from that material", "Training a new model from scratch", "Compressing the model", "Translating prompts into code"], "RAG grounds answers in your sources and reduces hallucinations — but you still need to check citations."),
      q("ap05", "Which prompt is best for a structured, reliable output?", ["One that states the role, context, task, constraints and an exact output format such as a JSON schema", "“Do your best.”", "A one-word request", "A prompt with no examples or format"], "Clear structure and an explicit output format make results consistent and parseable."),
      q("ap06", "Few-shot prompting means…", ["Giving a few worked examples of the input and desired output in the prompt", "Running the model a few times", "Using a smaller model", "Limiting the answer to a few words"], "Examples show the model the pattern you want."),
      q("ap07", "You are using an LLM to summarise research papers. What reduces the risk of fabricated citations?", ["Give it the actual papers (or retrieved text) and require quotes with page or section references you can verify", "Ask it to cite ‘well-known’ papers from memory", "Increase the temperature", "Ask for longer answers"], "Ground the model in real sources and verify every reference."),
      q("ap08", "Where should an API key for an AI service be kept in your project?", ["In an environment variable or secrets manager, never in code you publish", "Hard-coded in the front-end JavaScript", "In a public GitHub README", "In the prompt text"], "Exposed keys can be abused and run up charges on your account."),
      q("ap09", "An AI coding assistant suggests code. Best practice is to…", ["Read, test and understand it before you rely on it", "Paste it into production unread", "Trust it because it compiles", "Avoid testing to save time"], "Assistants can introduce bugs and security issues — you are responsible for the code."),
      q("ap10", "Which is an example of bias in an AI system?", ["A hiring model that rates CVs lower for a group because of patterns in past data", "A model that answers slowly", "A model that uses a lot of memory", "A model that only speaks English"], "Models can learn unfair patterns from historical data; evaluate outputs across groups."),
      q("ap11", "Sending customer or classmates’ personal data to a public AI tool without permission is a problem mainly because…", ["It can breach privacy and data-protection rules", "It makes answers too long", "It is slower", "AI cannot read personal data"], "Treat personal data carefully; use approved tools and minimise what you share."),
      q("ap12", "What is the best way to evaluate whether a prompt change improved results?", ["Run both prompts on the same set of test inputs and compare against clear criteria", "Try it once and trust your feeling", "Use whichever prompt is longer", "Ask the model which prompt is better"], "Small, fixed test sets and explicit criteria make prompt engineering measurable."),
      q("ap13", "An LLM ‘agent’ typically…", ["Plans steps and calls tools (such as search or code) to complete a task", "Is a human assistant", "Is a type of database", "Only translates text"], "Agents combine a model with tools and a loop; they need careful limits and checks."),
      q("ap14", "For an internship portfolio, the strongest AI project shows…", ["A real problem, your approach, results with evaluation, and honest limitations — with code on GitHub", "A screenshot of a chatbot conversation", "A list of AI tools you have heard of", "Code copied from a tutorial without changes"], "Recruiters value problem-solving, evidence and clear communication."),
      q("ap15", "Using AI to write your graded assignment when your college forbids it is…", ["Academic misconduct — follow your institution’s rules and disclose AI use where allowed", "Fine if nobody finds out", "Allowed because AI is a tool", "Encouraged for productivity"], "Integrity rules apply to AI just as to any other source."),
      q("ap16", "Why do LLM responses sometimes differ for the same prompt?", ["Generation involves sampling, so outputs can vary (especially at higher temperature)", "The internet changes every second", "The model forgets its training", "Because of your keyboard"], "Use lower temperature and clear formats when you need consistency."),
      q("ap17", "What does a system prompt (or system instruction) usually do?", ["Sets the model’s role, rules and tone for the whole conversation", "Restarts the model", "Encrypts the conversation", "Chooses the GPU"], "System instructions shape behaviour across turns."),
      q("ap18", "Which statement about AI-generated images and copyright is most responsible?", ["Rules differ by country and platform, so check the tool’s terms and avoid copying protected work or likenesses", "Anything AI makes is always free to use commercially", "You can use any celebrity’s face freely", "Copyright never applies online"], "Laws are still evolving; respect terms of use and people’s rights."),
      q("ap19", "Prompt injection is a risk when…", ["Your app passes untrusted text (web pages, documents, user input) to a model that can take actions", "You type too fast", "You use a long prompt", "You use JSON output"], "Treat retrieved and user-supplied text as data, not instructions, and limit what the model can do."),
      q("ap20", "Which skill will matter most as AI tools keep changing?", ["Understanding fundamentals and judging output critically", "Memorising one tool’s menu layout", "Avoiding AI entirely", "Using the longest prompts"], "Fundamentals and judgement transfer across tools."),
    ],
  },
};

export const COLLEGE_COURSE: Course = {
  id: "applied-generative-ai-college",
  programId: COLLEGE_PROGRAM.id,
  price: 0,
  title: "Applied Generative AI: Prompting, Tools & Projects for College Students",
  category: "AI for College Students",
  subject: "all",
  hours: 8,
  level: "Advanced",
  blurb: "Go beyond chatting: how LLMs work (tokens, context, RAG), prompt engineering, AI tools for study and code, building with APIs, responsible AI and building an AI portfolio.",
  overview: md(`
    This is an advanced, hands-on course for undergraduate and postgraduate students of any stream. You will understand **how large language models actually work**, write prompts that produce reliable, structured output, use AI tools for research, coding and data, and **build a small AI project** with an API.

    We finish with responsible AI — privacy, bias, prompt injection, academic integrity — and how to turn your skills into an **AI portfolio for internships and jobs**.
  `),
  outcomes: [
    "Explain tokens, context windows, temperature, embeddings and RAG",
    "Write structured prompts with examples and exact output formats",
    "Evaluate prompts on a test set instead of by feel",
    "Use AI for research, coding and data analysis — and verify the output",
    "Call an LLM API safely from Python and build a small project",
    "Identify privacy, bias, injection and integrity risks",
    "Present an AI project in a portfolio",
  ],
  modules: [
    k.mod("ap-m1", "How large language models work", [
      k.lesson("ap-l1", "Tokens, prediction and the context window", 8, [
        k.text(`
          ## Under the hood

          A **large language model (LLM)** is trained on vast amounts of text to predict the next **token** — a word or part of a word. Repeated millions of times, this produces fluent text, code and reasoning-like behaviour.

          ### Three ideas you must know
          - **Tokens** — models read and write tokens; limits and pricing are counted in them.
          - **Context window** — everything the model can “see” at once: system instructions, your messages, documents and its own replies.
          - **Sampling & temperature** — outputs are sampled; higher temperature means more variety, lower means more predictable.
        `),
        k.tip("Why this matters", "Long chats can push early instructions out of focus. Put the important rules in the system instructions and restate key constraints for long tasks."),
        k.quiz("Raising temperature generally makes outputs…", ["More varied and less predictable", "More factual", "Shorter", "Cheaper"], "Use low temperature for structured or factual tasks."),
      ]),
      k.lesson("ap-l2", "Hallucinations, embeddings and RAG", 8, [
        k.text(`
          ## Why models make things up — and how to ground them

          Models generate plausible text; without sources they can **hallucinate** facts, citations or APIs.

          **Embeddings** turn text into vectors so similar meanings sit close together. **Retrieval-augmented generation (RAG)** uses embeddings to find relevant passages in *your* documents and gives them to the model, so it answers from real material.
        `),
        k.scenario("The citation that didn’t exist", `
          {{name}}, you ask a chatbot for five research papers on crop yield prediction. Two of the references look perfect — but don’t exist. Next time you give the model the actual PDFs and ask for quotes with section numbers you can check.
        `),
        k.quiz("What does RAG do?", ["Retrieves relevant documents and gives them to the model to answer from", "Retrains the model on your laptop", "Makes the model smaller", "Removes the need to check output"], "Grounding reduces — but does not remove — the need to verify."),
      ]),
    ]),
    k.mod("ap-m2", "Prompt engineering that works", [
      k.lesson("ap-l3", "Structure, examples and output formats", 9, [
        k.text(`
          ## A reliable prompt has parts

          **Role · Context · Task · Constraints · Output format.** For anything another program will read, specify an exact format (for example, a JSON schema) and give **one or two examples** (few-shot prompting).
        `),
        k.prompt(`
          You are a careful study assistant for an engineering student.
          Context: I will paste lecture notes on "Operating System scheduling".
          Task: Create 5 exam-style questions with answers.
          Constraints: Use only the notes; if something isn't in the notes, say "not in notes".
          Output: JSON array of {"question": string, "answer": string, "difficulty": "easy"|"medium"|"hard"}.
          Notes: [paste notes]
        `),
        k.quiz("Few-shot prompting means…", ["Including a few examples of input and desired output", "Running the prompt a few times", "Using a smaller model", "Asking for a short answer"], "Examples teach the model the pattern."),
      ]),
      k.lesson("ap-l4", "Evaluate, don’t guess", 7, [
        k.text(`
          ## Make prompt engineering measurable

          1. Write **10–20 test inputs** that represent real use.
          2. Define **criteria**: correct, complete, right format, no made-up facts.
          3. Run prompt A and prompt B on the same set and **score** them.
          4. Keep the winner; note failure cases.
        `),
        k.activity("Mini evaluation (20 minutes)", `
          Pick a task you do often (summarising papers, writing emails, generating practice questions). Write 10 test inputs and two prompt versions. Score both against 3 criteria and keep a short log of what changed.
        `),
        k.quiz("The best way to compare two prompts is to…", ["Run both on the same test inputs and score them against clear criteria", "Pick the longer one", "Ask the model which it prefers", "Try each once"], "Fixed test sets beat intuition."),
      ]),
    ]),
    k.mod("ap-m3", "AI tools for study, code and data", [
      k.lesson("ap-l5", "Research and writing — with integrity", 7, [
        k.text(`
          ## Faster research, still your thinking

          - Use AI to **explain** dense papers, **outline** arguments and **critique** your drafts.
          - Ground summaries in the **actual sources**; verify every citation.
          - Follow your institution’s **AI policy** and disclose AI use where it is allowed.
        `),
        k.warn("Academic integrity", "Submitting AI-written work as your own where it isn’t allowed is misconduct — regardless of whether a detector flags it."),
        k.quiz("Your college forbids AI for a graded essay. You should…", ["Follow the rule; use AI only where it is allowed and disclose it", "Use AI and paraphrase", "Use AI if detectors miss it", "Ask a friend to use AI"], "Integrity rules apply to AI too."),
      ]),
      k.lesson("ap-l6", "Coding and data analysis with AI assistants", 8, [
        k.text(`
          ## Pair-programming with AI

          Code assistants can explain errors, suggest functions and write tests. Treat their output like a classmate’s code: **read it, run it, test it**. Watch for subtle bugs, outdated libraries and insecure patterns.

          For data, ask AI to **explain an analysis plan** and write code you can inspect — rather than trusting a number it states.
        `),
        k.activity("Debug with AI (15 minutes)", `
          Take a small program with a bug (or write one). Ask an AI assistant to explain the error and propose a fix. Then write **one test** that would have caught the bug.
        `),
        k.quiz("An AI assistant suggests code that compiles. You should…", ["Read, test and understand it before relying on it", "Ship it immediately", "Assume it is secure", "Skip tests"], "You are responsible for code you submit."),
      ]),
    ]),
    k.mod("ap-m4", "Build with AI", [
      k.lesson("ap-l7", "Calling an LLM API safely", 10, [
        k.text(`
          ## From chat to code

          Every major AI platform offers an **API**: your program sends instructions and text, and receives the model’s reply. The pattern is the same everywhere — follow your chosen provider’s official quickstart for exact details.

          ### Safety basics
          - Keep the **API key** in an environment variable — never in code you push to GitHub or ship in a browser.
          - Set **spending limits** on your account.
          - Treat web pages, files and user input as **data, not instructions** (to resist *prompt injection*).
        `),
        k.prompt(`
          # Pseudocode for any provider's chat API (see the provider's quickstart for the exact library call)
          import os
          api_key = os.environ["AI_API_KEY"]          # never hard-code keys
          system = "You are a study assistant. Answer only from the notes provided."
          notes = open("notes.txt").read()
          reply = call_model(api_key, system=system, user=f"Notes:\\n{notes}\\n\\nQuestion: What is a deadlock?")
          print(reply)
        `, "Pattern to adapt"),
        k.quiz("Where should your API key live?", ["In an environment variable or secrets manager", "In front-end JavaScript", "In your README", "Inside the prompt"], "Leaked keys get abused."),
      ]),
      k.lesson("ap-l8", "Mini project: a study assistant for your notes", 12, [
        k.text(`
          ## Build something you can show

          **Goal:** a small app that answers questions **only from your course notes**, and says “not in notes” otherwise.

          1. Collect 3–5 pages of notes as text.
          2. Write a system instruction that forbids outside knowledge.
          3. Build a test set of 10 questions (some answerable, some not).
          4. Measure: correct answers, correct “not in notes”, made-up facts.
          5. Improve the prompt (or add simple retrieval) and measure again.
        `),
        k.activity("Ship it (1–2 hours)", `
          Build the assistant in Python or a notebook. Put the code on GitHub with a README covering the problem, approach, evaluation results and limitations. That README is your portfolio piece.
        `),
        k.reflect("What would you change to make your assistant more reliable?"),
      ]),
    ]),
    k.mod("ap-m5", "Responsible AI and careers", [
      k.lesson("ap-l9", "Privacy, bias, injection and IP", 8, [
        k.text(`
          ## Build and use AI responsibly
          - **Privacy:** don’t send personal or confidential data to tools without permission; minimise what you share.
          - **Bias:** models learn from historical data; test outputs across groups before relying on them.
          - **Prompt injection:** untrusted text can try to hijack your app — limit what the model can do and validate outputs.
          - **IP and likeness:** check terms of use; don’t copy protected work or use people’s faces or voices without consent.
        `),
        k.quiz("Prompt injection is most dangerous when…", ["Your app passes untrusted text to a model that can take actions", "You use a short prompt", "You use JSON output", "You use low temperature"], "Separate data from instructions and restrict tools."),
      ]),
      k.lesson("ap-l10", "Your AI portfolio and career", 7, [
        k.text(`
          ## Turn skills into opportunities

          AI skills are valuable in **every** field — engineering, commerce, design, medicine, law and the humanities. Recruiters look for evidence:

          - 2–3 projects with **real problems, evaluation and honest limitations**
          - Clean code on **GitHub** with clear READMEs
          - A short write-up or demo video
          - Proof of learning, such as this programme’s **certificate**
        `),
        k.points([
          "LLMs predict tokens within a limited context window",
          "Ground answers in sources; verify citations",
          "Structure prompts and evaluate them on test sets",
          "Keep API keys secret; treat external text as data",
          "Show evaluated projects in a portfolio",
        ], "Key takeaways"),
        k.reflect("Which problem in your field could a small AI project help with?"),
      ]),
    ]),
  ],
};
