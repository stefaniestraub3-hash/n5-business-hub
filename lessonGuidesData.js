window.SQA_LESSON_GUIDES = {
  // =========================================================================
  // 1. UNDERSTANDING BUSINESS (N5 — 7 Lessons)
  // =========================================================================
  "Sectors of industry & factors of production": {
    specOutcomes: [
      "Identify and describe the 3 sectors of industry in Scotland: Primary, Secondary, and Tertiary (with real examples).",
      "Identify and describe the 4 Factors of Production: Land, Labour, Capital, and Enterprise.",
      "Explain how businesses combine factors of production to satisfy customer needs and wants and add value (wealth creation)."
    ],
    deepNotes: [
      "Needs vs Wants: Needs are essential for survival (food, water, shelter, clothing); wants are non-essential luxuries (smartphones, holidays). Businesses produce goods (tangible items) and services (intangible activities).",
      "Chain of Production & Adding Value: Value is added at each stage (e.g. wheat farmed in Primary → baked into bread in Secondary → sold in a supermarket in Tertiary), allowing businesses to charge a higher price than raw material cost.",
      "Enterprise (the Entrepreneur): Combines Land, Labour, and Capital, develops a business idea, and takes financial risk in return for profit."
    ],
    comparisonTable: {
      title: "SQA Quick Reference: Sectors of Industry & Factors of Production",
      headers: ["Sector / Factor", "What It Does (SQA Definition)", "Scottish / UK Example"],
      rows: [
        ["Primary Sector", "Extracts or harvests natural raw materials from earth/sea.", "Scottish salmon farming, forestry, North Sea oil, mining"],
        ["Secondary Sector", "Manufactures or constructs raw materials into finished goods.", "Tunnock's biscuit factory, housebuilding, car assembly"],
        ["Tertiary Sector", "Provides services to consumers or other businesses.", "Tesco retail, RBS banking, hairdressers, ScotRail"],
        ["Land / Labour / Capital / Enterprise", "Natural resources / Human workforce / Machinery & finance / Risk-taking owner combining the other three.", "Farmland / Chefs / Delivery vans & ovens / Business founder"]
      ]
    },
    mistakes: [
      "Mixing up Sectors of Industry (Primary/Secondary/Tertiary) with Sectors of the Economy (Private/Public/Third).",
      "Listing 'money' alone for Capital without also mentioning machinery, equipment, vehicles, or premises."
    ],
    model: "Q: Describe the three sectors of industry. (3 marks)\n• The primary sector extracts natural raw materials from the land or sea, such as farming or fishing. (1)\n• The secondary sector manufactures or constructs raw materials into finished goods, such as a bakery or car factory. (1)\n• The tertiary sector provides services to consumers and businesses, such as retail shops or banking. (1)",
    tasks: [
      { prompt: "Identify the 4 factors of production required to open a Scottish coffee shop. (4 marks)", answer: "Land (coffee beans, water, premises site), Labour (baristas/staff), Capital (coffee machine, till, start-up finance), Enterprise (the owner taking the risk to start the café)." },
      { prompt: "Describe the difference between goods and services, giving one example of each. (2 marks)", answer: "Goods are tangible physical items that can be touched and taken away, such as a jacket (1). Services are intangible activities provided for customers, such as a haircut or train journey (1)." }
    ]
  },

  "Sectors of the economy": {
    specOutcomes: [
      "Describe the ownership, control, finance, and objectives of Private, Public, and Third sector organisations.",
      "Compare Private, Public, and Third sector organisations using SQA linking words ('whereas' / 'both').",
      "Identify Scottish examples of Private (sole traders, partnerships, Ltds), Public (NHS Scotland, local councils), and Third sector (charities, social enterprises, clubs)."
    ],
    deepNotes: [
      "Private Sector: Owned by private individuals or shareholders, financed by personal savings, loans, or share issues, aiming primarily to maximise profit and grow market share.",
      "Public Sector: Owned and controlled by central or local government, funded through taxation (e.g. income tax, council tax), aiming to provide essential public services within an agreed budget.",
      "Third Sector: Charities (funded by donations, fundraising, charity shops), voluntary clubs (member subscriptions), and social enterprises (trade commercially and reinvest surpluses into a social/environmental mission)."
    ],
    comparisonTable: {
      title: "SQA Comparison: Private vs Public vs Third Sector",
      headers: ["Sector", "Owned & Controlled By", "Main Finance Source", "Main Objective"],
      rows: [
        ["Private Sector", "Private individuals / shareholders", "Owner's savings, bank loans, share capital, retained profit", "Make profit, survive, grow"],
        ["Public Sector", "UK/Scottish Government & local councils", "Taxation (government budgets)", "Provide essential services to all citizens within budget"],
        ["Third Sector", "Trustees / volunteers / members", "Donations, grants, fundraising, commercial trading (social enterprise)", "Help a social/charitable cause (not private profit)"]
      ]
    },
    mistakes: [
      "Thinking a 'Private Limited Company (Ltd)' is in the Public sector or that charities are in the Public sector — Ltds are Private sector, and Charities/Social Enterprises are Third sector!",
      "Saying charities 'don't make any money' — charities generate revenue/surpluses but reinvest them into their cause rather than paying private owners."
    ],
    model: "Q: Compare a Private sector organisation with a Public sector organisation. (2 marks)\n• A private sector business is owned by private individuals or shareholders, whereas a public sector organisation is owned by the government. (1)\n• A private sector business aims to make a profit, whereas a public sector organisation aims to provide essential services within budget. (1)",
    tasks: [
      { prompt: "Describe two features of a Third sector social enterprise. (2 marks)", answer: "It trades commercially by selling goods or services to earn revenue (1), and reinvests its profits/surpluses into achieving a social or environmental cause rather than paying private shareholders (1)." },
      { prompt: "Identify one example of a Scottish Public sector organisation and state how it is funded. (2 marks)", answer: "NHS Scotland / state schools / local councils (1), funded by the government through taxation (1)." }
    ]
  },

  "Customer satisfaction": {
    specOutcomes: [
      "Describe ways a business can achieve and maintain high customer satisfaction (product quality, staff training, after-sales service, complaints procedures).",
      "Explain why customer satisfaction is vital for repeat custom, positive word-of-mouth, brand reputation, and sales revenue.",
      "Explain the consequences of poor customer service (complaints, negative online reviews, lost market share)."
    ],
    deepNotes: [
      "SQA N5 links customer satisfaction directly to survival and growth: retaining an existing loyal customer is much cheaper than advertising to attract a brand-new customer.",
      "Effective complaints handling (listening politely, offering prompt refunds/replacements, fixing root causes) can turn a dissatisfied shopper into a loyal repeat customer."
    ],
    comparisonTable: {
      title: "How Businesses Boost Customer Satisfaction (SQA Exam Points)",
      headers: ["Method", "Business Impact (For 'Explain' Marks)"],
      rows: [
        ["Staff customer-service training", "Employees handle enquiries politely and accurately → happier customers and repeat custom"],
        ["Clear complaints & returns policy", "Problems resolved quickly → prevents negative social media reviews and protects reputation"],
        ["Consistent product quality & after-sales support", "Builds trust and brand loyalty → positive word-of-mouth and higher sales revenue"]
      ]
    }
  },

  "Business organisations, entrepreneurs & business plans": {
    specOutcomes: [
      "Describe and compare Sole Traders, Partnerships, Private Limited Companies (Ltd), Public Sector Organisations, Charities, and Social Enterprises.",
      "Explain the difference between Unlimited Liability and Limited Liability.",
      "Describe the skills/qualities of an entrepreneur and explain the purpose and sections of a simple Business Plan."
    ],
    deepNotes: [
      "Unlimited vs Limited Liability: Sole traders and general partners have UNLIMITED liability (personal assets like house/car at risk). Ltd shareholders have LIMITED liability (can only lose the capital invested in shares).",
      "Business Plan Sections (SQA N5): Executive summary, business details, market research & marketing mix, operations/staffing, and financial forecasts (cash budget / start-up costs) — essential to persuade banks or investors to provide finance."
    ],
    comparisonTable: {
      title: "N5 Business Organisations Quick Comparison",
      headers: ["Type", "Liability", "Key Advantage", "Key Disadvantage"],
      rows: [
        ["Sole Trader", "Unlimited", "Easy/cheap to set up; keeps all profit & full control", "Hard to raise finance; long hours; personal assets at risk"],
        ["Partnership (2–20)", "Unlimited", "Shared workload, wider skills & more start-up capital", "Profits shared; disagreements; still unlimited liability"],
        ["Private Limited Co (Ltd)", "Limited", "Limited liability; easier to raise capital via private shares", "Must publish accounts at Companies House; higher setup cost"],
        ["Social Enterprise", "Usually Limited", "Trades commercially and reinvests surplus into social cause", "Must balance commercial profit with social objectives"]
      ]
    }
  },

  "Objectives": {
    specOutcomes: [
      "Identify and describe key N5 business objectives: Survival, Profit Maximisation, Growth, Provision of a Service, Customer Satisfaction, and Social Responsibility.",
      "Explain how objectives differ across Private, Public, and Third sectors and change over a business's lifetime."
    ],
    deepNotes: [
      "Start-up vs Established: New small businesses usually focus on Survival first (covering costs and building a customer base) before shifting to Profit Maximisation and Growth.",
      "Conflicting Objectives: Cutting costs to maximise short-term profit can clash with Customer Satisfaction or Social Responsibility (e.g. cheaper low-quality materials)."
    ]
  },

  "Internal & external factors": {
    specOutcomes: [
      "Describe INTERNAL factors affecting business success: Finance, Human Resources (staff skills/morale), Technology, and Corporate/Business Culture (within the business's control).",
      "Describe EXTERNAL factors (PESTEC): Political, Economic, Social, Technological, Environmental, and Competitive (outside the business's control).",
      "Explain how a change in a specific internal or external factor impacts business decisions, costs, and sales."
    ],
    deepNotes: [
      "SQA N5 Exam Rule: Always state whether a factor is INTERNAL (can be controlled by management) or EXTERNAL (outside management's control — the business must react/adapt).",
      "Economic examples: Higher interest rates raise loan repayments and cut consumer spending; higher inflation increases raw material and energy costs."
    ],
    comparisonTable: {
      title: "SQA PESTEC External Factors Cheat Sheet",
      headers: ["Letter", "Factor", "SQA Exam Example & Impact"],
      rows: [
        ["P", "Political", "Changes in VAT/Corporation Tax or Minimum Wage laws raise business costs"],
        ["E", "Economic", "Recession, inflation, or interest rate rises reduce customer disposable income"],
        ["S", "Social", "Trends toward healthy eating, vegan products, or online shopping change demand"],
        ["T", "Technological", "New e-commerce, contactless pay, or automation requires investment to stay competitive"],
        ["E", "Environmental", "Severe weather disrupts deliveries; pressure to cut plastic packaging"],
        ["C", "Competitive", "A rival cuts prices or opens nearby → forces promotions or product upgrades"]
      ]
    }
  },

  "Stakeholders": {
    specOutcomes: [
      "Identify Internal Stakeholders (owners/shareholders, managers, employees) and External Stakeholders (customers, suppliers, banks/lenders, government, local community).",
      "Explain each stakeholder's INTEREST in the business AND how they can INFLUENCE business decisions.",
      "Explain possible stakeholder conflicts (e.g. employees wanting higher wages vs owners wanting higher profits)."
    ],
    deepNotes: [
      "Interest vs Influence (SQA Trap!): An INTEREST is what the stakeholder wants (e.g. employees want fair pay and job security). An INFLUENCE is the ACTION they can take (e.g. going on strike or working less productively)."
    ]
  },

  // =========================================================================
  // 2. MANAGEMENT OF MARKETING (N5 — 7 Lessons)
  // =========================================================================
  "Customers, segmentation & target markets": {
    specOutcomes: [
      "Define Market Segmentation and Target Market.",
      "Identify and describe ways to segment a market: Age, Gender, Income/Socio-economic group, Lifestyle, and Geographic location.",
      "Explain why businesses segment markets (tailored products, focused advertising, less wasted marketing budget, higher sales)."
    ],
    deepNotes: [
      "SQA N5 Link: Targeting a specific segment lets a business design the right 4Ps (Product, Price, Place, Promotion) instead of wasting advertising budget on non-buyers."
    ]
  },

  "Market research": {
    specOutcomes: [
      "Compare Primary (Field) Research (questionnaires, interviews, focus groups, observation, hall tests) and Secondary (Desk) Research (internet, government stats, competitor websites, sales records).",
      "Explain advantages and disadvantages of specific primary and secondary research methods.",
      "Explain why market research reduces the risk of product failure."
    ],
    deepNotes: [
      "SQA N5 Rule: Primary = brand-new, tailored, up-to-date (but expensive & time-consuming). Secondary = already exists, cheap & quick (but may be outdated or available to rivals)."
    ],
    comparisonTable: {
      title: "SQA Comparison: Primary vs Secondary Market Research",
      headers: ["Type", "SQA Methods", "Key Advantage", "Key Disadvantage"],
      rows: [
        ["Primary (Field)", "Online survey, questionnaire, focus group, observation, interview", "Up-to-date and tailored to the business's exact questions", "Expensive, time-consuming; small sample may be biased"],
        ["Secondary (Desk)", "Government statistics, competitor sites, internal sales records, newspapers", "Quick, cheap/free, and easy to access immediately", "May be outdated, too general, or also used by competitors"]
      ]
    }
  },

  "Product & product life cycle": {
    specOutcomes: [
      "Identify and describe the 5 SQA N5 stages of the Product Life Cycle: Research & Development (R&D), Introduction, Growth, Maturity, and Decline.",
      "Describe the role of Product Development and Testing before launching a new product.",
      "Explain the importance of Branding and Packaging (differentiation, brand loyalty, charging higher prices)."
    ],
    deepNotes: [
      "Sales & Cash Flow across the PLC: R&D has high design/testing costs and £0 sales; Introduction has launch/advertising costs and low sales; Growth sees rapidly rising sales; Maturity has peak sales and intense competition; Decline sees falling sales as the product becomes outdated."
    ]
  },

  "Price": {
    specOutcomes: [
      "Identify and explain the key SQA N5 factors a business must consider when setting a selling price: Production Costs, Competitors' Prices, Customer Demand, Quality/Brand Image, and Stage of the Product Life Cycle.",
      "Explain how setting a price too high or too low affects sales revenue, customer perception, and profit."
    ],
    deepNotes: [
      "SQA N5 Price Rule: A business must cover its unit costs to earn a profit, while checking competitors' prices and customer demand so it stays competitive without damaging its brand image."
    ],
    comparisonTable: {
      title: "N5 Factors to Consider When Setting Price",
      headers: ["Factor", "Why It Matters", "Impact on Price Decision"],
      rows: [
        ["Cost of Production", "Must cover raw materials, wages & overheads", "Sets the minimum price needed to make a profit rather than a loss"],
        ["Competitors' Prices", "Customers compare rival businesses", "Charging far more than rivals can cause lost sales unless quality is clearly higher"],
        ["Customer Demand", "How strongly shoppers want the product", "High demand allows a higher price; weak demand may require lower prices"],
        ["Quality & Brand Image", "Price signals perceived quality", "Well-known luxury brands can justify higher selling prices"],
        ["Product Life Cycle Stage", "Sales change across R&D to Decline", "Higher prices may work during Growth/Maturity; lower prices clear stock in Decline"]
      ]
    }
  },

  "Place & distribution": {
    specOutcomes: [
      "Describe the 3 main SQA N5 channels of distribution: Direct (Producer → Consumer), Retailer (Producer → Retailer → Consumer), and Wholesaler (Producer → Wholesaler → Retailer → Consumer).",
      "Explain factors affecting choice of location (footfall, rent/rates, transport links, competition, target market proximity) and e-commerce."
    ],
    deepNotes: [
      "Intermediaries ('middlemen') take a cut of the profit margin, so Direct/Online selling keeps higher profit per unit — however, using Retailers/Wholesalers gives much wider national coverage and saves the producer storage/delivery effort."
    ]
  },

  "Promotion & ethical marketing": {
    specOutcomes: [
      "Describe Advertising methods (TV, radio, social media, billboards, print) and Sales Promotions (coupons, BOGOF, loyalty cards, free samples, competitions).",
      "Explain the benefits of Sponsorship and positive publicity for brand image.",
      "Explain ethical marketing (honest advertising, Advertising Standards Authority rules, avoiding misleading claims)."
    ],
    deepNotes: [
      "Advertising builds long-term brand awareness; Sales Promotions create a short-term spike in sales to encourage trial or clear stock."
    ]
  },

  "Technology in marketing": {
    specOutcomes: [
      "Explain how businesses use Websites/E-commerce, Social Media, Email Marketing, QR Codes, and Databases/Loyalty Card Data in marketing.",
      "Discuss advantages (24/7 global sales, low-cost targeted ads, instant customer feedback) and drawbacks (website downtime, negative viral reviews, cyber-security/GDPR costs)."
    ],
    deepNotes: [
      "SQA N5 Exam Tip: Always link marketing technology to a specific outcome — e.g. 24/7 online ordering increases sales revenue beyond local opening hours; social media influencers reach the target market cheaply."
    ]
  },

  // =========================================================================
  // 3. MANAGEMENT OF OPERATIONS (N5 — 6 Lessons)
  // =========================================================================
  "Choosing suppliers": {
    specOutcomes: [
      "Identify and explain factors when selecting a supplier: Price, Quality of raw materials, Reliability/Lead time, Location/Delivery cost, Quantity/Discounts, and Credit Terms (Trade Credit).",
      "Explain why an unreliable supplier can halt production and damage customer satisfaction."
    ],
    deepNotes: [
      "Cheapest is NOT always best! Low-priced poor-quality raw materials cause defective products, higher scrap/waste, customer returns, and a damaged brand reputation."
    ]
  },

  "Inventory management": {
    specOutcomes: [
      "Explain the problems of Overstocking (high storage/insurance costs, tied-up cash flow, deterioration/obsolescence, theft) and Understocking (halted production, missed orders, lost customers, damaged reputation).",
      "Describe key inventory diagram levels: Maximum Stock, Minimum (Buffer) Stock, Re-order Level, Re-order Quantity, and Lead Time.",
      "Explain how accurate stock records, EPOS, and reliable suppliers help a business maintain the right level of inventory."
    ],
    deepNotes: [
      "Balance is key: holding buffer stock protects against unexpected demand or late deliveries, while monitoring re-order levels stops the business overstocking and tying up cash."
    ]
  },

  "Methods of production": {
    specOutcomes: [
      "Describe and compare Job, Batch, and Flow production (with suitable product examples).",
      "Distinguish between Labour-Intensive and Capital-Intensive production.",
      "Justify the best production method for a given business scenario."
    ],
    deepNotes: [
      "Job = unique custom items, skilled labour, high price. Batch = groups of identical items before switching machinery. Flow = continuous 24/7 mass production on an assembly line with low unit costs via economies of scale."
    ],
    comparisonTable: {
      title: "N5 Methods of Production Comparison",
      headers: ["Method", "Features", "Advantage", "Disadvantage"],
      rows: [
        ["Job Production", "One-off bespoke item (e.g. wedding dress, bridge)", "Tailored to exact customer specs; high quality & premium price", "Very expensive per unit; slow; needs highly skilled staff"],
        ["Batch Production", "Groups of similar items (e.g. bakery loaves, clothing sizes)", "Flexible between batches; cheaper per unit than job", "Downtime resetting/cleaning machinery between batches"],
        ["Flow Production", "Continuous mass production (e.g. cars, canned drinks)", "Huge output; very low unit cost; consistent quality", "Massive setup cost; inflexible; breakdown stops whole line"]
      ]
    }
  },

  "Quality": {
    specOutcomes: [
      "Explain why maintaining high quality is vital (reputation, fewer returns/refunds, customer loyalty, competitive advantage).",
      "Describe SQA N5 methods of ensuring quality: Quality Control (end inspection), Quality Assurance (checks at every stage), and Quality Inputs (high-quality raw materials, reliable equipment, and trained staff)."
    ],
    deepNotes: [
      "Quality Control vs Quality Assurance: Quality Control checks finished items at the END (wasteful if defects found late). Quality Assurance checks quality at EVERY stage of production to prevent defects happening."
    ]
  },

  "Ethical & environmental operations": {
    specOutcomes: [
      "Describe ways operations can be ethical and environmentally friendly: Fairtrade/ethical suppliers, recycling/reducing packaging, renewable energy, cutting waste & carbon footprint.",
      "Explain the business benefits (improved brand image, attracting eco-conscious customers, lower energy bills) and costs (higher initial supplier/equipment costs)."
    ],
    deepNotes: [
      "SQA N5 Exam Tip: Always link ethical/green actions to a clear business impact — e.g. reducing packaging lowers material costs AND attracts environmentally conscious customers, boosting sales."
    ]
  },

  "Technology in operations": {
    specOutcomes: [
      "Describe how CAD (Computer-Aided Design), CAM (Computer-Aided Manufacture), Robotics/Automation, EPOS (Electronic Point of Sale), and Computerised Stock Control improve operations.",
      "Explain advantages (speed, 24/7 accuracy, fewer human errors, automatic stock updates) and drawbacks (high purchase/maintenance cost, staff training needed, system breakdowns)."
    ],
    deepNotes: [
      "EPOS links barcode scanning at the till directly to the stock database — speeding up customer queues AND automatically triggering re-orders when stock hits the re-order level."
    ]
  },

  // =========================================================================
  // 4. MANAGEMENT OF PEOPLE (N5 — 6 Lessons)
  // =========================================================================
  "Recruitment, selection & contracts": {
    specOutcomes: [
      "Describe the SQA N5 Recruitment stages: Identify vacancy → Job Analysis → Job Description & Person Specification → Advertise (Internal vs External).",
      "Describe Selection methods: Application forms/CVs, Interviews, Aptitude/Practical Tests, and References.",
      "Compare Internal vs External recruitment and describe Full-time, Part-time, Temporary, and Permanent contracts."
    ],
    deepNotes: [
      "Never confuse Job Description (duties, hours, salary of the JOB) with Person Specification (essential & desirable skills, qualifications, experience of the PERSON)."
    ]
  },

  "Training": {
    specOutcomes: [
      "Describe Induction, On-the-Job, and Off-the-Job training (with advantages & disadvantages of each).",
      "Explain the benefits of training for the business (higher productivity, fewer errors/accidents, better customer service, higher staff motivation) and drawbacks (cost, lost output while training, trained staff leaving for rivals)."
    ],
    deepNotes: [
      "Induction = welcomes brand-new staff (health & safety, tour, policies). On-the-job = shadowing/mentoring at work (cheap, tailored, but risks picking up bad habits). Off-the-job = college/external course (expert tutors, no distractions, but expensive)."
    ]
  },

  "Motivation, payment & working practices": {
    specOutcomes: [
      "Describe Financial payment methods: Time rate, Piece rate, Salary, Commission, Bonus, Overtime, and Profit-sharing.",
      "Describe Non-financial motivators: Promotion, praise/recognition, training, teamwork, pleasant working conditions.",
      "Describe Flexible Working Practices: Flexitime, Teleworking (homeworking), Job Share, Compressed Hours, and Part-time working."
    ],
    deepNotes: [
      "SQA N5 Explain Chain: Flexible working (e.g. flexitime/teleworking) improves work-life balance → boosts employee morale → reduces absenteeism and staff turnover → lowers recruitment costs!"
    ]
  },

  "Employee relations & industrial action": {
    specOutcomes: [
      "Describe the role of Trade Unions and Collective Bargaining in representing employees.",
      "Identify and describe forms of Industrial Action: Strike, Work-to-Rule, Go-Slow, Overtime Ban, and Sit-In.",
      "Explain the impact of industrial action on the business (halted production, lost sales revenue, damaged reputation, poor morale)."
    ],
    deepNotes: [
      "Positive employee relations (open consultation, fair pay, staff councils) avoid costly industrial action and keep productivity high."
    ]
  },

  "Equality & health and safety": {
    specOutcomes: [
      "Describe key UK employment laws examined at N5: Equality Act 2010 (9 protected characteristics), National Minimum / Living Wage, and Health & Safety at Work Act 1974.",
      "State BOTH employer duties (safe equipment, PPE, training, risk assessments) AND employee duties (follow safety rules, wear PPE, report hazards)."
    ],
    deepNotes: [
      "Breaking employment law risks heavy fines, employment tribunals, compensation claims, and serious damage to brand reputation."
    ]
  },

  "Technology in managing people": {
    specOutcomes: [
      "Describe ICT used in HR: Online job portals & application forms, Video interviewing (Teams/Zoom), E-learning/online training, HR databases, and Electronic Payroll / Time-recording systems.",
      "Explain business benefits (wider applicant reach, faster shortlisting, lower travel/training costs, accurate payroll) and risks (GDPR data security, technical glitches)."
    ],
    deepNotes: [
      "Always link HR technology to time saved, lower admin/recruitment costs, or improved accuracy — and remember GDPR requires keeping employee records secure!"
    ]
  },

  // =========================================================================
  // 5. MANAGEMENT OF FINANCE (N5 — 5 Lessons)
  // =========================================================================
  "Sources of finance": {
    specOutcomes: [
      "Identify and describe Internal sources (Owner's savings, Retained profits, Sale of assets) and External sources (Bank loan, Overdraft, Mortgage, Trade credit, Grant, Hire purchase, Leasing, Private share issue for Ltd, Fundraising/donations for charities).",
      "Justify the most appropriate source of finance for short-term, medium-term, or long-term business needs."
    ],
    deepNotes: [
      "Always match timescale & purpose: Short-term cash gap → Overdraft / Trade credit; Medium-term van/machinery → Bank loan / Leasing / Hire purchase; Long-term premises → Mortgage / Retained profit; Free (no repayment) → Government grant."
    ],
    comparisonTable: {
      title: "N5 Sources of Finance Quick Selector",
      headers: ["Source", "Timescale", "Key Advantage", "Key Disadvantage"],
      rows: [
        ["Bank Overdraft", "Short-term", "Flexible — only pay interest on amount overdrawn", "Very high interest rate; bank can recall at short notice"],
        ["Trade Credit", "Short-term", "Interest-free (typically 30 days) — aids cash flow", "Lose early-payment discounts; damages supplier trust if late"],
        ["Bank Loan / Mortgage", "Medium / Long", "Large lump sum; predictable fixed monthly instalments", "Interest paid; mortgage requires property security/collateral"],
        ["Leasing / Hire Purchase", "Medium-term", "Avoids big upfront cost; leasing often includes repairs", "Leasing = never own asset; HP = higher total cost than cash"],
        ["Grant / Retained Profit", "Any / Long", "No repayment (grant) & no interest or loss of control", "Grants have strict criteria; start-ups lack retained profit"]
      ]
    }
  },

  "Cash budgets": {
    specOutcomes: [
      "Prepare and interpret a Cash Budget: Opening Balance + Total Receipts − Total Payments = Closing Balance.",
      "Identify causes of a Cash Deficit (slow-paying debtors, falling sales, heavy upfront equipment purchases, overstocking).",
      "Recommend SQA solutions to fix a Cash Deficit (arrange overdraft, chase debtors, ask suppliers for trade credit, lease instead of buy, cut drawings/expenses, run sales promotions)."
    ],
    deepNotes: [
      "Golden Cash Budget Rule: This month's Closing Balance ALWAYS becomes next month's Opening Balance! A negative Closing Balance (shown in brackets, e.g. (£1,200)) is a Cash Deficit."
    ]
  },

  "Income statements": {
    specOutcomes: [
      "Interpret an SQA N5 Income Statement: Sales Revenue − Cost of Sales = Gross Profit; Gross Profit − Expenses = Profit for the Year.",
      "Explain how to improve Gross Profit (increase selling price, find cheaper suppliers/bulk buy) and Profit for the Year (cut overheads like energy, rent, admin, or marketing waste)."
    ],
    deepNotes: [
      "Cost of Sales = Opening Inventory + Purchases − Closing Inventory. Gross Profit measures trading profit before overheads; Profit for the Year is the final profit after ALL operating expenses."
    ]
  },

  "Break-even & costs": {
    specOutcomes: [
      "Distinguish between Fixed Costs (stay constant regardless of output: rent, insurance, salaries), Variable Costs (change with output: raw materials, packaging), and Total Costs (Fixed + Variable).",
      "Calculate Contribution per unit (Selling Price − Variable Cost per unit) and Break-Even Point (Fixed Costs ÷ Contribution per unit).",
      "Interpret a Break-Even Chart (Break-Even Point, Profit area, Loss area, Margin of Safety)."
    ],
    deepNotes: [
      "At Break-Even, Total Revenue = Total Costs and Profit = £0. Margin of Safety = Actual/Budgeted Sales − Break-Even Sales (shows how far sales can drop before making a loss)."
    ]
  },

  "Technology in finance": {
    specOutcomes: [
      "Explain how Spreadsheets (Excel), Accounting Software (Sage/Xero), Online Banking, and E-invoicing support financial management.",
      "Identify SQA spreadsheet formulae (=SUM, =AVERAGE, =MIN, =MAX, =IF) and explain 'What-If' analysis and automated charts/graphs."
    ],
    deepNotes: [
      "SQA N5 Exam Winner: Spreadsheets recalculate Cash Budgets and Income Statements automatically when figures change ('what-if' modelling), saving time and eliminating arithmetic errors."
    ]
  }
};
