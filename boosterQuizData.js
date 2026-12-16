window.BOOSTER_QUIZ_DATA = {
  level: "National 5",
  badgeText: "QUALIFICATIONS SCOTLAND · NATIONAL 5",
  title: "🚀 Grade Booster & Exam Trap Fixer",
  subtitle: "Turn 0-Mark Traps into Easy Exam Marks!",

  bannedWords: [
    {
      id: "bw-money",
      badge: "BANNED WORD 1",
      word: "\"Money\"",
      trapExample: "\"It costs a lot of money / makes more money\" = 0 marks",
      winnerTitle: "Use Specific Finance Terms!",
      replacements: ["Profit", "Sales Revenue", "Capital", "Cash Flow", "Expenses / Overheads", "Costs"],
      winnerExample: "Instead of \"makes more money\", write: \"This increases sales revenue and boosts profit margins.\"",
      sqaTip: "SQA examiners ignore vague references to 'money'. Always state whether it is revenue coming in, profit left over, or costs going out."
    },
    {
      id: "bw-people",
      badge: "BANNED WORD 2",
      word: "\"People\"",
      trapExample: "\"More people will buy it / people work hard\" = 0 marks",
      winnerTitle: "Name the Exact Stakeholder!",
      replacements: ["Customers / Consumers", "Target Market", "Employees / Staff", "Shareholders", "Suppliers", "Local Community"],
      winnerExample: "Instead of \"more people will buy it\", write: \"More customers in the target market will purchase the product, increasing sales.\"",
      sqaTip: "Always name WHO you mean — customers, employees, managers, owners, or shareholders."
    },
    {
      id: "bw-affects",
      badge: "BANNED WORD 3",
      word: "\"Affects the business\"",
      trapExample: "\"This will affect the business / is good for the business\" = 0 marks",
      winnerTitle: "State the Exact Impact!",
      replacements: ["Increases sales revenue", "Lowers production costs", "Improves brand reputation", "Reduces staff turnover", "Halts production", "Reduces profit"],
      winnerExample: "Instead of \"it affects the business\", write: \"Poor quality products damage brand reputation, leading to lost customers and lower sales.\"",
      sqaTip: "'Affects', 'good for', or 'bad for' NEVER earn a mark on their own — spell out the exact business consequence!"
    },
    {
      id: "bw-better",
      badge: "BANNED PHRASE 4",
      word: "\"Better / Cheaper / Faster\"",
      trapExample: "\"It makes the business better / cheaper / faster\" = 0 marks",
      winnerTitle: "Be Specific About HOW!",
      replacements: ["Higher product quality", "Fewer defects & less waste", "Lower unit production costs", "Higher labour productivity", "Quicker customer service"],
      winnerExample: "Instead of \"makes it faster\", write: \"Automation speeds up production, increasing output and helping meet customer deadlines.\"",
      sqaTip: "Examiners need to see WHAT becomes better, cheaper, or faster — and why that helps the business."
    }
  ],

  commandRules: [
    {
      id: "cmd-identify",
      num: "1",
      tag: "IDENTIFY / STATE / NAME",
      color: "#0ea5e9",
      summary: "Quickest marks in the paper!",
      rule: "Don't waste time writing long sentences! Just write a clear 2–3 word bullet point per mark (e.g. • Sole trader). 3 marks = 3 separate points.",
      starter: "• [Point 1]\n• [Point 2]\n• [Point 3]",
      example: "Q: Identify 2 sources of finance. (2) → • Bank loan  • Retained profits"
    },
    {
      id: "cmd-describe",
      num: "2",
      tag: "DESCRIBE",
      color: "#8b5cf6",
      summary: "Paint a picture of what it is",
      rule: "Never write 1-word labels! Write a full sentence explaining what each feature/method is and how it works. For 3 marks, give 3 separate descriptive points (or develop your points).",
      starter: "[Method/Feature] is where… / involves…",
      example: "Q: Describe batch production. (2) → Batch production makes a group of identical items together before switching machinery to make a different batch, such as a bakery baking 100 white loaves then 100 brown loaves."
    },
    {
      id: "cmd-explain",
      num: "3",
      tag: "EXPLAIN",
      color: "#eab308",
      summary: "Cause + Effect link words",
      rule: "Make a clear point AND link it to the consequence/impact on the business using 'which means that…', 'leading to…', or 'therefore…'. Add a second link to earn development marks!",
      starter: "[Point], which means that [business impact], leading to [further consequence].",
      example: "Q: Explain a benefit of staff training. (2) → Staff learn new skills so they make fewer mistakes (1), which means there is less wasted material and lower production costs (1 dev)."
    },
    {
      id: "cmd-justify",
      num: "4",
      tag: "JUSTIFY",
      color: "#10b981",
      summary: "Why is this choice good?",
      rule: "Give specific, valid reasons WHY this option/decision is suitable for the business (or better than alternatives), linked directly to business impact.",
      starter: "The business should choose [option] because… which allows it to…",
      example: "Q: Justify using a bank loan to buy a delivery van. (2) → A bank loan provides a large lump sum immediately and is repaid in fixed monthly instalments (1), which makes budgeting and cash flow easier to plan (1)."
    },
    {
      id: "cmd-compare",
      num: "5",
      tag: "COMPARE / DISTINGUISH",
      color: "#ec4899",
      summary: "Both sides in the SAME sentence!",
      rule: "Use 'whereas' / 'on the other hand' for differences, and 'both' for similarities in ONE sentence. Two separate paragraphs with no linking word = 0 marks!",
      starter: "Both [A] and [B]… / [A] …, whereas [B] …",
      example: "Q: Compare a sole trader and a private limited company. (2) → Both operate in the private sector aiming to make a profit (1). A sole trader has unlimited liability, whereas an Ltd has limited liability (1)."
    },
    {
      id: "cmd-discuss",
      num: "6",
      tag: "DISCUSS",
      color: "#f97316",
      summary: "Give BOTH sides (pros & cons)!",
      rule: "Give balanced points covering both advantages and disadvantages (or positive and negative impacts), developed with cause → effect chains.",
      starter: "An advantage is…, which leads to… However, a disadvantage is…, which means…",
      example: "Q: Discuss using flow production. (2) → Flow production produces high volumes continuously, lowering unit costs (1). However, machinery is very expensive to buy and if one machine breaks down the whole line stops (1)."
    }
  ],

  topicTraps: {
    "Understanding Business": [
      {
        id: "ub-1",
        trapTitle: "\"A sole trader loses their house\"",
        trapDetail: "Too vague without naming the key term — often misses the SQA concept mark.",
        winnerTitle: "Use \"Unlimited Liability\"!",
        winnerDetail: "A sole trader has unlimited liability, which means they are personally responsible for all business debts and could lose personal assets (such as their house or car) if the business fails."
      },
      {
        id: "ub-2",
        trapTitle: "\"Primary sector is shops, Tertiary is factories\"",
        trapDetail: "Classic sector mix-up! Costs easy 3-mark Describe questions.",
        winnerTitle: "Extract → Make → Serve!",
        winnerDetail: "Primary = extracts raw materials (farming, mining). Secondary = manufactures finished goods (factories, construction). Tertiary = provides services (retail shops, banks, hospitality)."
      },
      {
        id: "ub-3",
        trapTitle: "\"Charities are in the Public sector\"",
        trapDetail: "Common N5 SQA trap! Charities are in the THIRD sector, not Public!",
        winnerTitle: "Public = Government · Third = Charities/Social Enterprises",
        winnerDetail: "Public sector organisations (NHS, state schools, councils) are owned and funded by the government through taxation. Third sector organisations (charities, social enterprises) aim to help a social cause. Private sector businesses (sole traders, partnerships, Private Ltds) aim to make profit."
      },
      {
        id: "ub-4",
        trapTitle: "\"Customers and employees are stakeholders\" (on a Describe/Explain question)",
        trapDetail: "Naming stakeholders alone gets 0 marks if asked how they INFLUENCE the business.",
        winnerTitle: "State the Action + Business Impact!",
        winnerDetail: "Customers can buy from competitors or leave poor reviews if quality drops (reducing sales). Employees can take industrial action (e.g. strike) if pay is low (halting production)."
      }
    ],
    "Management of Marketing": [
      {
        id: "mk-1",
        trapTitle: "\"Advertising is the same as Marketing\"",
        trapDetail: "Marketing is much wider than advertising — SQA flags this every year!",
        winnerTitle: "Remember the 4Ps Marketing Mix!",
        winnerDetail: "Marketing covers all 4Ps: Product (design, branding, product life cycle), Price (factors: costs, competitors, demand, quality/brand), Place (location & distribution channels), and Promotion (advertising, sales promotions, social media)."
      },
      {
        id: "mk-2",
        trapTitle: "\"Primary research is cheaper and quicker\"",
        trapDetail: "Backwards! Secondary research is the quick, cheap one.",
        winnerTitle: "Primary = Specific & Up-to-Date (but Costly)",
        winnerDetail: "Primary (field) research collects brand-new, tailored data (surveys, focus groups) — accurate and up-to-date, but expensive and time-consuming. Secondary (desk) research uses existing data (internet, government stats) — cheap and quick, but may be outdated."
      },
      {
        id: "mk-3",
        trapTitle: "\"Setting price only depends on production costs\"",
        trapDetail: "Incomplete! SQA N5 expects you to explain ALL key factors when setting price.",
        winnerTitle: "Check Costs, Competitors, Demand & Brand Image!",
        winnerDetail: "When setting a selling price, a business must cover its production costs to earn a profit, check competitors' prices so it does not lose customers, consider customer demand, and match its quality/brand image and Product Life Cycle stage."
      },
      {
        id: "mk-4",
        trapTitle: "\"Put a product on social media so people see it\"",
        trapDetail: "Uses banned word 'people' and lacks marketing impact!",
        winnerTitle: "Link Promotion to Target Market & Sales!",
        winnerDetail: "Targeted social media adverts reach the specific target market at a lower cost than TV ads, increasing brand awareness and encouraging repeat purchases to boost sales revenue."
      }
    ],
    "Management of Operations": [
      {
        id: "op-1",
        trapTitle: "\"Flow production makes one-off custom items\"",
        trapDetail: "Backwards! That describes Job production.",
        winnerTitle: "Job = 1 Custom · Batch = Groups · Flow = Mass",
        winnerDetail: "Job = unique, custom-made items (wedding dress, bridge). Batch = groups of identical items before switching (bakery loaves). Flow = continuous mass production on an assembly line (cars, bottled drinks)."
      },
      {
        id: "op-2",
        trapTitle: "\"Overstocking just means having lots of stock\"",
        trapDetail: "Too vague — misses the business cost/risk marks!",
        winnerTitle: "Explain the Cost & Waste Risks!",
        winnerDetail: "Overstocking ties up cash flow, increases warehousing/storage and insurance costs, and risks stock becoming damaged, out of date (perishable), or obsolete."
      },
      {
        id: "op-3",
        trapTitle: "\"The cheapest supplier is always the best choice\"",
        trapDetail: "Big N5 trap! Cheap materials can cause faults and late deliveries.",
        winnerTitle: "Balance Price, Quality, Reliability & Trade Credit!",
        winnerDetail: "When choosing a supplier, businesses must consider material quality (avoiding defective goods), delivery reliability/lead time (preventing stockouts), location/delivery cost, bulk discounts, and trade credit terms."
      },
      {
        id: "op-4",
        trapTitle: "\"Quality control checks quality at every stage\"",
        trapDetail: "Mixing up Quality Control with Quality Assurance!",
        winnerTitle: "Control = End Check · Assurance = Every Stage",
        winnerDetail: "Quality Control inspects finished goods at the END of production (can cause high scrap/waste). Quality Assurance checks quality at EVERY stage of production to prevent defects before they happen."
      }
    ],
    "Management of People": [
      {
        id: "hr-1",
        trapTitle: "\"Job description tells you the skills and qualifications needed\"",
        trapDetail: "Classic HR mix-up! That's the Person Specification.",
        winnerTitle: "Job Description = Duties · Person Spec = Skills",
        winnerDetail: "A Job Description outlines the job title, main duties, responsibilities, pay, and hours. A Person Specification lists the essential and desirable qualifications, skills, experience, and qualities of the ideal candidate."
      },
      {
        id: "hr-2",
        trapTitle: "\"Internal recruitment brings in fresh new ideas\"",
        trapDetail: "Opposite! External recruitment brings fresh ideas.",
        winnerTitle: "Internal = Quicker & Cheaper · External = Fresh Ideas",
        winnerDetail: "Internal recruitment is cheaper, quicker, and motivates existing staff with promotion opportunities — but leaves another vacancy to fill and brings no fresh outside ideas. External brings fresh ideas and a wider pool, but costs more."
      },
      {
        id: "hr-3",
        trapTitle: "\"Off-the-job training is cheaper because staff stay at work\"",
        trapDetail: "Mixed up On-the-job and Off-the-job!",
        winnerTitle: "On-the-Job = At Work · Off-the-Job = College/External",
        winnerDetail: "On-the-job training happens in the workplace (cheaper, tailored to company equipment, but may pick up bad habits). Off-the-job happens away from work at a college/training centre (expert tutors, no distractions, but expensive and lost output)."
      },
      {
        id: "hr-4",
        trapTitle: "\"Minimum wage means paying everyone the same\"",
        trapDetail: "Inaccurate description of employment legislation.",
        winnerTitle: "Name the Law + Exact Rule!",
        winnerDetail: "The National Minimum / Living Wage sets the legal minimum hourly rate employers must pay workers based on age. The Equality Act 2010 makes it illegal to discriminate on protected characteristics (e.g. age, gender, disability, race)."
      }
    ],
    "Management of Finance": [
      {
        id: "fn-1",
        trapTitle: "\"Profit and Cash Flow are the same thing\"",
        trapDetail: "Major SQA Finance trap! A profitable business can still run out of cash.",
        winnerTitle: "Profit = Revenue − Costs · Cash Flow = Cash In vs Out",
        winnerDetail: "Cash flow tracks the actual timing of cash inflows and outflows month by month. Even a profitable business can fail if customers pay late on credit and it lacks cash to pay wages or suppliers on time."
      },
      {
        id: "fn-2",
        trapTitle: "\"A bank overdraft is best for buying a new factory\"",
        trapDetail: "Wrong timescale! Overdrafts have very high interest and are short-term.",
        winnerTitle: "Match the Source to the Timescale!",
        winnerDetail: "Short-term cash gap → Bank overdraft or trade credit. Medium-term equipment/vehicles → Bank loan, leasing, or hire purchase. Long-term buildings/premises → Mortgage or retained profits."
      },
      {
        id: "fn-3",
        trapTitle: "\"Break-even is when the business starts making lots of profit\"",
        trapDetail: "At break-even, profit is ZERO!",
        winnerTitle: "Break-Even = Total Revenue Equals Total Costs",
        winnerDetail: "Break-even is the exact level of sales where Total Revenue = Total Costs (neither profit nor loss). Every unit sold ABOVE break-even generates profit."
      },
      {
        id: "fn-4",
        trapTitle: "\"Use a spreadsheet because it does maths\"",
        trapDetail: "Too vague for SQA Technology in Finance marks!",
        winnerTitle: "Name Formulae & What-If Analysis!",
        winnerDetail: "Spreadsheets use formulae (=SUM, =AVERAGE, =IF) to calculate budgets and cash flow statements automatically with fewer human errors, and allow 'what-if' modelling and instant graphs/charts."
      }
    ]
  },

  fixTheTrap: [
    {
      id: "ft-1",
      topic: "Banned Words",
      command: "EXPLAIN (2 marks)",
      question: "Explain how staff training benefits a business.",
      badAnswer: "\"Staff training makes people better at their job so the business gets more money.\"",
      options: [
        "It helps people do good work and affects the business positively.",
        "Employees gain skills and make fewer mistakes, which reduces wasted materials and lowers production costs, increasing profit.",
        "Training costs money at first so it is bad for the business.",
        "People learn things at college which is good."
      ],
      correctIndex: 1,
      why: "Option B replaces all banned words ('people' → employees, 'money' → production costs/profit) AND uses a clear cause → effect chain!"
    },
    {
      id: "ft-2",
      topic: "Command Words",
      command: "COMPARE (1 mark)",
      question: "Compare a sole trader with a private limited company (Ltd).",
      badAnswer: "\"A sole trader has unlimited liability. An Ltd has limited liability.\"",
      options: [
        "A sole trader has unlimited liability, whereas a private limited company (Ltd) has limited liability.",
        "Sole traders are small businesses and Ltds have lots of money.",
        "A sole trader owns the business alone. An Ltd sells shares.",
        "Limited liability is better for people."
      ],
      correctIndex: 0,
      why: "SQA Compare questions REQUIRE a comparative linking word ('whereas' / 'both') in the SAME sentence — two separate sentences earn 0 marks!"
    },
    {
      id: "ft-3",
      topic: "Understanding Business",
      command: "DESCRIBE (1 mark)",
      question: "Describe a feature of a third sector organisation.",
      badAnswer: "\"Charities help people with money.\"",
      options: [
        "Third sector organisations are owned by the government.",
        "Charities are good for the community and affect people.",
        "Third sector organisations such as charities are funded by donations and grants to support a social cause rather than making profit for private owners.",
        "They sell shares on the stock market."
      ],
      correctIndex: 2,
      why: "Option C paints a clear picture (funding source + purpose + non-profit aim) with zero banned words."
    },
    {
      id: "ft-4",
      topic: "Management of Marketing",
      command: "EXPLAIN (1 mark)",
      question: "Explain why a business might use penetration pricing for a new product.",
      badAnswer: "\"It is cheaper so more people buy it and they get money.\"",
      options: [
        "Setting a low initial price attracts price-sensitive customers away from competitors, which helps build brand awareness and increase market share.",
        "Charging a high price at the start gets lots of money from people.",
        "A low price affects the business nicely.",
        "Customers like cheap things."
      ],
      correctIndex: 0,
      why: "Option A defines penetration pricing (low initial price) and links it directly to attracting customers from competitors and growing market share."
    },
    {
      id: "ft-5",
      topic: "Management of Operations",
      command: "EXPLAIN (1 mark)",
      question: "Explain one disadvantage of overstocking.",
      badAnswer: "\"Having too much stock wastes money and is bad for the business.\"",
      options: [
        "Stock is expensive to buy and affects the warehouse.",
        "Overstocking ties up cash flow and increases warehousing/insurance costs, while perishable or seasonal items may deteriorate or become obsolete.",
        "The business runs out of stock and halts production.",
        "Workers have too much to carry."
      ],
      correctIndex: 1,
      why: "Option B replaces 'wastes money' with specific impacts: tied-up cash flow, storage/insurance costs, and deterioration/obsolescence."
    },
    {
      id: "ft-6",
      topic: "Management of People",
      command: "DESCRIBE (1 mark)",
      question: "Describe the purpose of a Person Specification.",
      badAnswer: "\"It says what the job is and what people have to do.\"",
      options: [
        "It tells employees their salary and hours of work.",
        "It lists the essential and desirable qualifications, skills, experience, and personal qualities required from the ideal job applicant.",
        "It is a contract signed after starting work.",
        "It advertises the job in a newspaper."
      ],
      correctIndex: 1,
      why: "The bad answer described a Job Description! A Person Specification describes the skills, qualifications, and qualities of the ideal PERSON."
    },
    {
      id: "ft-7",
      topic: "Management of Finance",
      command: "JUSTIFY (1 mark)",
      question: "Justify why a business should use a mortgage rather than an overdraft to buy new premises.",
      badAnswer: "\"A mortgage gives you more money and is better.\"",
      options: [
        "An overdraft is a long-term loan with low interest.",
        "A mortgage provides a large long-term sum secured against the property at a lower interest rate, allowing affordable repayments over 20–25 years.",
        "Mortgages do not need to be paid back.",
        "Overdrafts are only for charities."
      ],
      correctIndex: 1,
      why: "Option B matches the long-term asset (premises) to a long-term, lower-interest source (mortgage) with a clear justification."
    },
    {
      id: "ft-8",
      topic: "Command Words",
      command: "IDENTIFY (3 marks)",
      question: "Identify three stages of the product life cycle.",
      badAnswer: "\"A product starts being made, then people buy it a lot, then it stops.\"",
      options: [
        "• Introduction  • Growth  • Maturity (or Decline)",
        "• Primary  • Secondary  • Tertiary",
        "• Land  • Labour  • Capital",
        "• Product  • Price  • Place"
      ],
      correctIndex: 0,
      why: "Identify = crisp SQA bullet terms! Introduction, Growth, Maturity, and Decline are the stages of the Product Life Cycle."
    }
  ],

  mcqs: [
    // Exam Traps & Command Words
    { id: "n5q-1", topic: "Exam Traps & Command Words", q: "Which of these words is a BANNED vague word that earns 0 marks on SQA exams?", options: ["Sales revenue", "Money", "Profit margin", "Overheads"], correct: 1, explanation: "'Money' is too vague for SQA Business Management — always specify profit, sales revenue, capital, cash flow, or costs." },
    { id: "n5q-2", topic: "Exam Traps & Command Words", q: "For an SQA 'COMPARE' question, what MUST be included to earn the mark?", options: ["Two separate paragraphs", "A linking word like 'whereas' or 'both' in the same sentence", "A bullet point of 2 words", "A numerical calculation"], correct: 1, explanation: "SQA Compare answers require both items to be compared in the same sentence using 'whereas' (difference) or 'both' (similarity)." },
    { id: "n5q-3", topic: "Exam Traps & Command Words", q: "What is the Golden Rule for an SQA 'IDENTIFY / STATE / NAME' question?", options: ["Write a full paragraph for each mark", "Write crisp 2–3 word bullet points (1 point per mark)", "Always include 'whereas'", "Write both advantages and disadvantages"], correct: 1, explanation: "Identify/State/Name are the quickest marks on the paper — concise distinct bullet points save valuable exam time!" },
    { id: "n5q-4", topic: "Exam Traps & Command Words", q: "Which sentence starter best unlocks an SQA 'EXPLAIN' mark?", options: ["'This affects the business…'", "'…which means that… leading to…'", "'More people like it…'", "'It is good because it makes money…'"], correct: 1, explanation: "Explain requires cause + effect linking words such as 'which means that…', 'leading to…', or 'therefore…'." },
    { id: "n5q-5", topic: "Exam Traps & Command Words", q: "A question is worth 3 marks ('Describe…'). What do you need to earn 3/3?", options: ["One short 6-word sentence", "Three 1-word bullet labels", "Three separate descriptive sentences (or clearly developed points)", "Just naming the topic"], correct: 2, explanation: "A 3-mark Describe question requires 3 separate descriptive points (or well-developed points) written in full sentences." },
    { id: "n5q-6", topic: "Exam Traps & Command Words", q: "Instead of writing 'more people will buy the product', what should you write?", options: ["More humans will get it", "More customers in the target market will purchase the product, increasing sales revenue", "It will affect the business well", "People will give it more money"], correct: 1, explanation: "Replacing 'people' with 'customers / target market' and linking to 'sales revenue' turns a 0-mark sentence into an SQA marks-winner!" },

    // Understanding Business
    { id: "n5q-7", topic: "Understanding Business", q: "Which of the following is NOT one of the four Factors of Production?", options: ["Land", "Labour", "Capital", "Profit"], correct: 3, explanation: "The 4 Factors of Production are Land, Labour, Capital, and Enterprise. Profit is a business objective, not a factor of production." },
    { id: "n5q-8", topic: "Understanding Business", q: "A bakery turning flour into bread operates in which sector of industry?", options: ["Primary sector", "Secondary sector", "Tertiary sector", "Public sector"], correct: 1, explanation: "The Secondary sector manufactures and processes raw materials into finished goods." },
    { id: "n5q-9", topic: "Understanding Business", q: "Which sector of the economy is owned and funded by the government through taxation?", options: ["Private sector", "Public sector", "Third sector", "Primary sector"], correct: 1, explanation: "Public sector organisations (e.g. NHS, councils, state schools) are owned by the government and funded by taxpayers." },
    { id: "n5q-10", topic: "Understanding Business", q: "What does 'unlimited liability' mean for a sole trader?", options: ["They can borrow unlimited amounts from a bank", "They only lose the money invested in shares", "They are personally responsible for all business debts and risk losing personal assets", "They have unlimited employees"], correct: 2, explanation: "Unlimited liability means there is no legal separation between the owner and business — personal assets (like a house or car) can be taken to pay debts." },
    { id: "n5q-11", topic: "Understanding Business", q: "Which business type can sell shares privately to invited friends, family, or investors and has limited liability?", options: ["Sole trader", "Partnership", "Private Limited Company (Ltd)", "Charity"], correct: 2, explanation: "An Ltd (Private Limited Company) sells shares privately and protects shareholders with limited liability." },
    { id: "n5q-12", topic: "Understanding Business", q: "Which of the following is an INTERNAL stakeholder?", options: ["Customers", "Suppliers", "Employees", "Local community"], correct: 2, explanation: "Internal stakeholders work inside or own the business (owners/shareholders, managers, employees)." },
    { id: "n5q-13", topic: "Understanding Business", q: "What is a key advantage of forming a Partnership compared to operating as a Sole Trader?", options: ["Limited liability for all owners", "More start-up capital, shared workload, and wider specialist skills", "Never have to share profits", "Funded by government taxation"], correct: 1, explanation: "Partners can combine their personal savings and skills and share responsibility/holiday cover, though profits are shared and liability remains unlimited." },
    { id: "n5q-14", topic: "Understanding Business", q: "In PESTEC, rising interest rates and inflation are examples of which external factor?", options: ["Political", "Economic", "Social", "Technological"], correct: 1, explanation: "Interest rates, inflation, unemployment, and exchange rates are Economic external factors." },

    // Management of Marketing
    { id: "n5q-15", topic: "Management of Marketing", q: "Which of the following is an example of PRIMARY (field) market research?", options: ["Reading government census statistics", "Checking a competitor's website", "Conducting a customer focus group", "Reading a Mintel industry report"], correct: 2, explanation: "A focus group collects brand-new first-hand data directly from consumers, making it primary (field) research." },
    { id: "n5q-16", topic: "Management of Marketing", q: "What is a key disadvantage of secondary (desk) market research?", options: ["It is always the most expensive method", "It may be outdated or not specific to the business's exact needs", "It takes months to collect", "It cannot be found online"], correct: 1, explanation: "Secondary research already exists, so it is cheap and quick, but it may be out of date or collected for another purpose." },
    { id: "n5q-17", topic: "Management of Marketing", q: "Why must a small business consider its PRODUCTION COSTS when setting the selling price of a product?", options: ["To make sure the price is lower than costs", "To ensure the selling price covers all expenses and generates a profit per item sold", "Because customers set the production costs", "So it never needs to check competitors"], correct: 1, explanation: "If a business sets its selling price below its unit cost of production, it will make a loss on every item sold." },
    { id: "n5q-18", topic: "Management of Marketing", q: "Why is checking COMPETITORS' PRICES an important factor when setting a selling price?", options: ["To guarantee zero production costs", "So the business does not charge far more than rivals and lose price-sensitive customers", "Because all shops must legally charge the exact same price", "To stop customers leaving reviews"], correct: 1, explanation: "If rivals sell a similar product much more cheaply, customers may switch away unless the business justifies its price with higher quality or brand image." },
    { id: "n5q-19", topic: "Management of Marketing", q: "Which stage of the Product Life Cycle comes FIRST — before a product is even launched on sale — and involves high design/testing costs with £0 sales?", options: ["Research and Development (R&D)", "Growth", "Maturity", "Decline"], correct: 0, explanation: "In SQA N5, the 5 stages of the Product Life Cycle are Research & Development (R&D), Introduction, Growth, Maturity, and Decline." },
    { id: "n5q-20", topic: "Management of Marketing", q: "Dividing a market into groups of customers with similar characteristics (e.g. age, income, lifestyle) is called:", options: ["Market research", "Market segmentation", "Branding", "Distribution"], correct: 1, explanation: "Market segmentation groups consumers with shared needs/traits so marketing campaigns can be targeted accurately." },
    { id: "n5q-21", topic: "Management of Marketing", q: "Which distribution channel allows a producer to keep the highest profit margin per item sold?", options: ["Producer → Wholesaler → Retailer → Consumer", "Producer → Retailer → Consumer", "Producer → Consumer (Direct / Online)", "Producer → Agent → Wholesaler → Retailer → Consumer"], correct: 2, explanation: "Selling direct to consumers removes intermediaries ('middlemen'), so the producer keeps a larger share of the selling price." },
    { id: "n5q-22", topic: "Management of Marketing", q: "BOGOF (Buy One Get One Free) and money-off coupons are examples of:", options: ["Branding", "Sales promotion", "Market segmentation", "Personal selling"], correct: 1, explanation: "BOGOF, coupons, loyalty cards, and free samples are short-term sales promotions designed to trigger immediate purchases." },

    // Management of Operations
    { id: "n5q-23", topic: "Management of Operations", q: "Building a bespoke, one-off luxury yacht to a single customer's exact design uses:", options: ["Job production", "Batch production", "Flow production", "Quality control"], correct: 0, explanation: "Job production produces unique, custom-made items one at a time by skilled workers." },
    { id: "n5q-24", topic: "Management of Operations", q: "Which production method manufactures a set group of identical items (e.g. 500 chocolate muffins) before switching to another variety?", options: ["Job production", "Batch production", "Flow production", "Capital-intensive production"], correct: 1, explanation: "Batch production makes groups (batches) of similar items before cleaning/resetting equipment for the next batch." },
    { id: "n5q-25", topic: "Management of Operations", q: "What is a major disadvantage of UNDERSTOCKING?", options: ["High warehouse storage costs", "Stock becoming obsolete", "Running out of raw materials, halting production and losing customer orders", "Higher insurance bills"], correct: 2, explanation: "Understocking causes stockouts, halting production, delaying customer orders, and damaging brand reputation." },
    { id: "n5q-26", topic: "Management of Operations", q: "What is a major disadvantage of OVERSTOCKING inventory?", options: ["Production stops immediately due to missing raw materials", "Cash flow is tied up, storage/insurance costs rise, and stock may spoil or become obsolete", "Suppliers refuse to give bulk discounts", "Customers always receive orders late"], correct: 1, explanation: "Holding too much inventory increases warehousing/insurance bills, ties up cash, and risks damage, theft, or perishable goods going out of date." },
    { id: "n5q-27", topic: "Management of Operations", q: "Checking quality at EVERY stage of production to prevent defects from happening is called:", options: ["Quality control", "Quality assurance", "Job production", "Overstocking"], correct: 1, explanation: "Quality Assurance builds quality checks into every stage of production, whereas Quality Control only inspects finished goods at the end." },
    { id: "n5q-28", topic: "Management of Operations", q: "Using barcode scanners at supermarket checkouts to automatically update stock levels is called:", options: ["CAD", "CAM", "EPOS (Electronic Point of Sale)", "Robotics"], correct: 2, explanation: "EPOS scans barcodes at the till, speeds up checkout, and automatically deducts sold items from stock records." },
    { id: "n5q-29", topic: "Management of Operations", q: "What is an advantage of using Ethical / Fairtrade suppliers?", options: ["Raw materials are always the cheapest available", "Improves brand image and attracts ethically minded customers", "Eliminates the need for quality checks", "Removes all delivery costs"], correct: 1, explanation: "Ethical sourcing enhances corporate reputation and builds loyalty with socially conscious customers." },

    // Management of People
    { id: "n5q-30", topic: "Management of People", q: "Which recruitment document outlines the duties, responsibilities, hours, and pay of a role?", options: ["Person Specification", "Job Description", "CV", "Application Form"], correct: 1, explanation: "A Job Description explains what the JOB involves; a Person Specification lists the skills/qualities of the PERSON needed." },
    { id: "n5q-31", topic: "Management of People", q: "Which of the following is an advantage of INTERNAL recruitment?", options: ["Brings fresh outside ideas into the business", "Attracts a huge pool of external applicants", "Cheaper, quicker, and motivates existing staff with promotion prospects", "Does not create another vacancy inside the business"], correct: 2, explanation: "Internal recruitment saves advertising costs, is faster (candidate already knows the business), and boosts staff morale." },
    { id: "n5q-32", topic: "Management of People", q: "Training given to a brand-new employee on their first days (fire exits, company rules, tour) is called:", options: ["Off-the-job training", "Induction training", "On-the-job training", "Flexitime"], correct: 1, explanation: "Induction training welcomes new employees so they settle in quickly, feel comfortable, and work safely." },
    { id: "n5q-33", topic: "Management of People", q: "Allowing employees to choose their start and finish times around agreed 'core hours' is called:", options: ["Teleworking", "Flexitime", "Job share", "Zero-hours contract"], correct: 1, explanation: "Flexitime lets staff vary start/finish times around core hours, improving work-life balance and reducing absenteeism." },
    { id: "n5q-34", topic: "Management of People", q: "Which UK law protects workers from discrimination based on age, disability, gender, or race?", options: ["Health and Safety at Work Act 1974", "Equality Act 2010", "National Minimum Wage Act", "Data Protection Act / GDPR"], correct: 1, explanation: "The Equality Act 2010 protects employees and applicants against unfair discrimination across 9 protected characteristics." },
    { id: "n5q-35", topic: "Management of People", q: "Which payment method pays staff a set amount for EACH unit they produce?", options: ["Time rate", "Salary", "Piece rate", "Commission"], correct: 2, explanation: "Piece rate rewards output per unit produced — encouraging higher productivity, though quality must be checked so staff don't rush." },
    { id: "n5q-36", topic: "Management of People", q: "What is a disadvantage of working from home (teleworking) for a business?", options: ["Higher office heating and rent costs", "Staff may feel isolated and managers can find it harder to supervise work", "Employees spend longer commuting", "Cannot use email or video calls"], correct: 1, explanation: "Teleworking cuts office overheads and boosts flexibility, but can reduce team communication and make supervision harder." },

    // Management of Finance
    { id: "n5q-37", topic: "Management of Finance", q: "Which source of finance is FREE (does not need to be repaid) and is awarded by the government or enterprise agencies?", options: ["Bank loan", "Overdraft", "Grant", "Hire purchase"], correct: 2, explanation: "Government grants do not have to be repaid and charge no interest, though businesses must meet strict criteria." },
    { id: "n5q-38", topic: "Management of Finance", q: "Buying raw materials now and paying the supplier 30 days later is known as:", options: ["Leasing", "Trade credit", "Retained profit", "Mortgage"], correct: 1, explanation: "Trade credit improves short-term cash flow by giving the business time to sell finished goods before paying suppliers." },
    { id: "n5q-39", topic: "Management of Finance", q: "In an Income Statement, how is Gross Profit calculated?", options: ["Sales Revenue − Operating Expenses", "Sales Revenue − Cost of Sales", "Opening Balance + Receipts", "Fixed Costs + Variable Costs"], correct: 1, explanation: "Gross Profit = Sales Revenue − Cost of Sales. Profit for the Year = Gross Profit − Expenses." },
    { id: "n5q-40", topic: "Management of Finance", q: "What happens in a Cash Budget when Total Cash Outflows are greater than Total Cash Inflows + Opening Balance?", options: ["Cash surplus", "Cash deficit (negative closing balance)", "Break-even", "Gross profit"], correct: 1, explanation: "A negative closing balance is a cash deficit — the business should arrange an overdraft, chase debtors, or cut outflows." },
    { id: "n5q-41", topic: "Management of Finance", q: "Costs that stay the SAME regardless of how many units are produced (e.g. rent, insurance) are called:", options: ["Variable costs", "Fixed costs", "Sales revenue", "Net profit"], correct: 1, explanation: "Fixed costs (rent, salaries, insurance) stay constant regardless of output; variable costs (raw materials) rise as output rises." },
    { id: "n5q-42", topic: "Management of Finance", q: "What is the formula for Break-Even Point (in units)?", options: ["Fixed Costs ÷ (Selling Price − Variable Cost per unit)", "Total Revenue − Total Costs", "Gross Profit ÷ Sales × 100", "Fixed Costs × Selling Price"], correct: 0, explanation: "Break-Even (units) = Fixed Costs ÷ Contribution per unit, where Contribution = Selling Price − Variable Cost per unit." },
    { id: "n5q-43", topic: "Management of Finance", q: "Which source of finance involves renting vehicles or machinery without ever owning them, with maintenance often included?", options: ["Hire purchase", "Leasing", "Mortgage", "Trade credit"], correct: 1, explanation: "Leasing avoids a large upfront cost and often includes repairs/upgrades, though the business never owns the asset." },
    { id: "n5q-44", topic: "Management of Finance", q: "Which spreadsheet formula calculates the total of cells B2 to B8?", options: ["=TOTAL(B2:B8)", "=SUM(B2:B8)", "=ADD(B2:B8)", "=AVG(B2:B8)"], correct: 1, explanation: "=SUM(B2:B8) adds all values in the cell range automatically, reducing calculation errors." },
    { id: "n5q-45", topic: "Management of Finance", q: "What is the main advantage of using Retained Profits to expand a business?", options: ["No interest is paid and no ownership/control is lost", "It is guaranteed for brand-new start-ups", "It never reduces available cash reserves", "It is funded by the government"], correct: 0, explanation: "Retained profits are an internal source of finance with zero interest and zero loss of control, though start-ups won't have any yet." },

    // Expanded N5 Exam Traps & Command Words (n5q-46 to n5q-53)
    { id: "n5q-46", topic: "Exam Traps & Command Words", q: "Why does writing 'This will affect the business' earn 0 marks in an SQA N5 exam?", options: ["It is spelled wrong", "It is too vague — you must state HOW it affects costs, sales, profit, morale, or reputation", "It is only allowed in essays", "It is too long"], correct: 1, explanation: "'Affects the business' never earns a mark — always spell out the exact positive or negative consequence!" },
    { id: "n5q-47", topic: "Exam Traps & Command Words", q: "Which replacement best fixes the banned word 'people' in: 'Training makes people work harder'?", options: ["Training makes humans work harder", "Training makes employees more skilled and motivated, increasing productivity", "Training affects the business well", "Training gives them money"], correct: 1, explanation: "Replace 'people' with 'employees/staff' and link to a specific outcome like higher productivity or fewer errors." },
    { id: "n5q-48", topic: "Exam Traps & Command Words", q: "For an SQA 'JUSTIFY' question, what must your answer explain?", options: ["Just a 1-word label", "Clear reasons WHY a decision or method is suitable for that business", "Only disadvantages", "A list of 5 definitions"], correct: 1, explanation: "Justify asks you to make a valid business case for why a chosen option works well (linked to business impact)." },
    { id: "n5q-49", topic: "Exam Traps & Command Words", q: "How many marks is the Qualifications Scotland National 5 Business Management exam paper worth in total?", options: ["50 marks", "70 marks", "90 marks", "100 marks"], correct: 1, explanation: "The N5 exam is worth 70 marks in 1 hour 30 minutes (Section 1: 20 marks, Section 2: five 10-mark questions)." },
    { id: "n5q-50", topic: "Exam Traps & Command Words", q: "In an SQA 'DISCUSS' question worth 4 marks, what gives you the best chance of 4/4?", options: ["Writing 4 one-word bullet points", "Giving developed points covering BOTH advantages and disadvantages", "Only writing disadvantages", "Writing 1 short sentence"], correct: 1, explanation: "Discuss questions reward balanced points covering both pros and cons, clearly developed with business impact." },
    { id: "n5q-51", topic: "Exam Traps & Command Words", q: "When an N5 question asks 'Explain one benefit… (2 marks)', how can you earn the 2nd mark?", options: ["Repeat the same sentence twice", "Develop your point one step further (e.g. '…which means fewer errors, leading to less waste and lower costs')", "Write 'it makes more money'", "Leave it blank"], correct: 1, explanation: "SQA awards development marks when you push a valid point to its next logical business consequence!" },
    { id: "n5q-52", topic: "Exam Traps & Command Words", q: "Which of these is a valid SQA 'COMPARE' sentence?", options: ["A sole trader is small. An Ltd is bigger.", "Both a sole trader and an Ltd operate in the private sector aiming to make profit.", "Sole traders have unlimited liability. Ltds have limited liability.", "Ltds are better for people."], correct: 1, explanation: "Using 'Both…' (similarity) or '…whereas…' (difference) in ONE sentence is required to earn Compare marks!" },
    { id: "n5q-53", topic: "Exam Traps & Command Words", q: "What is the raw mark total of the National 5 Business Management Assignment?", options: ["20 marks", "30 marks (scaled to 20)", "50 marks", "70 marks"], correct: 1, explanation: "The N5 Assignment is marked out of 30 raw marks (scaled to 20, representing 22% of the final course award)." },

    // Expanded Understanding Business (n5q-54 to n5q-63)
    { id: "n5q-54", topic: "Understanding Business", q: "Which of the following is an example of a NEED rather than a WANT?", options: ["Designer trainers", "Games console", "Water and shelter", "Foreign holiday"], correct: 2, explanation: "Needs are essential for human survival (food, water, shelter, clothing); wants are desirable luxuries." },
    { id: "n5q-55", topic: "Understanding Business", q: "A Scottish forestry firm felling timber operates in which sector of industry?", options: ["Primary sector", "Secondary sector", "Tertiary sector", "Third sector"], correct: 0, explanation: "Extracting or harvesting raw materials from the land or sea (forestry, farming, fishing, mining) is the Primary sector." },
    { id: "n5q-56", topic: "Understanding Business", q: "What is a key disadvantage of forming a Partnership compared to being a Sole Trader?", options: ["Less start-up capital", "Profits must be shared and partners may disagree on decisions", "Limited liability", "Cannot hire staff"], correct: 1, explanation: "Partners bring extra skills and capital, but profits are shared, decisions take longer, and liability is still unlimited." },
    { id: "n5q-57", topic: "Understanding Business", q: "What is the main purpose of writing a Business Plan before starting a business?", options: ["It is only for public sector councils", "To set clear objectives/financial forecasts and persuade banks or investors to lend capital", "To replace tax returns", "To avoid paying wages"], correct: 1, explanation: "A business plan shows lenders that the entrepreneur has researched the market and planned cash flow realistically." },
    { id: "n5q-58", topic: "Understanding Business", q: "Which of these is a THIRD sector organisation?", options: ["NHS Scotland", "Highland Bakery Ltd", "Cancer Research UK (charity)", "A local sole trader plumber"], correct: 2, explanation: "Charities, voluntary clubs, and social enterprises belong to the Third sector." },
    { id: "n5q-59", topic: "Understanding Business", q: "Which of the following is an INTERNAL factor (within the business's control)?", options: ["Interest rate rises", "Competitor price cuts", "Staff skills, training, and available finance", "Severe winter storms"], correct: 2, explanation: "Internal factors (finance, human resources, and current technology) are inside the business and can be controlled by management." },
    { id: "n5q-60", topic: "Understanding Business", q: "In PESTEC, a rise in consumer demand for vegan and plant-based foods is which external factor?", options: ["Political", "Economic", "Social", "Environmental"], correct: 2, explanation: "Changing lifestyles, fashions, demographics, and eating habits are Social external factors." },
    { id: "n5q-61", topic: "Understanding Business", q: "How can SUPPLIERS (an external stakeholder) negatively influence a business?", options: ["Vote out directors at the AGM", "Increase raw material prices, refuse trade credit, or deliver late", "Go on strike inside the factory", "Increase income tax"], correct: 1, explanation: "Suppliers control the cost, quality, credit terms, and delivery timing of raw materials." },
    { id: "n5q-62", topic: "Understanding Business", q: "What is typically the FIRST main objective of a brand-new start-up business?", options: ["Global domination", "Survival (covering costs and building a customer base)", "Becoming a charity", "Paying huge shareholder dividends"], correct: 1, explanation: "New businesses face high start-up costs and low initial awareness, so Survival is normally their top initial priority." },
    { id: "n5q-63", topic: "Understanding Business", q: "What makes a SOCIAL ENTERPRISE different from a traditional private sector business?", options: ["It never sells goods or services", "It trades commercially like a business but reinvests profits into a social or environmental mission", "It is funded purely by UK taxation", "It has no employees"], correct: 1, explanation: "Social enterprises (e.g. Social Bite) trade commercially to earn revenue, then reinvest surpluses to help society rather than pay private shareholders." },

    // Expanded Management of Marketing (n5q-64 to n5q-72)
    { id: "n5q-64", topic: "Management of Marketing", q: "Which of the following is NOT one of the 4Ps of the N5 Marketing Mix?", options: ["Product", "Price", "Place", "Profit"], correct: 3, explanation: "The 4Ps are Product, Price, Place, and Promotion." },
    { id: "n5q-65", topic: "Management of Marketing", q: "At which stage of the Product Life Cycle are sales at their PEAK and competition most intense?", options: ["Introduction", "Growth", "Maturity", "Decline"], correct: 2, explanation: "In Maturity, sales peak and level off while rival firms compete intensely for market share." },
    { id: "n5q-66", topic: "Management of Marketing", q: "Watching how shoppers walk through a supermarket and which shelves they stop at is which primary research method?", options: ["Questionnaire", "Observation", "Desk research", "Telephone interview"], correct: 1, explanation: "Observation records real customer behaviour without bias from people giving polite survey answers, though it doesn't show WHY." },
    { id: "n5q-67", topic: "Management of Marketing", q: "Why can a business with a strong reputation for HIGH QUALITY and a well-known BRAND charge a higher selling price?", options: ["Because customers perceive extra value and trust the brand", "Because its production costs are always zero", "Because competitors are banned from selling similar goods", "Because it does not need any distribution channel"], correct: 0, explanation: "Quality and brand image are key SQA N5 factors when setting price — loyal customers are willing to pay more for trusted, high-quality brands." },
    { id: "n5q-68", topic: "Management of Marketing", q: "What is a key benefit of strong BRANDING for a business?", options: ["Eliminates all production costs", "Differentiates the product from rivals, builds customer loyalty, and allows a higher selling price", "Guarantees zero competitors", "Removes the need for quality control"], correct: 1, explanation: "A recognisable, trusted brand encourages repeat custom and lets the business charge a higher price." },
    { id: "n5q-69", topic: "Management of Marketing", q: "Why might a retailer lower the selling price of a product that has entered the DECLINE stage of the Product Life Cycle?", options: ["To increase its fixed costs", "To clear remaining inventory before the product becomes obsolete and unsellable", "Because customer demand is soaring", "To make the product look more exclusive"], correct: 1, explanation: "The stage of the Product Life Cycle is a key N5 factor when setting price — discounting in Decline helps sell off remaining stock." },
    { id: "n5q-70", topic: "Management of Marketing", q: "Which factor is MOST important when choosing a retail shop's physical location (Place)?", options: ["High customer footfall, affordable rent, and good transport/parking links", "Being as far from customers as possible", "Having no electricity", "Avoiding competitors at all costs even with zero footfall"], correct: 0, explanation: "Retailers need high footfall from their target market, convenient access, and rent costs the business can afford." },
    { id: "n5q-71", topic: "Management of Marketing", q: "What is a major risk of relying on social media marketing for a business?", options: ["It is always more expensive than TV adverts", "Negative customer comments or complaints can go viral instantly and damage brand image", "Customers cannot click links to buy", "It can only be viewed during office hours"], correct: 1, explanation: "Social media is cheap and targeted, but requires active moderation because bad reviews spread rapidly online." },
    { id: "n5q-72", topic: "Management of Marketing", q: "Grouping consumers into 'high-income professionals' vs 'students on tight budgets' is segmenting by:", options: ["Geographic location", "Income / Socio-economic group", "Product life cycle", "Distribution channel"], correct: 1, explanation: "Income / socio-economic segmentation helps businesses match product quality and pricing to spending power." },

    // Expanded Management of Operations (n5q-73 to n5q-81)
    { id: "n5q-73", topic: "Management of Operations", q: "Which of the following is a disadvantage of FLOW (mass) production?", options: ["Very high unit production costs", "High upfront machinery cost and if one machine breaks down the whole line stops", "Unable to produce large quantities", "Only uses hand tools"], correct: 1, explanation: "Flow production achieves huge output and low unit costs, but setup costs are high and breakdowns halt the entire assembly line." },
    { id: "n5q-74", topic: "Management of Operations", q: "What is the purpose of holding MINIMUM (buffer) stock?", options: ["To waste warehouse space", "To act as an emergency reserve in case of late supplier deliveries or sudden spikes in customer demand", "To increase insurance bills", "To stop EPOS working"], correct: 1, explanation: "Buffer stock prevents production halting if a supplier is delayed or orders suddenly rise." },
    { id: "n5q-75", topic: "Management of Operations", q: "The time delay between placing an order with a supplier and receiving the delivery is called:", options: ["Re-order quantity", "Lead time", "Buffer stock", "Break-even"], correct: 1, explanation: "Businesses set their re-order level based on lead time so fresh stock arrives before running out." },
    { id: "n5q-76", topic: "Management of Operations", q: "Using high-grade raw materials, well-maintained machinery, and trained staff to ensure consistent standards is called:", options: ["Quality control", "Quality inputs", "Job production", "Overstocking"], correct: 1, explanation: "SQA N5 covers three quality methods: Quality Control (end check), Quality Assurance (checks at every stage), and Quality Inputs (skilled staff & good materials)." },
    { id: "n5q-77", topic: "Management of Operations", q: "Using software to create and test 3D product designs on screen before making a physical prototype is:", options: ["CAM", "CAD (Computer-Aided Design)", "EPOS", "Robotics"], correct: 1, explanation: "CAD speeds up design changes and avoids wasting raw materials on faulty physical prototypes." },
    { id: "n5q-78", topic: "Management of Operations", q: "Which factor is MOST important when choosing a supplier of fresh ingredients for a restaurant?", options: ["Reliable on-time delivery and consistently high food quality", "The supplier being on the other side of the world", "Having the longest possible lead time", "Refusing to offer any contact details"], correct: 0, explanation: "Fresh ingredients require high quality and reliable short lead times so dishes stay safe and the menu never runs out." },
    { id: "n5q-79", topic: "Management of Operations", q: "What is a disadvantage of Batch Production compared to Flow Production?", options: ["Cannot make more than 1 item", "Machinery must be stopped, cleaned, and reset between batches (downtime)", "Zero flexibility to change flavours or sizes", "No workers needed"], correct: 1, explanation: "Switching between batches causes downtime and requires storing work-in-progress stock." },
    { id: "n5q-80", topic: "Management of Operations", q: "A business relying heavily on skilled human workers rather than automated machines uses:", options: ["Capital-intensive production", "Labour-intensive production", "Batch production", "Quality control"], correct: 1, explanation: "Labour-intensive production suits bespoke/service work (e.g. hairdressing, tailoring), whereas capital-intensive uses robotics/machinery." },
    { id: "n5q-81", topic: "Management of Operations", q: "How does recycling waste materials and reducing plastic packaging benefit a business?", options: ["Always increases landfill fees", "Cuts raw material/disposal costs and improves brand image with eco-conscious customers", "Lowers product quality", "Halts production"], correct: 1, explanation: "Environmental operations often save costs in the long run AND strengthen reputation with customers." },

    // Expanded Management of People (n5q-82 to n5q-90)
    { id: "n5q-82", topic: "Management of People", q: "Which document is sent by a job applicant summarising their education, work history, and skills?", options: ["Job Description", "Person Specification", "CV (Curriculum Vitae)", "Contract of Employment"], correct: 2, explanation: "Applicants submit a CV or Application Form so HR can shortlist candidates against the Person Specification." },
    { id: "n5q-83", topic: "Management of People", q: "Paying a car salesperson a percentage (%) of every car they sell is called:", options: ["Salary", "Commission", "Time rate", "Piece rate"], correct: 1, explanation: "Commission incentivises sales staff to close more deals, though it can create income insecurity or pushy selling." },
    { id: "n5q-84", topic: "Management of People", q: "Two part-time employees splitting ONE full-time role (e.g. Mon–Wed morning & Wed afternoon–Fri) is called:", options: ["Flexitime", "Teleworking", "Job share", "Compressed hours"], correct: 2, explanation: "Job sharing retains experienced staff who want part-time hours and brings two sets of skills to one role, though clear handovers are needed." },
    { id: "n5q-85", topic: "Management of People", q: "What is an advantage of ON-THE-JOB training (e.g. shadowing an experienced colleague)?", options: ["Employee gets an official university degree", "Cheaper than external courses and tailored directly to the business's own equipment", "Zero risk of picking up bad habits", "Staff leave the workplace for weeks"], correct: 1, explanation: "On-the-job training saves course/travel fees and is practical, though the trainer's own output slows down and bad habits can pass on." },
    { id: "n5q-86", topic: "Management of People", q: "Under the Health and Safety at Work Act 1974, which is an EMPLOYEE's legal responsibility?", options: ["Paying for the factory roof", "Following safety rules, wearing provided PPE, and reporting hazards", "Writing UK employment laws", "Setting the National Minimum Wage"], correct: 1, explanation: "Both employers (safe premises, PPE, training) AND employees (following safety procedures, wearing PPE) have legal duties." },
    { id: "n5q-87", topic: "Management of People", q: "Which form of industrial action involves workers refusing to work any extra hours beyond their contracted shift?", options: ["Strike", "Overtime ban", "Sit-in", "Work-to-rule"], correct: 1, explanation: "An overtime ban reduces output during busy periods while workers still receive their normal basic pay." },
    { id: "n5q-88", topic: "Management of People", q: "What is a major advantage of EXTERNAL recruitment?", options: ["Always free with zero advertising cost", "Brings fresh ideas, new skills, and a much wider pool of applicants into the business", "Candidate already knows company systems on Day 1", "Never requires interviews"], correct: 1, explanation: "External recruitment injects fresh thinking and specialist skills, though advertising and induction cost more." },
    { id: "n5q-89", topic: "Management of People", q: "What is 'Collective Bargaining'?", options: ["Customers haggling in a shop", "A trade union negotiating pay and working conditions with management on behalf of all its members", "Buying stock in bulk", "Interviewing applicants in a group"], correct: 1, explanation: "Collective bargaining gives workers a stronger united voice and saves management negotiating separately with hundreds of staff." },
    { id: "n5q-90", topic: "Management of People", q: "Which of the following is a NON-FINANCIAL motivator for employees?", options: ["Overtime pay", "Piece rate", "Praise, recognition, promotion opportunities, and teamwork", "Annual cash bonus"], correct: 2, explanation: "Non-financial motivators boost morale and retention without permanently raising wage overheads." },

    // Expanded Management of Finance (n5q-91 to n5q-100)
    { id: "n5q-91", topic: "Management of Finance", q: "A café has Fixed Costs of £2,000, Selling Price of £5 per coffee, and Variable Cost of £1 per coffee. What is its Break-Even Point?", options: ["400 coffees", "500 coffees", "1,000 coffees", "2,000 coffees"], correct: 1, explanation: "Contribution = £5 − £1 = £4. Break-Even = £2,000 ÷ £4 = 500 coffees!" },
    { id: "n5q-92", topic: "Management of Finance", q: "A business sells 650 units when its Break-Even Point is 500 units. What is its Margin of Safety?", options: ["150 units", "500 units", "650 units", "1,150 units"], correct: 0, explanation: "Margin of Safety = Actual Sales (650) − Break-Even Sales (500) = 150 units above break-even." },
    { id: "n5q-93", topic: "Management of Finance", q: "In an Income Statement, Sales = £80,000, Cost of Sales = £30,000, and Expenses = £20,000. What is Profit for the Year?", options: ["£50,000", "£30,000", "£60,000", "£100,000"], correct: 1, explanation: "Gross Profit = £80,000 − £30,000 = £50,000. Profit for the Year = £50,000 − £20,000 = £30,000!" },
    { id: "n5q-94", topic: "Management of Finance", q: "In a Cash Budget, May's Opening Balance is £1,000, Total Receipts are £4,000, and Total Payments are £5,500. What is May's Closing Balance?", options: ["£500 surplus", "(£500) deficit", "£1,500 surplus", "(£1,500) deficit"], correct: 1, explanation: "£1,000 + £4,000 − £5,500 = −£500, shown in brackets as (£500) deficit." },
    { id: "n5q-95", topic: "Management of Finance", q: "In a Cash Budget, what becomes June's Opening Balance?", options: ["Always £0", "May's Closing Balance", "May's Total Receipts", "June's Total Payments"], correct: 1, explanation: "Each month's Closing Balance automatically carries forward as the next month's Opening Balance!" },
    { id: "n5q-96", topic: "Management of Finance", q: "Which of the following is an INTERNAL source of finance?", options: ["Bank loan", "Government grant", "Sale of an unused delivery van (Sale of Assets)", "Trade credit"], correct: 2, explanation: "Owner's savings, retained profits, and sale of unwanted assets are Internal sources of finance." },
    { id: "n5q-97", topic: "Management of Finance", q: "Which action helps fix a forecasted Cash Deficit in a Cash Budget?", options: ["Buying expensive new machinery outright in cash", "Chasing slow-paying debtors or arranging a short-term bank overdraft", "Increasing owner drawings", "Ordering twice as much extra stock"], correct: 1, explanation: "Chasing debtors brings cash in faster; arranging an overdraft, leasing instead of buying, or cutting outflows also fixes deficits." },
    { id: "n5q-98", topic: "Management of Finance", q: "Which of these is a VARIABLE cost for a bakery?", options: ["Monthly shop rent", "Annual building insurance", "Flour, sugar, and cake boxes", "Manager's fixed annual salary"], correct: 2, explanation: "Variable costs (ingredients, packaging) increase directly as more cakes are produced." },
    { id: "n5q-99", topic: "Management of Finance", q: "Why is 'What-If' analysis in a spreadsheet useful for a Finance Manager?", options: ["It automatically pays tax to HMRC", "It lets managers test how changing a figure (e.g. rent rising 10%) instantly updates profit or cash flow forecasts", "It stops competitors opening nearby", "It prints business cards"], correct: 1, explanation: "Spreadsheets recalculate linked formulae instantly when one assumption changes, supporting smarter budgeting decisions." },
    { id: "n5q-100", topic: "Management of Finance", q: "What is the key difference between Hire Purchase (HP) and Leasing?", options: ["With Leasing you own the asset immediately", "With Hire Purchase you own the asset after the final instalment, whereas with Leasing you never own it", "HP has no monthly payments", "Leasing is only for buying land"], correct: 1, explanation: "HP transfers ownership once the final payment is made; Leasing rents the equipment (often with maintenance/upgrades included)." }
  ]
};
