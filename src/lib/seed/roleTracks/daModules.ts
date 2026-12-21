import type { Module } from "../../catalog";
import { kit, md } from "../kit";

/**
 * Data Analyst track: the full module. One sales dataset runs through Excel, SQL and pandas, so learners see
 * the same question answered in each tool, then statistics, business cases, Power BI and the interview.
 */
const { lesson, mod, text, tip, note, warn, points, scenario, quiz, cards, activity, choices, sort, spot } = kit();
const code = (title: string, language: string, body: string) => ({ type: "code" as const, title, language, body: md(body) });
/** A question interviewers really ask, with the answer we would want to hear. */
const iq = (question: string, answer: string) => note(`Interview question: ${question}`, answer);

export const DA_MODULES: Module[] = [
  mod("da-m1", "The analyst role and the first round", [
    lesson("da-l1", "What analysts really do, and how they are hired", 15, [
      text(`
        A data analyst turns raw data into **decisions**. A typical week: a manager asks why sales fell in Pune, you pull the data with SQL, clean it in Excel or Python, find the cause, show it in a chart or dashboard, and recommend what to do.

        **What job posts ask for, in order of how often it appears:** SQL, Excel, a BI tool (Power BI or Tableau), Python (pandas), statistics basics and communication. SQL is the one skill you can’t skip.

        ## How analysts are hired
        1. **Online test:** aptitude, logical reasoning and **data interpretation** (tables and charts), sometimes SQL or Excel MCQs.
        2. **SQL round:** live queries on a sample schema, or a timed test on a platform.
        3. **Excel or tool round:** a dataset to clean, summarise with a pivot table and chart.
        4. **Case or take-home:** “Here is three months of sales data. What is happening and what should we do?” Often the deciding round.
        5. **Managerial and HR round:** how you explain findings to non-technical people, plus the usual HR questions.

        Service companies (TCS, Infosys, Accenture, Cognizant) hire many freshers into analytics and BI teams through their general drives; analytics firms (Mu Sigma, Fractal, Tiger Analytics, LatentView) and product companies run their own, more SQL- and case-heavy processes.
      `),
      sort("Which tool fits the job?", "Put each task with the tool an analyst would usually reach for first.", ["SQL", "Excel", "Python (pandas)", "Power BI"], [
        ["Pull last quarter’s orders for 2 crore customers from the company database", 0, "Data that large lives in a database; SQL filters it there."],
        ["Quickly check 300 rows a manager emailed you", 1, "Small, one-off data: Excel is fastest."],
        ["Clean 40 messy CSV exports the same way every week", 2, "Repeatable cleaning belongs in a script you can rerun."],
        ["Give the sales head a daily view they can filter by region", 3, "An interactive, refreshing dashboard is a BI tool’s job."],
      ]),
      quiz("Which skill appears most consistently in data analyst job posts?", ["SQL", "Deep learning", "Java", "Photoshop"], "Almost every analyst role queries databases, so SQL is the core skill, followed by Excel and a BI tool."),
      points(["Analysts turn data into decisions, not just charts", "SQL, Excel and a BI tool are the core; Python is a strong plus", "The case round often decides the offer", "Practise explaining findings in plain language"]),
    ]),
    lesson("da-l2", "Data interpretation: the analyst’s aptitude round", 20, [
      text(`
        Data interpretation (DI) gives you a table or chart and 4–5 questions in a few minutes. The maths is simple; the speed comes from **approximating** and knowing a few formulas.
      `),
      code("A DI table: quarterly revenue (₹ crore)", "text", `
        Region    Q1    Q2    Q3    Q4
        North     40    44    50    55
        South     60    63    60    72
        West      50    55    66    66
        Total    150   162   176   193
      `),
      text(`
        **Formulas you need:**
        - **Growth %** = (new − old) ÷ old × 100. North Q1 → Q4: (55 − 40) ÷ 40 = 37.5%.
        - **Share %** = part ÷ total × 100. South’s share in Q4: 72 ÷ 193 ≈ 37.3%.
        - **Average** = sum ÷ count. West’s quarterly average: (50 + 55 + 66 + 66) ÷ 4 = 59.25.
        - **Percentage points vs percent:** a margin rising from 10% to 12% is up **2 percentage points**, but up **20 percent**. Interviewers check this.
        - **CAGR** (compound annual growth) = (end ÷ start)^(1 ÷ years) − 1. ₹100 crore to ₹121 crore in 2 years: √1.21 − 1 = 10% a year.

        **Speed tips:** round to easy numbers when the options are far apart; compare ratios by cross-multiplying instead of dividing; write the question’s unit (crore, %, points) next to your answer.
      `),
      quiz("In which quarter did South have the highest quarter-on-quarter growth?", ["Q4", "Q2", "Q3", "Q1"], "Q2: 63/60 = +5%. Q3: 60/63 = −4.8%. Q4: 72/60 = +20%."),
      quiz("Which region grew the most from Q1 to Q4 in percentage terms?", ["North", "South", "West", "All grew equally"], "North +37.5% (40 → 55), South +20% (60 → 72), West +32% (50 → 66)."),
      quiz("Conversion rose from 4% to 5%. Which statement is correct?", ["It rose by 1 percentage point, which is a 25% increase", "It rose by 1%", "It rose by 25 percentage points", "It rose by 5%"], "5 − 4 = 1 point; 1 ÷ 4 = 25% relative growth."),
      activity("Daily DI drill", `
        Open any company’s quarterly results press release (listed companies publish them). Pick one table and write five questions about it: growth, share, average, the biggest change and a CAGR. Answer them with a timer of five minutes.
      `),
    ]),
  ]),

  mod("da-m2", "Excel the way analysts use it", [
    lesson("da-l3", "Cleaning messy data in Excel", 20, [
      text(`
        Real data is messy: extra spaces, mixed case, dates stored as text, duplicates and blanks. **Most analyst time goes into cleaning**, and interviewers test it.

        Our running example: a sales export with columns Order ID, Order Date, Customer, City, Category, Qty, Unit Price, Status.
      `),
      code("Cleaning formulas", "excel", `
        =TRIM(C2)                         remove extra spaces ("  Pune " -> "Pune")
        =PROPER(TRIM(D2))                 fix case too ("PUNE", "pune" -> "Pune")
        =UPPER(LEFT(B2,3))                first three letters, upper case
        =SUBSTITUTE(G2,",","")            remove thousands separators before converting
        =VALUE(SUBSTITUTE(G2,",",""))     text "1,250" -> number 1250
        =DATEVALUE(B2)                    a date stored as text -> a real date
        =TEXT(B2,"mmm-yyyy")              a date -> "Jan-2026" for grouping
        =IFERROR(F2*G2,0)                 avoid #VALUE! breaking your totals
        =IF(COUNTIF($A$2:A2,A2)>1,"Duplicate","")   flag repeated Order IDs
      `),
      text(`
        **Built-in tools worth knowing:** Data → Remove Duplicates; Data → Text to Columns (split “Pune, Maharashtra”); Find & Replace; Go To Special → Blanks to find empty cells; and **Format as Table** (Ctrl + T), which makes formulas and pivots update automatically as rows are added.

        **Dates are numbers.** Excel stores a date as the number of days since 1 January 1900, which is why subtracting two dates gives the days between them. A date that is left-aligned in a cell is usually text and won’t sort or group correctly.
      `),
      warn("Never clean the only copy", "Keep the raw export untouched on one sheet and do the cleaning on another (or in Power Query). If you make a mistake, you can always start again, and reviewers can see what you changed."),
      quiz("A column of order dates sorts as 1/02/2026, 10/01/2026, 2/01/2026. What is the most likely problem?", ["The dates are stored as text", "Excel can’t sort dates", "The column is too narrow", "The dates are in the future"], "Text sorts character by character. Convert with DATEVALUE or Text to Columns, then sort."),
      quiz("Which formula turns \"  nEW dELHI \" into \"New Delhi\"?", ["=PROPER(TRIM(A2))", "=TRIM(A2)", "=UPPER(A2)", "=LEFT(A2,9)"], "TRIM removes the extra spaces; PROPER capitalises each word."),
    ]),
    lesson("da-l4", "Lookups and conditional totals", 25, [
      text(`
        ## Bringing data together: lookups
        Your sales sheet has a Product ID; the category lives on a Products sheet. A **lookup** fetches it.
      `),
      code("Three ways to look up a category", "excel", `
        =XLOOKUP(B2, Products[ProductID], Products[Category], "Not found")
              newest and best: exact match by default, can look left, has an if-not-found value

        =VLOOKUP(B2, Products!$A:$C, 3, FALSE)
              classic: FALSE means EXACT match (forget it and you get wrong answers)

        =INDEX(Products!$C:$C, MATCH(B2, Products!$A:$A, 0))
              works in every Excel version and can look in any direction
      `),
      warn("The VLOOKUP traps interviewers ask about", "1) Leaving out the last argument means approximate match, which silently returns wrong values on unsorted data. 2) The column number (3) breaks when someone inserts a column. 3) VLOOKUP can only look to the right of the key column. XLOOKUP and INDEX/MATCH fix all three."),
      text(`
        ## Conditional totals: SUMIFS, COUNTIFS, AVERAGEIFS
        These answer most of a manager’s questions without a pivot table.
      `),
      code("Questions answered with one formula", "excel", `
        Revenue from Pune:
        =SUMIFS(Sales[Revenue], Sales[City], "Pune")

        Delivered revenue from Pune in January 2026:
        =SUMIFS(Sales[Revenue], Sales[City], "Pune", Sales[Status], "Delivered",
                Sales[OrderDate], ">="&DATE(2026,1,1), Sales[OrderDate], "<"&DATE(2026,2,1))

        Number of cancelled orders:
        =COUNTIFS(Sales[Status], "Cancelled")

        Average order value for Electronics:
        =AVERAGEIFS(Sales[Revenue], Sales[Category], "Electronics")

        Size band for each order:
        =IFS(H2>=50000, "Large", H2>=10000, "Medium", TRUE, "Small")
      `),
      text(`
        **Absolute vs relative references.** When you copy a formula down, A2 becomes A3, but **$A$2** stays fixed. Use $ for anything that must not move, like a tax-rate cell or a lookup range. Press F4 to cycle through the options.
      `),
      iq("What is the difference between VLOOKUP and XLOOKUP?", `
        XLOOKUP defaults to an exact match, can return values from columns to the **left** of the key, isn’t broken by inserted columns (you point at the return column directly), and has a built-in “if not found” value. VLOOKUP needs FALSE for an exact match, uses a fragile column number and only looks right. Mention INDEX/MATCH as the option that works in older Excel versions.
      `),
      quiz("=VLOOKUP(B2, Products!A:C, 3) returns a wrong category for some rows. What is the most likely cause?", ["The last argument is missing, so it does an approximate match on unsorted data", "VLOOKUP can’t read other sheets", "The column number must be 1", "Products has too many rows"], "Without FALSE (or 0), VLOOKUP assumes sorted data and returns the nearest smaller match."),
      quiz("You copy =D2*$H$1 from row 2 to row 3. What does row 3 contain?", ["=D3*$H$1", "=D3*$H$2", "=D2*$H$1", "=D3*H2"], "The relative D2 moves to D3; the absolute $H$1 stays put."),
    ]),
    lesson("da-l5", "Pivot tables and a monthly sales report", 25, [
      text(`
        A pivot table summarises thousands of rows in seconds by dragging fields into **Rows, Columns, Values and Filters**.
      `),
      scenario("The request on Monday morning", `
        Your manager writes: *“Can you send me revenue by city and month for the last quarter, only delivered orders, and tell me which city is slowing down?”*

        1. Click inside your cleaned table → Insert → PivotTable.
        2. **Rows:** City. **Columns:** Order Date grouped by Month. **Values:** Sum of Revenue. **Filters:** Status = Delivered.
        3. Add a second Values field set to **Show Values As → % Difference From → (previous)** month to get month-on-month growth.
        4. Sort cities by the latest month. Add a **slicer** for Category so the manager can filter.
        5. Insert a line chart from the pivot. Then write **two sentences** of insight, not just the table.
      `),
      code("The result, and the insight", "text", `
        Sum of Revenue (₹ lakh)   Jan    Feb    Mar    Feb vs Jan   Mar vs Feb
        Bengaluru                 42.0   46.2   50.8   +10.0%       +10.0%
        Pune                      30.0   31.5   27.0    +5.0%       -14.3%
        Hyderabad                 25.0   27.5   30.3   +10.0%       +10.2%

        Insight: Pune is the only city that shrank in March (-14.3%) after growing in February.
        Next step: split Pune's March revenue by category and by new vs returning customers.
      `),
      text(`
        **Month-on-month growth with a formula**, if you build the table yourself: =(C3−C2)/C2, formatted as a percentage.

        **Calculated fields** add a measure inside the pivot (Revenue ÷ Orders = Average Order Value). **Refresh** the pivot after the data changes: pivots don’t update on their own.
      `),
      tip("Always end with a sentence", "A table answers “what”. Your value as an analyst is the next line: “Pune is the only city that shrank in March; I’m checking whether it’s one category or one customer group.” Managers remember the sentence, not the table."),
      quiz("Pune revenue went from ₹31.5 lakh in February to ₹27.0 lakh in March. What is the month-on-month change?", ["−14.3%", "−4.5%", "−16.7%", "+14.3%"], "(27.0 − 31.5) ÷ 31.5 = −4.5 ÷ 31.5 ≈ −14.3%."),
      quiz("You added 500 new rows to the source table, but the pivot totals didn’t change. What do you do?", ["Refresh the pivot (and check its source range includes the new rows)", "Rebuild the whole workbook", "Sort the data", "Add a slicer"], "Pivots are snapshots until refreshed. Using an Excel Table as the source makes the range grow automatically."),
    ]),
  ]),

  mod("da-m3", "SQL for analysts", [
    lesson("da-l6", "Querying a sales database", 25, [
      text(`
        Every query in this module uses this e-commerce schema. Interviews almost always use something like it.
      `),
      code("Schema", "text", `
        customers   (customer_id, name, city, signup_date)
        orders      (order_id, customer_id, order_date, status, shipping_fee)
                     status is 'delivered', 'cancelled' or 'returned'
        order_items (order_id, product_id, qty, unit_price)
        products    (product_id, product_name, category)
      `),
      code("The building blocks", "sql", `
        -- Delivered orders in March 2026, newest first
        SELECT order_id, customer_id, order_date
        FROM orders
        WHERE status = 'delivered'
          AND order_date >= '2026-03-01' AND order_date < '2026-04-01'
        ORDER BY order_date DESC;

        -- Revenue by category (revenue = qty x unit_price)
        SELECT p.category,
               SUM(oi.qty * oi.unit_price) AS revenue,
               COUNT(DISTINCT oi.order_id) AS orders
        FROM order_items oi
        JOIN products p ON p.product_id = oi.product_id
        JOIN orders o   ON o.order_id = oi.order_id
        WHERE o.status = 'delivered'
        GROUP BY p.category
        ORDER BY revenue DESC;

        -- Monthly revenue (PostgreSQL; MySQL uses DATE_FORMAT(order_date, '%Y-%m'))
        SELECT DATE_TRUNC('month', o.order_date) AS month,
               SUM(oi.qty * oi.unit_price)      AS revenue
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.order_id
        WHERE o.status = 'delivered'
        GROUP BY 1
        ORDER BY 1;
      `),
      text(`
        ## CASE WHEN: business rules inside a query
      `),
      code("Bucket customers and count each status in one pass", "sql", `
        SELECT city,
               COUNT(*) AS orders,
               SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled,
               ROUND(100.0 * SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) / COUNT(*), 1)
                   AS cancel_rate_pct
        FROM orders o
        JOIN customers c ON c.customer_id = o.customer_id
        GROUP BY city
        ORDER BY cancel_rate_pct DESC;
      `),
      tip("Why 100.0 and not 100?", "In many databases an integer divided by an integer is an integer: 3 / 4 = 0. Multiplying by 100.0 first forces decimal division. This tiny detail breaks a lot of interview answers."),
      quiz("SELECT 7 / 2 returns 3 in PostgreSQL. How do you get 3.5?", ["SELECT 7.0 / 2 (or CAST one value to decimal)", "SELECT ROUND(7 / 2)", "SELECT 7 / 2 AS decimal", "It is impossible in SQL"], "Integer ÷ integer is integer division; make one operand decimal."),
      quiz("Which filter correctly selects all of March 2026 when order_date includes a time?", ["order_date >= '2026-03-01' AND order_date < '2026-04-01'", "order_date BETWEEN '2026-03-01' AND '2026-03-31'", "order_date = '2026-03'", "MONTH(order_date) = 3"], "BETWEEN ... '2026-03-31' stops at midnight and misses orders placed on 31 March after 00:00. MONTH() = 3 also includes March of every year."),
    ]),
    lesson("da-l7", "Joins without double counting", 25, [
      text(`
        Joins are where analysts make the **most expensive mistakes**: totals that look right and are wrong.

        ## The fan-out trap
        orders has one shipping_fee per order. order_items has several rows per order. Join them and the shipping fee **repeats for every item**.
      `),
      code("Wrong, then right", "sql", `
        -- WRONG: an order with 3 items counts its shipping fee 3 times
        SELECT SUM(o.shipping_fee) AS total_shipping
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.order_id;

        -- RIGHT: aggregate at the order level, without joining items
        SELECT SUM(shipping_fee) AS total_shipping
        FROM orders;

        -- RIGHT when you need both: pre-aggregate items to one row per order first
        WITH item_totals AS (
            SELECT order_id, SUM(qty * unit_price) AS items_value
            FROM order_items
            GROUP BY order_id
        )
        SELECT SUM(o.shipping_fee) AS shipping, SUM(it.items_value) AS items
        FROM orders o
        JOIN item_totals it ON it.order_id = o.order_id;
      `),
      text(`
        **Always check the grain:** before joining, ask “what does one row mean in each table?” (one order, one item, one customer per day). Joining a one-row-per-order table to a many-rows-per-order table multiplies the first.

        ## LEFT JOIN for “who didn’t?”
      `),
      code("Customers who signed up but never ordered", "sql", `
        SELECT c.customer_id, c.name, c.signup_date
        FROM customers c
        LEFT JOIN orders o ON o.customer_id = c.customer_id
        WHERE o.order_id IS NULL;
      `),
      warn("A LEFT JOIN that quietly becomes an INNER JOIN", "Putting a condition on the right-hand table in WHERE (WHERE o.status = 'delivered') removes the rows where o is NULL, so customers with no orders disappear. Put that condition in the ON clause instead: LEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'delivered'."),
      code("Every customer with their delivered-order count, including zero", "sql", `
        SELECT c.customer_id, c.name,
               COUNT(o.order_id) AS delivered_orders      -- COUNT(column) counts 0 for no match
        FROM customers c
        LEFT JOIN orders o
               ON o.customer_id = c.customer_id
              AND o.status = 'delivered'
        GROUP BY c.customer_id, c.name;
      `),
      quiz("Order 101 has a ₹50 shipping fee and 4 items. After joining orders to order_items, what does SUM(shipping_fee) count for this order?", ["₹200", "₹50", "₹54", "₹0"], "The ₹50 appears on each of the 4 joined rows."),
      quiz("Why use COUNT(o.order_id) rather than COUNT of all rows after the LEFT JOIN?", ["Unmatched customers have a NULL order_id, so they correctly count 0 instead of 1", "It is faster", "COUNT of all rows is invalid with GROUP BY", "There is no difference"], "Counting all rows counts the single NULL-padded row as 1."),
    ]),
    lesson("da-l8", "CTEs and window functions", 30, [
      text(`
        **CTEs** (WITH ... AS) name a step of a query so you can build the answer in readable stages. **Window functions** calculate across related rows (running totals, ranks, the previous month) **without collapsing rows** like GROUP BY does.

        We’ll use a small monthly revenue result:
      `),
      code("monthly_revenue", "text", `
        month     revenue
        2026-01   4,00,000
        2026-02   4,60,000
        2026-03   4,14,000
      `),
      code("Running total, month-on-month growth and moving average", "sql", `
        WITH monthly_revenue AS (
            SELECT DATE_TRUNC('month', o.order_date) AS month,
                   SUM(oi.qty * oi.unit_price)      AS revenue
            FROM orders o
            JOIN order_items oi ON oi.order_id = o.order_id
            WHERE o.status = 'delivered'
            GROUP BY 1
        )
        SELECT month,
               revenue,
               SUM(revenue) OVER (ORDER BY month)                    AS running_total,
               LAG(revenue) OVER (ORDER BY month)                    AS prev_month,
               ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month))
                     / LAG(revenue) OVER (ORDER BY month), 1)        AS mom_growth_pct,
               AVG(revenue) OVER (ORDER BY month
                                  ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS moving_avg_3m
        FROM monthly_revenue
        ORDER BY month;
      `),
      code("Output", "text", `
        month    revenue   running_total  prev_month  mom_growth_pct  moving_avg_3m
        2026-01  400000     400000        NULL        NULL            400000.00
        2026-02  460000     860000        400000      15.0            430000.00
        2026-03  414000    1274000        460000     -10.0            424666.67
      `),
      code("Top 3 products by revenue in each category", "sql", `
        WITH product_revenue AS (
            SELECT p.category, p.product_name,
                   SUM(oi.qty * oi.unit_price) AS revenue
            FROM order_items oi
            JOIN products p ON p.product_id = oi.product_id
            GROUP BY p.category, p.product_name
        ),
        ranked AS (
            SELECT *,
                   DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS rnk
            FROM product_revenue
        )
        SELECT category, product_name, revenue
        FROM ranked
        WHERE rnk <= 3
        ORDER BY category, rnk;
      `),
      code("Each category’s share of total revenue", "sql", `
        SELECT category,
               revenue,
               ROUND(100.0 * revenue / SUM(revenue) OVER (), 1) AS pct_of_total
        FROM (SELECT p.category, SUM(oi.qty * oi.unit_price) AS revenue
              FROM order_items oi JOIN products p ON p.product_id = oi.product_id
              GROUP BY p.category) t;
      `),
      text(`
        **PARTITION BY** restarts the calculation for each group (each category); **ORDER BY** inside OVER sets the order for running totals and LAG; **OVER ()** with nothing inside means “the whole result”.
      `),
      iq("When would you use a window function instead of GROUP BY?", `
        When you need the detail rows **and** a group-level number on each row: each order with its customer’s total spend, each month with the previous month’s value, each product with its rank in its category. GROUP BY gives one row per group and loses the detail.
      `),
      quiz("Why is mom_growth_pct NULL for January?", ["LAG has no previous row for the first month", "January revenue was zero", "The CTE skipped January", "Division by 100.0 failed"], "LAG returns NULL when there is no earlier row in the window."),
      quiz("Three products tie for second place in a category. With DENSE_RANK and WHERE rnk <= 3, how many products can appear for that category?", ["5 or more (rank 1, three at rank 2, and the rank-3 product)", "Exactly 3", "Exactly 4", "1"], "DENSE_RANK gives 1, 2, 2, 2, 3. Use ROW_NUMBER if you need exactly three rows."),
    ]),
    lesson("da-l9", "Analyst interview SQL: retention, funnels and more", 30, [
      text(`
        These are the business questions analyst interviews are built around. Read each question, try it yourself, then compare.
      `),
      code("1. Repeat customers: what share ordered more than once?", "sql", `
        WITH per_customer AS (
            SELECT customer_id, COUNT(*) AS orders
            FROM orders
            WHERE status = 'delivered'
            GROUP BY customer_id
        )
        SELECT ROUND(100.0 * SUM(CASE WHEN orders > 1 THEN 1 ELSE 0 END) / COUNT(*), 1)
               AS repeat_rate_pct
        FROM per_customer;
      `),
      code("2. Funnel: view -> add to cart -> purchase", "sql", `
        -- events(user_id, event_name, event_time)
        SELECT
            COUNT(DISTINCT CASE WHEN event_name = 'view'        THEN user_id END) AS viewed,
            COUNT(DISTINCT CASE WHEN event_name = 'add_to_cart' THEN user_id END) AS carted,
            COUNT(DISTINCT CASE WHEN event_name = 'purchase'    THEN user_id END) AS purchased
        FROM events
        WHERE event_time >= '2026-03-01' AND event_time < '2026-04-01';
        -- conversion = purchased / viewed; the biggest drop between steps is where to look
      `),
      code("3. Monthly cohort retention", "sql", `
        WITH first_order AS (
            SELECT customer_id, DATE_TRUNC('month', MIN(order_date)) AS cohort_month
            FROM orders
            WHERE status = 'delivered'
            GROUP BY customer_id
        ),
        activity AS (
            SELECT DISTINCT o.customer_id, f.cohort_month,
                   DATE_TRUNC('month', o.order_date) AS active_month
            FROM orders o
            JOIN first_order f ON f.customer_id = o.customer_id
            WHERE o.status = 'delivered'
        )
        SELECT cohort_month,
               active_month,
               COUNT(*) AS active_customers
        FROM activity
        GROUP BY cohort_month, active_month
        ORDER BY cohort_month, active_month;
        -- Divide each row by the cohort's first-month count to get retention %
      `),
      code("4. Customers whose spend dropped by more than half from February to March", "sql", `
        WITH spend AS (
            SELECT o.customer_id,
                   SUM(CASE WHEN o.order_date >= '2026-02-01' AND o.order_date < '2026-03-01'
                            THEN oi.qty * oi.unit_price ELSE 0 END) AS feb,
                   SUM(CASE WHEN o.order_date >= '2026-03-01' AND o.order_date < '2026-04-01'
                            THEN oi.qty * oi.unit_price ELSE 0 END) AS mar
            FROM orders o
            JOIN order_items oi ON oi.order_id = o.order_id
            WHERE o.status = 'delivered'
            GROUP BY o.customer_id
        )
        SELECT customer_id, feb, mar
        FROM spend
        WHERE feb > 0 AND mar < 0.5 * feb
        ORDER BY feb - mar DESC;
      `),
      code("5. Handling NULLs and the median", "sql", `
        -- Treat a missing discount as zero
        SELECT order_id, COALESCE(discount, 0) AS discount FROM orders;

        -- Median order value (PostgreSQL)
        SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY order_value) AS median_value
        FROM order_values;
      `),
      choices("In the SQL round", "The interviewer asks for the repeat-customer rate. You aren’t sure whether cancelled orders count. What do you do?", [
        ["Ask: “Should cancelled and returned orders count as orders here?”, then state your assumption in the query", "best", "Clarifying the definition is exactly what analysts do at work. Interviewers often leave it vague on purpose."],
        ["Include every order silently", "risky", "Your number may be wrong for the business question, and you’ve shown you don’t question definitions."],
        ["Say the question is unclear and stop", "risky", "Ask, then proceed with a stated assumption. Never stall."],
      ]),
      quiz("In the funnel query, why COUNT(DISTINCT ... user_id) rather than COUNT(*)?", ["A user can view many times; we want people, not events", "COUNT(*) doesn’t work with CASE", "DISTINCT makes queries faster", "It removes NULL users only"], "Funnels measure how many users reached each step. Counting events overstates views."),
      quiz("Which definition makes a cohort?", ["Customers grouped by the month of their first order", "Customers grouped by city", "All orders in one month", "Customers who ordered more than once"], "A cohort is a group that started together; you then track how many stay active in later months."),
    ]),
  ]),

  mod("da-m4", "Python and pandas", [
    lesson("da-l10", "pandas basics: load, inspect, filter", 25, [
      text(`
        pandas is the Python library analysts use when data is too big or messy for Excel, or when the same work must run every week. A **DataFrame** is a table; each column is a **Series**.
      `),
      code("Load and inspect", "python", `
        import pandas as pd

        df = pd.read_csv("sales.csv", parse_dates=["order_date"])

        df.head()            # first 5 rows
        df.shape             # (rows, columns), e.g. (48210, 8)
        df.info()            # column types and non-null counts: spot missing data here
        df.describe()        # count, mean, std, min, quartiles, max for numeric columns
        df["city"].value_counts()             # how many orders per city
        df["status"].value_counts(normalize=True)   # as proportions
      `),
      code("Select, filter, sort, create columns", "python", `
        # Columns
        df[["order_id", "city", "qty"]]

        # Rows by condition (use & and |, with brackets around each condition)
        pune_delivered = df[(df["city"] == "Pune") & (df["status"] == "delivered")]

        # Several values
        south = df[df["city"].isin(["Bengaluru", "Chennai", "Hyderabad"])]

        # New column
        df["revenue"] = df["qty"] * df["unit_price"]

        # Sort
        df.sort_values("revenue", ascending=False).head(10)

        # loc by label, iloc by position
        df.loc[df["revenue"] > 50000, ["order_id", "revenue"]]
        df.iloc[0:5, 0:3]
      `),
      warn("The and/or mistake", "Writing df[df.city == \"Pune\" and df.qty > 2] raises an error, because Python’s and doesn’t work element by element. Use & and |, with each condition in brackets."),
      quiz("Which line keeps only delivered orders from Pune?", ["df[(df[\"city\"] == \"Pune\") & (df[\"status\"] == \"delivered\")]", "df[df[\"city\"] == \"Pune\" and df[\"status\"] == \"delivered\"]", "df.filter(\"Pune\", \"delivered\")", "df[\"Pune\"][\"delivered\"]"], "Element-wise conditions need &, and brackets because & binds more tightly than ==."),
      quiz("Which method shows each column’s type and how many values are missing?", ["df.info()", "df.head()", "df.describe() only", "df.shape"], "info() lists dtypes and non-null counts; describe() summarises numbers."),
    ]),
    lesson("da-l11", "Cleaning data in pandas", 25, [
      code("A cleaning script you can reuse every week", "python", `
        import pandas as pd

        df = pd.read_csv("sales_raw.csv")

        # 1. Standardise text
        df["city"] = df["city"].str.strip().str.title()           # "  pune " -> "Pune"
        df["status"] = df["status"].str.strip().str.lower()

        # 2. Fix types
        df["order_date"] = pd.to_datetime(df["order_date"], dayfirst=True, errors="coerce")
        df["unit_price"] = pd.to_numeric(df["unit_price"].astype(str).str.replace(",", ""),
                                         errors="coerce")

        # 3. Missing values: look first, then decide per column
        print(df.isna().sum())
        df = df.dropna(subset=["order_id", "order_date"])          # can't use rows without these
        df["discount"] = df["discount"].fillna(0)                  # no discount recorded = 0

        # 4. Duplicates
        print(df.duplicated(subset=["order_id"]).sum(), "duplicate order ids")
        df = df.drop_duplicates(subset=["order_id"], keep="first")

        # 5. Sanity checks that should never fail
        assert (df["qty"] > 0).all(), "Found zero or negative quantities"
        assert df["order_date"].max() <= pd.Timestamp.today(), "Order dates in the future"

        df.to_csv("sales_clean.csv", index=False)
      `),
      text(`
        **How to decide about missing values** (interviewers ask this):
        - **Drop the row** when the missing field is essential (no order ID) and few rows are affected.
        - **Fill with a meaningful value** when the business meaning is clear (missing discount = 0).
        - **Fill with the median** for a numeric field when you must keep rows; the median resists outliers better than the mean.
        - **Flag it** (a new column “discount_missing”) when the fact that it is missing may itself matter.
        - Always **report** how many rows you changed and why.

        errors="coerce" turns unparseable values into NaN/NaT instead of crashing, so you can count and inspect them.
      `),
      iq("How do you handle missing data?", `
        “First I measure it: how many, in which columns, and whether it is random or concentrated (one city, one date). Then I decide per column using the business meaning: drop rows if an essential field is missing, fill with zero or a category like ‘Unknown’ when that is what missing means, or the median for numbers. I document every choice and how many rows it affected.”
      `),
      quiz("A price column contains \"1,250\", \"980\" and \"N/A\". Which approach is best?", ["Remove commas, then pd.to_numeric(..., errors=\"coerce\") and inspect the resulting NaNs", "df[\"price\"].astype(int)", "Delete the column", "Replace every value with the mean"], "astype(int) would crash on \"1,250\" and \"N/A\". Coerce, then look at what failed."),
      quiz("Why fill a skewed numeric column with the median rather than the mean?", ["A few huge values pull the mean up; the median is robust", "The median is always zero", "pandas can’t compute the mean", "It is faster"], "With salaries of 30k, 32k, 35k, 38k and 2 lakh, the mean is 67k but the median is 35k."),
    ]),
    lesson("da-l12", "groupby, merge and pivot_table", 25, [
      text(`
        Each of these maps to something you already know from SQL and Excel. Learning them as pairs makes interviews easier.
      `),
      code("SQL GROUP BY  ->  pandas groupby", "python", `
        # Revenue and orders by city, highest first
        by_city = (df[df["status"] == "delivered"]
                   .groupby("city")
                   .agg(revenue=("revenue", "sum"),
                        orders=("order_id", "nunique"),
                        avg_order=("revenue", "mean"))
                   .sort_values("revenue", ascending=False)
                   .reset_index())
      `),
      code("SQL JOIN  ->  pandas merge", "python", `
        products = pd.read_csv("products.csv")        # product_id, product_name, category

        sales = df.merge(products, on="product_id", how="left", validate="many_to_one")
        # validate= raises an error if products has duplicate ids (the fan-out trap, caught early)

        # Rows that found no product: a data quality check
        print(sales["category"].isna().sum(), "sales with an unknown product")
      `),
      code("Excel pivot table  ->  pivot_table", "python", `
        df["month"] = df["order_date"].dt.to_period("M")

        pivot = pd.pivot_table(df, index="city", columns="month",
                               values="revenue", aggfunc="sum", fill_value=0)

        # Month-on-month growth for every city at once
        mom = (pivot.T.pct_change() * 100).T
      `),
      code("Time series: daily to weekly, and a 7-day average", "python", `
        daily = df.groupby("order_date")["revenue"].sum()

        weekly = daily.resample("W").sum()          # needs a DatetimeIndex
        rolling = daily.rolling(7).mean()           # smooths day-to-day noise
      `),
      cards("SQL ↔ pandas", [
        ["WHERE", "df[condition] or df.query(\"...\")"],
        ["GROUP BY ... SUM", "df.groupby(col).agg(...)"],
        ["JOIN", "df.merge(other, on=..., how=...)"],
        ["ORDER BY", "df.sort_values(...)"],
        ["COUNT(DISTINCT x)", "nunique"],
        ["LAG", "shift(1)"],
        ["Running total", "cumsum()"],
        ["CASE WHEN", "np.where(...) or pd.cut(...)"],
      ]),
      quiz("Which merge keeps every sale even if its product is missing from products.csv?", ["how=\"left\" with sales on the left", "how=\"inner\"", "how=\"right\" with sales on the left", "concat instead of merge"], "A left merge keeps all rows of the left DataFrame, like a SQL LEFT JOIN."),
      quiz("What does .agg(orders=(\"order_id\", \"nunique\")) give?", ["The number of distinct orders in each group", "The total quantity", "The first order id", "The number of rows including duplicates"], "nunique counts distinct values, like COUNT(DISTINCT order_id)."),
    ]),
    lesson("da-l13", "Charts and an end-to-end mini project", 25, [
      text(`
        **Choosing a chart:** a line for trends over time; a bar for comparing categories (sorted, horizontal if labels are long); a histogram for a distribution; a scatter for the relationship between two numbers. Avoid pie charts with more than three or four slices and avoid 3D charts: people misread them.
      `),
      code("A complete analysis script", "python", `
        import pandas as pd
        import matplotlib.pyplot as plt

        df = pd.read_csv("sales_clean.csv", parse_dates=["order_date"])
        df = df[df["status"] == "delivered"]
        df["revenue"] = df["qty"] * df["unit_price"]
        df["month"] = df["order_date"].dt.to_period("M").dt.to_timestamp()

        # 1. Trend: monthly revenue
        monthly = df.groupby("month")["revenue"].sum()
        fig, ax = plt.subplots(figsize=(8, 4))
        ax.plot(monthly.index, monthly.values / 1e5, marker="o")
        ax.set_title("Monthly delivered revenue (₹ lakh)")
        ax.set_ylabel("₹ lakh")
        ax.grid(alpha=0.3)
        fig.tight_layout()
        fig.savefig("monthly_revenue.png", dpi=150)

        # 2. Comparison: revenue by category, sorted
        by_cat = df.groupby("category")["revenue"].sum().sort_values()
        fig, ax = plt.subplots(figsize=(8, 4))
        ax.barh(by_cat.index, by_cat.values / 1e5)
        ax.set_title("Revenue by category (₹ lakh)")
        fig.tight_layout()
        fig.savefig("category_revenue.png", dpi=150)

        # 3. The numbers behind your insight
        latest, previous = monthly.iloc[-1], monthly.iloc[-2]
        print(f"Last month: {latest/1e5:.1f} lakh ({(latest/previous - 1)*100:+.1f}% vs previous)")
        print(by_cat.sort_values(ascending=False).head(3))
      `),
      activity("Build your portfolio project", `
        Pick a public dataset (an e-commerce sales dataset, Indian government open data from data.gov.in, or IPL match data). In one notebook: clean it, answer five business questions with groupby and charts, and end with three written recommendations. Put it on GitHub with a short README. In interviews, this project becomes your best answer to “Tell me about your work.”
      `),
      quiz("You want to show how revenue changed over 12 months. Which chart?", ["A line chart", "A pie chart", "A 3D bar chart", "A scatter plot of random samples"], "Lines show trends over time most clearly."),
      quiz("Your bar chart has 14 product categories with long names. What makes it most readable?", ["A horizontal bar chart sorted by value", "A pie chart", "Vertical bars in alphabetical order", "A line chart"], "Horizontal bars fit long labels; sorting makes the ranking obvious at a glance."),
    ]),
    lesson("da-l20", "Using AI assistants for analysis, and checking them", 15, [
      text(`
        AI assistants are now part of analyst work: drafting SQL and pandas, explaining an error, suggesting chart types, summarising findings. Employers like analysts who use them well, and they test that you can **catch their mistakes**.

        **Use them for:** a first draft of a query you then read line by line; explaining an unfamiliar function; turning your findings into a clearer email.

        **Never:** paste customer names, phone numbers or company data into a public AI tool (use your company’s approved tool, or describe the schema only); or report a number you haven’t checked.
      `),
      code("A good request: describe the schema, not the data", "text", `
        I have a PostgreSQL table orders(order_id, customer_id, order_date, status)
        and order_items(order_id, product_id, qty, unit_price).
        Write a query for monthly delivered revenue for 2026, with month-on-month growth %.
        Use window functions. Explain any assumption you make about cancelled orders.
      `),
      text(`
        ## How to check an AI-written query
        1. **Columns and tables exist?** Assistants invent plausible names (order_amount, created_at).
        2. **Grain and joins:** does any join multiply rows (the fan-out trap from lesson 7)?
        3. **Filters:** are dates half-open ranges, and is the status rule what the business means?
        4. **Reconcile:** compare one month’s total with a number you trust (a finance report, a simple SUM).
        5. **Edge cases:** the first month’s growth should be NULL, not an error or zero.
      `),
      spot("Find the AI’s mistakes", "An assistant summarised a query result. Which sentences are wrong?", [
        "Revenue was ₹4.14 lakh in March 2026.",
        ["March revenue grew 10% compared with February.", "It fell 10%: from ₹4.60 lakh to ₹4.14 lakh."],
        ["The running total for the quarter is ₹4.14 lakh.", "The quarter’s running total is ₹12.74 lakh (4.00 + 4.60 + 4.14)."],
        "January has no month-on-month figure because there is no earlier month in the data.",
      ]),
      quiz("An AI-written query returns revenue 3× higher than the finance report. What do you check first?", ["Whether a join is multiplying rows (fan-out)", "Whether the AI used upper-case keywords", "The chart colours", "Whether the query is too short"], "Inflated totals almost always come from joining tables at different grains."),
    ]),
  ]),

  mod("da-m5", "Statistics and business thinking", [
    lesson("da-l14", "Descriptive statistics that don’t mislead", 25, [
      text(`
        ## Centre: mean, median, mode
        Five employees earn ₹30k, ₹32k, ₹35k, ₹38k and ₹2,00,000 a month.
        - **Mean** = 3,35,000 ÷ 5 = **₹67,000**. Nobody earns close to it.
        - **Median** (the middle value) = **₹35,000**. A far better “typical” salary.
        - **Mode** is the most common value; useful for categories (the most common city).

        Use the **median** for skewed data: salaries, order values, house prices, delivery times.

        ## Spread
        - **Range:** max − min. Sensitive to one extreme value.
        - **Standard deviation:** the typical distance from the mean. Small = values bunch together.
        - **Percentiles:** the 90th percentile delivery time is the time 90% of orders beat. Operations teams care about the slow tail, not the average.
        - **IQR** (interquartile range) = Q3 − Q1, the middle 50%. A common outlier rule: below Q1 − 1.5 × IQR or above Q3 + 1.5 × IQR. If Q1 = ₹32k and Q3 = ₹38k, IQR = ₹6k and the upper fence is ₹47k, so ₹2 lakh is an outlier.

        ## The average-of-averages trap
      `),
      scenario("Which average order value is right?", `
        City A: 100 orders, average ₹500. City B: 900 orders, average ₹1,000.

        Averaging the two averages gives (500 + 1,000) ÷ 2 = ₹750. **Wrong.** The real overall average is total revenue ÷ total orders = (50,000 + 9,00,000) ÷ 1,000 = **₹950**. Always recompute from totals, or use a **weighted average**.
      `),
      code("Check it in pandas", "python", `
        s = pd.Series([30000, 32000, 35000, 38000, 200000])
        s.mean()                    # 67000.0
        s.median()                  # 35000.0
        s.quantile([0.25, 0.75])    # Q1 and Q3 (pandas interpolates between values)
        s.std()                     # sample standard deviation
      `),
      quiz("Which measure best describes typical delivery time when a few orders take 10 days?", ["The median (and a high percentile for the slow tail)", "The mean", "The maximum", "The range"], "Long delays pull the mean up; the median shows the typical order and the 90th percentile shows the tail."),
      quiz("Store X: 200 orders averaging ₹400. Store Y: 50 orders averaging ₹1,400. What is the overall average order value?", ["₹600", "₹900", "₹800", "₹1,000"], "(200 × 400 + 50 × 1,400) ÷ 250 = (80,000 + 70,000) ÷ 250 = ₹600."),
    ]),
    lesson("da-l15", "Correlation, Simpson’s paradox and A/B tests", 30, [
      text(`
        ## Correlation is not causation
        Ice-cream sales and AC sales rise together; neither causes the other (summer drives both, a **confounder**). Cities with more delivery partners have more orders; the orders may be the reason there are more partners. When you see a relationship, ask: could a third factor cause both? Could the direction be reversed? Is it chance?

        ## Simpson’s paradox: when the total lies
      `),
      code("Checkout conversion by app version", "text", `
                   Mobile               Desktop              Total
        Version A  100 / 500  = 20%     600 / 1000 = 60%     700 / 1500 = 46.7%
        Version B  220 / 1000 = 22%     310 / 500  = 62%     530 / 1500 = 35.3%
      `),
      text(`
        Version B converts better on **both** mobile and desktop, yet worse in **total**, because B’s traffic was mostly mobile, which converts lower everywhere. Looking only at the total would kill the better version. **Always segment** by the obvious groups (device, city, channel, new vs returning) before concluding.

        ## A/B testing in plain words
        You show the old page (control, A) to half the users and a new one (variant, B) to the other half, chosen **at random**, then compare a pre-agreed metric.

        - **Null hypothesis:** there is no real difference; any gap is chance.
        - **p-value:** if there truly were no difference, how likely is a gap at least this big? Below 0.05 is the usual bar for “statistically significant”.
        - **Sample size:** decide it **before** the test. Small samples produce big, random swings.
        - **Don’t stop early** the moment the result looks good (“peeking”), or you will often celebrate noise.
        - **Practical significance:** a real but tiny lift may not be worth the cost of building it.
      `),
      scenario("Is this result real?", `
        Control: 10,000 visitors, 500 purchases (5.0%). Variant: 10,000 visitors, 560 purchases (5.6%). The variant looks 12% better.

        A two-proportion z-test gives z ≈ 1.89 and **p ≈ 0.06**. That is **not** significant at the 5% level. The honest recommendation: the variant looks promising, but the test needs more traffic before we can call it.
      `),
      code("The same test in Python", "python", `
        from statsmodels.stats.proportion import proportions_ztest

        z, p = proportions_ztest(count=[560, 500], nobs=[10000, 10000])
        print(round(z, 2), round(p, 3))    # 1.89 0.058
      `),
      iq("Your A/B test shows p = 0.03 but the lift is 0.1%. Would you launch?", `
        “It is statistically significant, so the effect is probably real, but it is tiny. I’d compare it with the cost and risk of the change. If the change is cheap and safe, yes; if it adds complexity or hurts another metric, probably not. Significance tells us the effect is real, not that it matters.”
      `),
      quiz("Version B beats A in every city, but A wins overall. What should you suspect first?", ["Simpson’s paradox: the two versions got a different mix of cities", "A bug in the totals", "B is worse", "The test was too long"], "Different segment mixes can reverse the total. Segment-level results are usually the fairer comparison."),
      quiz("A test’s p-value is 0.20. What is the correct reading?", ["The difference could easily be chance; we don’t have evidence of a real effect", "There is a 20% chance the variant is better", "The variant is 20% better", "The test proves both versions are identical"], "A large p-value means the data are quite consistent with no difference. It doesn’t prove there is none."),
    ]),
    lesson("da-l16", "Metrics, KPIs and the business case round", 30, [
      text(`
        ## The metrics every analyst must define without notes
        - **Revenue** = orders × average order value (AOV).
        - **AOV** = revenue ÷ number of orders.
        - **Conversion rate** = orders (or buyers) ÷ sessions (or visitors).
        - **Retention:** the share of a cohort still active after N days or months. **Churn** = 1 − retention for subscriptions.
        - **DAU / MAU:** daily and monthly active users. DAU ÷ MAU shows how habit-forming a product is.
        - **CAC:** customer acquisition cost = marketing spend ÷ new customers.
        - **LTV:** lifetime value ≈ AOV × orders per year × years retained × margin. A healthy business keeps LTV well above CAC.

        ## A metric tree turns “revenue fell” into a search
      `),
      code("Revenue decomposed", "text", `
        Revenue
        ├── Visitors (sessions)
        │     ├── by channel: organic, paid ads, referral, app notifications
        │     └── by device: Android, iOS, desktop
        ├── Conversion rate
        │     ├── product page -> cart -> checkout -> payment success
        │     └── payment failures by method (UPI, card, COD)
        └── Average order value
              ├── items per order
              └── price per item (discounts, category mix)
      `),
      scenario("The case round: “Revenue dropped 15% last week. Investigate.”", `
        1. **Clarify:** compared with the previous week or the same week last year? All cities and products, or one? Is the drop in orders or in order value?
        2. **Check the data first:** a broken tracking tag, a delayed data pipeline or a currency or timezone change can fake a drop. Confirm with a second source (payments).
        3. **Decompose:** revenue = visitors × conversion × AOV. Which factor moved?
        4. **Segment the factor that moved:** by city, channel, device, category, new vs returning, payment method.
        5. **Look for causes:** internal (an app release, a price change, a stock-out, a paused ad campaign) and external (a festival week last year, a competitor’s sale, a holiday, a payment gateway outage).
        6. **Quantify and recommend:** “Conversion fell from 3.2% to 2.6% on Android only, starting the day release 5.4 went live; card payments fail 3× more often. Roll back or fix the card flow; this explains about 80% of the drop.”
      `),
      choices("Where do you start?", "Your manager says app orders fell sharply yesterday. Which first step is best?", [
        ["Confirm the drop is real (tracking, pipeline delays) and see whether orders, visitors or conversion moved", "best", "Many “drops” are data problems. Then decomposition tells you where to dig."],
        ["Immediately email marketing to increase ad spend", "risky", "You don’t know the cause yet. If payments are failing, more ads just waste money."],
        ["Build a new dashboard with every metric", "risky", "That is slow and unfocused. Answer the specific question first."],
      ]),
      quiz("Revenue is flat, orders are up 10%. What happened to average order value?", ["It fell by about 9%", "It rose by 10%", "It stayed the same", "It can’t be known"], "Revenue = orders × AOV. 1.10 × AOV_new = AOV_old, so AOV_new ≈ 0.909 × AOV_old, a fall of about 9%."),
      quiz("Marketing spent ₹5,00,000 and gained 2,000 new customers. What is the CAC?", ["₹250", "₹2,500", "₹400", "₹25"], "5,00,000 ÷ 2,000 = ₹250 per customer."),
    ]),
  ]),

  mod("da-m6", "Dashboards, storytelling and interviews", [
    lesson("da-l17", "Power BI: data model and DAX", 30, [
      text(`
        Power BI dashboards are built on a **data model**, not one flat sheet.

        ## Star schema
        - **Fact table:** the events you measure, one row per order line (date, product key, customer key, qty, amount).
        - **Dimension tables:** descriptions you filter and group by (Date, Product, Customer, City).
        - Connect each dimension to the fact table with a **one-to-many** relationship. Filters flow from dimensions to facts.
        - Always use a proper **Date table** (one row per day, marked as a date table) for time comparisons.

        ## Measures vs calculated columns
        A **calculated column** is computed once per row and stored (Revenue = Qty × Price on each row). A **measure** is computed on the fly for whatever is on screen (total revenue for the selected city and month). Use measures for anything you aggregate.
      `),
      code("The DAX measures behind most sales dashboards", "dax", `
        Total Sales = SUMX ( Sales, Sales[Qty] * Sales[Unit Price] )

        Orders = DISTINCTCOUNT ( Sales[Order ID] )

        AOV = DIVIDE ( [Total Sales], [Orders] )            // DIVIDE avoids divide-by-zero errors

        Delivered Sales =
            CALCULATE ( [Total Sales], Sales[Status] = "Delivered" )

        Sales LY =
            CALCULATE ( [Total Sales], SAMEPERIODLASTYEAR ( 'Date'[Date] ) )

        YoY % = DIVIDE ( [Total Sales] - [Sales LY], [Sales LY] )

        Sales YTD = TOTALYTD ( [Total Sales], 'Date'[Date] )

        Share of All Cities =
            DIVIDE ( [Total Sales], CALCULATE ( [Total Sales], ALL ( City ) ) )
      `),
      text(`
        **CALCULATE** is the most important DAX function: it evaluates an expression under **changed filters**. ALL removes filters (for “share of total”); time-intelligence functions shift the date filter (last year, year to date).

        ## A dashboard managers actually use
        - Top row: 3–5 **KPI cards** (revenue, orders, AOV, YoY %), each compared with a target or last year.
        - Middle: the **trend** (line) and the **breakdown** (sorted bars by city or category).
        - **Slicers** for date, region and category. Drill-through to order-level detail.
        - One question per page. If a chart doesn’t lead to a decision, remove it.
      `),
      iq("What is the difference between a measure and a calculated column?", `
        A calculated column is computed row by row when data refreshes and stored in the model, so it uses memory and can be used in slicers and rows. A measure is computed at query time for the current filter context, uses no storage and is what you put in values and KPI cards. Totals and ratios should be measures; AOV as a column would give wrong totals.
      `),
      quiz("Which DAX gives revenue for the same period last year?", ["CALCULATE([Total Sales], SAMEPERIODLASTYEAR('Date'[Date]))", "SUM(Sales[Amount]) - 365", "[Total Sales] * 0.9", "FILTER(Sales, YEAR = 2025)"], "Time intelligence shifts the date filter; it needs a proper date table."),
      quiz("Why use DIVIDE(a, b) instead of a / b in DAX?", ["It returns blank (or a chosen value) instead of an error when b is zero", "It is the only way to divide", "It rounds the result", "It converts to a percentage"], "Empty months would otherwise show errors across the report."),
    ]),
    lesson("da-l18", "Storytelling: from numbers to a decision", 20, [
      text(`
        Analysis that nobody acts on has no value. The structure that works for managers:
        1. **The answer first:** one sentence. “Android checkout conversion fell 19% after Tuesday’s release.”
        2. **The evidence:** one or two charts, clearly titled with the insight, not the data (“Android conversion fell after release 5.4”, not “Conversion by day”).
        3. **The impact:** in rupees or customers. “About ₹18 lakh of lost revenue a week.”
        4. **The recommendation and next step:** “Roll back the card flow; I’ll confirm with payment logs by tomorrow.”
      `),
      code("A summary email that gets read", "text", `
        Subject: Revenue down 15% last week: cause found (Android card payments)

        Hi Meera,

        Answer: last week's 15% revenue drop is mostly (about 80%) from Android card payments
        failing after app release 5.4 on Tuesday.

        - Android conversion fell from 3.2% to 2.6%; iOS and desktop were flat.
        - Card payment failures on Android rose from 4% to 13%. UPI was normal.
        - Estimated impact: about Rs 18 lakh of revenue lost in the week.

        Recommendation: roll back the card payment screen in 5.4, or ship a fix this week.
        Next step: I'm checking the payment gateway logs with the app team and will update
        you by Thursday noon. Charts and the query are in the attached sheet.

        Thanks,
        Kiran
      `),
      draftCheck(),
      tip("Charts that tell the truth", "Start bar charts at zero; label units (₹ lakh, %); highlight the one bar or line that matters in colour and grey out the rest; and say what the reader should notice in the title."),
      quiz("Which chart title is best?", ["“Pune is the only city that shrank in March (−14%)”", "“Revenue by city by month”", "“Chart 3”", "“Data from the sales table”"], "An insight title tells the reader what to see in two seconds."),
    ]),
    lesson("da-l19", "Real interview questions: rapid fire and HR", 25, [
      text(`
        These questions come up again and again in analyst interviews in India. Practise answering each in two or three sentences, with an example where you can.
      `),
      cards("Technical rapid fire", [
        ["WHERE vs HAVING", "WHERE filters rows before grouping; HAVING filters groups after"],
        ["INNER vs LEFT JOIN", "INNER keeps matches only; LEFT keeps every left row, with NULLs where nothing matches"],
        ["UNION vs UNION ALL", "UNION removes duplicates (slower); UNION ALL keeps all rows"],
        ["RANK vs DENSE_RANK vs ROW_NUMBER", "Gaps after ties; no gaps; always unique"],
        ["Primary vs foreign key", "Uniquely identifies a row; refers to another table’s primary key"],
        ["Mean vs median", "Median resists outliers; use it for skewed data like salaries"],
        ["Variance vs standard deviation", "SD is the square root of variance, in the original units"],
        ["Correlation vs causation", "Moving together doesn’t mean one causes the other; check confounders"],
        ["p-value", "If there were no real difference, how likely is a gap this big; < 0.05 is the usual bar"],
        ["Type I vs Type II error", "False positive (call an effect that isn’t there) vs false negative (miss a real one)"],
        ["VLOOKUP vs XLOOKUP", "XLOOKUP: exact by default, looks left, not broken by new columns"],
        ["Measure vs calculated column", "Measure: computed for the filter context; column: stored per row"],
        ["Star schema", "A fact table of events linked to dimension tables of descriptions"],
        ["OLTP vs OLAP", "Transaction systems (many small writes) vs analytics systems (big reads and aggregates)"],
        ["Data cleaning steps", "Types, text standardisation, missing values, duplicates, outliers, sanity checks"],
        ["AOV", "Revenue ÷ number of orders"],
      ]),
      text(`
        ## Questions about you
        - **“Walk me through a project.”** Use problem → data → method → finding → recommendation → result. “I analysed 50,000 orders from a public e-commerce dataset, found that 60% of cancellations came from cash-on-delivery orders in three cities, and recommended a small COD fee there.”
        - **“How would you explain a complex result to a non-technical manager?”** Lead with the decision, use one chart, translate into rupees or customers, avoid jargon.
        - **“Tell me about a mistake.”** A real one: “I once reported revenue that double-counted shipping because of a join. Now I check row counts before and after every join.” This is a strong answer, not a weak one.
        - **HR basics:** relocation, shifts and the service agreement: answer honestly and ask for the exact terms. End with a question such as “What data and tools would I work with in the first three months?”
      `),
      tip("Bring your portfolio", "Have one project you can open on screen: a notebook or a dashboard with three clear findings. Showing beats telling."),
      quiz("Which project description is strongest in an analyst interview?", ["“I found 60% of cancellations came from COD orders in three cities and recommended a COD fee there, which would cut cancellations by an estimated 20%.”", "“I made many charts in Power BI.”", "“I know pandas, SQL and Excel.”", "“I followed a YouTube tutorial.”"], "A finding and a recommendation tied to a business outcome shows you think like an analyst."),
      points(["Lead with the answer, then the evidence", "Check row counts before and after every join", "Segment before concluding", "Bring one portfolio project you can show"]),
    ]),
  ]),
];

/** A spot-the-error check on a draft insight, used in the storytelling lesson. */
function draftCheck() {
  return choices("Spot the problem in this draft", `
    A colleague’s draft says: *“The new homepage increased conversion. Conversion was 3.1% last week and 3.4% this week, so the homepage worked. We should roll it out to all users.”*

    What is the biggest problem?
  `, [
    ["It compares two different weeks without a control group, so other changes (a sale, payday, a festival) could explain the rise", "best", "Before-and-after comparisons mix the change with everything else that happened. An A/B test with a random control isolates the effect."],
    ["The numbers should be shown to two decimal places", "risky", "Precision isn’t the issue. The comparison itself can’t show cause and effect."],
    ["Conversion should never be measured weekly", "risky", "Weekly is fine. The problem is the lack of a fair comparison."],
  ]);
}
