import type { Course, Program } from "../../catalog";
import { md } from "../kit";
import { DA_MODULES } from "./daModules";
import { HR_PREP, aptitudeSet, questions } from "./shared";

const q = questions("da");

export const DA_PROGRAM: Program = {
  id: "role-ready-data-analyst",
  title: "Role-Ready: Data Analyst",
  category: "Role-Ready Tracks",
  level: "Intermediate",
  price: 0,
  description:
    "Get ready for fresher Data Analyst hiring: SQL, Excel, statistics, dashboards, Python and AI for analysis, and the case and HR interviews, with two mock exams and a live mock interview.",
  exam: {
    minutes: 40,
    passPercent: 70,
    questions: [
      q("m2-01", "Table Sales(order_id, city, amount, order_date). Which query gives total sales per city, highest first?", ["SELECT city, SUM(amount) AS total FROM Sales GROUP BY city ORDER BY total DESC", "SELECT city, amount FROM Sales ORDER BY amount DESC", "SELECT city, SUM(amount) FROM Sales ORDER BY city", "SELECT SUM(city) FROM Sales GROUP BY amount"], "Group by the city, add up the amounts, then sort by the total in descending order."),
      q("m2-02", "You need every customer, including those who never ordered, with their order count. Which join?", ["Customers LEFT JOIN Orders, then COUNT(order_id)", "Customers INNER JOIN Orders", "Orders INNER JOIN Customers", "A CROSS JOIN"], "LEFT JOIN keeps customers with no orders (their order columns are NULL). COUNT(order_id) counts only real orders, giving 0 for them."),
      q("m2-03", "Why does COUNT(*) differ from COUNT(discount_code) on the same table?", ["COUNT(column) ignores NULL values; COUNT(*) counts every row", "COUNT(*) ignores NULLs", "They are always equal", "COUNT(column) counts distinct values only"], "Rows without a discount code have NULL there, so COUNT(discount_code) skips them."),
      q("m2-04", "Which finds the top-selling product in each category?", ["ROW_NUMBER() OVER (PARTITION BY category ORDER BY sales DESC) and keep rank 1", "GROUP BY product ORDER BY sales LIMIT 1", "MAX(product) GROUP BY category", "SELECT DISTINCT category, product"], "A window function ranks products within each category; filtering to rank 1 gives the top one per category."),
      q("m2-05", "A WHERE clause says: WHERE city = NULL. What happens?", ["It returns no rows; you must write WHERE city IS NULL", "It returns rows with missing city", "It returns all rows", "It causes a syntax error in every database"], "NULL is not equal to anything, even NULL. Use IS NULL or IS NOT NULL."),
      q("m2-06", "In Excel, you want a customer’s city from another sheet using their customer ID. Which function is the modern choice?", ["XLOOKUP", "SUMIF", "CONCAT", "TRIM"], "XLOOKUP (or VLOOKUP/INDEX-MATCH in older versions) looks up a value by a key in another table."),
      q("m2-07", "You need total sales by region and month from 50,000 rows, quickly and without formulas. What do you use?", ["A pivot table", "Manual SUM formulas for each cell", "Conditional formatting", "Sorting the data"], "Pivot tables summarise large data by any combination of fields in seconds."),
      q("m2-08", "Monthly salaries in a small team: ₹30,000, ₹32,000, ₹35,000, ₹36,000 and ₹4,00,000 (the founder). Which measure best describes a typical salary?", ["The median (₹35,000)", "The mean (₹1,06,600)", "The maximum", "The range"], "The mean is pulled up by one extreme value. The median is robust to outliers."),
      q("m2-09", "Conversion rose from 4% to 5%. Which statement is correct?", ["It rose by 1 percentage point, which is a 25% relative increase", "It rose by 1%", "It rose by 25 percentage points", "It doubled"], "The difference in rates is 1 percentage point; relative to 4%, that is a 25% increase. Mixing these up is a classic reporting error."),
      q("m2-10", "Ice cream sales and drowning incidents both rise in summer. What can you conclude?", ["They are correlated, probably through a third factor (hot weather); one does not cause the other", "Ice cream causes drowning", "Drowning causes ice cream sales", "The data must be wrong"], "Correlation is not causation. Look for a confounding variable before claiming cause."),
      q("m2-11", "A survey of app users finds 90% love the app. Why might this mislead?", ["People who stopped using the app were never asked (selection bias)", "90% is too high to be real", "Surveys can never be used", "The sample size is irrelevant"], "If the sample excludes unhappy users who left, the result is biased upwards."),
      q("m2-12", "In an A/B test, version B has a higher conversion rate after one day with 40 visitors. What is the right call?", ["Keep the test running until it reaches the planned sample size before deciding", "Switch everyone to B immediately", "Stop the test and pick A", "Average the two versions"], "Small samples swing by chance. Decide the sample size in advance and wait for it."),
      q("m2-13", "Which chart best shows monthly revenue over two years?", ["A line chart", "A pie chart", "A scatter plot of random points", "A 3D donut chart"], "Line charts show change over time. Pie charts compare parts of one whole and struggle with many slices."),
      q("m2-14", "You must compare the market share of 12 brands. What is the clearest choice?", ["A sorted horizontal bar chart", "A pie chart with 12 slices", "A line chart", "A table of 12 colours with no labels"], "Bars sorted by size are easy to compare and to label. Twelve pie slices are hard to read."),
      q("m2-15", "In Power BI, what is the key difference between a calculated column and a measure?", ["A column is computed row by row and stored; a measure is computed on the fly for the current filter context", "There is no difference", "Measures are stored in the source database", "Columns change when you click a slicer"], "Measures (like Total Sales = SUM(Sales[Amount])) respond to filters and slicers; calculated columns are fixed per row."),
      q("m2-16", "A dashboard for the sales head shows 25 charts. What is the best improvement?", ["Lead with the 3–5 KPIs they decide on, with trends and targets, and move detail to drill-downs", "Add more colours so each chart stands out", "Make every chart 3D", "Remove all titles to save space"], "A dashboard answers the user’s key questions at a glance; detail belongs one click away."),
      q("m2-17", "In pandas, which line keeps only orders above ₹1,000?", ["df[df['amount'] > 1000]", "df.filter(amount > 1000)", "df['amount'] > 1000 = df", "df.drop(amount < 1000)"], "Boolean indexing selects the rows where the condition is True."),
      q("m2-18", "Which pandas line gives total amount per city?", ["df.groupby('city')['amount'].sum()", "df.sum('city')", "df['city'].sum('amount')", "df.pivot('amount')"], "groupby splits rows by city; sum adds the amounts in each group."),
      q("m2-19", "Your dataset has the same customer typed as “Mumbai”, “mumbai ” and “MUMBAI”. What should you do first?", ["Clean it: trim spaces and standardise the case before grouping", "Ignore it; the totals will be fine", "Delete those rows", "Report three different cities"], "Inconsistent text splits one group into several. Cleaning comes before analysis."),
      q("m2-20", "An AI assistant writes a SQL query for you. What must you do before sharing the numbers?", ["Check the logic and verify the result against a known figure or a small manual count", "Share it, because AI rarely makes mistakes", "Only check that it runs without errors", "Ask a second AI to confirm"], "A query can run fine and still be wrong (wrong join, double counting). Reconcile with a figure you trust."),
      q("m2-21", "You want to use a public AI chatbot to summarise a file of customer names and phone numbers. What is the right approach?", ["Don’t upload personal data to unapproved tools; remove or mask it, or use your company’s approved tool", "Upload it; AI tools are always private", "Upload half the file", "Email it to yourself first"], "Customer personal data is protected (India’s DPDP Act) and by company policy. Mask it or use approved tools."),
      q("m2-22", "Sales fell 15% last month. What is the best first step in a case interview?", ["Clarify the metric and time period, then break the drop down by segment (region, product, channel, new vs repeat customers)", "Blame seasonality immediately", "Suggest a discount", "Say there is not enough data"], "Structure first: confirm what changed, then split the number to find where the drop is concentrated."),
      q("m2-23", "Which is a good KPI for an e-commerce checkout page?", ["Checkout conversion rate (orders ÷ checkout visits)", "Number of colours on the page", "Total page views ever", "Number of developers on the team"], "A KPI ties directly to the page’s goal and can be tracked over time."),
      q("m2-24", "The standard deviation of delivery times is large. What does that tell you?", ["Delivery times vary a lot around the average", "Deliveries are always fast", "Most deliveries are exactly on time", "The average is wrong"], "Standard deviation measures spread. A large value means less predictable delivery times."),
      q("m2-25", "Your manager asks for “the numbers” by tomorrow. What makes your analysis most useful?", ["Lead with the answer and what to do, show the key chart, and note assumptions and data limits", "Send the raw spreadsheet", "Send 20 charts with no summary", "Wait until the data is perfect"], "Decision-makers want the insight and the action first; caveats build trust."),
    ],
  },
  track: {
    role: "Data Analyst",
    demand:
      "“Querying” (SQL) is the #1 engineering skill on LinkedIn’s Skills on the Rise India 2026, and data analysts are about a quarter of AI-led fresher job postings (foundit, July 2026).",
    hiringProcess: [
      "Online test: aptitude and reasoning, plus SQL and Excel questions. Some companies add a short take-home or timed data task.",
      "SQL round: write queries with joins, GROUP BY and window functions, often on a shared screen.",
      "Case or business round: a question like “sales fell 15%, why?”, where you structure the problem and say what data you would check.",
      "Dashboard or tools discussion: Excel, Power BI or Tableau, and Python (pandas) basics.",
      "HR interview: self-introduction, why data, relocation and shifts.",
    ],
    practice: {
      minutes: 30,
      passPercent: 60,
      questions: [
        ...aptitudeSet("da"),
        q("m1-01", "Which SQL keyword removes duplicate rows from a result?", ["DISTINCT", "UNIQUE ROWS", "GROUP", "FILTER"], "SELECT DISTINCT returns each unique combination once."),
        q("m1-02", "Which clause sorts results?", ["ORDER BY", "SORT", "GROUP BY", "HAVING"], "ORDER BY sorts; add DESC for highest first."),
        q("m1-03", "The values are 4, 8, 6, 2, 10. What is the median?", ["6", "5", "8", "30"], "Sorted: 2, 4, 6, 8, 10. The middle value is 6."),
        q("m1-04", "Which Excel feature summarises data by category without formulas?", ["Pivot table", "Spell check", "Freeze panes", "Find and replace"], "Pivot tables group and summarise data by any field."),
        q("m1-05", "Which chart is best for showing a trend over time?", ["Line chart", "Pie chart", "Radar chart", "Treemap"], "Time on the x-axis and a line make trends easy to see."),
        q("m1-06", "What does a LEFT JOIN keep?", ["All rows from the left table, plus matches from the right", "Only matching rows", "Only rows from the right table", "No duplicate rows"], "Unmatched left rows appear with NULLs on the right side."),
        q("m1-07", "A value far away from the rest of the data is called…", ["An outlier", "A median", "A mode", "A primary key"], "Outliers can distort the mean; check whether they are errors or real."),
        q("m1-08", "Revenue went from ₹200 to ₹250. What is the percentage increase?", ["25%", "50%", "20%", "2.5%"], "(250 − 200) ÷ 200 × 100 = 25%. Always divide by the starting value."),
      ],
    },
    interview: {
      minutes: 30,
      format: [
        "Introduce yourself and why data (3 min)",
        "A project or dataset you analysed: question, method, finding (6 min)",
        "Live SQL: 2–3 queries talked through or typed in a shared editor (8 min)",
        "A business case: “a metric dropped, what do you check?” (8 min)",
        "HR round and your questions (5 min)",
      ],
      rubric: [
        { skill: "SQL", lookFor: "Writes correct joins, GROUP BY/HAVING and a window function; explains NULL handling" },
        { skill: "Analytical thinking", lookFor: "Structures a vague business question, breaks a metric down and proposes checks" },
        { skill: "Statistics sense", lookFor: "Uses mean/median, outliers, correlation vs causation and sample size correctly" },
        { skill: "Communication and storytelling", lookFor: "Leads with the insight, explains charts simply, states assumptions" },
        { skill: "HR readiness", lookFor: "Confident self-introduction, honest answers, clear reason for choosing data" },
      ],
      prep: [
        { q: "Find the top 3 products by revenue in each category.", hint: "ROW_NUMBER() or DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC), then filter rank ≤ 3." },
        { q: "What is the difference between WHERE and HAVING?", hint: "Rows before grouping vs groups after GROUP BY. Give a one-line example of each." },
        { q: "Daily active users dropped 20% yesterday. How would you investigate?", hint: "Check the data first (tracking bug?), then split by platform, region, app version, new vs returning users." },
        { q: "When would you use the median instead of the mean?", hint: "Skewed data or outliers: salaries, house prices, delivery times." },
        { q: "Explain a dashboard you built. Who used it, and what decision did it support?", hint: "User, question, 3–5 KPIs, one insight it revealed." },
        { q: "Correlation vs causation, with an example.", hint: "Ice cream and drowning; confounders; A/B tests to establish cause." },
        { q: "How do you clean a messy dataset?", hint: "Duplicates, missing values, inconsistent text and dates, outliers; document every change." },
        { q: "How do you use AI tools in analysis safely?", hint: "Draft queries and summaries, verify against known numbers, never paste personal data into unapproved tools." },
        ...HR_PREP,
      ],
    },
  },
};

