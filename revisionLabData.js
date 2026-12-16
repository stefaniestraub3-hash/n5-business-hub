(function () {
  function randInt(min, max, step = 1) {
    const count = Math.floor((max - min) / step) + 1;
    return min + Math.floor(Math.random() * count) * step;
  }

  const N5_CALC_SKILLS = [
    {
      id: "total_costs",
      name: "Total Costs",
      category: "Costs & Break-Even",
      formula: "Total Costs = Fixed Costs + (Variable Cost per Unit × Output)",
      unit: "£",
      generate() {
        const fc = randInt(2000, 12000, 500);
        const vc = randInt(4, 20, 1);
        const qty = randInt(100, 600, 50);
        const totalVc = vc * qty;
        const ans = fc + totalVc;
        return {
          prompt: `A business has Fixed Costs of £${fc.toLocaleString()}, Variable Cost of £${vc} per unit, and produces ${qty} units.\nCalculate Total Costs (£).`,
          answer: ans,
          unit: "£",
          steps: [
            `Total Variable Costs = £${vc} × ${qty} = £${totalVc.toLocaleString()}`,
            `Total Costs = £${fc.toLocaleString()} + £${totalVc.toLocaleString()} = £${ans.toLocaleString()}`
          ]
        };
      }
    },
    {
      id: "total_revenue",
      name: "Total Revenue",
      category: "Costs & Break-Even",
      formula: "Total Revenue = Selling Price × Quantity Sold",
      unit: "£",
      generate() {
        const price = randInt(8, 45, 1);
        const qty = randInt(150, 800, 50);
        const ans = price * qty;
        return {
          prompt: `A Scottish bakery sells ${qty} boxes at £${price} each.\nCalculate Total Sales Revenue (£).`,
          answer: ans,
          unit: "£",
          steps: [
            `Total Revenue = Selling Price × Quantity Sold`,
            `£${price} × ${qty} = £${ans.toLocaleString()}`
          ]
        };
      }
    },
    {
      id: "contribution",
      name: "Contribution per Unit",
      category: "Costs & Break-Even",
      formula: "Contribution per Unit = Selling Price − Variable Cost per Unit",
      unit: "£",
      generate() {
        const vc = randInt(5, 22, 1);
        const contrib = randInt(4, 18, 1);
        const price = vc + contrib;
        return {
          prompt: `A product sells for £${price} and has a Variable Cost of £${vc} per unit.\nCalculate the Contribution per Unit (£).`,
          answer: contrib,
          unit: "£",
          steps: [
            `Contribution per Unit = Selling Price − Variable Cost per Unit`,
            `£${price} − £${vc} = £${contrib}`
          ]
        };
      }
    },
    {
      id: "break_even",
      name: "Break-Even Output",
      category: "Costs & Break-Even",
      formula: "Break-Even Point = Fixed Costs ÷ (Selling Price − Variable Cost)",
      unit: "units",
      generate() {
        const contrib = [4, 5, 8, 10, 12, 15, 20][randInt(0, 6)];
        const beUnits = randInt(100, 800, 50);
        const fc = contrib * beUnits;
        const vc = randInt(5, 20, 1);
        const price = vc + contrib;
        return {
          prompt: `Fixed Costs = £${fc.toLocaleString()}, Selling Price = £${price}, Variable Cost = £${vc} per unit.\nCalculate the Break-Even Output (units).`,
          answer: beUnits,
          unit: "units",
          steps: [
            `Contribution per Unit = £${price} − £${vc} = £${contrib}`,
            `Break-Even = £${fc.toLocaleString()} ÷ £${contrib} = ${beUnits} units`
          ]
        };
      }
    },
    {
      id: "margin_safety",
      name: "Margin of Safety",
      category: "Costs & Break-Even",
      formula: "Margin of Safety = Actual/Planned Output − Break-Even Output",
      unit: "units",
      generate() {
        const be = randInt(200, 700, 50);
        const mos = randInt(50, 350, 25);
        const planned = be + mos;
        return {
          prompt: `A business plans to sell ${planned} units. Its Break-Even Point is ${be} units.\nCalculate the Margin of Safety (units).`,
          answer: mos,
          unit: "units",
          steps: [
            `Margin of Safety = Planned Sales − Break-Even Output`,
            `${planned} − ${be} = ${mos} units`
          ]
        };
      }
    },
    {
      id: "cash_closing",
      name: "Cash Budget Closing Balance",
      category: "Cash Budgeting",
      formula: "Closing Balance = Opening Balance + Total Receipts − Total Payments",
      unit: "£",
      generate() {
        const open = randInt(500, 5000, 250);
        const rec = randInt(4000, 14000, 500);
        const pay = randInt(3000, 13000, 500);
        const ans = open + rec - pay;
        return {
          prompt: `Opening Balance: £${open.toLocaleString()}\nTotal Cash Receipts: £${rec.toLocaleString()}\nTotal Cash Payments: £${pay.toLocaleString()}\nCalculate the Closing Balance (£ — use a minus sign if deficit).`,
          answer: ans,
          unit: "£",
          steps: [
            `Net Cash Flow = £${rec.toLocaleString()} − £${pay.toLocaleString()} = £${(rec - pay).toLocaleString()}`,
            `Closing Balance = £${open.toLocaleString()} + (£${(rec - pay).toLocaleString()}) = £${ans.toLocaleString()}`
          ]
        };
      }
    },
    {
      id: "gross_profit",
      name: "Gross Profit",
      category: "Income Statement",
      formula: "Gross Profit = Sales Revenue − Cost of Sales",
      unit: "£",
      generate() {
        const rev = randInt(30000, 120000, 5000);
        const cos = randInt(12000, rev - 10000, 2000);
        const ans = rev - cos;
        return {
          prompt: `Sales Revenue = £${rev.toLocaleString()} and Cost of Sales = £${cos.toLocaleString()}.\nCalculate Gross Profit (£).`,
          answer: ans,
          unit: "£",
          steps: [
            `Gross Profit = Sales Revenue − Cost of Sales`,
            `£${rev.toLocaleString()} − £${cos.toLocaleString()} = £${ans.toLocaleString()}`
          ]
        };
      }
    },
    {
      id: "profit_year",
      name: "Profit for the Year",
      category: "Income Statement",
      formula: "Profit for the Year = Gross Profit − Total Expenses",
      unit: "£",
      generate() {
        const gp = randInt(25000, 90000, 2500);
        const exp = randInt(10000, gp - 5000, 1000);
        const ans = gp - exp;
        return {
          prompt: `An Income Statement shows Gross Profit of £${gp.toLocaleString()} and Total Expenses of £${exp.toLocaleString()}.\nCalculate Profit for the Year (£).`,
          answer: ans,
          unit: "£",
          steps: [
            `Profit for the Year = Gross Profit − Total Expenses`,
            `£${gp.toLocaleString()} − £${exp.toLocaleString()} = £${ans.toLocaleString()}`
          ]
        };
      }
    }
  ];

  const N5_GAP_BUSTER = [
    {
      id: "gb-n5-1",
      topic: "Understanding Business",
      lessonTitle: "Business organisations, entrepreneurs & business plans",
      trapTitle: "Unlimited vs Limited Liability",
      q: "Which statement accurately describes limited liability in a Private Limited Company (Ltd)?",
      options: [
        "Shareholders can only lose the capital they invested in shares, not their personal possessions",
        "The company is only allowed to borrow a limited amount of money from the bank",
        "Owners never lose any money even if the company closes down",
        "The business has a strict limit on how many customers it can serve"
      ],
      correct: 0,
      examinerNote: "SQA Course Reports note pupils often write 'owners don't lose anything'. You MUST state shareholders can only lose the money invested in shares — their personal assets (house/car) are protected."
    },
    {
      id: "gb-n5-2",
      topic: "Understanding Business",
      lessonTitle: "Sectors of the economy",
      trapTitle: "Private vs Public vs Third Sector",
      q: "A local council leisure centre is funded by taxation and provides services to the community. Which sector is it in?",
      options: [
        "Public sector",
        "Private sector (Ltd)",
        "Third sector (Charity)",
        "Secondary sector"
      ],
      correct: 0,
      examinerNote: "Common SQA N5 exam trap! Public sector organisations (NHS, councils, state schools) are owned/funded by government through taxation. Private sector (Sole Trader, Partnership, Private Ltd) aims for profit; Third sector (Charities, Social Enterprises) helps a social cause."
    },
    {
      id: "gb-n5-3",
      topic: "Understanding Business",
      lessonTitle: "Internal & external factors",
      trapTitle: "Command Word: Compare",
      q: "To earn a mark on an SQA 'Compare' question (e.g. Compare a Sole Trader and a Partnership), what MUST your sentence include?",
      options: [
        "A direct comparison linking both using 'whereas' or 'both'",
        "Two separate paragraphs that never mention the other organisation",
        "Only a definition of a Sole Trader",
        "A list of banned words like 'better' and 'cheaper'"
      ],
      correct: 0,
      examinerNote: "SQA examiners award 0 marks for 'Compare' answers that just describe one then the other separately. Always join both sides in one sentence using 'whereas' (difference) or 'both' (similarity)."
    },
    {
      id: "gb-n5-4",
      topic: "Management of Marketing",
      lessonTitle: "Market research",
      trapTitle: "Field vs Desk Research",
      q: "A business buys a Mintel industry report published last year to check UK clothing trends. What type of market research is this?",
      options: [
        "Desk (secondary) research — already collected for another purpose",
        "Field (primary) research — gathered firsthand by the business",
        "Focus group qualitative research",
        "Personal interview research"
      ],
      correct: 0,
      examinerNote: "Pupils often think 'buying' data makes it primary/field research. If the data already existed (government stats, Mintel reports, competitor websites), it is ALWAYS Desk (secondary) research."
    },
    {
      id: "gb-n5-5",
      topic: "Management of Marketing",
      lessonTitle: "Price",
      trapTitle: "Factors When Setting Price (N5)",
      q: "Why must a small business check BOTH its production costs and competitors' prices before deciding its selling price?",
      options: [
        "To ensure every sale covers costs for a profit while staying competitive enough to keep customers",
        "Because the government sets the same price for all private businesses",
        "So it can ignore customer demand completely",
        "To guarantee it never needs to advertise"
      ],
      correct: 0,
      examinerNote: "SQA N5 Course Reports note pupils lose marks by writing only 'make it cheaper'. Always link price factors (costs, competitors' prices, demand, quality/brand image, PLC stage) to profit and customer retention."
    },
    {
      id: "gb-n5-6",
      topic: "Management of Operations",
      lessonTitle: "Methods of production",
      trapTitle: "Job vs Batch vs Flow",
      q: "A bakery bakes 40 sourdough loaves, cleans the ovens, and then bakes 40 cinnamon buns. Which method of production is this?",
      options: [
        "Batch production",
        "Job production",
        "Flow production",
        "Quality control"
      ],
      correct: 0,
      examinerNote: "Job = one-off custom item (e.g. wedding dress); Batch = groups of identical items made together before switching; Flow = continuous 24/7 mass production of standardised items."
    },
    {
      id: "gb-n5-7",
      topic: "Management of Operations",
      lessonTitle: "Quality",
      trapTitle: "Quality Control vs Quality Assurance",
      q: "What is the key difference between Quality Control and Quality Assurance?",
      options: [
        "Quality Control checks finished goods at the end, whereas Quality Assurance checks quality at EVERY stage of production",
        "Quality Control uses machinery, whereas Quality Assurance only uses customers",
        "Quality Control is always cheaper than Quality Assurance",
        "There is no difference — they mean the same thing"
      ],
      correct: 0,
      examinerNote: "SQA markers look specifically for 'checked at the end' (Control — causes waste) vs 'checked at every stage to prevent faults' (Assurance — reduces waste)."
    },
    {
      id: "gb-n5-8",
      topic: "Management of Operations",
      lessonTitle: "Inventory management",
      trapTitle: "Under-Stocking vs Over-Stocking",
      q: "Which consequence is caused specifically by OVER-STOCKING inventory?",
      options: [
        "Higher warehousing/storage costs and risk of stock becoming perishable or obsolete",
        "Running out of raw materials and halting production",
        "Losing customers immediately because shelves are empty",
        "Being unable to fulfil a sudden rush order"
      ],
      correct: 0,
      examinerNote: "Do not mix up over-stocking (ties up cash, storage/insurance costs, wastage/theft) with under-stocking (halted production, lost sales, damaged reputation)."
    },
    {
      id: "gb-n5-9",
      topic: "Management of People",
      lessonTitle: "Recruitment, selection & contracts",
      trapTitle: "Job Description vs Person Specification",
      q: "Which recruitment document lists the qualifications, skills, and personal qualities required from the ideal applicant?",
      options: [
        "Person specification",
        "Job description",
        "Application form",
        "Job analysis"
      ],
      correct: 0,
      examinerNote: "Very common SQA confusion: Job Description = details about the JOB (title, duties, hours, salary); Person Specification = details about the PERSON (essential/desirable skills & qualifications)."
    },
    {
      id: "gb-n5-10",
      topic: "Management of People",
      lessonTitle: "Equality & health and safety",
      trapTitle: "Matching the Exact UK Legislation",
      q: "An employer fails to provide protective goggles and safe fire exits in a warehouse. Which law is being breached?",
      options: [
        "Health and Safety at Work Act 1974",
        "Equality Act 2010",
        "National Minimum Wage Act",
        "Data Protection Act / UK GDPR"
      ],
      correct: 0,
      examinerNote: "SQA Course Reports note pupils lose marks by naming the wrong Act. Remember: Health & Safety at Work Act (safe conditions/PPE), Equality Act 2010 (protected characteristics), UK GDPR (personal data)."
    },
    {
      id: "gb-n5-11",
      topic: "Management of Finance",
      lessonTitle: "Cash budgets",
      trapTitle: "Opening Balance Link Between Months",
      q: "If January's Cash Budget ends with a Closing Balance of −£1,200, what MUST February's Opening Balance be?",
      options: [
        "−£1,200 (the exact closing balance of the previous month)",
        "£0 (every month resets to zero)",
        "+£1,200 (the bank cancels the deficit)",
        "Total receipts minus total payments"
      ],
      correct: 0,
      examinerNote: "In SQA Cash Budget questions, the Closing Balance of Month 1 ALWAYS carries straight over as the Opening Balance of Month 2 (including minus signs for deficits!)."
    },
    {
      id: "gb-n5-12",
      topic: "Management of Finance",
      lessonTitle: "Break-even & costs",
      trapTitle: "Fixed vs Variable Costs",
      q: "Which of the following is a VARIABLE cost for a pizza takeaway?",
      options: [
        "Flour, cheese, and pizza boxes (rise as more pizzas are made)",
        "Monthly rent on the shop premises",
        "Annual business insurance premium",
        "Fixed manager's annual salary"
      ],
      correct: 0,
      examinerNote: "Fixed costs stay the SAME regardless of output (rent, insurance, salaries). Variable costs CHANGE directly with output (raw materials, packaging)."
    }
  ];

  const N5_FILL_GAPS = [
    { id: "fg-n5-1", topic: "Understanding Business", before: "A ", after: " is owned and controlled by one person who keeps all profits but has unlimited liability.", answer: "sole trader", choices: ["sole trader", "private limited company", "social enterprise", "partnership"], explanation: "Sole traders have 1 owner, keep all profits, and carry unlimited liability." },
    { id: "fg-n5-2", topic: "Understanding Business", before: "The ", after: " sector consists of charities and social enterprises aiming to benefit society rather than pay shareholders.", answer: "third", choices: ["third", "public", "private", "primary"], explanation: "Third sector organisations (charities, voluntary groups, social enterprises) reinvest surpluses into social causes." },
    { id: "fg-n5-3", topic: "Understanding Business", before: "In PESTEC, a rise in UK interest rates or inflation is an ", after: " external factor.", answer: "Economic", choices: ["Economic", "Political", "Social", "Technological"], explanation: "Interest rates, inflation, unemployment, and exchange rates are Economic external factors." },
    { id: "fg-n5-4", topic: "Understanding Business", before: "A ", after: " is any individual or group with an interest in the activities and success of a business.", answer: "stakeholder", choices: ["stakeholder", "competitor", "entrepreneur", "supplier"], explanation: "Stakeholders include owners, employees, customers, suppliers, banks, and the local community." },
    { id: "fg-n5-5", topic: "Management of Marketing", before: "Splitting a large market into smaller groups of customers with similar needs (e.g. age or income) is called market ", after: ".", answer: "segmentation", choices: ["segmentation", "research", "distribution", "branding"], explanation: "Market segmentation helps businesses target the right marketing mix to specific customer groups." },
    { id: "fg-n5-6", topic: "Management of Marketing", before: "Using a unique name, logo, and design so customers instantly recognise a product and build loyalty is called ", after: ".", answer: "branding", choices: ["branding", "distribution", "segmentation", "understocking"], explanation: "Strong branding differentiates a product from competitors, builds customer loyalty, and supports higher selling prices." },
    { id: "fg-n5-7", topic: "Management of Marketing", before: "Gathering brand-new data directly from customers via surveys or focus groups is ", after: " research.", answer: "field", choices: ["field", "desk", "secondary", "published"], explanation: "Field (primary) research is newly gathered firsthand, making it up to date and specific." },
    { id: "fg-n5-8", topic: "Management of Marketing", before: "During the ", after: " stage of the Product Life Cycle, sales fall because the product is outdated or replaced by newer rivals.", answer: "decline", choices: ["decline", "introduction", "growth", "research"], explanation: "The 5 SQA N5 Product Life Cycle stages are R&D, Introduction, Growth, Maturity, and Decline." },
    { id: "fg-n5-9", topic: "Management of Operations", before: "Making a single, unique, custom-built product to a customer's exact design is ", after: " production.", answer: "job", choices: ["job", "batch", "flow", "mass"], explanation: "Job production produces one-off bespoke items using highly skilled labour." },
    { id: "fg-n5-10", topic: "Management of Operations", before: "Checking products at every single stage of production to prevent faults occurring is called quality ", after: ".", answer: "assurance", choices: ["assurance", "control", "sampling", "inspection"], explanation: "Quality assurance builds quality into every stage, reducing waste compared with end-of-line quality control." },
    { id: "fg-n5-11", topic: "Management of Operations", before: "Holding too much inventory increases ", after: " costs and ties up cash flow.", answer: "storage", choices: ["storage", "recruitment", "advertising", "dividend"], explanation: "Over-stocking increases warehousing, insurance, security, and wastage costs." },
    { id: "fg-n5-12", topic: "Management of Operations", before: "Using computerised machinery on a factory assembly line is an example of ", after: " in operations.", answer: "automation", choices: ["automation", "overstocking", "desk research", "induction"], explanation: "Automation and robotics speed up flow production and improve consistency." },
    { id: "fg-n5-13", topic: "Management of People", before: "Training given to a brand-new employee on their first days to introduce company rules and colleagues is ", after: " training.", answer: "induction", choices: ["induction", "off-the-job", "redundancy", "on-the-job"], explanation: "Induction training helps new staff settle in safely and learn workplace procedures." },
    { id: "fg-n5-14", topic: "Management of People", before: "Paying staff a percentage of the value of each sale they make is called ", after: ".", answer: "commission", choices: ["commission", "time rate", "salary", "overtime"], explanation: "Commission rewards sales staff directly for each sale achieved, boosting sales motivation." },
    { id: "fg-n5-15", topic: "Management of People", before: "A ", after: " outlines the duties, responsibilities, hours, and location of a job vacancy.", answer: "job description", choices: ["job description", "person specification", "CV", "reference"], explanation: "The job description describes the role itself; the person specification describes the ideal candidate." },
    { id: "fg-n5-16", topic: "Management of People", before: "The ", after: " Act 2010 protects employees against unlawful discrimination at work.", answer: "Equality", choices: ["Equality", "Companies", "Consumer Rights", "Health and Safety"], explanation: "The Equality Act 2010 protects 9 protected characteristics including age, disability, sex, and race." },
    { id: "fg-n5-17", topic: "Management of Finance", before: "A ", after: " is a short-term source of finance allowing a business to spend more than is currently in its bank account.", answer: "bank overdraft", choices: ["bank overdraft", "mortgage", "hire purchase", "grant"], explanation: "Overdrafts help cover short-term cash deficits, though interest rates can be high." },
    { id: "fg-n5-18", topic: "Management of Finance", before: "At the ", after: " point, Total Revenue is exactly equal to Total Costs so the business makes neither a profit nor a loss.", answer: "break-even", choices: ["break-even", "margin of safety", "gross profit", "closing balance"], explanation: "Break-even is the exact output where Total Revenue = Total Costs (Profit = £0)." },
    { id: "fg-n5-19", topic: "Management of Finance", before: "In an Income Statement, Sales Revenue minus Cost of Sales equals ", after: ".", answer: "Gross Profit", choices: ["Gross Profit", "Profit for the Year", "Opening Balance", "Total Expenses"], explanation: "Gross Profit = Sales Revenue − Cost of Sales; then subtract Expenses to get Profit for the Year." },
    { id: "fg-n5-20", topic: "Management of Finance", before: "A ", after: " is money awarded by the government or Scottish Enterprise that does not need to be repaid.", answer: "grant", choices: ["grant", "bank loan", "hire purchase", "trade credit"], explanation: "Grants do not have to be repaid or carry interest, though businesses must meet strict criteria." }
  ];

  window.REVISION_LAB_DATA = {
    level: "National 5",
    scqf: "SCQF Level 5",
    defaultSim: { price: 25, varCost: 10, fixedCost: 6000, plannedOutput: 550 },
    calcSkills: N5_CALC_SKILLS,
    gapBuster: N5_GAP_BUSTER,
    fillGaps: N5_FILL_GAPS
  };
})();