export const DA_COURSE: Course = {
  id: "role-ready-data-analyst-track",
  programId: DA_PROGRAM.id,
  price: 999,
  launch: {},
  title: "Role-Ready Track: Data Analyst",
  category: "Role-Ready Tracks",
  subject: "computer",
  hours: 8,
  level: "Intermediate",
  instructor: { name: "NextGen Data Faculty", title: "Working data analysts and hiring managers" },
  blurb:
    "Prepare for fresher Data Analyst hiring: SQL, Excel, statistics, dashboards, Python and AI for analysis, and the case interview. Two mock exams and a live mock interview with our team.",
  overview: md(`
    **Data Analyst is one of the few IT roles open to graduates of any stream: B.Com, B.Sc, BBA, B.Tech and more. What employers test is whether you can turn data into a clear answer.**

    This track prepares you for how companies hire freshers as data analysts: an aptitude and SQL test, a live SQL round, a business case and an HR interview.

    **What you get**
    - **The module:** 20 lessons in 6 modules, about 8 hours, built around one sales dataset you work through in Excel, SQL and pandas: data interpretation; Excel cleaning, lookups and pivot tables; analyst SQL from joins to window functions, cohorts and funnels; pandas cleaning, groupby and charts; using AI assistants and checking them; statistics, A/B tests and a full business-case walk-through; Power BI and DAX; storytelling; and real interview questions with model answers.
    - **Mock exam 1 (practice):** 20 questions in 30 minutes, like a first-round online test. Every answer is explained.
    - **Mock exam 2 (role assessment):** 25 scenario questions in 40 minutes. Passing it unlocks your live mock interview.
    - **A live mock interview:** 30 minutes on video with our interviewer, including live SQL and a business case, with a written scorecard.

    **Who it’s for:** final-year students and graduates of any stream, freshers and career switchers who are comfortable with Excel and ready to learn SQL.

    *This track prepares you for tests and interviews. It does not promise a job, an interview call or a salary.*
  `),
  outcomes: [
    "Answer data-interpretation questions quickly and accurately",
    "Clean, look up and summarise data in Excel with pivot tables",
    "Write analyst SQL: joins without double counting, window functions, cohorts and funnels",
    "Clean, analyse and chart data in pandas",
    "Use statistics, A/B tests and metric trees to explain what changed and why",
    "Build Power BI measures and present findings as a clear decision",
  ],
  modules: DA_MODULES,
};
