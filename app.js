(function () {
  const DATA = window.N5_HUB_DATA;
  const STORAGE_KEY = "n5_bus_hub_state_v5";

  // Client-side Synonym & SQA Auto-Marking Engine (instant fallback & identical to server)
  const SYNONYM_GROUPS = [
    ["profit", "surplus", "earnings", "net income", "return"],
    ["sales", "revenue", "turnover", "takings", "income", "custom"],
    ["customers", "consumers", "buyers", "clients", "shoppers", "target market"],
    ["employees", "staff", "workers", "workforce", "personnel", "labour"],
    ["costs", "expenses", "outflows", "spending", "expenditure", "overheads"],
    ["reputation", "brand image", "public image", "goodwill", "prestigious"],
    ["motivate", "motivated", "motivation", "morale", "job satisfaction", "happier", "valued"],
    ["productivity", "output", "efficiency", "efficient", "produce more", "work faster"],
    ["turnover", "retention", "absenteeism", "leaving", "stay with the business", "loyal"],
    ["quality", "standard", "defect", "fault", "error", "mistake", "waste", "scrap"],
    ["loan", "bank loan", "borrowing", "lender", "installments", "instalments"],
    ["overdraft", "bank overdraft", "short term deficit"],
    ["grant", "government grant", "funding"],
    ["shareholders", "investors", "shares", "dividends", "limited liability"],
    ["unlimited liability", "personal assets", "lose personal possessions", "sole trader"],
    ["questionnaire", "survey", "poll", "online survey"],
    ["focus group", "consumer panel", "group interview"],
    ["overstocking", "too much stock", "too much inventory", "storage costs", "obsolete", "deteriorate", "perish"],
    ["understocking", "too little stock", "run out of stock", "stockout", "halted production"],
    ["just in time", "jit", "ordered as needed", "no buffer stock"],
    ["job production", "one-off", "custom", "bespoke", "unique", "tailor-made"],
    ["batch production", "groups", "batches", "similar items"],
    ["flow production", "mass production", "continuous", "assembly line", "conveyor"],
    ["skimming", "price skimming", "high initial price", "early adopters"],
    ["penetration", "market penetration", "low initial price", "attract customers away"],
    ["spreadsheet", "excel", "formula", "formulae", "=sum", "=average", "=if", "what-if"],
    ["land", "natural resources", "raw materials", "earth", "farmland", "oil", "coal", "timber", "water"],
    ["capital", "machinery", "equipment", "buildings", "premises", "finance", "tools", "vehicles"],
    ["enterprise", "entrepreneur", "business idea", "risk taker", "combines factors"],
    ["primary sector", "extracting", "harvesting", "farming", "fishing", "mining", "forestry"],
    ["secondary sector", "manufacturing", "construction", "making goods", "factory", "processing"],
    ["tertiary sector", "services", "retail", "banking", "transport", "hospitality", "shops"],
    ["private sector", "private individuals", "shareholders", "make a profit", "profit maximisation"],
    ["public sector", "government", "taxpayers", "taxation", "council", "nhs", "state"],
    ["third sector", "charity", "charities", "voluntary", "social enterprise", "donations", "non-profit"],
    ["mortgage", "long term loan", "secured against property", "buy property", "buy buildings", "premises"],
    ["retained profit", "retained profits", "saved profit", "ploughed back", "reinvested profit"],
    ["hire purchase", "hp", "deposit and instalments", "monthly instalments"],
    ["leasing", "renting equipment", "renting vehicles", "lease"],
    ["trade credit", "buy now pay later", "30 days", "pay suppliers later"],
    ["venture capital", "business angel", "dragon", "equity finance", "crowdfunding"],
    ["primary research", "field research", "first hand", "new data", "questionnaire", "survey", "interview", "observation"],
    ["secondary research", "desk research", "already exists", "existing data", "internet", "government statistics", "competitor websites"],
    ["teleworking", "homeworking", "working from home", "remote working", "wfh"],
    ["flexitime", "flexible hours", "core hours", "flexible working", "job share", "compressed hours", "zero hours"],
    ["tqm", "total quality management", "quality assurance", "quality control", "quality circles", "mystery shopper", "benchmarking"],
    ["epos", "barcodes", "till", "electronic point of sale", "stock levels", "inventory"],
    ["cad", "cam", "computer aided design", "computer aided manufacture", "automation", "robotics"],
    ["competitors", "rivals", "competition", "other businesses", "market share"],
    ["legislation", "law", "equality act", "health and safety", "minimum wage", "national living wage", "gdpr", "data protection"]
  ];

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[£$,.%()•\-–—/\\]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getStems(text) {
    const stopWords = new Set([
      "the", "and", "for", "that", "this", "with", "from", "are", "was", "were",
      "will", "would", "could", "should", "can", "may", "might", "have", "has",
      "had", "not", "but", "such", "into", "their", "they", "them", "there",
      "which", "when", "where", "what", "who", "how", "why", "more", "less",
      "than", "also", "very", "some", "any", "each", "other", "about", "over",
      "under", "between", "through", "during", "before", "after", "above", "below",
      "business", "organisation", "organization", "company", "firm", "use", "used",
      "using", "make", "makes", "making", "help", "helps", "way", "ways", "point"
    ]);
    return normalizeText(text)
      .split(" ")
      .filter(w => w.length >= 3 && !stopWords.has(w))
      .map(w => w.replace(/(ing|ed|es|s|tion|ment|ity|ly)$/, ""));
  }

  function expandWithSynonyms(normText) {
    let expanded = normText;
    for (const group of SYNONYM_GROUPS) {
      if (group.some(term => normText.includes(term))) {
        expanded += " " + group.join(" ");
      }
    }
    return expanded;
  }

  function markSqaClient(question, rawAnswer) {
    const answer = String(rawAnswer || "").trim();
    const normAnswer = normalizeText(answer);
    const expandedAnswer = expandWithSynonyms(normAnswer);
    const answerStems = new Set(getStems(expandedAnswer));

    const maxMarks = Number(question.marks) || 1;
    const accepted = question.acceptedPoints || [];
    const primaryCmd = (question.primaryCommand || "describe").toLowerCase();

    const awardedPoints = [];
    const missingPoints = [];

    for (const pt of accepted) {
      const normPt = normalizeText(pt);
      const ptStems = getStems(normPt);
      const numbersInPt = pt.match(/\d[\d,.]*/g) || [];
      const formulaInPt = pt.match(/=[a-z]+/gi) || [];

      let matched = false;
      if (formulaInPt.length > 0) {
        matched = formulaInPt.some(f => normAnswer.includes(f.toLowerCase().replace("=", "")));
      } else if (numbersInPt.length > 0 && primaryCmd.includes("calculate")) {
        const cleanNums = numbersInPt.map(n => n.replace(/,/g, ""));
        matched = cleanNums.every(n => answer.replace(/,/g, "").includes(n));
      } else if (ptStems.length > 0) {
        const ansWords = expandedAnswer.split(/\s+/).filter(Boolean);
        const matchesStem = (stem) => {
          if (answerStems.has(stem) || expandedAnswer.includes(stem)) return true;
          // SQA spelling tolerance: match first 5 characters for words >= 6 chars (e.g. "entrepruner" -> "entrepreneur")
          if (stem.length >= 5) {
            const pref = stem.slice(0, 5);
            if (ansWords.some(w => w.length >= 5 && w.startsWith(pref))) return true;
          }
          return false;
        };
        const hitCount = ptStems.filter(matchesStem).length;
        const dashParts = pt.split(/—| - |:|\(/);
        let keyTermMatched = false;
        const isIdentifyCmd = primaryCmd.includes("identify") || primaryCmd.includes("state") || primaryCmd.includes("name");
        if (dashParts.length >= 2) {
          const leadPhrase = normalizeText(dashParts[0]);
          const genericLabelWords = new Set(["factor", "factors", "method", "methods", "type", "types", "sector", "sectors", "using", "use", "used", "business", "businesses", "system", "systems", "source", "sources", "way", "ways", "feature", "features"]);
          const rawLeadStems = getStems(leadPhrase);
          const coreLeadStems = rawLeadStems.filter(s => !genericLabelWords.has(s));
          const leadToCheck = (isIdentifyCmd && coreLeadStems.length > 0) ? coreLeadStems : rawLeadStems;
          if (isIdentifyCmd && leadPhrase.length >= 3 && (normAnswer.includes(leadPhrase) || expandedAnswer.includes(leadPhrase))) {
            keyTermMatched = true;
          } else if (leadToCheck.length > 0 && leadToCheck.every(matchesStem)) {
            keyTermMatched = isIdentifyCmd || hitCount >= Math.min(2, ptStems.length);
          }
        }
        // Fair SQA threshold: 1 stem for short points (<=2 stems), 2 stems for full descriptive/explain points
        const threshold = ptStems.length <= 2 ? 1 : 2;
        matched = keyTermMatched || hitCount >= threshold;
      }

      if (matched) {
        awardedPoints.push(pt);
      } else {
        missingPoints.push(pt);
      }
    }

    let commandPassed = true;
    let commandAdvice = "";
    const wordCount = normAnswer.split(" ").filter(Boolean).length;
    const hasExplainConnectors = /\b(which means|this means|meaning that|leads? to|leading to|so that|therefore|as a result|resulting in|because|consequently|allows?(?: the)?|enables?(?: the)?|reduces|increases|improves|prevents|saves)\b/i.test(answer);
    const hasCompareConnectors = /\b(whereas|while|whilst|compared to|on the other hand|unlike|however|both|similarly|in contrast)\b/i.test(answer);

    // SQA multi-mark structural depth check: e.g. for a 3-mark answer, pupils must provide
    // 3 distinct points OR genuinely developed points (cause -> impact -> further consequence).
    const isPureIdentifyCmd = /^(identify|state|name|give)$/.test(primaryCmd.trim());
    const isCalcCmd = primaryCmd.includes("calculate");
    const isExplainLikeCmd = primaryCmd.includes("explain") || primaryCmd.includes("discuss") || primaryCmd.includes("justify") || primaryCmd.includes("compare") || primaryCmd.includes("distinguish") || primaryCmd.includes("+") || primaryCmd.includes("multicommand");

    let distinctPointsWritten = 0;
    let validDevelopments = 0;
    let maxMarksFromStructure = maxMarks;

    if (maxMarks >= 2 && !isCalcCmd) {
      if (isPureIdentifyCmd) {
        const cleaned = answer.replace(/^\s*(?:[-•*]|\d+[.)])\s*/gm, "\n");
        const items = cleaned
          .split(/\n|;|,|\/|&|\band\b/i)
          .map(s => s.trim())
          .filter(s => s.replace(/[^a-z0-9]/gi, "").length >= 2);
        distinctPointsWritten = Math.max(wordCount > 0 ? 1 : 0, items.length);
        maxMarksFromStructure = distinctPointsWritten;
      } else {
        const bulletSplit = answer
          .replace(/\r/g, "\n")
          .replace(/(?:^|\n)\s*(?:[-•*]|\d+[.)])\s+/g, "\n")
          .split(/\n+|[.!?]+|;+/)
          .map(s => s.trim())
          .filter(Boolean);
        const units = [];
        for (const seg of bulletSplit) {
          const segWords = seg.split(/\s+/).filter(Boolean).length;
          if (segWords >= 12) {
            const subSegs = seg
              .split(/\b(?=(?:firstly|secondly|thirdly|fourthly|finally|another\s+(?:reason|point|benefit|advantage|disadvantage|feature|factor|method|way|source|impact|stakeholder|example)|furthermore|moreover|in addition|additionally|on the other hand|also\b))/i)
              .map(s => s.trim())
              .filter(Boolean);
            units.push(...subSegs);
          } else {
            units.push(seg);
          }
        }
        const substantiveUnits = units.filter(u => u.split(/\s+/).filter(Boolean).length >= 4);
        const rawPoints = substantiveUnits.length > 0 ? substantiveUnits.length : (wordCount >= 4 ? 1 : 0);

        const devRegex = /\b(which means(?:\s+that)?|this means(?:\s+that)?|meaning(?:\s+that)?|leads?\s+to|leading\s+to|so\s+that|therefore|as\s+a\s+result|resulting\s+in|because|consequently|allows?(?:\s+the)?|enables?(?:\s+the)?|in\s+turn|for\s+example|such\s+as|e\.g\.|for\s+instance|this\s+helps|this\s+causes|this\s+reduces|this\s+increases|this\s+improves|this\s+prevents|this\s+saves|this\s+ensures|which\s+helps|which\s+reduces|which\s+increases|which\s+improves|which\s+prevents|which\s+saves|which\s+allows|which\s+enables|so\s+(?:they|it|the|customers|staff|employees|sales|profit|profits|costs|production|output))\b/gi;
        const cmpRegex = /\b(whereas|while|whilst|compared\s+to|on\s+the\s+other\s+hand|unlike|however|in\s+contrast|both|similarly)\b/gi;
        const devMatches = (answer.match(devRegex) || []).length;
        const cmpMatches = (answer.match(cmpRegex) || []).length;

        const baseWordsPerPoint = isExplainLikeCmd ? 5 : 4;
        const maxPointsByWords = wordCount < 4 ? 0 : Math.max(1, Math.floor(wordCount / baseWordsPerPoint));
        distinctPointsWritten = Math.min(rawPoints, maxPointsByWords);

        // On explain/discuss/justify/compare, 1 connector per point is part of the base mark;
        // additional connectors + depth earn SQA development marks.
        const rawExtraDevs = isExplainLikeCmd
          ? Math.max(0, (devMatches + Math.max(0, cmpMatches - distinctPointsWritten)) - distinctPointsWritten)
          : devMatches;
        const maxDevsByWords = Math.max(0, Math.floor((wordCount - distinctPointsWritten * baseWordsPerPoint) / 8));
        validDevelopments = Math.min(rawExtraDevs, maxDevsByWords);
        maxMarksFromStructure = distinctPointsWritten + validDevelopments;
      }
    }

    if (primaryCmd.includes("explain")) {
      if (!hasExplainConnectors && wordCount < 14) {
        commandPassed = false;
        commandAdvice = "Command Word Check (EXPLAIN): You identified a relevant point, but SQA 'Explain' questions require you to link the point to its consequence/impact on the business using a connector like 'which means that…', 'leading to…', or 'therefore…'.";
      } else {
        commandAdvice = "Command Word Check (EXPLAIN): Good job linking your points to a business impact/consequence!";
      }
    } else if (primaryCmd.includes("compare") || primaryCmd.includes("distinguish")) {
      if (!hasCompareConnectors) {
        commandPassed = false;
        commandAdvice = "Command Word Check (COMPARE): Use comparative words like 'whereas' or 'on the other hand' for differences, and 'both' for similarities in the same sentence.";
      } else {
        commandAdvice = "Command Word Check (COMPARE): Great use of comparative language ('whereas' / 'both')!";
      }
    } else if (primaryCmd.includes("describe") || primaryCmd.includes("outline")) {
      if (wordCount < 4 * Math.min(maxMarks, Math.max(1, awardedPoints.length))) {
        commandPassed = false;
        commandAdvice = "Command Word Check (DESCRIBE): Avoid writing 1-word labels. Write a full sentence stating what each point is and how it works.";
      } else {
        commandAdvice = "Command Word Check (DESCRIBE): Good descriptive detail provided.";
      }
    } else if (primaryCmd.includes("+") || primaryCmd.includes("multicommand")) {
      const parts = primaryCmd.includes("+") ? primaryCmd.split("+").map(s => s.trim()) : ["both parts"];
      if (wordCount < 10) {
        commandPassed = false;
        commandAdvice = `Command Word Check (${parts.join(" & ").toUpperCase()}): Remember this is a multi-part command question! Clearly develop each point so you earn marks for all parts.`;
      } else {
        commandAdvice = `Command Word Check (${parts.join(" & ").toUpperCase()}): Good effort addressing all parts of the question.`;
      }
    } else {
      commandAdvice = `Command Word Check (${primaryCmd.toUpperCase()}): Direct, distinct points credited in line with SQA marking instructions.`;
    }

    let marks = Math.min(maxMarks, awardedPoints.length);
    let depthAdvice = "";

    // Credit genuine SQA development marks when a pupil develops a valid matched point deeply
    // (skip when the question explicitly demands N separate named categories/comparisons)
    const requiresDistinctItemsOnly = /\b(three sectors|3 sectors|private,?\s*public|primary,?\s*secondary|both|two different|three different|four different)\b/i.test(question.text || "");
    const hasBusinessImpact = /\b(profit|sales|revenue|turnover|costs?|expenses?|reputation|image|customers?|consumers?|motivat|morale|productiv|efficien|quality|waste|errors?|mistakes?|loyalty|retention|absenteeism|market share|competit|cash flow|liquidity|survival|growth|demand|output|service|brand)\b/i.test(expandedAnswer);
    if (
      maxMarks >= 2 &&
      !isPureIdentifyCmd &&
      !isCalcCmd &&
      !primaryCmd.includes("compare") &&
      !primaryCmd.includes("distinguish") &&
      !requiresDistinctItemsOnly &&
      marks >= 1 &&
      marks < maxMarks &&
      validDevelopments >= 1 &&
      hasBusinessImpact
    ) {
      const devBonus = Math.min(maxMarks - marks, validDevelopments, Math.max(1, awardedPoints.length));
      if (devBonus > 0 && marks + devBonus <= maxMarksFromStructure) {
        marks += devBonus;
        awardedPoints.push(`SQA Development mark credited (×${devBonus}): clear cause → business impact development chain.`);
      }
    }

    // Enforce multi-mark point/development requirement: never award 3/3 for a single undeveloped point
    if (maxMarks >= 2 && !isCalcCmd && marks > maxMarksFromStructure) {
      marks = Math.max(0, maxMarksFromStructure);
      if (awardedPoints.length > marks) {
        awardedPoints.length = marks;
      }
      commandPassed = false;
      if (isPureIdentifyCmd) {
        depthAdvice = `Marks Check (${maxMarks} marks): You gave ${distinctPointsWritten} ${distinctPointsWritten === 1 ? "point" : "points"}. For a ${maxMarks}-mark Identify question, list ${maxMarks} separate points.`;
      } else {
        const needed = maxMarks - marks;
        depthAdvice = `Marks Check (${maxMarks} marks): A ${maxMarks}-mark SQA answer needs ${maxMarks} separate points OR clearly developed points (e.g. "which means that… leading to…"). Add ${needed} more distinct ${needed === 1 ? "point" : "points"} or develop your existing ${marks === 1 ? "point" : "points"} further for full marks.`;
      }
      commandAdvice = depthAdvice;
    } else if (maxMarks >= 2 && !isCalcCmd && !isPureIdentifyCmd && marks < maxMarks && maxMarksFromStructure < maxMarks && wordCount > 0) {
      const needed = maxMarks - maxMarksFromStructure;
      depthAdvice = `Marks Tip (${maxMarks} marks): To reach ${maxMarks}/${maxMarks}, aim for ${maxMarks} separate points or develop your points further using "which means that… leading to…" (${needed} more ${needed === 1 ? "point/development" : "points/developments"} needed).`;
    }

    if (marks > 0 && !commandPassed && (primaryCmd === "explain" || primaryCmd === "compare") && wordCount < 8) {
      marks = Math.max(0, marks - 1);
      if (awardedPoints.length > marks) awardedPoints.length = marks;
    }

    const percentage = Math.round((marks / maxMarks) * 100);
    const improvements = [];
    if (depthAdvice) {
      improvements.push(depthAdvice);
    } else if (!commandPassed && commandAdvice) {
      improvements.push(commandAdvice);
    }
    for (const mp of missingPoints.slice(0, Math.max(1, maxMarks - marks + 1))) {
      improvements.push(`Include: ${mp}`);
    }

    let feedback = "";
    if (marks === maxMarks) {
      feedback = `Full marks (${marks}/${maxMarks})! Your answer matches the SQA marking instructions with enough distinct/developed points and applies the '${primaryCmd.toUpperCase()}' command word effectively.`;
    } else if (marks > 0) {
      feedback = `You scored ${marks} out of ${maxMarks} (${percentage}%). ${commandAdvice} Review the missing marking points below to reach full marks.`;
    } else {
      feedback = `0 out of ${maxMarks} awarded. ${commandAdvice} Compare your response with the accepted SQA marking points and model answer below.`;
    }

    return {
      marks,
      maxMarks,
      marksAvailable: maxMarks,
      percentage,
      awardedPoints,
      improvements,
      commandPassed,
      commandAdvice,
      feedback,
      provisional: false,
      modelAnswer: question.solution || (accepted.map(p => `• ${p} (1)`).join("\n"))
    };
  }

  function loadLocalState() {
    const init = DATA.initialDb || {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && Array.isArray(parsed.classes)) {
          if (!Array.isArray(parsed.pupils) || !parsed.pupils.length) {
            parsed.pupils = init.pupils || [];
          }
          // Automatically upgrade any legacy synthetic placeholder homework or practice records
          const hasLegacyHw = (parsed.homeworkSubmissions || []).some(
            s => String(s.id || "").startsWith("hist-hw-") || String(s.answer || "").startsWith("Submitted homework answer")
          );
          if (hasLegacyHw || !(parsed.homeworkSubmissions || []).length) {
            const customHw = (parsed.homeworkSubmissions || []).filter(
              s => !String(s.id || "").startsWith("hist-hw-") && !String(s.answer || "").startsWith("Submitted homework answer")
            );
            parsed.homeworkSubmissions = [...(init.homeworkSubmissions || []), ...customHw];
          }

          const hasLegacyAtt = (parsed.attempts || []).some(
            a => String(a.id || "").startsWith("hist-att-") || String(a.answer || "").startsWith("Saved historical attempt")
          );
          if (hasLegacyAtt || !(parsed.attempts || []).length) {
            const customAtt = (parsed.attempts || []).filter(
              a => !String(a.id || "").startsWith("hist-att-") && !String(a.answer || "").startsWith("Saved historical attempt")
            );
            parsed.attempts = [...customAtt, ...(init.attempts || [])];
          }
          return parsed;
        }
      }
    } catch {}
    return {
      user: null,
      classes: init.classes || [
        { id: "cls-4gbm", name: "4GBM", code: "4GBM1", aliases: ["4GBM", "4GBM1"], createdBy: "Mrs Straub" },
        { id: "cls-4cbm", name: "4CBM", code: "4CBM3", aliases: ["4CBM", "4CBM3"], createdBy: "Mrs Straub" },
        { id: "cls-4fbm", name: "4FBM", code: "4FBM2", aliases: ["4FBM", "4FBM2"], createdBy: "Mrs Straub" },
        { id: "cls-4e", name: "4E", code: "ABCD", aliases: ["ABCD", "4E"], createdBy: "Mrs Straub" }
      ],
      teachers: init.teachers || [
        { id: "teacher-mrs-straub", name: "Mrs Straub", pin: "2026", isOwner: true, assignedClasses: ["ALL"] },
        { id: "teacher-lee-morgan", name: "Lee Morgan", pin: "4C2026", isOwner: false, assignedClasses: ["4CBM", "4CBM3"] },
        { id: "teacher-craig-stephenson", name: "Craig Stephenson", pin: "CS2026", isOwner: false, assignedClasses: ["ABCD"] },
        { id: "teacher-rebecca", name: "Rebecca", pin: "RB2026", isOwner: false, assignedClasses: [] }
      ],
      pupils: init.pupils || [],
      attempts: init.attempts || [],
      caseAttempts: init.caseAttempts || [],
      homeworkSubmissions: init.homeworkSubmissions || [],
      trackingRecords: init.trackingRecords || {},
      reviseTerms: [],
      masteredTerms: [],
      assignmentChecklist: {},
      streakData: { days: 1, lastDate: new Date().toISOString().slice(0, 10) },
      progressUpdatedAt: 0,
      cloudSyncUrl: "",
      customVideos: {},
      hubTextSize: "md",
      hubCreamMode: false,
      hubTint: "none",
      hubCustomTint: "#dbeafe",
      hubTintStrength: "medium",
      hubTextInk: "charcoal",
      hubDyslexiaFont: false,
      hubSpacing: "normal",
      hubReadingRuler: false,
      readSpeed: 0.96,
      pendingCloudQueue: [],
      hwDraftsByPupil: {},
      readTeacherMessageIds: [],
      notifiedTeacherMessageIds: [],
      notifPromptDismissed: false,
      weakQuizRecentIds: [],
      quizzerStats: { completed: 0, bestPct: 0, bestStreak: 0, totalAnswered: 0, lastDate: "" },
      dailyFlashcards: { date: "", count: 0 },
      hubDarkMode: false,
      calcMastery: {},
      calcSprintBest: 0,
      gapBusterSolved: []
    };
  }

  function saveLocalState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        user: state.user,
        classes: state.classes,
        teachers: state.teachers,
        pupils: state.pupils,
        attempts: state.attempts,
        caseAttempts: state.caseAttempts,
        homeworkSubmissions: state.homeworkSubmissions,
        trackingRecords: state.trackingRecords || {},
        reviseTerms: state.reviseTerms,
        masteredTerms: state.masteredTerms || [],
        assignmentChecklist: state.assignmentChecklist || {},
        streakData: state.streakData || { days: 1, lastDate: new Date().toISOString().slice(0, 10) },
        progressUpdatedAt: state.progressUpdatedAt || 0,
        cloudSyncUrl: state.cloudSyncUrl || "",
        customVideos: state.customVideos,
        rememberedPupil: state.rememberedPupil,
        hubTextSize: state.hubTextSize || "md",
        hubCreamMode: state.hubTint === "cream" || Boolean(state.hubCreamMode),
        hubTint: state.hubTint || (state.hubCreamMode ? "cream" : "none"),
        hubCustomTint: state.hubCustomTint || "#dbeafe",
        hubTintStrength: state.hubTintStrength || "medium",
        hubTextInk: state.hubTextInk || "charcoal",
        hubDyslexiaFont: Boolean(state.hubDyslexiaFont),
        hubSpacing: state.hubSpacing || "normal",
        hubReadingRuler: Boolean(state.hubReadingRuler),
        hubDarkMode: Boolean(state.hubDarkMode),
        readSpeed: Number(state.readSpeed) || 0.96,
        pendingCloudQueue: Array.isArray(state.pendingCloudQueue) ? state.pendingCloudQueue.slice(-100) : [],
        hwDraftsByPupil: state.hwDraftsByPupil || {},
        readTeacherMessageIds: Array.isArray(state.readTeacherMessageIds) ? state.readTeacherMessageIds.slice(-200) : [],
        notifiedTeacherMessageIds: Array.isArray(state.notifiedTeacherMessageIds) ? state.notifiedTeacherMessageIds.slice(-200) : [],
        notifPromptDismissed: Boolean(state.notifPromptDismissed),
        weakQuizRecentIds: Array.isArray(state.weakQuizRecentIds) ? state.weakQuizRecentIds.slice(-40) : [],
        quizzerStats: state.quizzerStats || { completed: 0, bestPct: 0, bestStreak: 0, totalAnswered: 0, lastDate: "" },
        dailyFlashcards: state.dailyFlashcards || { date: "", count: 0 },
        calcMastery: state.calcMastery || {},
        calcSprintBest: Number(state.calcSprintBest) || 0,
        gapBusterSolved: Array.isArray(state.gapBusterSolved) ? state.gapBusterSolved : []
      }));
    } catch {}
  }

  let deferredInstallPrompt = null;
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    deferredInstallPrompt = e;
  });

  const saved = loadLocalState();

  const isStandaloneApp = Boolean(
    window.navigator?.standalone || window.matchMedia?.("(display-mode: standalone)")?.matches
  );

  const isTeacherUrl = new URLSearchParams(window.location.search).has("teacher");

  // Clear any legacy cached teacher login (e.g. Mrs Martin) that did not unlock with the Teacher PIN
  if (saved.user?.role === "admin") {
    if (!saved.user.pinVerified) {
      saved.user = null;
    } else if (saved.user.name?.includes("Martin")) {
      saved.user.name = "Mrs Straub (Business Teacher)";
    }
  }

  function isTeacherUser(u) {
    return Boolean(
      u?.role === "admin" ||
      u?.role === "teacher" ||
      u?.teacher ||
      u?.classCode === "TEACHER"
    );
  }

  const hasVerifiedTeacherSession = Boolean(saved.user && isTeacherUser(saved.user) && saved.user.pinVerified);
  const initialUser = isTeacherUrl ? (hasVerifiedTeacherSession ? saved.user : null) : (saved.user || null);

  const state = {
    user: initialUser,
    rememberedPupil: saved.rememberedPupil || (saved.user && !isTeacherUser(saved.user) ? saved.user : null),
    showPhoneAppModal: !isStandaloneApp,
    loginName: "",
    loginCode: "",
    inviteClassLabel: "",
    loginError: "",
    showTeacherLogin: isTeacherUrl && !hasVerifiedTeacherSession,
    teacherNameInput: "Mrs Straub (Business Teacher)",
    teacherPinInput: "",
    teacherPinError: "",
    teacherUnlocked: isTeacherUser(initialUser),
    activeTab: isTeacherUser(initialUser) ? "teacher" : "dashboard",
    // Global Pupil Reading & Accessibility Controls
    hubTextSize: saved.hubTextSize || "md",
    hubCreamMode: Boolean(saved.hubCreamMode),
    hubTint: saved.hubTint || (saved.hubCreamMode ? "cream" : "none"),
    hubCustomTint: saved.hubCustomTint || "#dbeafe",
    hubTintStrength: saved.hubTintStrength || "medium",
    hubTextInk: saved.hubTextInk || "charcoal",
    hubDyslexiaFont: Boolean(saved.hubDyslexiaFont),
    hubSpacing: saved.hubSpacing || "normal",
    hubReadingRuler: Boolean(saved.hubReadingRuler),
    hubDarkMode: Boolean(saved.hubDarkMode),
    revLabSubTab: "finance",
    calcMastery: (saved.calcMastery && typeof saved.calcMastery === "object") ? saved.calcMastery : {},
    calcSprintBest: Number(saved.calcSprintBest) || 0,
    gapBusterSolved: Array.isArray(saved.gapBusterSolved) ? saved.gapBusterSolved : [],
    worksheetModal: null,
    readSpeed: Number(saved.readSpeed) || 0.96,
    showA11yBar: false,
    // Offline & Auto-Retry Sync Queue
    isOnline: typeof navigator !== "undefined" ? navigator.onLine !== false : true,
    pendingCloudQueue: Array.isArray(saved.pendingCloudQueue) ? saved.pendingCloudQueue : [],
    syncStatusToast: "",
    // Timed SQA Mini-Exam Sprint & Targeted Weakest-5 Quiz state
    examQuestions: [],
    examAnswers: {},
    examResults: null,
    examSecondsLeft: 900,
    examTimerId: null,
    examRunning: false,
    weakQuizMode: false,
    weakQuizFocus: "",
    weakQuizRecentIds: Array.isArray(saved.weakQuizRecentIds) ? saved.weakQuizRecentIds.slice(-40) : [],
    weakQuizSetNumber: 0,
    // Grade Booster & Multiple Choice Quizzer state
    boosterSubTab: "banned",
    boosterFlippedCards: {},
    boosterOpenRules: { "cmd-identify": true },
    boosterFixAnswers: {},
    quizzerTopic: "ALL",
    quizzerLength: 10,
    quizzerTimedMode: false,
    quizzerSecondsLeft: 0,
    quizzerTimerId: null,
    quizzerQuestions: [],
    quizzerIndex: 0,
    quizzerSelected: null,
    quizzerScore: 0,
    quizzerStreak: 0,
    quizzerBestStreak: 0,
    quizzerHistory: [],
    quizzerDone: false,
    quizzerRecentIds: [],
    quizzerStats: (saved.quizzerStats && typeof saved.quizzerStats === "object")
      ? { completed: 0, bestPct: 0, bestStreak: 0, totalAnswered: 0, lastDate: "", ...saved.quizzerStats }
      : { completed: 0, bestPct: 0, bestStreak: 0, totalAnswered: 0, lastDate: "" },
    dailyFlashcards: (saved.dailyFlashcards && typeof saved.dailyFlashcards === "object")
      ? saved.dailyFlashcards
      : { date: "", count: 0 },
    cloudPupilQuizzer: {},
    parentsReportPupilId: null,
    speakingText: "",
 // 'dashboard' | 'drills' | 'lessons' | 'practice' | 'cases' | 'homework' | 'progress' | 'teacher'

    // Command Word Drills state
    drillCategory: "identify", // 'identify' | 'describe' | 'explain' | 'compare' | 'justify' | 'multicommand'
    drillTopic: "All topics",
    drillLevel: "All levels",
    drillIndex: 0,
    drillAnswer: "",
    drillResult: null,
    drillShowHint: false,
    drillShowSolution: false,
    drillShowBlueprint: false,
    drillShowVideo: false,
    drillEmptyError: "",

    // Lessons & Flashcards state
    lessonTopic: "Understanding Business",
    lessonTitle: "Role of business in society",
    flashcardIdx: 0,
    flashcardFlipped: false,
    reviseTerms: saved.reviseTerms || [],
    lessonTaskAnswers: {},
    lessonTaskRevealed: {},
    customVideoUrlInput: "",

    // Practice state
    practiceTopic: "Understanding Business",
    practiceSubtopic: "All subtopics",
    practiceLevel: "B",
    practiceYear: "All years",
    practiceIdx: 0,
    practiceAnswer: "",
    practiceResult: null,
    practiceHint: false,
    practiceSolution: false,
    practiceEmptyError: "",

    // Case studies state
    activeCaseId: DATA.caseStudies[0]?.id || "cs-caledonia",
    caseAnswers: {},
    caseResults: {},
    caseEmptyErrors: {},

    // Homework state
    activeHwMonth: DATA.homeworkMonths[0] || "October 2026",
    hwAnswers: {},
    hwDraftsByPupil: saved.hwDraftsByPupil && typeof saved.hwDraftsByPupil === "object" ? saved.hwDraftsByPupil : {},
    hwResults: {},
    hwEmptyErrors: {},

    // Teacher Dashboard state
    newClassName: "",
    newClassCode: "",
    teacherClassFilter: "ALL",
    teacherSubTab: "overview",
    teacherStatusFilter: "all",
    teacherLastListTab: "overview",
    importCsvText: "",
    importStatusMsg: "",
    selectedPupilInspect: null,
    inspectSection: "all",
    inspectScoreFilter: "all",
    inspectTextSize: "md",
    inspectHighContrast: false,
    inspectShowFeedback: true,
    hwMatrixMonth: DATA.homeworkMonths[0] || "",

    // Synced DB collections
    classes: saved.classes,
    teachers: (() => {
      const defaults = [
        { id: "teacher-mrs-straub", name: "Mrs Straub", pin: "2026", isOwner: true, assignedClasses: ["ALL"] },
        { id: "teacher-lee-morgan", name: "Lee Morgan", pin: "4C2026", isOwner: false, assignedClasses: ["4CBM", "4CBM3"] },
        { id: "teacher-craig-stephenson", name: "Craig Stephenson", pin: "CS2026", isOwner: false, assignedClasses: ["ABCD"] },
        { id: "teacher-rebecca", name: "Rebecca", pin: "RB2026", isOwner: false, assignedClasses: [] }
      ];
      const map = new Map();
      defaults.forEach(t => map.set(t.id, t));
      (saved.teachers || []).forEach(t => { if (t && t.id) map.set(t.id, t); });
      return Array.from(map.values());
    })(),
    pupils: saved.pupils,
    attempts: saved.attempts,
    caseAttempts: saved.caseAttempts,
    homeworkSubmissions: saved.homeworkSubmissions,
    trackingRecords: saved.trackingRecords || {},
    trackingClassFilter: 'All',
    customVideos: saved.customVideos || {},
    // Flashcards state
    flashcardTopic: "All",
    flashcardIndex: 0,
    flashcardFlipped: false,
    masteredTerms: saved.masteredTerms || [],
    // N5 Assignment Helper checklist
    assignmentChecklist: saved.assignmentChecklist || {},
    // Daily Revision Streak
    streakData: saved.streakData || { days: 1, lastDate: new Date().toISOString().slice(0, 10) },
    progressUpdatedAt: saved.progressUpdatedAt || 0,
    // Full 70-Mark Timed SQA Mock Exam
    mockPaper: null,
    mockAnswers: {},
    mockResults: null,
    mockSecondsLeft: 5400,
    mockTimerId: null,
    // Optional Firebase/Cloud Sync URL
    cloudSyncUrl: saved.cloudSyncUrl || "",
    // Teacher-to-pupil comments, notifications & read receipts
    readTeacherMessageIds: Array.isArray(saved.readTeacherMessageIds) ? saved.readTeacherMessageIds : [],
    notifiedTeacherMessageIds: Array.isArray(saved.notifiedTeacherMessageIds) ? saved.notifiedTeacherMessageIds : [],
    notifPromptDismissed: Boolean(saved.notifPromptDismissed),
    activePopupNotifMsg: null,
    notifStatusNote: "",
    teacherMsgDraft: "",
    teacherMsgCategory: "praise",
    teacherMsgTemplateIdx: 0,
    teacherMsgForPupilId: "",
    teacherMsgAutoFilled: true,
    teacherMsgSentToast: "",
    cloudPupilReadMsgs: {}
  };

  function matchTeacherAccount(rawName, rawPin) {
    const name = (rawName || "").trim();
    const pin = (rawPin || "").trim().toUpperCase();
    if (!pin) return null;
    const ownerPins = ["2026", "STRAUB", "HBM", "HIGHERBM", "N5BM", "TEACHER2026"];
    const nameLower = name.toLowerCase();
    // Check Mrs Straub (owner) master PINs
    if (ownerPins.includes(pin) && (!name || nameLower.includes("straub") || nameLower.includes("stefanie") || nameLower === "teacher")) {
      const ownerRec = (state.teachers || []).find(t => t.isOwner) || {
        id: "teacher-mrs-straub", name: "Mrs Straub", pin: "2026", isOwner: true, assignedClasses: ["ALL"]
      };
      return {
        userId: ownerRec.id,
        name: name || ownerRec.name || "Mrs Straub (Business Teacher)",
        role: "admin",
        teacher: true,
        owner: true,
        pinVerified: true,
        assignedClasses: ["ALL"],
        classCode: "TEACHER",
        className: "Business Teacher"
      };
    }
    // Check custom teacher accounts created by Mrs Straub
    const matched = (state.teachers || []).find(t => {
      const pinMatch = String(t.pin || "").trim().toUpperCase() === pin;
      if (!pinMatch) return false;
      if (!name) return true;
      const tNameLower = String(t.name || "").trim().toLowerCase();
      const inputLower = name.toLowerCase();
      return tNameLower === inputLower || tNameLower.includes(inputLower) || inputLower.includes(tNameLower);
    });
    if (matched) {
      return {
        userId: matched.id,
        name: matched.name,
        role: matched.isOwner ? "admin" : "teacher",
        teacher: true,
        owner: Boolean(matched.isOwner),
        pinVerified: true,
        assignedClasses: Array.isArray(matched.assignedClasses) ? matched.assignedClasses : [],
        classCode: "TEACHER",
        className: matched.isOwner ? "Business Teacher" : "Teacher"
      };
    }
    return null;
  }

  function getVisibleClassesForTeacher() {
    const assigned = state.user?.assignedClasses;
    if (!assigned || assigned.includes("ALL") || state.user?.owner) {
      return state.classes;
    }
    const allowedSet = new Set(assigned.map(c => String(c).toUpperCase()));
    return state.classes.filter(c => allowedSet.has(String(c.code || "").toUpperCase()) || allowedSet.has(String(c.name || "").toUpperCase()));
  }

  const CORE_CLASS_CODES = new Set(["4GBM", "4GBM1", "4FBM", "4FBM2", "4CBM", "4CBM3", "ABCD"]);
  const BUILTIN_CLASS_ALIASES = {
    "4GBM": ["4GBM", "4GBM1"],
    "4GBM1": ["4GBM", "4GBM1"],
    "4FBM": ["4FBM", "4FBM2"],
    "4FBM2": ["4FBM", "4FBM2"],
    "4CBM": ["4CBM", "4CBM3"],
    "4CBM3": ["4CBM", "4CBM3"],
    "ABCD": ["ABCD", "4E"],
    "4E": ["ABCD", "4E"]
  };

  function findValidClassByCode(rawCode) {
    const norm = String(rawCode || "").trim().toUpperCase().replace(/\s+/g, "");
    if (!norm) return null;
    const allowedSet = new Set(BUILTIN_CLASS_ALIASES[norm] || [norm]);
    return (state.classes || []).find(c => {
      const cCode = String(c.code || "").trim().toUpperCase().replace(/\s+/g, "");
      const cName = String(c.name || "").trim().toUpperCase().replace(/\s+/g, "");
      if (allowedSet.has(cCode) || allowedSet.has(cName)) return true;
      if (Array.isArray(c.aliases) && c.aliases.some(a => allowedSet.has(String(a || "").trim().toUpperCase().replace(/\s+/g, "")))) {
        return true;
      }
      return false;
    }) || null;
  }

  function getCurrentTeacherDisplayName() {
    return String(state.user?.name || "Teacher")
      .replace(/\s*\(Business Teacher\)\s*$/i, "")
      .trim() || "Teacher";
  }

  function getClassAddedByLabel(c) {
    if (c && c.createdBy) {
      return String(c.createdBy).replace(/\s*\(Business Teacher\)\s*$/i, "").trim() || "Teacher";
    }
    const code = String(c?.code || "").trim().toUpperCase();
    if (CORE_CLASS_CODES.has(code)) return "Mrs Straub";
    return "Unknown";
  }

  // Live Firebase Realtime Database Cloud Sync (verified endpoint)
  const FIREBASE_CANDIDATES = [
    "https://n5-business-hub-default-rtdb.firebaseio.com",
    "https://n5-business-hub-default-rtdb.europe-west1.firebasedatabase.app"
  ];
  let resolvedCloudBase = "https://n5-business-hub-default-rtdb.firebaseio.com";

  async function fetchWithTimeout(url, opts = {}, ms = 8000) {
    if (typeof AbortController === "undefined") return fetch(url, opts);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      return await fetch(url, { ...opts, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  // Collections used by N5 Business Hub (fetched individually so root /.read & /.write stay false)
  const CLOUD_COLLECTIONS = [
    "classes",
    "teachers",
    "pupils",
    "pupilProgress",
    "attempts",
    "caseAttempts",
    "homeworkSubmissions",
    "trackingRecords",
    "customVideos"
  ];

  async function getCloudBaseUrl() {
    if (resolvedCloudBase) return resolvedCloudBase;
    for (const base of FIREBASE_CANDIDATES) {
      try {
        const r = await fetchWithTimeout(base + "/classes.json?shallow=true", { cache: "no-store" }, 5000);
        if (r.ok) {
          resolvedCloudBase = base;
          state.cloudSyncUrl = base;
          state.cloudSyncError = "";
          saveLocalState();
          return base;
        } else if (r.status === 401 || r.status === 403) {
          state.cloudSyncError = "Firebase Locked (401) — open Firebase → Realtime Database → Rules and publish the scoped rules from database.rules.json";
        }
      } catch {}
    }
    return "";
  }

  function safeFirebaseKey(str) {
    return String(str || "id").replace(/[.#$\[\]\/\s]+/g, "_").slice(0, 80);
  }

  let syncToastTimer = null;

  function getCloudStatusState() {
    const online = typeof navigator !== "undefined" ? navigator.onLine !== false : state.isOnline !== false;
    state.isOnline = online;
    const pendingCount = Array.isArray(state.pendingCloudQueue) ? state.pendingCloudQueue.length : 0;
    if (!online) {
      return {
        cls: "cloud-status-pill is-offline",
        text: pendingCount > 0 ? `📡 Offline · ${pendingCount} saved locally` : "📡 Offline · Saving locally"
      };
    }
    if (pendingCount > 0) {
      return {
        cls: "cloud-status-pill is-pending",
        text: `🔄 Syncing ${pendingCount} pending…`
      };
    }
    if (state.syncStatusToast) {
      return {
        cls: "cloud-status-pill is-synced",
        text: state.syncStatusToast
      };
    }
    return { cls: "cloud-status-pill is-hidden", text: "" };
  }

  function updateCloudStatusPillInPlace() {
    try {
      const pill = typeof document !== "undefined" ? document.getElementById("cloud-status-pill") : null;
      if (!pill) return;
      const info = getCloudStatusState();
      pill.className = info.cls;
      pill.textContent = info.text;
    } catch {}
  }

  function showCloudSyncToast(msg, durationMs = 3200) {
    state.syncStatusToast = msg;
    updateCloudStatusPillInPlace();
    if (syncToastTimer) clearTimeout(syncToastTimer);
    syncToastTimer = setTimeout(() => {
      state.syncStatusToast = "";
      updateCloudStatusPillInPlace();
    }, durationMs);
  }

  function enqueuePendingCloudPut(path, value) {
    if (!path) return;
    const list = Array.isArray(state.pendingCloudQueue) ? state.pendingCloudQueue.filter(i => i && i.path !== path) : [];
    list.push({ path, value, ts: Date.now() });
    state.pendingCloudQueue = list.slice(-100);
    saveLocalState();
    updateCloudStatusPillInPlace();
  }

  function removePendingCloudPut(path) {
    if (!Array.isArray(state.pendingCloudQueue) || !state.pendingCloudQueue.length) return;
    const next = state.pendingCloudQueue.filter(i => i && i.path !== path);
    if (next.length !== state.pendingCloudQueue.length) {
      state.pendingCloudQueue = next;
      saveLocalState();
      updateCloudStatusPillInPlace();
    }
  }

  const inFlightCloudPuts = new Set();

  async function cloudPut(path, value, opts = {}) {
    const online = typeof navigator !== "undefined" ? navigator.onLine !== false : state.isOnline !== false;
    state.isOnline = online;
    if (!online) {
      if (!opts.fromQueue) enqueuePendingCloudPut(path, value);
      return false;
    }
    const p = (async () => {
      try {
        const base = await getCloudBaseUrl();
        if (!base) {
          if (!opts.fromQueue) enqueuePendingCloudPut(path, value);
          return false;
        }
        const r = await fetchWithTimeout(`${base}/${path}.json`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(value)
        }, 8000);
        if (r.ok) {
          removePendingCloudPut(path);
          return true;
        }
        if (!opts.fromQueue) enqueuePendingCloudPut(path, value);
        return false;
      } catch {
        if (!opts.fromQueue) enqueuePendingCloudPut(path, value);
        return false;
      }
    })();
    inFlightCloudPuts.add(p);
    p.finally(() => inFlightCloudPuts.delete(p));
    return p;
  }

  async function waitForPendingCloudSaves(maxMs = 2500) {
    try {
      const work = (async () => {
        if (inFlightCloudPuts.size > 0) {
          await Promise.allSettled(Array.from(inFlightCloudPuts));
        }
        await flushPendingCloudQueue();
      })();
      await Promise.race([work, new Promise(res => setTimeout(res, maxMs))]);
    } catch {}
  }

  let flushingQueuePromise = null;
  async function flushPendingCloudQueue() {
    if (flushingQueuePromise) return flushingQueuePromise;
    const online = typeof navigator !== "undefined" ? navigator.onLine !== false : state.isOnline !== false;
    state.isOnline = online;
    if (!online || !Array.isArray(state.pendingCloudQueue) || !state.pendingCloudQueue.length) return 0;
    flushingQueuePromise = (async () => {
      let flushed = 0;
      const snapshot = [...state.pendingCloudQueue];
      for (const item of snapshot) {
        if (!item || !item.path) continue;
        const ok = await cloudPut(item.path, item.value, { fromQueue: true });
        if (ok) flushed++;
        else break;
      }
      if (flushed > 0 && state.pendingCloudQueue.length === 0) {
        showCloudSyncToast(`✓ Synced ${flushed} offline ${flushed === 1 ? "item" : "items"}`);
      } else {
        updateCloudStatusPillInPlace();
      }
      return flushed;
    })();
    try {
      return await flushingQueuePromise;
    } finally {
      flushingQueuePromise = null;
    }
  }

  async function cloudDelete(path) {
    try {
      const base = await getCloudBaseUrl();
      if (!base) return;
      await fetch(`${base}/${path}.json`, { method: "DELETE" });
    } catch {}
  }

  function mergeById(localArr, cloudObj, idKey = "id") {
    const map = new Map();
    (localArr || []).forEach(item => {
      if (item && item[idKey]) map.set(String(item[idKey]).toLowerCase(), item);
    });
    if (cloudObj && typeof cloudObj === "object") {
      Object.values(cloudObj).forEach(item => {
        if (item && item[idKey]) map.set(String(item[idKey]).toLowerCase(), item);
      });
    }
    return Array.from(map.values());
  }

  const EXCLUDED_PUPIL_NAMES = new Set(["lee morgan", "mr m", "craig stephenson", "mrs straub", "rebecca"]);

  const BLOCKED_CELEBRITY_FULL_NAMES = new Set([
    // Footballers & athletes
    "cristiano ronaldo", "cristaino ronaldo", "christiano ronaldo", "lionel messi", "leo messi",
    "kylian mbappe", "neymar jr", "neymar junior", "erling haaland", "jude bellingham",
    "mohamed salah", "mo salah", "harry kane", "bukayo saka", "cole palmer", "lamine yamal",
    "marcus rashford", "wayne rooney", "david beckham", "zlatan ibrahimovic", "virgil van dijk",
    "kevin de bruyne", "vinicius junior", "vinicius jr", "robert lewandowski", "karim benzema",
    "diego maradona", "scott mctominay", "andy robertson", "john mcginn", "kieran tierney",
    "lebron james", "michael jordan", "kobe bryant", "stephen curry", "usain bolt",
    "conor mcgregor", "tyson fury", "anthony joshua", "lewis hamilton", "max verstappen",
    "lando norris", "tiger woods", "serena williams", "roger federer", "novak djokovic",
    "rafael nadal", "andy murray", "simone biles", "tom brady",
    // Musicians, pop stars & rappers
    "taylor swift", "beyonce knowles", "ariana grande", "billie eilish", "olivia rodrigo",
    "sabrina carpenter", "dua lipa", "ed sheeran", "harry styles", "justin bieber",
    "selena gomez", "kanye west", "travis scott", "kendrick lamar", "marshall mathers",
    "snoop dogg", "ice spice", "nicki minaj", "cardi b", "doja cat", "lady gaga", "katy perry",
    "bruno mars", "the weeknd", "post malone", "bad bunny", "michael jackson", "elvis presley",
    "lewis capaldi", "calvin harris", "gerry cinnamon", "paolo nutini", "adele adkins",
    "rihanna fenty", "shawn mendes", "charli xcx", "chappell roan", "central cee",
    "playboi carti", "lil wayne", "tupac shakur", "miley cyrus", "lizzo", "sam smith",
    "elton john", "paul mccartney", "john lennon", "freddie mercury", "kurt cobain",
    // YouTubers, streamers & influencers
    "mr beast", "jimmy donaldson", "kai cenat", "logan paul", "jake paul", "jj olatunji",
    "felix kjellberg", "andrew tate", "tristan tate", "kim kardashian", "kylie jenner",
    "kendall jenner", "khloe kardashian", "kourtney kardashian", "charli damelio", "addison rae",
    "bella poarch", "duke dennis", "adin ross", "niko omilana", "beta squad", "darren watkins",
    // Actors, TV & public figures
    "dwayne johnson", "the rock", "john cena", "tom holland", "timothee chalamet",
    "leonardo dicaprio", "brad pitt", "johnny depp", "tom cruise", "will smith",
    "ryan reynolds", "ryan gosling", "margot robbie", "emma watson", "daniel radcliffe",
    "scarlett johansson", "robert downey", "chris hemsworth", "chris evans", "chris pratt",
    "keanu reeves", "morgan freeman", "samuel jackson", "jack black", "adam sandler",
    "jim carrey", "kevin hart", "jenna ortega", "millie bobby brown", "pedro pascal",
    "cillian murphy", "florence pugh", "sydney sweeney", "jacob elordi", "gordon ramsay",
    "simon cowell", "david attenborough", "mr bean", "rowan atkinson", "angelina jolie",
    "jennifer aniston", "jennifer lopez", "robert pattinson", "zendaya coleman",
    // Politicians & billionaires
    "donald trump", "joe biden", "barack obama", "elon musk", "jeff bezos", "mark zuckerberg",
    "bill gates", "keir starmer", "boris johnson", "rishi sunak", "nicola sturgeon",
    "john swinney", "king charles", "prince william", "prince harry", "queen elizabeth",
    "vladimir putin", "kim jong", "oprah winfrey", "greta thunberg", "nigel farage",
    // Fictional characters & prank/meme names
    "harry potter", "hermione granger", "ron weasley", "darth vader", "luke skywalker",
    "spider man", "peter parker", "bruce wayne", "clark kent", "iron man", "tony stark",
    "homer simpson", "bart simpson", "peter griffin", "stewie griffin", "patrick star",
    "mickey mouse", "donald duck", "super mario", "walter white", "jesse pinkman",
    "saul goodman", "thomas shelby", "patrick bateman", "john wick", "james bond",
    "sherlock holmes", "santa claus", "father christmas", "easter bunny", "tooth fairy",
    "skibidi toilet", "sigma male", "john pork", "p diddy", "sean combs", "jeffrey epstein",
    "ben dover", "mike oxlong", "hugh jass", "seymour butts", "anita bath", "joe mama",
    "deez nuts", "test pupil", "test user", "fake name", "your mum", "your mom", "ur mum", "ur mom"
  ]);

  // Unique unmistakable celebrity/fictional/meme words (catches misspellings like "cristaino ronaldo")
  const BLOCKED_CELEBRITY_TOKENS = new Set([
    "ronaldo", "ronaldinho", "cristiano", "cristaino", "christiano", "messi", "mbappe", "neymar",
    "haaland", "bellingham", "ibrahimovic", "maradona", "lewandowski", "benzema", "beyonce",
    "rihanna", "eminem", "kanye", "zendaya", "bieber", "kardashian", "mrbeast", "ishowspeed",
    "kaicenat", "pewdiepie", "caseoh", "jynxzi", "spongebob", "spiderman", "batman", "superman",
    "voldemort", "shrek", "skibidi", "rizzler", "gyatt", "diddy", "epstein", "trump", "putin",
    "oprah", "stormzy", "shakira", "madonna", "snoop", "tupac", "chalamet", "dicaprio",
    "schwarzenegger", "stallone", "pikachu", "vader", "goku", "naruto", "ligma"
  ]);

  function normalizeNameForCheck(rawName) {
    return String(rawName || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function isWithinOneEdit(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, edits = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) {
        i++; j++;
      } else {
        edits++;
        if (edits > 1) return false;
        if (a.length > b.length) i++;
        else if (b.length > a.length) j++;
        else { i++; j++; }
      }
    }
    if (i < a.length || j < b.length) edits++;
    return edits <= 1;
  }

  const FUZZY_CELEBRITY_TOKENS = ["ronaldo", "cristiano", "messi", "mbappe", "neymar", "haaland", "beyonce", "kardashian", "mrbeast", "ishowspeed", "spongebob", "skibidi"];

  function isBlockedCelebrityOrFakeName(rawName) {
    const norm = normalizeNameForCheck(rawName);
    if (!norm) return false;
    const collapsed = norm.replace(/\s+/g, "");
    if (BLOCKED_CELEBRITY_FULL_NAMES.has(norm) || BLOCKED_CELEBRITY_TOKENS.has(collapsed)) return true;
    const words = norm.split(" ").filter(Boolean);
    if (words.some(w => BLOCKED_CELEBRITY_TOKENS.has(w))) return true;
    // Catch 1-letter typos on the most common celebrity/meme names (e.g. "cristaino", "ronlado", "mesii")
    if (words.some(w => w.length >= 5 && FUZZY_CELEBRITY_TOKENS.some(t => isWithinOneEdit(w, t)))) return true;
    return false;
  }

  function isExcludedPupil(p) {
    const n = String(p?.name || "").trim().toLowerCase();
    return EXCLUDED_PUPIL_NAMES.has(n) || isBlockedCelebrityOrFakeName(p?.name);
  }
  function cleanPupilList(arr) {
    const kept = [];
    (arr || []).forEach(p => {
      if (isExcludedPupil(p)) {
        if (p?.userId) cloudDelete("pupils/" + safeFirebaseKey(p.userId));
      } else {
        kept.push(p);
      }
    });
    return kept;
  }

  function getRecordDayKey(raw) {
    const s = String(raw || "").trim();
    if (!s) return "unknown";
    const iso = s.match(/^(\d{4}-\d{2}-\d{2})/);
    if (iso) return iso[1];
    const uk = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (uk) return `${uk[3]}-${uk[2].padStart(2, "0")}-${uk[1].padStart(2, "0")}`;
    const d = new Date(s);
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
    return "unknown";
  }

  function getRecordTimestamp(rec) {
    const raw = rec?.createdAt || rec?.submittedAt || "";
    const t = new Date(raw).getTime();
    return Number.isFinite(t) ? t : 0;
  }

  function isBetterSavedRecord(cand, cur) {
    if (!cur) return true;
    const cOvr = Boolean(cand?.teacherOverridden);
    const kOvr = Boolean(cur?.teacherOverridden);
    if (cOvr !== kOvr) return cOvr;
    const cCom = Boolean(String(cand?.teacherComment || "").trim());
    const kCom = Boolean(String(cur?.teacherComment || "").trim());
    if (cCom !== kCom) return cCom;
    const cMarks = Number(cand?.marks) || 0;
    const kMarks = Number(cur?.marks) || 0;
    if (cMarks !== kMarks) return cMarks > kMarks;
    const cPct = Number(cand?.percentage) || 0;
    const kPct = Number(cur?.percentage) || 0;
    if (cPct !== kPct) return cPct > kPct;
    const cLen = String(cand?.answer || "").trim().length;
    const kLen = String(cur?.answer || "").trim().length;
    if (cLen !== kLen) return cLen > kLen;
    return getRecordTimestamp(cand) >= getRecordTimestamp(cur);
  }

  function deduplicateAttempts(list) {
    const droppedIds = [];
    const dropIfSafe = rec => {
      if (rec && rec.id && !rec.teacherOverridden) droppedIds.push(rec.id);
    };
    const byDay = new Map();
    (list || []).forEach(a => {
      if (!a || typeof a !== "object") return;
      const pKey = normalizeNameForCheck(a.userName) || String(a.userId || "").trim().toLowerCase();
      const qKey = String(a.questionId || `${a.topic || ""}|${a.subtopic || ""}`).trim().toLowerCase();
      const mKey = String(a.mode || "practice").trim().toLowerCase();
      const dKey = getRecordDayKey(a.createdAt);
      if (!pKey || !qKey) {
        byDay.set(`raw||${a.id || Math.random()}`, a);
        return;
      }
      const key = `${pKey}||${mKey}||${qKey}||${dKey}`;
      const existing = byDay.get(key);
      if (!existing) {
        byDay.set(key, a);
      } else if (isBetterSavedRecord(a, existing)) {
        dropIfSafe(existing);
        byDay.set(key, a);
      } else {
        dropIfSafe(a);
      }
    });

    const byAns = new Map();
    byDay.forEach(a => {
      const pKey = normalizeNameForCheck(a.userName) || String(a.userId || "").trim().toLowerCase();
      const qKey = String(a.questionId || "").trim().toLowerCase();
      const ansKey = normalizeNameForCheck(a.answer);
      if (!pKey || !qKey || !ansKey) {
        byAns.set(`keep||${a.id || Math.random()}`, a);
        return;
      }
      const key = `${pKey}||${qKey}||ans:${ansKey}`;
      const existing = byAns.get(key);
      if (!existing) {
        byAns.set(key, a);
      } else if (isBetterSavedRecord(a, existing)) {
        dropIfSafe(existing);
        byAns.set(key, a);
      } else {
        dropIfSafe(a);
      }
    });

    const kept = Array.from(byAns.values()).sort((a, b) => getRecordTimestamp(b) - getRecordTimestamp(a));
    return { kept, droppedIds };
  }

  function deduplicateCaseAttempts(list) {
    const byDay = new Map();
    (list || []).forEach(c => {
      if (!c || typeof c !== "object") return;
      const pKey = normalizeNameForCheck(c.userName) || String(c.userId || "").trim().toLowerCase();
      const qKey = `${String(c.caseId || "").trim().toLowerCase()}||${c.questionIndex ?? 0}`;
      const dKey = getRecordDayKey(c.createdAt);
      if (!pKey || !c.caseId) {
        byDay.set(`raw||${c.id || Math.random()}`, c);
        return;
      }
      const key = `${pKey}||${qKey}||${dKey}`;
      const existing = byDay.get(key);
      if (!existing || isBetterSavedRecord(c, existing)) byDay.set(key, c);
    });
    const byAns = new Map();
    byDay.forEach(c => {
      const pKey = normalizeNameForCheck(c.userName) || String(c.userId || "").trim().toLowerCase();
      const qKey = `${String(c.caseId || "").trim().toLowerCase()}||${c.questionIndex ?? 0}`;
      const ansKey = normalizeNameForCheck(c.answer);
      if (!pKey || !c.caseId || !ansKey) {
        byAns.set(`keep||${c.id || Math.random()}`, c);
        return;
      }
      const key = `${pKey}||${qKey}||ans:${ansKey}`;
      const existing = byAns.get(key);
      if (!existing || isBetterSavedRecord(c, existing)) byAns.set(key, c);
    });
    return Array.from(byAns.values()).sort((a, b) => getRecordTimestamp(b) - getRecordTimestamp(a));
  }

  function deduplicateHomeworkSubmissions(list) {
    const byQ = new Map();
    (list || []).forEach(h => {
      if (!h || typeof h !== "object") return;
      const pKey = normalizeNameForCheck(h.userName) || String(h.userId || "").trim().toLowerCase();
      const qKey = String(h.questionId || "").trim().toLowerCase();
      if (!pKey || !qKey) {
        byQ.set(`raw||${h.id || Math.random()}`, h);
        return;
      }
      const key = `${pKey}||${qKey}`;
      const existing = byQ.get(key);
      if (!existing || isBetterSavedRecord(h, existing)) byQ.set(key, h);
    });
    return Array.from(byQ.values());
  }

  const prunedCloudAttemptIds = new Set();
  function pruneDuplicateCloudAttempts(droppedIds) {
    if (!state.user || !isTeacherUser(state.user)) return;
    if (!Array.isArray(droppedIds) || !droppedIds.length) return;
    const batch = [];
    for (const id of droppedIds) {
      if (!id || prunedCloudAttemptIds.has(id)) continue;
      prunedCloudAttemptIds.add(id);
      batch.push(id);
      if (batch.length >= 50) break;
    }
    batch.forEach(id => cloudDelete("attempts/" + safeFirebaseKey(id)));
  }

  let uniqueIdSeq = 0;
  function makeUniqueId(prefix) {
    uniqueIdSeq = (uniqueIdSeq + 1) % 10000;
    return `${prefix}-${Date.now()}-${uniqueIdSeq}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function touchDailyStreak() {
    const today = new Date().toISOString().slice(0, 10);
    const cur = state.streakData || { days: 1, lastDate: today };
    if (cur.lastDate === today) {
      if (!cur.days || cur.days < 1) state.streakData = { days: 1, lastDate: today };
      return;
    }
    const prevDate = cur.lastDate ? new Date(cur.lastDate + "T00:00:00Z") : null;
    const todayDate = new Date(today + "T00:00:00Z");
    const diffDays = prevDate && !Number.isNaN(prevDate.getTime())
      ? Math.round((todayDate - prevDate) / 86400000)
      : 0;
    state.streakData = {
      days: diffDays === 1 ? (Number(cur.days) || 1) + 1 : 1,
      lastDate: today
    };
    state.progressUpdatedAt = Date.now();
  }

  let hasSyncedCloudProgress = false;
  let hwDraftSyncTimer = null;

  function getPupilDraftKey(user = state.user) {
    if (!user) return "";
    return normalizeNameForCheck(user.name) || String(user.userId || "").trim().toLowerCase();
  }

  function getPupilHwDrafts(user = state.user) {
    const key = getPupilDraftKey(user);
    if (!key) return {};
    const store = state.hwDraftsByPupil && typeof state.hwDraftsByPupil === "object" ? state.hwDraftsByPupil : {};
    return (store[key] && typeof store[key] === "object") ? store[key] : {};
  }

  function setPupilHwDraft(hwId, text) {
    if (!hwId) return;
    state.hwAnswers[hwId] = text;
    const key = getPupilDraftKey();
    if (!key) return;
    state.hwDraftsByPupil = state.hwDraftsByPupil || {};
    state.hwDraftsByPupil[key] = state.hwDraftsByPupil[key] || {};
    if (String(text || "").trim()) {
      state.hwDraftsByPupil[key][hwId] = text;
    } else {
      delete state.hwDraftsByPupil[key][hwId];
    }
    state.progressUpdatedAt = Date.now();
    saveLocalState();
    if (hwDraftSyncTimer) clearTimeout(hwDraftSyncTimer);
    hwDraftSyncTimer = setTimeout(() => {
      syncPupilProgressToCloud(true);
    }, 1200);
  }

  function clearPupilHwDraft(hwId) {
    if (!hwId) return;
    delete state.hwAnswers[hwId];
    const key = getPupilDraftKey();
    if (key && state.hwDraftsByPupil?.[key]) {
      delete state.hwDraftsByPupil[key][hwId];
    }
  }

  function restorePupilHwDrafts() {
    state.hwAnswers = { ...getPupilHwDrafts() };
  }

  const TEACHER_MSG_CATEGORIES = {
    praise: { label: "Praise / Well Done", icon: "⭐", bg: "#f0fdf4", border: "#86efac", text: "#166534", badge: "badge-success" },
    nextsteps: { label: "Next Steps", icon: "🎯", bg: "#f5f3ff", border: "#c4b5fd", text: "#5b21b6", badge: "badge-primary" },
    homework: { label: "Missing Homework", icon: "📅", bg: "#fff7ed", border: "#fdba74", text: "#9a3412", badge: "badge-warning" },
    work: { label: "Work / Exam Feedback", icon: "📝", bg: "#eef2ff", border: "#a5b4fc", text: "#3730a3", badge: "badge-primary" },
    reminder: { label: "Reminder / Support", icon: "📌", bg: "#f8fafc", border: "#cbd5e1", text: "#334155", badge: "badge" }
  };

  function getTeacherCommentTemplates(pupil, category) {
    const firstName = String(pupil?.name || "there").trim().split(/\s+/)[0];
    const pAtt = pupil ? (state.attempts || []).filter(a => doesRecordBelongToPupil(a, pupil)) : [];
    const weakest = [...pAtt].sort((a, b) => (Number(a.percentage) || 0) - (Number(b.percentage) || 0))[0];
    const weakArea = weakest ? `${weakest.subtopic || weakest.topic} (${weakest.primaryCommand || "describe"} questions)` : "Command Word Drills";
    const missingHw = pupil ? getMissingHomeworkSummaryForPupil(pupil) : `Hi ${firstName}, please catch up on your missing Monthly Homework on the Hub before our next lesson.`;

    const bank = {
      praise: [
        {
          label: "⭐ Great effort & progress",
          text: `Well done ${firstName} — fantastic effort and strong progress on your recent National 5 Business Management work! Keep up this positive attitude.`
        },
        {
          label: "⭐ Strong SQA command word answers",
          text: `Great work ${firstName}! You are using SQA command words well and developing your points clearly to pick up full marks.`
        },
        {
          label: "⭐ Brilliant Monthly Homework effort",
          text: `Brilliant effort on your Monthly Homework, ${firstName} — your answers show real improvement in business terminology and exam detail.`
        },
        {
          label: "⭐ Consistent independent revision",
          text: `Well done ${firstName} for keeping up with your independent revision on the Hub — this consistency will make a big difference in your N5 exam!`
        },
        {
          label: "⭐ Improved scores recently",
          text: `Fantastic progress ${firstName}! Your recent marks show clear improvement — keep practising little and often.`
        }
      ],
      nextsteps: [
        {
          label: "🎯 Focus on weakest topic (auto-detected)",
          text: `Next step for you, ${firstName}: please practise 5 questions on ${weakArea} and review the Lesson Notes before our next class.`
        },
        {
          label: "🎯 Develop points for 2–3 mark SQA questions",
          text: `Next step, ${firstName}: for 2- and 3-mark Describe or Explain questions, write one separate developed point per mark using link phrases like "this means that…" or "therefore…".`
        },
        {
          label: "🎯 Use Grade Booster & MCQ Quizzer",
          text: `Next step, ${firstName}: spend 10 minutes on the Grade Booster (Banned Words & Command Rules) and complete a 10-question MCQ Quizzer set before next lesson.`
        },
        {
          label: "🎯 Try a timed 10-Mark Sprint or Case Study",
          text: `Next step, ${firstName}: try a 10-Mark Sprint or Case Study question to build confidence writing full-mark answers under exam timing.`
        },
        {
          label: "🎯 N5 Assignment research next step",
          text: `Next step, ${firstName}: check the N5 Assignment guide on the Hub and make sure your research methods clearly explain both the purpose and value of each source.`
        }
      ],
      homework: [
        {
          label: "📅 Auto-detected missing Monthly Homework",
          text: missingHw
        },
        {
          label: "📅 Overdue homework reminder",
          text: `Hi ${firstName}, your Monthly Business Management homework is currently overdue — please complete and submit it on the Hub before our next lesson.`
        },
        {
          label: "📅 Incomplete homework — please finish",
          text: `Hi ${firstName}, it looks like your Monthly Homework is only partly completed — please log back in and finish the remaining questions.`
        },
        {
          label: "📅 Catch-up & offer of help",
          text: `Hi ${firstName}, please catch up on your missing homework when you can, and come see me at lunchtime or after school if you need any help with it.`
        }
      ],
      work: [
        {
          label: "📝 Add more business detail for full marks",
          text: `Hi ${firstName}, you have the right core ideas in your recent answers, but please add more business detail and one clear point per mark so you don't drop easy SQA marks.`
        },
        {
          label: "📝 Avoid banned vague words",
          text: `Hi ${firstName}, watch out for vague phrases like "more money", "more sales", or "cheaper" — check the Grade Booster tab for stronger SQA phrasing.`
        },
        {
          label: "📝 Check SQA command words carefully",
          text: `Hi ${firstName}, double-check the SQA command word at the start of each question (Identify vs Describe vs Explain) before writing your answer.`
        },
        {
          label: "📝 Use specific SQA business terminology",
          text: `Hi ${firstName}, try to include specific Qualifications Scotland business terms from the Lessons & Flashcards tabs to lift your answers into the Grade A/B band.`
        }
      ],
      reminder: [
        {
          label: "📌 Come to Supported Study / catch-up",
          text: `Hi ${firstName}, please come along to Supported Study or see me before next lesson so we can go over your recent work together.`
        },
        {
          label: "📌 Revise for upcoming N5 assessment",
          text: `Reminder, ${firstName}: please revise using the Lessons, Flashcards and MCQ Quizzer ahead of our upcoming National 5 Business assessment.`
        },
        {
          label: "📌 Catch up on missed classwork notes",
          text: `Hi ${firstName}, please use the Lessons & Videos tab to catch up on any missed classwork notes before our next Business Management period.`
        },
        {
          label: "📌 Dyslexia-Friendly reading tools tip",
          text: `Tip for you, ${firstName}: remember you can use the Dyslexia Friendly tab (pastel tints, larger font, reading ruler & Read Aloud) whenever you revise on the Hub.`
        }
      ]
    };

    return bank[category] || bank.praise;
  }

  function normalizeTeacherMessages(raw) {
    if (!raw) return [];
    const arr = Array.isArray(raw) ? raw : (typeof raw === "object" ? Object.values(raw) : []);
    const seen = new Set();
    return arr
      .filter(m => m && typeof m === "object" && String(m.text || "").trim())
      .filter(m => {
        const id = String(m.id || "");
        if (!id) return true;
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      })
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  function findTrackingKeyForPupil(pupil) {
    const rawName = String(pupil?.name || "").trim();
    if (!rawName) return "";
    const directKey = rawName.toLowerCase();
    const store = state.trackingRecords || {};
    if (store[directKey]) return directKey;
    const normTarget = normalizeNameForCheck(rawName);
    const matchedKey = Object.keys(store).find(k => {
      const rec = store[k];
      return normalizeNameForCheck(rec?.name || k) === normTarget;
    });
    return matchedKey || directKey;
  }

  function getTeacherMessagesForPupil(pupil) {
    if (!pupil || !pupil.name) return [];
    const key = findTrackingKeyForPupil(pupil);
    const rec = key ? (state.trackingRecords || {})[key] : null;
    return normalizeTeacherMessages(rec?.teacherMessages);
  }

  function isTeacherMsgReadByPupil(pupil, msgId) {
    if (!msgId) return false;
    if (state.user && state.user.role === "user" && doesRecordBelongToPupil({ userId: pupil?.userId, userName: pupil?.name, classCode: pupil?.classCode }, state.user)) {
      return (state.readTeacherMessageIds || []).includes(msgId);
    }
    const pKey = normalizeNameForCheck(pupil?.name || pupil?.userId);
    const cloudRead = pKey && state.cloudPupilReadMsgs ? state.cloudPupilReadMsgs[pKey] : null;
    return Array.isArray(cloudRead) ? cloudRead.includes(msgId) : false;
  }

  function getUnreadTeacherMessagesForPupil(pupil) {
    return getTeacherMessagesForPupil(pupil).filter(m => !isTeacherMsgReadByPupil(pupil, m.id));
  }

  function getMissingHomeworkSummaryForPupil(pupil) {
    if (!pupil) return "";
    const pHw = (state.homeworkSubmissions || []).filter(s => doesRecordBelongToPupil(s, pupil));
    const missingParts = [];
    (DATA.homeworkMonths || []).forEach(m => {
      const monthQs = (DATA.homework || []).filter(h => h.month === m);
      if (!monthQs.length) return;
      const monthQIds = new Set(monthQs.map(h => h.id));
      const done = new Set(pHw.filter(s => s.month === m || monthQIds.has(s.questionId)).map(s => s.questionId)).size;
      if (done < monthQs.length) {
        const left = monthQs.length - done;
        missingParts.push(`${m} (${done === 0 ? "not started" : `${left} ${left === 1 ? "question" : "questions"} left`})`);
      }
    });
    const firstName = String(pupil.name || "there").trim().split(/\s+/)[0];
    if (!missingParts.length) {
      return `Well done ${firstName} — all of your monthly homework is up to date!`;
    }
    return `Hi ${firstName}, please catch up on your missing homework on the Homework tab: ${missingParts.slice(0, 3).join(", ")}${missingParts.length > 3 ? ` (+${missingParts.length - 3} more)` : ""}.`;
  }

  async function sendTeacherMessageToPupil(pupil, rawText, category = "homework") {
    const text = String(rawText || "").trim();
    if (!pupil || !pupil.name || !text) return false;
    const key = findTrackingKeyForPupil(pupil);
    if (!key) return false;
    state.trackingRecords = state.trackingRecords || {};
    const prev = state.trackingRecords[key] || {
      name: pupil.name,
      className: pupil.className || pupil.classCode || ""
    };
    const existingMsgs = normalizeTeacherMessages(prev.teacherMessages);
    const msg = {
      id: makeUniqueId("tmsg"),
      category: TEACHER_MSG_CATEGORIES[category] ? category : "work",
      text: text.slice(0, 800),
      from: getCurrentTeacherDisplayName(),
      createdAt: new Date().toISOString()
    };
    state.trackingRecords[key] = {
      ...prev,
      name: prev.name || pupil.name,
      className: prev.className || pupil.className || pupil.classCode || "",
      teacherMessages: [msg, ...existingMsgs].slice(0, 40),
      teacherMessagesUpdatedAt: Date.now()
    };
    saveLocalState();
    const ok = await cloudPut("trackingRecords/" + safeFirebaseKey(key), state.trackingRecords[key]);
    return ok !== false;
  }

  async function deleteTeacherMessageForPupil(pupil, msgId) {
    if (!pupil || !pupil.name || !msgId) return;
    const key = findTrackingKeyForPupil(pupil);
    if (!key || !state.trackingRecords?.[key]) return;
    const prev = state.trackingRecords[key];
    const nextMsgs = normalizeTeacherMessages(prev.teacherMessages).filter(m => m.id !== msgId);
    state.trackingRecords[key] = {
      ...prev,
      name: prev.name || pupil.name,
      teacherMessages: nextMsgs,
      teacherMessagesUpdatedAt: Date.now()
    };
    saveLocalState();
    await cloudPut("trackingRecords/" + safeFirebaseKey(key), state.trackingRecords[key]);
  }

  function markTeacherMessagesRead(msgIds) {
    const ids = (Array.isArray(msgIds) ? msgIds : [msgIds]).filter(Boolean);
    if (!ids.length) return;
    const next = Array.from(new Set([...(state.readTeacherMessageIds || []), ...ids])).slice(-200);
    state.readTeacherMessageIds = next;
    state.notifiedTeacherMessageIds = Array.from(new Set([...(state.notifiedTeacherMessageIds || []), ...ids])).slice(-200);
    if (state.activePopupNotifMsg && ids.includes(state.activePopupNotifMsg.id)) {
      state.activePopupNotifMsg = null;
    }
    state.progressUpdatedAt = Date.now();
    saveLocalState();
    syncHomeScreenBadge();
    syncNotifConfigToServiceWorker();
    syncPupilProgressToCloud(true);
  }

  const BASE_DOC_TITLE = "National 5 Business Management Revision Hub";
  const HUB_SHORT_TITLE = "N5 Business";
  const HUB_NOTIF_ICON = "./n5-app-icon.png";

  function getNotifPermissionState() {
    if (typeof window === "undefined" || typeof Notification === "undefined") return "unsupported";
    return Notification.permission || "default";
  }

  function syncHomeScreenBadge() {
    try {
      const isPupil = state.user && state.user.role === "user";
      const unreadCount = isPupil ? getUnreadTeacherMessagesForPupil(state.user).length : 0;
      if (typeof navigator !== "undefined") {
        if (unreadCount > 0 && typeof navigator.setAppBadge === "function") {
          navigator.setAppBadge(unreadCount).catch(() => {});
        } else if (unreadCount === 0 && typeof navigator.clearAppBadge === "function") {
          navigator.clearAppBadge().catch(() => {});
        }
      }
      if (typeof document !== "undefined") {
        document.title = unreadCount > 0 ? `(${unreadCount}) ${BASE_DOC_TITLE}` : BASE_DOC_TITLE;
      }
    } catch {}
  }

  async function syncNotifConfigToServiceWorker() {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    try {
      const reg = await navigator.serviceWorker.ready;
      const isPupil = state.user && state.user.role === "user";
      const pupilKey = isPupil ? safeFirebaseKey(findTrackingKeyForPupil(state.user)) : "";
      const payload = {
        type: "SYNC_NOTIF_CONFIG",
        config: isPupil && pupilKey ? {
          cloudBase: resolvedCloudBase,
          pupilKey,
          pupilName: state.user.name || "",
          appTitle: HUB_SHORT_TITLE,
          iconUrl: HUB_NOTIF_ICON,
          readIds: (state.readTeacherMessageIds || []).slice(-200),
          notifiedIds: (state.notifiedTeacherMessageIds || []).slice(-200)
        } : {}
      };
      if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage(payload);
      } else if (reg && reg.active) {
        reg.active.postMessage(payload);
      }
      if (isPupil && reg && "periodicSync" in reg && getNotifPermissionState() === "granted") {
        try {
          const perm = navigator.permissions ? await navigator.permissions.query({ name: "periodic-background-sync" }) : null;
          if (!perm || perm.state === "granted") {
            await reg.periodicSync.register("check-teacher-messages", { minInterval: 15 * 60 * 1000 });
          }
        } catch {}
      }
    } catch {}
  }

  async function showDeviceTeacherNotification(title, body, msgId = "") {
    if (getNotifPermissionState() !== "granted") return;
    const opts = {
      body: String(body || "Open the hub to read your teacher's comment.").slice(0, 180),
      icon: HUB_NOTIF_ICON,
      badge: HUB_NOTIF_ICON,
      tag: msgId ? `teacher-msg-${msgId}` : "teacher-comment",
      renotify: true,
      data: { url: "./index.html?openComments=1", msgId }
    };
    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.ready;
        if (reg && typeof reg.showNotification === "function") {
          await reg.showNotification(title, opts);
          return;
        }
      }
    } catch {}
    try {
      const n = new Notification(title, opts);
      n.onclick = () => {
        window.focus();
        openPupilTeacherCommentsView();
        n.close();
      };
    } catch {}
  }

  function openPupilTeacherCommentsView() {
    if (!state.user || state.user.role !== "user") return;
    state.activePopupNotifMsg = null;
    state.activeTab = "dashboard";
    render();
    setTimeout(() => {
      document.getElementById("pupil-teacher-messages-panel")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }

  function notifyPupilOfNewTeacherMessages() {
    syncHomeScreenBadge();
    if (!state.user || state.user.role !== "user") return;
    const unread = getUnreadTeacherMessagesForPupil(state.user);
    const notifiedSet = new Set(state.notifiedTeacherMessageIds || []);
    const fresh = unread.filter(m => m && m.id && !notifiedSet.has(m.id));
    if (fresh.length) {
      fresh.forEach(m => notifiedSet.add(m.id));
      state.notifiedTeacherMessageIds = Array.from(notifiedSet).slice(-200);
      const newest = fresh[0];
      state.activePopupNotifMsg = newest;
      const cat = TEACHER_MSG_CATEGORIES[newest.category] || TEACHER_MSG_CATEGORIES.work;
      const title = `${cat.icon} ${cat.label} — ${HUB_SHORT_TITLE}`;
      const body = fresh.length > 1
        ? `${newest.from || "Your Teacher"}: ${newest.text} (+${fresh.length - 1} more)`
        : `${newest.from || "Your Teacher"}: ${newest.text}`;
      showDeviceTeacherNotification(title, body, newest.id);
    }
    syncNotifConfigToServiceWorker();
  }

  async function requestPupilNotifications() {
    const perm = getNotifPermissionState();
    if (perm === "unsupported") {
      state.showTopPhoneModal = true;
      state.notifStatusNote = isStandaloneApp
        ? "Notifications are not supported by this browser version — you will still see instant comment pop-ups inside the app."
        : "On iPhone/iPad: tap Share (↑) → Add to Home Screen first, then open the saved app icon to turn on Home Screen notifications & red badge alerts!";
      render();
      return;
    }
    if (perm === "denied") {
      state.notifStatusNote = "Notifications are currently blocked in your phone/browser settings. Go to Settings → Notifications → " + HUB_SHORT_TITLE + " to allow alerts.";
      render();
      return;
    }
    try {
      const result = await Notification.requestPermission();
      if (result === "granted") {
        state.notifStatusNote = "✓ Notifications are ON! You'll get alerts & Home Screen badge numbers whenever your teacher sends a comment.";
        state.notifPromptDismissed = true;
        saveLocalState();
        syncHomeScreenBadge();
        syncNotifConfigToServiceWorker();
        showDeviceTeacherNotification(
          `🔔 Alerts Enabled — ${HUB_SHORT_TITLE}`,
          "You'll now receive notifications and Home Screen badge alerts whenever your teacher sends comments or homework reminders!",
          "welcome-notif"
        );
      } else {
        state.notifStatusNote = "Notifications were not enabled. You can still turn them on anytime using the 🔔 button at the top.";
      }
    } catch {
      state.notifStatusNote = "Could not open notification permission prompt on this device — in-app pop-up alerts are still active!";
    }
    render();
  }

  function renderPupilNotificationBanner() {
    const m = state.activePopupNotifMsg;
    if (!m || !state.user || state.user.role !== "user") return "";
    const cat = TEACHER_MSG_CATEGORIES[m.category] || TEACHER_MSG_CATEGORIES.work;
    return `
      <div id="pupil-live-notif-banner" class="pupil-notif-popup no-print" role="alert" aria-live="assertive">
        <div style="flex:1;min-width:220px;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
            <span class="badge ${cat.badge}" style="font-size:11.5px;">${cat.icon} New ${escapeHtml(cat.label)}</span>
            <strong style="font-size:13.5px;color:#92400e;">From ${escapeHtml(m.from || "Your Teacher")}</strong>
          </div>
          <div style="font-size:13.5px;color:#1e293b;line-height:1.45;">${escapeHtml(String(m.text || "").slice(0, 220))}${String(m.text || "").length > 220 ? "…" : ""}</div>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn btn-primary btn-sm" id="btn-popup-open-comment" style="background:#d97706;border-color:#d97706;">💬 View Comment</button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-popup-mark-read" data-popup-msg-id="${escapeHtml(m.id)}" style="background:#fff;">✓ Mark Read</button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-popup-dismiss" style="background:#fff;padding:4px 8px;" aria-label="Dismiss alert">✕</button>
        </div>
      </div>
    `;
  }

  function renderPupilNotifOptInCard() {
    if (!state.user || state.user.role !== "user") return "";
    const perm = getNotifPermissionState();
    if (perm === "granted" && !state.notifStatusNote) return "";
    if (state.notifPromptDismissed && !state.notifStatusNote) return "";
    const isIosSafariNotInstalled = !isStandaloneApp && /iphone|ipad|ipod/i.test(navigator.userAgent || "") && perm === "unsupported";
    return `
      <div class="no-print" style="margin:12px 0 0 0;padding:12px 15px;border-radius:12px;background:${perm === "granted" ? "#f0fdf4" : "#f5f3ff"};border:1.5px solid ${perm === "granted" ? "#86efac" : "#c4b5fd"};display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div style="flex:1;min-width:220px;">
          <strong style="font-size:13.5px;color:${perm === "granted" ? "#166534" : "#4c1d95"};display:block;">
            ${perm === "granted" ? "🔔 Teacher Comment Notifications Are ON" : "🔔 Get Notified When Your Teacher Sends Comments"}
          </strong>
          <span style="font-size:12.5px;color:var(--text-secondary);">
            ${state.notifStatusNote
              ? escapeHtml(state.notifStatusNote)
              : isIosSafariNotInstalled
                ? "Save this app to your iPhone Home Screen (tap Share ↑ → Add to Home Screen), then open the Home Screen icon to turn on notification alerts & red icon badges!"
                : "Turn on alerts so praise, next steps, and missing homework notes pop up with a Home Screen icon badge."}
          </span>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
          ${perm !== "granted" ? `
            <button type="button" class="btn btn-primary btn-sm" id="btn-optin-pupil-notifs">
              ${isIosSafariNotInstalled ? "📲 How to Add to Home Screen" : "🔔 Turn On Alerts"}
            </button>
          ` : ""}
          <button type="button" class="btn btn-outline btn-sm" id="btn-dismiss-notif-prompt" style="background:#fff;font-size:12px;">Hide</button>
        </div>
      </div>
    `;
  }

  function renderPupilTeacherMessagesCard(opts = {}) {
    if (!state.user || state.user.role !== "user") return "";
    const allMsgs = getTeacherMessagesForPupil(state.user);
    if (!allMsgs.length) return "";
    const filtered = opts.homeworkOnly ? allMsgs.filter(m => m.category === "homework") : allMsgs;
    const unread = filtered.filter(m => !isTeacherMsgReadByPupil(state.user, m.id));
    const read = filtered.filter(m => isTeacherMsgReadByPupil(state.user, m.id));
    if (opts.homeworkOnly && !unread.length) return "";
    const fmtMsgDate = iso => {
      try {
        return new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
      } catch {
        return "";
      }
    };
    const renderMsgItem = (m, isUnread) => {
      const cat = TEACHER_MSG_CATEGORIES[m.category] || TEACHER_MSG_CATEGORIES.work;
      return `
        <div style="padding:11px 13px;border-radius:10px;background:${isUnread ? "#fff" : "#f8fafc"};border:1.5px solid ${isUnread ? cat.border : "#e2e8f0"};display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="badge ${cat.badge}" style="font-size:11.5px;">${cat.icon} ${escapeHtml(cat.label)}</span>
              <strong style="font-size:13px;color:#0f172a;">From ${escapeHtml(m.from || "Your Teacher")}</strong>
              ${isUnread ? `<span style="font-size:11px;font-weight:800;color:#b45309;background:#fef3c7;padding:1px 7px;border-radius:999px;">NEW</span>` : ""}
            </div>
            <span style="font-size:11.5px;color:var(--text-muted);">${escapeHtml(fmtMsgDate(m.createdAt))}</span>
          </div>
          <p style="margin:0;font-size:14px;line-height:1.55;color:#1e293b;white-space:pre-line;">${escapeHtml(m.text)}</p>
          ${isUnread ? `
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:2px;">
              ${m.category === "homework" && !opts.homeworkOnly ? `<button type="button" class="btn btn-primary btn-sm" data-tab="homework">📅 Open Homework →</button>` : ""}
              <button type="button" class="btn btn-outline btn-sm" data-mark-msg-read="${escapeHtml(m.id)}" style="background:#fff;">✓ Got it · Mark as Read</button>
            </div>
          ` : ""}
        </div>
      `;
    };

    return `
      <div id="${opts.homeworkOnly ? "pupil-hw-teacher-messages" : "pupil-teacher-messages-panel"}" style="margin:${opts.homeworkOnly ? "0 0 14px 0" : "14px 0 0 0"};padding:14px 16px;border-radius:12px;background:${unread.length ? "#fffbeb" : "#f8fafc"};border:2px solid ${unread.length ? "#f59e0b" : "#cbd5e1"};">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:${unread.length ? "10px" : "0"};">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:15px;color:${unread.length ? "#92400e" : "#1e293b"};">
              💬 ${unread.length ? `${unread.length} New ${unread.length === 1 ? "Comment" : "Comments"} from Your Teacher` : `Teacher Comments (${read.length})`}
            </strong>
          </div>
          ${unread.length > 1 ? `<button type="button" class="btn btn-outline btn-sm" id="btn-mark-all-msgs-read" style="background:#fff;">✓ Mark All Read</button>` : ""}
        </div>
        ${unread.length ? `
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${unread.map(m => renderMsgItem(m, true)).join("")}
          </div>
        ` : ""}
        ${!opts.homeworkOnly && read.length ? `
          <details ${!unread.length ? "" : ""} style="margin-top:${unread.length ? "10px" : "8px"};">
            <summary style="font-size:13px;font-weight:700;color:var(--text-secondary);cursor:pointer;">
              📜 View Previous Teacher Comments (${read.length})
            </summary>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">
              ${read.map(m => renderMsgItem(m, false)).join("")}
            </div>
          </details>
        ` : ""}
      </div>
    `;
  }

  async function syncPupilProgressToCloud(force = false) {
    if (!state.user || state.user.role !== "user" || isExcludedPupil(state.user)) return;
    if (!force && !hasSyncedCloudProgress) return;
    const uid = state.user.userId || ("pupil-" + String(state.user.name || "").trim().toLowerCase().replace(/\s+/g, "-"));
    const updatedAt = state.progressUpdatedAt || Date.now();
    state.progressUpdatedAt = updatedAt;
    await cloudPut("pupilProgress/" + safeFirebaseKey(uid), {
      userId: uid,
      userName: state.user.name,
      masteredTerms: state.masteredTerms || [],
      reviseTerms: state.reviseTerms || [],
      assignmentChecklist: state.assignmentChecklist || {},
      hwDrafts: getPupilHwDrafts(),
      readMessageIds: Array.isArray(state.readTeacherMessageIds) ? state.readTeacherMessageIds.slice(-200) : [],
      streakData: state.streakData || { days: 1, lastDate: new Date().toISOString().slice(0, 10) },
      quizzerStats: state.quizzerStats || { completed: 0, bestPct: 0, bestStreak: 0, totalAnswered: 0, lastDate: "" },
      dailyFlashcards: state.dailyFlashcards || { date: "", count: 0 },
      updatedAt
    });
  }

  async function syncCurrentPupilToCloud(cloudDb = null) {
    if (!state.user || state.user.role !== "user" || isExcludedPupil(state.user)) return;
    const uid = state.user.userId || ("pupil-" + String(state.user.name || "").trim().toLowerCase().replace(/\s+/g, "-"));
    const normMyName = String(state.user.name || "").trim().toLowerCase().replace(/\s+/g, " ");
    const pupilRec = {
      userId: uid,
      name: state.user.name,
      classCode: String(state.user.classCode || "").toUpperCase(),
      className: state.user.className || state.user.classCode || "",
      lastActiveAt: new Date().toISOString()
    };
    const uploads = [cloudPut("pupils/" + safeFirebaseKey(uid), pupilRec)];
    if (cloudDb) {
      const matchMe = x => x && (x.userId === uid || String(x.userName || "").trim().toLowerCase().replace(/\s+/g, " ") === normMyName);
      const cloudAttempts = cloudDb.attempts || {};
      const cloudCases = cloudDb.caseAttempts || {};
      const cloudHw = cloudDb.homeworkSubmissions || {};
      // Push any local attempts, case studies & homework not yet in Firebase so desktop & mobile stay 100% linked
      (state.attempts || [])
        .filter(att => att && att.id && matchMe(att) && !cloudAttempts[safeFirebaseKey(att.id)])
        .forEach(att => uploads.push(cloudPut("attempts/" + safeFirebaseKey(att.id), att)));
      (state.caseAttempts || [])
        .filter(cs => cs && cs.id && matchMe(cs) && !cloudCases[safeFirebaseKey(cs.id)])
        .forEach(cs => uploads.push(cloudPut("caseAttempts/" + safeFirebaseKey(cs.id), cs)));
      (state.homeworkSubmissions || [])
        .filter(hw => hw && hw.id && matchMe(hw) && !cloudHw[safeFirebaseKey(hw.id)])
        .forEach(hw => uploads.push(cloudPut("homeworkSubmissions/" + safeFirebaseKey(hw.id), hw)));
    }
    await Promise.all(uploads);
  }

  let activeSyncPromise = null;
  let lastSyncTimestamp = 0;

  function isVideoActiveOnPage() {
    if (!state.user) return false;
    if (state.activeTab === "lessons") return true;
    if (state.activeTab === "drills" && state.drillShowVideo) return true;
    try {
      if (typeof document !== "undefined" && document.querySelector && document.querySelector('iframe[src*="youtube"]')) {
        return true;
      }
    } catch {}
    return false;
  }

  // Sync with Firebase Realtime Database (shared across phone app & website)
  async function syncFromServer() {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      state.isOnline = false;
      updateCloudStatusPillInPlace();
      return;
    }
    if (activeSyncPromise) return activeSyncPromise;
    activeSyncPromise = (async () => {
      try {
        await flushPendingCloudQueue();
        const base = await getCloudBaseUrl();
        if (base) {
          const results = await Promise.all(
            CLOUD_COLLECTIONS.map(async col => {
              const r = await fetchWithTimeout(`${base}/${col}.json`, { cache: "no-store" }, 8000);
              if (r.status === 401 || r.status === 403) return { col, status: r.status, ok: false, data: null };
              if (!r.ok) return { col, status: r.status, ok: false, data: null };
              const data = await r.json();
              return { col, status: r.status, ok: true, data };
            })
          );
          const authDenied = results.some(x => x.status === 401 || x.status === 403);
          const allOk = results.every(x => x.ok);
          if (allOk) {
            const db = {};
            results.forEach(({ col, data }) => {
              if (data && typeof data === "object") db[col] = data;
            });
            if (db.classes) state.classes = mergeById(state.classes, db.classes, "code");
            if (db.teachers) state.teachers = mergeById(state.teachers, db.teachers, "id");
            if (db.pupils) state.pupils = cleanPupilList(mergeById(state.pupils, db.pupils, "userId"));
            else state.pupils = cleanPupilList(state.pupils);
            if (db.customVideos && typeof db.customVideos === "object") {
              const mergedVideos = { ...(state.customVideos || {}) };
              Object.entries(db.customVideos).forEach(([k, entry]) => {
                if (!entry || typeof entry !== "object" || !entry.videoId) return;
                const titleKey = entry.lessonTitle || k;
                if (titleKey) {
                  mergedVideos[titleKey] = {
                    videoId: entry.videoId,
                    title: entry.title || `Custom Teacher Video — ${titleKey}`,
                    updatedBy: entry.updatedBy || "",
                    updatedAt: entry.updatedAt || 0
                  };
                }
              });
              state.customVideos = mergedVideos;
            }
            if (db.attempts) {
              const filteredAttempts = mergeById(state.attempts, db.attempts, "id")
                .filter(a => {
                  if (isBlockedCelebrityOrFakeName(a?.userName)) {
                    if (a?.id) cloudDelete("attempts/" + safeFirebaseKey(a.id));
                    return false;
                  }
                  return true;
                });
              const attDedup = deduplicateAttempts(filteredAttempts);
              state.attempts = attDedup.kept;
              pruneDuplicateCloudAttempts(attDedup.droppedIds);
            } else {
              state.attempts = deduplicateAttempts(state.attempts).kept;
            }
            if (db.caseAttempts) {
              state.caseAttempts = deduplicateCaseAttempts(
                mergeById(state.caseAttempts, db.caseAttempts, "id")
                  .filter(a => !isBlockedCelebrityOrFakeName(a?.userName))
              );
            } else {
              state.caseAttempts = deduplicateCaseAttempts(state.caseAttempts);
            }
            if (db.homeworkSubmissions) {
              state.homeworkSubmissions = deduplicateHomeworkSubmissions(
                mergeById(state.homeworkSubmissions, db.homeworkSubmissions, "id")
                  .filter(a => !isBlockedCelebrityOrFakeName(a?.userName))
              );
            } else {
              state.homeworkSubmissions = deduplicateHomeworkSubmissions(state.homeworkSubmissions);
            }
            if (db.trackingRecords && typeof db.trackingRecords === "object") {
              const mergedTrack = { ...(state.trackingRecords || {}) };
              Object.entries(db.trackingRecords).forEach(([k, rec]) => {
                if (!rec || typeof rec !== "object") return;
                const normKey = String(rec.name || k).trim().toLowerCase();
                if (!normKey || isBlockedCelebrityOrFakeName(normKey) || isBlockedCelebrityOrFakeName(rec.name)) return;
                const localRec = mergedTrack[normKey] || {};
                const cloudMsgTs = Number(rec.teacherMessagesUpdatedAt || 0);
                const localMsgTs = Number(localRec.teacherMessagesUpdatedAt || 0);
                const cloudMsgs = normalizeTeacherMessages(rec.teacherMessages);
                const localMsgs = normalizeTeacherMessages(localRec.teacherMessages);
                let finalMsgs = cloudMsgs;
                let finalMsgTs = Math.max(cloudMsgTs, localMsgTs);
                if (localMsgTs > cloudMsgTs) {
                  finalMsgs = localMsgs;
                } else if (cloudMsgTs === 0 && localMsgTs === 0 && localMsgs.length && !cloudMsgs.length) {
                  finalMsgs = localMsgs;
                }
                mergedTrack[normKey] = {
                  ...localRec,
                  ...rec,
                  teacherMessages: finalMsgs,
                  teacherMessagesUpdatedAt: finalMsgTs
                };
              });
              state.trackingRecords = mergedTrack;
            }
            if (db.pupilProgress && typeof db.pupilProgress === "object") {
              const readMap = {};
              const quizzerMap = {};
              Object.values(db.pupilProgress).forEach(p => {
                if (!p || typeof p !== "object") return;
                const pKey = normalizeNameForCheck(p.userName || p.userId);
                const ids = Array.isArray(p.readMessageIds) ? p.readMessageIds.filter(Boolean) : [];
                if (pKey && ids.length) {
                  readMap[pKey] = Array.from(new Set([...(readMap[pKey] || []), ...ids]));
                }
                if (pKey && p.quizzerStats && typeof p.quizzerStats === "object") {
                  const prevQ = quizzerMap[pKey] || { completed: 0, bestPct: 0, bestStreak: 0, totalAnswered: 0, lastDate: "" };
                  quizzerMap[pKey] = {
                    completed: Math.max(Number(prevQ.completed) || 0, Number(p.quizzerStats.completed) || 0),
                    bestPct: Math.max(Number(prevQ.bestPct) || 0, Number(p.quizzerStats.bestPct) || 0),
                    bestStreak: Math.max(Number(prevQ.bestStreak) || 0, Number(p.quizzerStats.bestStreak) || 0),
                    totalAnswered: Math.max(Number(prevQ.totalAnswered) || 0, Number(p.quizzerStats.totalAnswered) || 0),
                    lastDate: String(p.quizzerStats.lastDate || "") > String(prevQ.lastDate || "") ? String(p.quizzerStats.lastDate) : String(prevQ.lastDate || "")
                  };
                }
              });
              state.cloudPupilReadMsgs = readMap;
              state.cloudPupilQuizzer = quizzerMap;
            }
            // Sync per-pupil flashcards, assignment checklist & daily streak between phone app & website
            if (state.user && state.user.role === "user" && !isExcludedPupil(state.user)) {
              const uid = state.user.userId || ("pupil-" + String(state.user.name || "").trim().toLowerCase().replace(/\s+/g, "-"));
              const normMyName = String(state.user.name || "").trim().toLowerCase().replace(/\s+/g, " ");
              const cloudProg = db.pupilProgress && (
                db.pupilProgress[safeFirebaseKey(uid)] ||
                Object.values(db.pupilProgress).find(p => p && (p.userId === uid || String(p.userName || "").trim().toLowerCase().replace(/\s+/g, " ") === normMyName))
              );
              const cloudTs = Number(cloudProg?.updatedAt || 0);
              const localTs = Number(state.progressUpdatedAt || 0);
              if (cloudProg) {
                const cloudReadIds = Array.isArray(cloudProg.readMessageIds) ? cloudProg.readMessageIds.filter(Boolean) : [];
                const mergedReadIds = Array.from(new Set([...(state.readTeacherMessageIds || []), ...cloudReadIds])).slice(-200);
                const hadNewReadIds = mergedReadIds.length > cloudReadIds.length;
                state.readTeacherMessageIds = mergedReadIds;
                const cQuiz = (cloudProg.quizzerStats && typeof cloudProg.quizzerStats === "object") ? cloudProg.quizzerStats : {};
                const lQuiz = (state.quizzerStats && typeof state.quizzerStats === "object") ? state.quizzerStats : {};
                const mergedQuizzer = {
                  completed: Math.max(Number(cQuiz.completed) || 0, Number(lQuiz.completed) || 0),
                  bestPct: Math.max(Number(cQuiz.bestPct) || 0, Number(lQuiz.bestPct) || 0),
                  bestStreak: Math.max(Number(cQuiz.bestStreak) || 0, Number(lQuiz.bestStreak) || 0),
                  totalAnswered: Math.max(Number(cQuiz.totalAnswered) || 0, Number(lQuiz.totalAnswered) || 0),
                  lastDate: String(lQuiz.lastDate || "") > String(cQuiz.lastDate || "") ? String(lQuiz.lastDate) : String(cQuiz.lastDate || "")
                };
                const hadNewQuizzer = mergedQuizzer.completed > (Number(cQuiz.completed) || 0) || mergedQuizzer.bestPct > (Number(cQuiz.bestPct) || 0);
                state.quizzerStats = mergedQuizzer;
                const todayIso = new Date().toISOString().slice(0, 10);
                const cFc = (cloudProg.dailyFlashcards && cloudProg.dailyFlashcards.date === todayIso) ? (Number(cloudProg.dailyFlashcards.count) || 0) : 0;
                const lFc = (state.dailyFlashcards && state.dailyFlashcards.date === todayIso) ? (Number(state.dailyFlashcards.count) || 0) : 0;
                if (cFc || lFc) state.dailyFlashcards = { date: todayIso, count: Math.max(cFc, lFc) };
                if (!hasSyncedCloudProgress) {
                  // First sync on this device: merge safely so a fresh phone/desktop never wipes the other device's progress
                  const mergedMastered = Array.from(new Set([
                    ...(Array.isArray(cloudProg.masteredTerms) ? cloudProg.masteredTerms : []),
                    ...(Array.isArray(state.masteredTerms) ? state.masteredTerms : [])
                  ]));
                  const masteredSet = new Set(mergedMastered);
                  const mergedRevise = Array.from(new Set([
                    ...(Array.isArray(cloudProg.reviseTerms) ? cloudProg.reviseTerms : []),
                    ...(Array.isArray(state.reviseTerms) ? state.reviseTerms : [])
                  ])).filter(t => !masteredSet.has(t));
                  const mergedChecklist = {
                    ...((cloudProg.assignmentChecklist && typeof cloudProg.assignmentChecklist === "object") ? cloudProg.assignmentChecklist : {})
                  };
                  Object.entries(state.assignmentChecklist || {}).forEach(([k, v]) => {
                    if (v) mergedChecklist[k] = true;
                  });
                  const draftKey = getPupilDraftKey();
                  const localDrafts = getPupilHwDrafts();
                  const cloudDrafts = (cloudProg.hwDrafts && typeof cloudProg.hwDrafts === "object") ? cloudProg.hwDrafts : {};
                  const submittedHwIds = new Set(getUserHwSubmissions().map(s => s.questionId));
                  const mergedDrafts = {};
                  Object.entries({ ...cloudDrafts, ...localDrafts }).forEach(([k, v]) => {
                    if (!submittedHwIds.has(k) && String(v || "").trim()) mergedDrafts[k] = v;
                  });
                  const cStreak = cloudProg.streakData || {};
                  const lStreak = state.streakData || {};
                  let mergedStreak = cStreak.lastDate ? { ...cStreak } : { ...lStreak };
                  if (lStreak.lastDate && (!cStreak.lastDate || lStreak.lastDate > cStreak.lastDate)) {
                    mergedStreak = { ...lStreak };
                  } else if (lStreak.lastDate && cStreak.lastDate && lStreak.lastDate === cStreak.lastDate) {
                    mergedStreak = { lastDate: lStreak.lastDate, days: Math.max(Number(lStreak.days) || 1, Number(cStreak.days) || 1) };
                  }
                  const hadLocalAdditions =
                    hadNewReadIds ||
                    hadNewQuizzer ||
                    mergedMastered.length > (cloudProg.masteredTerms?.length || 0) ||
                    mergedRevise.length > (cloudProg.reviseTerms?.length || 0) ||
                    Object.keys(mergedChecklist).filter(k => mergedChecklist[k]).length > Object.keys(cloudProg.assignmentChecklist || {}).filter(k => cloudProg.assignmentChecklist[k]).length ||
                    Object.keys(mergedDrafts).some(k => mergedDrafts[k] !== cloudDrafts[k]) ||
                    (mergedStreak.lastDate && mergedStreak.lastDate > (cStreak.lastDate || "")) ||
                    (Number(mergedStreak.days) || 0) > (Number(cStreak.days) || 0);
                  state.masteredTerms = mergedMastered;
                  state.reviseTerms = mergedRevise;
                  state.assignmentChecklist = mergedChecklist;
                  if (draftKey) {
                    state.hwDraftsByPupil = state.hwDraftsByPupil || {};
                    state.hwDraftsByPupil[draftKey] = mergedDrafts;
                    Object.entries(mergedDrafts).forEach(([k, v]) => {
                      if (!String(state.hwAnswers[k] || "").trim()) state.hwAnswers[k] = v;
                    });
                  }
                  if (mergedStreak.lastDate) state.streakData = mergedStreak;
                  state.progressUpdatedAt = hadLocalAdditions ? Math.max(Date.now(), cloudTs + 1) : Math.max(cloudTs, localTs);
                  hasSyncedCloudProgress = true;
                  if (hadLocalAdditions) syncPupilProgressToCloud(true);
                } else if (cloudTs > localTs) {
                  state.masteredTerms = Array.isArray(cloudProg.masteredTerms) ? cloudProg.masteredTerms : [];
                  state.reviseTerms = Array.isArray(cloudProg.reviseTerms) ? cloudProg.reviseTerms : [];
                  state.assignmentChecklist = (cloudProg.assignmentChecklist && typeof cloudProg.assignmentChecklist === "object") ? cloudProg.assignmentChecklist : {};
                  if (cloudProg.hwDrafts && typeof cloudProg.hwDrafts === "object") {
                    const draftKey = getPupilDraftKey();
                    const submittedHwIds = new Set(getUserHwSubmissions().map(s => s.questionId));
                    const nextDrafts = {};
                    Object.entries(cloudProg.hwDrafts).forEach(([k, v]) => {
                      if (!submittedHwIds.has(k) && String(v || "").trim()) nextDrafts[k] = v;
                    });
                    if (draftKey) {
                      state.hwDraftsByPupil = state.hwDraftsByPupil || {};
                      state.hwDraftsByPupil[draftKey] = nextDrafts;
                      Object.entries(nextDrafts).forEach(([k, v]) => {
                        if (!String(state.hwAnswers[k] || "").trim()) state.hwAnswers[k] = v;
                      });
                    }
                  }
                  if (cloudProg.streakData && cloudProg.streakData.lastDate) {
                    state.streakData = cloudProg.streakData;
                  }
                  state.progressUpdatedAt = (hadNewReadIds || hadNewQuizzer) ? Math.max(Date.now(), cloudTs + 1) : cloudTs;
                  if (hadNewReadIds || hadNewQuizzer) syncPupilProgressToCloud(true);
                } else if (localTs > cloudTs || hadNewReadIds || hadNewQuizzer) {
                  syncPupilProgressToCloud(true);
                }
              } else {
                hasSyncedCloudProgress = true;
                if (localTs > 0 || (state.masteredTerms || []).length || (state.reviseTerms || []).length || (Number(state.quizzerStats?.completed) || 0) > 0 || Object.values(state.assignmentChecklist || {}).some(Boolean) || Object.keys(getPupilHwDrafts()).length > 0) {
                  syncPupilProgressToCloud(true);
                }
              }
            }
            // Push any local attempts/case studies/homework missing from Firebase (diff-only, fast on mobile)
            await syncCurrentPupilToCloud(db);
            // Keep active colleague teacher's assigned classes in sync across website & phone app
            if (state.user && isTeacherUser(state.user) && !state.user.owner) {
              const tRec = (state.teachers || []).find(
                t => t.id === state.user.userId || String(t.name || "").trim().toLowerCase() === String(state.user.name || "").trim().toLowerCase()
              );
              const myDisp = getCurrentTeacherDisplayName().toLowerCase();
              const ownCodes = (state.classes || [])
                .filter(c => String(c.createdBy || "").trim().toLowerCase() === myDisp)
                .map(c => String(c.code || "").toUpperCase());
              const mergedAssigned = Array.from(new Set([
                ...(Array.isArray(state.user.assignedClasses) ? state.user.assignedClasses : []),
                ...(Array.isArray(tRec?.assignedClasses) ? tRec.assignedClasses : []),
                ...ownCodes
              ].filter(Boolean)));
              state.user.assignedClasses = mergedAssigned;
            }
            state.cloudSyncError = "";
            state.cloudPupilCount = db.pupils ? Object.keys(db.pupils).length : 0;
            state.cloudLastSynced = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
            lastSyncTimestamp = Date.now();
            notifyPupilOfNewTeacherMessages();
            saveLocalState();
            // Never interrupt the login screen, active typing, OR an embedded YouTube video!
            const tag = (document.activeElement && document.activeElement.tagName || "").toUpperCase();
            if (state.user && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT" && tag !== "IFRAME" && !isVideoActiveOnPage()) {
              render();
            } else if (!state.user) {
              // On login screen, refresh returning-pupil recognition hint live without wiping the form DOM
              const hintEl = document.getElementById("pupil-recognition-hint");
              const liveName = (document.getElementById("pupil-name")?.value ?? state.loginName ?? "").trim();
              const liveCode = (document.getElementById("class-code")?.value ?? state.loginCode ?? "").trim();
              if (hintEl && liveName.length >= 2) {
                const matched = findExistingPupilByName(liveName, liveCode);
                if (matched) {
                  hintEl.style.color = "var(--success)";
                  hintEl.textContent = `✓ Returning pupil recognised: ${matched.name} (${matched.className || matched.classCode} · Code ${matched.classCode}) — no class code needed!`;
                }
              }
            }
          } else if (authDenied) {
            state.cloudSyncError = 'Firebase Locked (401/403). Open console.firebase.google.com → n5-business-hub → Realtime Database → Rules, paste the scoped rules from database.rules.json, click Publish, then click Refresh Live Scores.';
            const tag = (document.activeElement && document.activeElement.tagName || "").toUpperCase();
            if (state.user && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT" && tag !== "IFRAME" && !isVideoActiveOnPage()) {
              render();
            }
          }
        } else if (!state.cloudSyncError) {
          state.cloudSyncError = "Could not reach Firebase database — check your internet connection or Firebase Realtime Database URL.";
        }
      } catch {}
    })().finally(() => {
      activeSyncPromise = null;
    });
    return activeSyncPromise;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function extractYouTubeId(input) {
    const s = String(input || "").trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
    const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : null;
  }

  function getCanonicalClassCode(rawCode) {
    const code = String(rawCode || "").trim().toUpperCase();
    if (!code) return "";
    const matched = findValidClassByCode(code);
    return matched ? String(matched.code || code).trim().toUpperCase() : code;
  }

  function doesRecordBelongToPupil(rec, user = state.user) {
    if (!rec || !user) return false;
    const uId = String(user.userId || "").trim().toLowerCase();
    const rId = String(rec.userId || "").trim().toLowerCase();
    if (uId && rId && uId === rId) return true;
    const uName = normalizeNameForCheck(user.name);
    const rName = normalizeNameForCheck(rec.userName || rec.name);
    if (!uName || !rName || uName !== rName) return false;
    const uCls = getCanonicalClassCode(user.classCode || user.className);
    const rCls = getCanonicalClassCode(rec.classCode || rec.className);
    if (!uCls || !rCls || uCls === rCls) return true;
    const sameNamePupils = (state.pupils || []).filter(p => normalizeNameForCheck(p?.name) === uName);
    const distinctClasses = new Set(sameNamePupils.map(p => getCanonicalClassCode(p?.classCode || p?.className)).filter(Boolean));
    return distinctClasses.size <= 1;
  }

  function getUserAttempts() {
    if (!state.user) return [];
    if (state.user.role === "admin") return state.attempts;
    return (state.attempts || []).filter(a => doesRecordBelongToPupil(a, state.user));
  }

  function getUserHwSubmissions() {
    if (!state.user) return [];
    return (state.homeworkSubmissions || []).filter(s => doesRecordBelongToPupil(s, state.user));
  }

  // Helper: map question to drill category
  function getQuestionDrillCategory(q) {
    const cmd = (q.primaryCommand || "describe").toLowerCase();
    if (cmd.includes("+")) return "multicommand";
    if (["identify", "state", "name"].includes(cmd)) return "identify";
    if (["describe", "outline", "define"].includes(cmd)) return "describe";
    if (cmd === "explain") return "explain";
    if (["compare", "distinguish"].includes(cmd)) return "compare";
    if (["justify", "discuss"].includes(cmd)) return "justify";
    return "describe";
  }

  function getDrillQuestions() {
    return DATA.questions.filter(q => {
      if (getQuestionDrillCategory(q) !== state.drillCategory) return false;
      if (state.drillTopic !== "All topics" && q.topic !== state.drillTopic) return false;
      if (state.drillLevel !== "All levels" && (q.computedLevel || q.level) !== state.drillLevel) return false;
      return true;
    });
  }

  function getPracticeQuestions() {
    return DATA.questions.filter(q => {
      if (q.topic !== state.practiceTopic) return false;
      if (state.practiceSubtopic !== "All subtopics" && q.subtopic !== state.practiceSubtopic) return false;
      if ((q.computedLevel || q.level) !== state.practiceLevel) return false;
      if (state.practiceYear !== "All years" && String(q.sourceYear) !== String(state.practiceYear)) return false;
      return true;
    });
  }

  // Compute Analytics & Areas to Improve for current pupil
  function computeAnalytics() {
    const myAttempts = getUserAttempts();
    const totalAttempts = myAttempts.length;
    const avgPct = totalAttempts
      ? Math.round(myAttempts.reduce((acc, a) => acc + (Number(a.percentage) || 0), 0) / totalAttempts)
      : 0;

    // By Subtopic
    const subMap = new Map();
    myAttempts.forEach(a => {
      const q = DATA.questions.find(item => item.id === a.questionId);
      const topic = a.topic || q?.topic || "Understanding Business";
      const subtopic = a.subtopic || q?.subtopic || "General";
      const key = `${topic}||${subtopic}`;
      const entry = subMap.get(key) || { topic, subtopic, scores: [], attempts: 0 };
      entry.scores.push(Number(a.percentage) || 0);
      entry.attempts++;
      subMap.set(key, entry);
    });

    const subtopicStats = Array.from(subMap.values())
      .map(s => ({
        ...s,
        average: Math.round(s.scores.reduce((x, y) => x + y, 0) / s.scores.length)
      }))
      .sort((a, b) => a.average - b.average);

    // By Command Word Category
    const cmdMap = new Map();
    const categories = [
      { key: "identify", label: "Identify / State" },
      { key: "describe", label: "Describe / Outline" },
      { key: "explain", label: "Explain" },
      { key: "compare", label: "Compare / Distinguish" },
      { key: "justify", label: "Justify / Discuss" },
      { key: "multicommand", label: "Multi-Command (Identify & Justify)" }
    ];
    categories.forEach(c => cmdMap.set(c.key, { ...c, scores: [], attempts: 0 }));

    myAttempts.forEach(a => {
      const q = DATA.questions.find(item => item.id === a.questionId);
      const cat = q ? getQuestionDrillCategory(q) : "describe";
      const entry = cmdMap.get(cat);
      if (entry) {
        entry.scores.push(Number(a.percentage) || 0);
        entry.attempts++;
      }
    });

    const commandStats = Array.from(cmdMap.values()).map(c => ({
      ...c,
      average: c.scores.length ? Math.round(c.scores.reduce((x, y) => x + y, 0) / c.scores.length) : null
    }));

    const attemptedCommands = commandStats
      .filter(c => c.attempts > 0)
      .sort((a, b) => a.average - b.average);

    return {
      totalAttempts,
      avgPct,
      uniqueQuestionsCount: new Set(myAttempts.map(a => a.questionId)).size,
      subtopicStats,
      commandStats,
      weakestCommands: attemptedCommands
    };
  }

  function findExistingPupilByName(rawName, rawCode = "") {
    const normName = normalizeNameForCheck(rawName);
    if (normName.length < 2) return null;
    const code = getCanonicalClassCode(rawCode);
    if (code) {
      const exact = (state.pupils || []).find(
        p => normalizeNameForCheck(p?.name) === normName &&
             (getCanonicalClassCode(p?.classCode) === code || getCanonicalClassCode(p?.className) === code)
      );
      if (exact) return exact;
    }
    return (state.pupils || []).find(p => normalizeNameForCheck(p?.name) === normName) || null;
  }

  function renderLogin() {
    // Dedicated Private Teacher Login Screen (ONLY shown when opening ?teacher=1)
    if (state.showTeacherLogin) {
      return `
        <main class="login-page">
          <section class="login-panel">
            <div class="login-logo">N5</div>
            <p class="kicker">NATIONAL 5 BUSINESS MANAGEMENT · PRIVATE TEACHER PORTAL</p>
            <h1>🔒 Teacher Dashboard Sign-In</h1>
            <p class="login-lead">
              This private portal is only accessible via your personal teacher link (<code>?teacher=1</code>) and does <strong>not</strong> appear on the pupils' login page.
            </p>

            <div class="teacher-area" style="display:flex;flex-direction:column;gap:12px;margin-top:8px;padding:18px;border-radius:14px;background:#f8fafc;border:2px solid #7c3aed;">
              <div style="font-weight:800;font-size:16px;color:#7c3aed;">🎓 ${escapeHtml(state.teacherNameInput || "Teacher")} — Teacher Dashboard &amp; Class Records</div>
              <p style="margin:0;font-size:13.5px;color:var(--text-muted);">Enter your Teacher PIN below to unlock individual pupil records, saved answers, practice marks, and monthly homework results.</p>
              <div style="display:flex;flex-direction:column;gap:10px;">
                <label style="font-size:13px;font-weight:700;color:var(--text);">Teacher Display Name
                  <input type="text" id="teacher-name-field" value="${escapeHtml(state.teacherNameInput)}" placeholder="Mrs Straub (Business Teacher)" style="width:100%;margin-top:4px;padding:11px;border-radius:8px;border:1.5px solid #cbd5e1;font-size:14.5px;" />
                </label>
                <label style="font-size:13px;font-weight:700;color:var(--text);">Teacher Password / PIN
                  <input type="password" id="teacher-pin-field" value="${escapeHtml(state.teacherPinInput)}" placeholder="Enter Teacher PIN" autofocus style="width:100%;margin-top:4px;padding:11px;border-radius:8px;border:1.5px solid #7c3aed;font-size:15px;" />
                </label>
              </div>
              ${state.teacherPinError ? `<div style="color:#dc2626;font-size:13.5px;font-weight:700;padding:8px 10px;background:#fef2f2;border-radius:8px;border:1px solid #fecaca;">${escapeHtml(state.teacherPinError)}</div>` : ""}
              <button type="button" class="btn btn-primary" id="btn-teacher-login" style="width:100%;padding:13px;font-size:15px;font-weight:700;">
                🎓 Unlock Teacher Dashboard
              </button>
            </div>
          </section>
        </main>
      `;
    }

    // Pupil Login Page (Zero Teacher Login elements or buttons anywhere on this page)
    const matchedPupil = findExistingPupilByName(state.loginName, state.loginCode);
    const rem = state.rememberedPupil;
    return `
      <main class="login-page">
        <section class="login-panel">
          <div class="login-logo">N5</div>
          <p class="kicker">NATIONAL 5 BUSINESS MANAGEMENT</p>
          <h1>Welcome to your Revision Hub</h1>

          ${rem ? `
            <div style="background:#f5f3ff;border:2px solid #a78bfa;border-radius:14px;padding:12px 14px;margin-bottom:14px;">
              <div style="font-size:12px;font-weight:800;color:#6d28d9;text-transform:uppercase;letter-spacing:0.04em;">Saved on This Phone / Device</div>
              <button type="button" class="btn btn-primary" id="btn-continue-remembered" style="width:100%;margin-top:6px;padding:13px;font-size:15.5px;">
                👋 Tap to Continue as ${escapeHtml(rem.name)} (${escapeHtml(rem.className || rem.classCode)})
              </button>
            </div>
          ` : ""}

          ${state.inviteClassLabel ? `
            <div style="background:#dcfce7;border:1.5px solid #86efac;border-radius:12px;padding:11px 14px;margin-bottom:14px;color:#14532d;font-size:13.5px;">
              <strong>🏫 Joining Class: ${escapeHtml(state.inviteClassLabel)}</strong><br/>
              Your class code is already filled in below — just type your <strong>full name</strong> and tap Enter!
            </div>
          ` : ""}

          <p class="login-lead">
            <strong>Returning pupils:</strong> just type your <strong>full name</strong> to log straight back in!<br/>
            <span style="font-size:13.5px;">First-time pupils: enter your name and class code (<strong>4GBM1</strong>, <strong>4FBM2</strong>, <strong>4CBM3</strong>, or <strong>ABCD</strong>) once.</span>
          </p>

          <form class="pupil-form" id="pupil-login-form">
            <label for="pupil-name">Your full name</label>
            <input
              id="pupil-name"
              type="text"
              autocomplete="name"
              placeholder="e.g. Erin Newton"
              value="${escapeHtml(state.loginName)}"
              required
              minlength="2"
              maxlength="100"
            />

            <div id="pupil-recognition-hint" style="font-size:13px;font-weight:600;min-height:20px;color:${matchedPupil ? "var(--success)" : "var(--text-muted)"};">
              ${matchedPupil
                ? `✓ Returning pupil recognised: ${escapeHtml(matchedPupil.name)} (${escapeHtml(matchedPupil.className || matchedPupil.classCode)} · Code ${escapeHtml(matchedPupil.classCode)}) — no class code needed!`
                : "Already logged in before? Leave the class code box blank."}
            </div>

            <label for="class-code">Class code <span style="font-weight:500;color:var(--text-muted);">(First time only — leave blank if you've logged in before)</span></label>
            <input
              id="class-code"
              type="text"
              autocomplete="off"
              placeholder="Optional for returning pupils (4GBM1, 4FBM2, 4CBM3, ABCD)"
              value="${escapeHtml(state.loginCode)}"
              maxlength="20"
            />

            ${state.loginError ? `<p role="alert" style="color:var(--danger);font-size:13.5px;margin:0;font-weight:600;">${escapeHtml(state.loginError)}</p>` : ""}

            <button type="submit" class="btn btn-primary" style="margin-top:4px;width:100%;padding:12px;">
              Enter Revision Hub (Pupil)
            </button>
          </form>

          <!-- ADD TO PHONE HOME SCREEN APP ICON BUTTON -->
          <div style="margin-top:14px;padding:12px;border-radius:12px;background:#f5f3ff;border:1.5px solid #c4b5fd;">
            <button type="button" class="btn btn-primary" id="btn-install-phone-app" style="width:100%;padding:11px;background:#7c3aed;font-size:14px;">
              📲 Add "N5 Business" App Button to My Phone Screen
            </button>
            ${state.showPhoneAppModal ? `
              <div style="margin-top:10px;padding:12px;background:#ffffff;border-radius:10px;border:1px solid #cbd5e1;font-size:13px;line-height:1.5;color:var(--text);">
                <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
                  <div style="width:42px;height:42px;border-radius:10px;background:#7c3aed;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;flex-shrink:0;">
                    <span style="font-size:16px;line-height:1;">N5</span>
                    <span style="font-size:6px;">BUSINESS</span>
                  </div>
                  <div>
                    <strong>How to put this App Icon on your Phone Screen (takes 5 seconds):</strong>
                  </div>
                </div>
                <div style="margin-bottom:6px;">🍎 <strong>On iPhone (Safari):</strong><br/>1. Tap the <strong>Share</strong> button <strong>(square with arrow ↑)</strong> at the bottom of Safari.<br/>2. Scroll down and tap <strong>"Add to Home Screen" (➕)</strong>, then tap <strong>Add</strong>.</div>
                <div>🤖 <strong>On Android (Chrome):</strong><br/>1. Tap the <strong>3 dots (⋮)</strong> in the top-right corner of Chrome.<br/>2. Tap <strong>"Add to Home screen"</strong> or <strong>"Install app"</strong>.</div>
                <div style="margin-top:8px;color:#7c3aed;font-weight:700;">✓ Once added, tapping the N5 Business icon on your phone opens straight into your account!</div>
              </div>
            ` : ""}
          </div>

          <div class="login-features">
            <div>✓ <strong>Returning Pupils:</strong> Sign in with <strong>just your name</strong> (all 41 existing pupils already linked!)</div>
            <div>✓ <strong>First-Time Class Codes:</strong> <code>4GBM1</code> (4GBM) · <code>4FBM2</code> (4FBM) · <code>4CBM3</code> (4CBM) · <code>ABCD</code> (4E)</div>
            <div>✓ <strong>NEW:</strong> SQA Command Word Drills (Identify · Describe · Explain) &amp; YouTube Videos</div>
          </div>
        </section>
      </main>
    `;
  }

  function renderFeedbackCard(res, q) {
    if (!res) return "";
    const statusClass = res.marks === res.maxMarks ? "full-marks" : res.marks > 0 ? "partial-marks" : "zero-marks";
    return `
      <div class="feedback-box ${statusClass}">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <strong style="font-size:16px;">SQA Auto-Marker Result: ${res.marks} / ${res.maxMarks} marks (${res.percentage}%)</strong>
          <span class="badge ${res.commandPassed ? "badge-success" : "badge-warning"}">
            ${res.commandPassed ? "✓ Command Word Applied" : "⚠ Command Word Tip"}
          </span>
        </div>
        ${res.attemptStatusNote ? `<p style="margin:0 0 8px 0;font-size:12.5px;font-weight:700;color:#4338ca;background:#eef2ff;padding:6px 10px;border-radius:7px;border:1px solid #c7d2fe;">${escapeHtml(res.attemptStatusNote)}</p>` : ""}
        <p style="margin:0 0 10px 0;font-size:14px;">${escapeHtml(res.feedback)}</p>

        ${res.awardedPoints && res.awardedPoints.length > 0 ? `
          <div style="margin-top:10px;">
            <strong style="color:var(--success);font-size:13.5px;">✓ Credited SQA Marking Points:</strong>
            <ul class="point-list" style="color:var(--text);">
              ${res.awardedPoints.map(pt => `<li>${escapeHtml(pt)}</li>`).join("")}
            </ul>
          </div>
        ` : ""}

        ${res.improvements && res.improvements.length > 0 ? `
          <div style="margin-top:10px;">
            <strong style="color:var(--warning);font-size:13.5px;">→ How to Improve / Missing SQA Points:</strong>
            <ul class="point-list" style="color:var(--text);">
              ${res.improvements.map(pt => `<li>${escapeHtml(pt)}</li>`).join("")}
            </ul>
          </div>
        ` : ""}

        <div style="margin-top:12px;padding-top:12px;border-top:1px solid rgba(15,23,42,0.12);">
          <strong style="font-size:13.5px;display:block;margin-bottom:4px;">SQA Model Answer:</strong>
          <div class="no-copy-model" oncopy="return false;" oncut="return false;" oncontextmenu="return false;" style="white-space:pre-line;font-size:13.5px;background:rgba(255,255,255,0.75);padding:10px 12px;border-radius:8px;border:1px solid var(--border);">
            ${escapeHtml(res.modelAnswer || q?.solution || "")}
          </div>
        </div>
      </div>
    `;
  }

  const LIVE_SQA_BANNED_RULES = [
    { re: /\bmoney\b/i, word: "money", tip: "profit, sales revenue, cash flow, or capital" },
    { re: /\bcheaper?\b/i, word: "cheap / cheaper", tip: "lower unit costs, reduced expenses, or competitive pricing" },
    { re: /\b(better|good|nice)\b/i, word: "better / good", tip: "higher quality, increased efficiency, or stronger brand reputation" },
    { re: /\b(faster|quicker)\b/i, word: "faster / quicker", tip: "reduced lead time, higher productivity, or quicker output" },
    { re: /\beasier\b/i, word: "easier", tip: "more efficient, streamlined, or reduces human error" },
    { re: /\b(lots of|a lot of|loads of|stuff|things)\b/i, word: "vague wording", tip: "specific Business Management terminology" },
    { re: /\b(happy|unhappy)\b/i, word: "happy / unhappy", tip: "higher staff motivation, lower turnover, or customer satisfaction" }
  ];

  function detectSqaBannedWords(text) {
    const val = String(text || "");
    if (!val.trim()) return [];
    const hits = [];
    for (const rule of LIVE_SQA_BANNED_RULES) {
      if (rule.re.test(val)) hits.push({ word: rule.word, tip: rule.tip });
    }
    return hits.slice(0, 3);
  }

  function getCommandScaffold(command, marks) {
    const cmd = String(command || "").toLowerCase().trim();
    const m = Math.max(2, Number(marks) || 2);
    if (cmd.includes("compare")) {
      return {
        title: `Compare Scaffold (${m} marks — use "whereas" or "both")`,
        chips: [
          "Both organisations ... ",
          "However, ... whereas ... ",
          "A further difference is that ... whereas ... "
        ]
      };
    }
    if (cmd.includes("discuss")) {
      return {
        title: `Discuss Scaffold (${m} marks — give advantages & disadvantages)`,
        chips: [
          "An advantage is ... which means that ... ",
          "However, a disadvantage is ... which could lead to ... ",
          "Another impact on the business is ... "
        ]
      };
    }
    if (cmd.includes("justify")) {
      return {
        title: `Justify Scaffold (${m} marks — say WHY it is a good choice)`,
        chips: [
          "This is effective because ... which leads to ... ",
          "As a result, the business benefits from ... ",
          "This helps achieve the objective of ... "
        ]
      };
    }
    if (cmd.includes("explain")) {
      return {
        title: `Explain Scaffold (${m} marks — Point + Business Impact)`,
        chips: [
          "One point is ... which means that ... ",
          "This leads to ... for the business. ",
          "Another reason is ... resulting in ... "
        ]
      };
    }
    if (cmd.includes("distinguish")) {
      return {
        title: `Distinguish Scaffold (${m} marks — clear contrast)`,
        chips: [
          "Whereas ... does ..., the other ... ",
          "A key difference is that ... while ... "
        ]
      };
    }
    return {
      title: `Describe / Outline Scaffold (${m} marks — ${m} clear developed points)`,
      chips: [
        "1) One feature/point is ... ",
        "2) In addition, ... ",
        "3) This involves ... which means ... "
      ]
    };
  }

  function renderAnswerToolsRow(opts = {}) {
    const locked = Boolean(opts.locked);
    const marks = Number(opts.marks) || 0;
    const cmd = String(opts.command || "").toLowerCase().trim();
    const isPureId = /^(identify|state|name|give)$/.test(cmd);
    const isCalc = cmd.includes("calculate");
    const showScaffold = !locked && marks >= 2 && !isCalc;
    let markTip = "";
    if (!locked && marks >= 2 && !isCalc) {
      markTip = isPureId
        ? `🎯 ${marks} marks: give ${marks} separate points`
        : `🎯 ${marks} marks: give ${marks} separate points OR develop your points ("which means that… leading to…")`;
    }
    const scaffold = showScaffold ? getCommandScaffold(cmd, marks) : null;
    return `
      <div class="answer-tools-row no-print">
        ${!locked ? `<button type="button" class="btn-tool" data-dictate-answer="1" title="Speak your answer using your microphone (UK English)">🎤 Speak Answer</button>` : ""}
        <button type="button" class="btn-tool" data-read-my-answer="1" title="Listen to your own written answer read aloud to check for sense and spelling">🔊 Read My Answer</button>
        ${showScaffold ? `<button type="button" class="btn-tool" data-toggle-scaffold="1" aria-expanded="false" title="Open SQA sentence starters to help build a full-mark answer">🧱 Answer Scaffold</button>` : ""}
        ${markTip ? `<span style="font-size:12px;font-weight:700;color:#4338ca;background:#eef2ff;border:1px solid #c7d2fe;padding:4px 9px;border-radius:999px;">${escapeHtml(markTip)}</span>` : ""}
      </div>
      ${showScaffold ? `
        <div class="answer-scaffold-box no-print" data-scaffold-box="1" hidden>
          <strong style="color:var(--primary);display:block;">🧱 ${escapeHtml(scaffold.title)}</strong>
          <span style="font-size:11.5px;color:var(--text-muted);">Tap any starter below to insert it into your answer box:</span>
          <div class="scaffold-chips-row">
            ${scaffold.chips.map(ch => `<button type="button" class="scaffold-chip" data-insert-starter="${escapeHtml(ch)}">+ ${escapeHtml(ch.trim())}</button>`).join("")}
          </div>
        </div>
      ` : ""}
      ${!locked ? `<div class="live-banned-alert no-print" data-live-banned-alert="1" hidden></div>` : ""}
    `;
  }

  function renderTeacherCommentBanner(record) {
    if (!record) return "";
    const comment = String(record.teacherComment || "").trim();
    const overridden = Boolean(record.teacherOverridden);
    if (!comment && !overridden) return "";
    const reviewer = record.teacherReviewedBy || "Your Teacher";
    return `
      <div class="teacher-comment-banner">
        <div style="font-weight:800;font-size:12.5px;color:var(--primary);margin-bottom:3px;">
          👩‍🏫 Teacher Feedback (${escapeHtml(reviewer)})${overridden ? ` · Updated Mark: ${record.marks}/${record.marksAvailable} (${record.percentage}%)` : ""}
        </div>
        ${comment ? `<div style="white-space:pre-wrap;">${escapeHtml(comment)}</div>` : `<div style="font-size:13px;color:var(--text-secondary);">Your teacher has reviewed and updated your mark.</div>`}
      </div>
    `;
  }

  function renderDrillsTab(analytics) {
    const drillCats = [
      { key: "identify", title: "1. Identify Drill", sub: "Identify · State · Name", desc: "Fast 1-mark recall points" },
      { key: "describe", title: "2. Describe Drill", sub: "Describe · Outline · Define", desc: "Full descriptive sentences" },
      { key: "explain", title: "3. Explain Drill", sub: "Explain (Cause → Impact)", desc: "'which means that / leading to'" },
      { key: "compare", title: "4. Compare Drill", sub: "Compare · Distinguish", desc: "Use 'whereas' & 'both'" },
      { key: "justify", title: "5. Justify & Discuss", sub: "Justify · Discuss", desc: "Reasons, advantages & drawbacks" },
      { key: "multicommand", title: "6. Multi-Command", sub: "Identify & Justify / Explain", desc: "Complete both parts for full marks" }
    ];

    const guide = DATA.commandWordGuides[state.drillCategory] || DATA.commandWordGuides.identify;
    const questions = getDrillQuestions();
    const safeIdx = questions.length ? Math.min(state.drillIndex, questions.length - 1) : 0;
    const currentQ = questions[safeIdx];
    const activeCatMeta = drillCats.find(c => c.key === state.drillCategory) || drillCats[0];

    return `
      <section class="section-panel">
        <div class="drill-header-row">
          <div>
            <p class="kicker">SQA COMMAND WORD DRILL HUB · 172 PAST-PAPER QUESTIONS</p>
            <h2 style="margin-bottom:4px;">Targeted Command Word Drills — Instant Marking &amp; Feedback</h2>
            <p style="margin:0;color:var(--text-secondary);font-size:13.5px;">
              Tap any command word below (<strong>Identify</strong>, <strong>Describe</strong>, <strong>Explain</strong>, <strong>Compare</strong>, <strong>Justify</strong>, or <strong>Multi-Command</strong>) to drill 26–39 authentic SQA past-paper questions right away.
            </p>
          </div>
          <div class="drill-filter-bar">
            <select id="drill-topic-select" aria-label="Filter drill by course area">
              <option value="All topics" ${state.drillTopic === "All topics" ? "selected" : ""}>All 5 Course Areas</option>
              ${Object.keys(DATA.courseAreas).map(t => `<option value="${escapeHtml(t)}" ${state.drillTopic === t ? "selected" : ""}>${escapeHtml(t)}</option>`).join("")}
            </select>
            <select id="drill-level-select" aria-label="Filter drill by difficulty level">
              <option value="All levels" ${state.drillLevel === "All levels" ? "selected" : ""}>All Difficulty Levels (A/B/C)</option>
              <option value="C" ${state.drillLevel === "C" ? "selected" : ""}>Level C — Support</option>
              <option value="B" ${state.drillLevel === "B" ? "selected" : ""}>Level B — Standard N5</option>
              <option value="A" ${state.drillLevel === "A" ? "selected" : ""}>Level A — Challenge</option>
            </select>
          </div>
        </div>

        <!-- 6 COMMAND WORD DRILL BUTTONS (2-Column Mobile Grid / 6-Column Desktop) -->
        <div class="drill-selector-grid">
          ${drillCats.map(c => {
            const isActive = state.drillCategory === c.key;
            const count = DATA.questions.filter(q => getQuestionDrillCategory(q) === c.key).length;
            const stat = analytics.commandStats.find(s => s.key === c.key);
            const avgBadge = stat && stat.attempts > 0 ? `${stat.average}% avg · ${count} Qs` : `${count} SQA Qs`;
            return `
              <button type="button" class="drill-pill-card ${isActive ? "active" : ""}" data-drill-cat="${c.key}" aria-pressed="${isActive}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:4px;">
                  <span class="badge ${isActive ? "badge-active-pill" : ""}">${escapeHtml(avgBadge)}</span>
                  ${isActive ? `<span style="font-size:11px;font-weight:800;color:#ffffff;">✓ ACTIVE</span>` : ""}
                </div>
                <h4>${escapeHtml(c.title)}</h4>
                <p><strong>${escapeHtml(c.sub)}</strong><span class="drill-desc-text"> · ${escapeHtml(c.desc)}</span></p>
              </button>
            `;
          }).join("")}
        </div>

        <div class="two-col-layout">
          <div id="drill-question-card">
            ${!currentQ ? `
              <div class="question-card">
                <p style="margin:0 0 10px 0;">No drill questions match that exact filter combination.</p>
                <button type="button" class="btn btn-primary btn-sm" id="btn-reset-drill-filters">
                  ↺ Reset Filters to Show All ${DATA.questions.filter(q => getQuestionDrillCategory(q) === state.drillCategory).length} ${escapeHtml(activeCatMeta.title)} Questions
                </button>
              </div>
            ` : `
              <!-- ACTIVE DRILL QUESTION CARD (Placed FIRST so mobile users see it immediately!) -->
              <div class="question-card" style="border:2px solid var(--primary);box-shadow:var(--shadow-md);">
                <!-- TOP QUICK-SWITCH BAR: Prev / Jump to Question Dropdown / Next -->
                <div class="question-nav-bar">
                  <button type="button" class="btn btn-outline btn-sm" id="btn-top-prev-drill">
                    ← Prev
                  </button>
                  <select id="drill-question-jump" aria-label="Jump to drill question" style="flex:1;min-width:160px;font-weight:700;border-color:var(--primary);background:#f5f3ff;">
                    ${questions.map((qItem, qIdx) => `
                      <option value="${qIdx}" ${qIdx === safeIdx ? "selected" : ""}>
                        Q${qIdx + 1} of ${questions.length} · ${escapeHtml(String(qItem.sourceYear))} Q${escapeHtml(String(qItem.sourceQuestion).replace(/^Q/i, ""))} (${escapeHtml(qItem.subtopic)})
                      </option>
                    `).join("")}
                  </select>
                  <button type="button" class="btn btn-primary btn-sm" id="btn-top-next-drill">
                    Next →
                  </button>
                </div>

                <!-- COMPACT COMMAND WORD BLUEPRINT & YOUTUBE GUIDE TOGGLE BAR -->
                <div style="margin:10px 0;padding:10px 12px;border-radius:10px;background:#f5f3ff;border:1px solid #c4b5fd;">
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                    <div style="font-size:13px;">
                      <strong style="color:#7c3aed;">🎯 ${escapeHtml(guide.command.toUpperCase())} Rule:</strong>
                      <span>${escapeHtml(guide.formula)}</span>
                    </div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button type="button" class="btn btn-outline btn-sm" id="btn-toggle-drill-blueprint" style="background:#fff;">
                        📖 ${state.drillShowBlueprint ? "Hide Example" : "Full-Mark Example"}
                      </button>
                      <button type="button" class="btn btn-outline btn-sm" id="btn-toggle-drill-video" style="background:#fff;">
                        ▶ ${state.drillShowVideo ? "Hide Video" : "YouTube Guide"}
                      </button>
                    </div>
                  </div>

                  ${state.drillShowBlueprint ? `
                    <div style="margin-top:10px;padding-top:10px;border-top:1px solid #c4b5fd;">
                      <p style="margin:0 0 8px 0;font-size:13px;color:var(--text-secondary);">${escapeHtml(guide.rule)}</p>
                      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;font-size:12.5px;">
                        <div style="background:#dcfce7;border:1px solid #86efac;padding:9px;border-radius:8px;">
                          <strong style="color:#15803d;">✓ Full-Mark Example (${escapeHtml(guide.examplePrompt)}):</strong>
                          <div style="white-space:pre-line;margin-top:4px;">${escapeHtml(guide.goodAnswer)}</div>
                        </div>
                        <div style="background:#fee2e2;border:1px solid #fca5a5;padding:9px;border-radius:8px;">
                          <strong style="color:#b91c1c;">✗ Common Mistake to Avoid:</strong>
                          <div style="white-space:pre-line;margin-top:4px;">${escapeHtml(guide.badAnswer)}</div>
                        </div>
                      </div>
                    </div>
                  ` : ""}

                  ${state.drillShowVideo ? `
                    <div class="video-card" style="margin-top:10px;margin-bottom:2px;">
                      <div class="video-header">
                        <h4>▶ ${escapeHtml(guide.videoTitle)}</h4>
                        <a href="https://www.youtube.com/watch?v=${escapeHtml(guide.videoId)}" target="_blank" rel="noopener" class="btn btn-soft btn-sm">
                          Open on YouTube ↗
                        </a>
                      </div>
                      <div class="video-frame-wrap">
                        <iframe
                          src="https://www.youtube-nocookie.com/embed/${escapeHtml(guide.videoId)}?rel=0&playsinline=1&modestbranding=1"
                          title="${escapeHtml(guide.videoTitle)}"
                          referrerpolicy="strict-origin-when-cross-origin"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowfullscreen
                        ></iframe>
                      </div>
                    </div>
                  ` : ""}
                </div>

                <!-- QUESTION METADATA BADGES -->
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <span class="badge badge-primary">Command: ${escapeHtml(currentQ.primaryCommand.toUpperCase())}</span>
                    <span class="badge" style="font-weight:700;">${currentQ.marks} ${currentQ.marks === 1 ? "mark" : "marks"}</span>
                    <span class="badge">Level ${escapeHtml(currentQ.computedLevel || currentQ.level || "B")}</span>
                    <span class="badge">${escapeHtml(currentQ.topic)} · ${escapeHtml(currentQ.subtopic)}</span>
                    <span class="badge">SQA ${escapeHtml(String(currentQ.sourceYear))} · Q${escapeHtml(String(currentQ.sourceQuestion).replace(/^Q/i, ""))}</span>
                  </div>
                </div>

                ${currentQ.paperUrl || currentQ.markingUrl ? `
                  <div style="font-size:12.5px;margin-bottom:8px;display:flex;gap:10px;flex-wrap:wrap;">
                    ${currentQ.paperUrl ? `<a href="${escapeHtml(currentQ.paperUrl)}" target="_blank" rel="noopener" style="color:var(--primary);font-weight:600;">📄 Open SQA ${escapeHtml(String(currentQ.sourceYear))} paper ↗</a>` : ""}
                    ${currentQ.markingUrl ? `<a href="${escapeHtml(currentQ.markingUrl)}" target="_blank" rel="noopener" style="color:var(--primary);font-weight:600;">✓ Official SQA marking instructions ↗</a>` : ""}
                  </div>
                ` : ""}

                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin:8px 0 12px 0;">
                  <h3 style="font-size:17.5px;margin:0;line-height:1.45;flex:1;">
                    ${escapeHtml(currentQ.text)}
                  </h3>
                  <button type="button" class="btn btn-outline btn-sm no-print" data-read-text="${escapeHtml(`${currentQ.text} (${currentQ.marks} ${currentQ.marks === 1 ? "mark" : "marks"})`)}" title="Read question aloud" aria-label="Read question aloud" style="white-space:nowrap;">🔊 Read Aloud</button>
                </div>

                <label for="drill-answer-box" style="font-weight:600;font-size:13.5px;display:block;margin-bottom:6px;">
                  Your answer (aim for ${currentQ.marks} distinct ${currentQ.marks === 1 ? "point" : "points"}${currentQ.marks >= 2 ? " or developed points" : ""}):
                </label>
                ${renderAnswerToolsRow({ marks: currentQ.marks, command: currentQ.primaryCommand })}
                <textarea
                  id="drill-answer-box"
                  rows="4"
                  placeholder="Write your SQA answer here using bullet points…"
                >${escapeHtml(state.drillAnswer)}</textarea>

                ${state.drillEmptyError ? `
                  <div role="alert" style="margin-top:8px;padding:10px 12px;border-radius:8px;background:#fffbeb;border:1.5px solid #f59e0b;color:#b45309;font-size:13.5px;font-weight:600;">
                    ${escapeHtml(state.drillEmptyError)}
                  </div>
                ` : ""}

                <div class="drill-action-buttons">
                  <button type="button" class="btn btn-primary" id="btn-mark-drill">
                    ✓ Mark Straight Away
                  </button>
                  <button type="button" class="btn btn-outline" id="btn-drill-hint">
                    💡 ${state.drillShowHint ? "Hide Hint" : "Show Hint"}
                  </button>
                  <button type="button" class="btn btn-outline" id="btn-drill-solution">
                    👁 ${state.drillShowSolution ? "Hide Model Answer" : "SQA Model Answer"}
                  </button>
                </div>

                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid var(--border);">
                  <button type="button" class="btn btn-outline btn-sm" id="btn-prev-drill" style="flex:1;">
                    ← Previous Question
                  </button>
                  <button type="button" class="btn btn-soft btn-sm" id="btn-next-drill" style="flex:1;">
                    Next Drill Question →
                  </button>
                </div>

                ${state.drillShowHint ? `
                  <div style="margin-top:12px;padding:12px;background:var(--warning-bg);border:1px solid var(--warning-border);border-radius:8px;font-size:13.5px;">
                    <strong>💡 SQA Hint:</strong> ${escapeHtml(currentQ.hint)}
                    <div style="margin-top:4px;color:var(--text-secondary);"><strong>Marking Rule:</strong> ${escapeHtml(currentQ.markingRule)}</div>
                  </div>
                ` : ""}

                ${state.drillShowSolution ? `
                  <div style="margin-top:12px;padding:14px;background:#f0fdf4;border:1.5px solid #86efac;border-radius:10px;font-size:13.5px;">
                    <strong style="color:#15803d;display:block;margin-bottom:6px;">✓ Official SQA Model Answer &amp; Marking Points (${currentQ.marks} marks):</strong>
                    <div style="white-space:pre-line;background:#ffffff;padding:10px 12px;border-radius:8px;border:1px solid #bbf7d0;margin-bottom:8px;">${escapeHtml(currentQ.solution || (currentQ.acceptedPoints || []).map(p => `• ${p} (1)`).join("\n"))}</div>
                    <div style="font-size:12.5px;color:#166534;"><strong>SQA Marking Rule:</strong> ${escapeHtml(currentQ.markingRule)}</div>
                  </div>
                ` : ""}

                ${renderFeedbackCard(state.drillResult, currentQ)}
              </div>
            `}
          </div>

          <!-- Right Sidebar: Live Command Word Mastery & Areas to Improve -->
          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="side-card">
              <h3 style="font-size:16px;margin-bottom:8px;">Command Word Mastery</h3>
              <p style="font-size:13px;color:var(--text-secondary);margin:0 0 12px 0;">
                Your live score across every SQA command word type. Tap any row to switch to that drill:
              </p>
              <div style="display:flex;flex-direction:column;gap:10px;">
                ${analytics.commandStats.map(c => {
                  const pct = c.average ?? 0;
                  const barColor = c.attempts === 0 ? "#cbd5e1" : pct >= 70 ? "#15803d" : pct >= 50 ? "#d97706" : "#b91c1c";
                  const isCurrent = state.drillCategory === c.key;
                  return `
                    <button type="button" class="mastery-row-btn ${isCurrent ? "active" : ""}" data-drill-cat="${c.key}">
                      <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:4px;width:100%;">
                        <span>${isCurrent ? "▶ " : ""}${escapeHtml(c.label)}</span>
                        <span>${c.attempts === 0 ? "Tap to drill →" : `${pct}% (${c.attempts})`}</span>
                      </div>
                      <div style="height:8px;background:#e2e8f0;border-radius:99px;overflow:hidden;width:100%;">
                        <div style="height:100%;width:${c.attempts === 0 ? 0 : pct}%;background:${barColor};"></div>
                      </div>
                    </button>
                  `;
                }).join("")}
              </div>
            </div>

            <div class="side-card">
              <h3 style="font-size:16px;margin-bottom:8px;">Areas to Improve (Tracked Automatically)</h3>
              ${analytics.subtopicStats.length === 0 ? `
                <p style="font-size:13px;color:var(--text-muted);margin:0;">
                  Mark your first drill question and your weakest topics &amp; command words will appear here automatically.
                </p>
              ` : `
                <div style="display:flex;flex-direction:column;gap:10px;">
                  ${analytics.subtopicStats.slice(0, 4).map(s => `
                    <div style="background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:10px;">
                      <div style="display:flex;justify-content:space-between;align-items:center;">
                        <strong style="font-size:13.5px;">${escapeHtml(s.subtopic)}</strong>
                        <span class="badge ${s.average >= 70 ? "badge-success" : s.average >= 50 ? "badge-warning" : "badge-danger"}">
                          ${s.average}% avg
                        </span>
                      </div>
                      <p style="margin:3px 0 8px 0;font-size:12px;color:var(--text-muted);">
                        ${escapeHtml(s.topic)} · ${s.attempts} ${s.attempts === 1 ? "attempt" : "attempts"}
                      </p>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button type="button" class="btn btn-outline btn-sm" data-open-lesson="${escapeHtml(s.topic)}||${escapeHtml(s.subtopic)}">
                          Watch Video &amp; Notes
                        </button>
                        <button type="button" class="btn btn-soft btn-sm" data-drill-topic="${escapeHtml(s.topic)}">
                          Drill Topic
                        </button>
                      </div>
                    </div>
                  `).join("")}
                </div>
              `}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderLessonsTab() {
    const topicLessons = DATA.lessons.filter(l => l.topic === state.lessonTopic);
    const activeLesson = topicLessons.find(l => l.title === state.lessonTitle) || topicLessons[0] || DATA.lessons[0];
    const guide = (window.SQA_LESSON_GUIDES && window.SQA_LESSON_GUIDES[activeLesson.title]) || null;
    const customVid = state.customVideos[activeLesson.title];
    const videoId = customVid?.videoId || activeLesson.video?.videoId || "";
    const videoTitle = customVid?.title || activeLesson.video?.title || activeLesson.title;

    const defs = activeLesson.definitions || [];
    const safeCardIdx = defs.length ? state.flashcardIdx % defs.length : 0;
    const activeCard = defs[safeCardIdx];

    const specOutcomes = (guide && Array.isArray(guide.specOutcomes)) ? guide.specOutcomes : [];
    const mergedPoints = [
      ...(activeLesson.points || []),
      ...((guide && Array.isArray(guide.deepNotes)) ? guide.deepNotes : [])
    ];
    const lessonMistakes = (activeLesson.mistakes && activeLesson.mistakes.length)
      ? activeLesson.mistakes
      : ((guide && Array.isArray(guide.mistakes)) ? guide.mistakes : []);
    const lessonModel = activeLesson.model || (guide && guide.model) || "";
    const lessonTasks = (activeLesson.tasks && activeLesson.tasks.length)
      ? activeLesson.tasks
      : ((guide && Array.isArray(guide.tasks)) ? guide.tasks : []);
    const lessonReadAloudText = `${activeLesson.title}. ${activeLesson.overview || ""} ${specOutcomes.length ? "What you must know for Qualifications Scotland National 5: " + specOutcomes.join(" ") : ""} Key revision notes: ${mergedPoints.slice(0, 6).join(" ")}`;

    return `
      <section class="section-panel">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
          <div>
            <p class="kicker">QUALIFICATIONS SCOTLAND COURSE SPEC · NOTES, FLASHCARDS &amp; VIDEOS</p>
            <h2 style="margin-bottom:4px;">${DATA.lessons.length} Qualifications Scotland National 5 Lessons</h2>
            <p style="margin:0;color:var(--text-secondary);font-size:14px;">
              Strictly aligned to the official Qualifications Scotland (SQA) National 5 Business Management Course Specification — watch the matched video, review exam outcomes &amp; catch-up notes, flip key-term flashcards, and test yourself.
            </p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" data-launch-topic-quiz="${escapeHtml(activeLesson.topic)}" style="background:#0284c7;border-color:#0284c7;">
              🎯 Quiz Me on ${escapeHtml(activeLesson.topic)}
            </button>
            <button type="button" class="btn btn-soft btn-sm" data-drill-topic="${escapeHtml(activeLesson.topic)}">
              ⚡ Drill ${escapeHtml(activeLesson.topic)} Questions
            </button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-open-lesson-worksheet" data-worksheet-lesson="${escapeHtml(activeLesson.title)}" style="background:#0f766e;border-color:#0f766e;">
              📄 A4 Lesson Worksheet
            </button>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.print()">
              🖨 Print Catch-Up Notes
            </button>
          </div>
        </div>

        <!-- 5 Course Area Filter Buttons -->
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
          ${Object.keys(DATA.courseAreas).map(topic => `
            <button
              type="button"
              class="btn ${state.lessonTopic === topic ? "btn-primary" : "btn-outline"} btn-sm"
              data-select-lesson-topic="${escapeHtml(topic)}"
            >
              ${escapeHtml(topic)}
            </button>
          `).join("")}
        </div>

        <div class="lesson-layout">
          <!-- Left Lesson Navigation -->
          <aside class="side-card" style="display:flex;flex-direction:column;gap:6px;">
            <strong style="font-size:13px;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px;">
              ${escapeHtml(state.lessonTopic)} (${topicLessons.length} Lessons)
            </strong>
            ${topicLessons.map((l, idx) => `
              <button
                type="button"
                class="btn ${activeLesson.title === l.title ? "btn-primary" : "btn-outline"}"
                style="justify-content:flex-start;text-align:left;padding:9px 12px;font-size:13.5px;"
                data-select-lesson-title="${escapeHtml(l.title)}"
              >
                <span>${idx + 1}. ${escapeHtml(l.title)}</span>
              </button>
            `).join("")}
          </aside>

          <!-- Main Lesson Content + Matched YouTube Video + Flashcards -->
          <article class="question-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                <span class="badge badge-primary">${escapeHtml(activeLesson.topic)}</span>
                <span class="badge">SCQF Level 5 · ${defs.length} Key Terms</span>
              </div>
              <button type="button" class="btn btn-outline btn-sm no-print" data-read-text="${escapeHtml(lessonReadAloudText)}" title="Listen to this lesson read aloud">
                🔊 Listen to Lesson Notes
              </button>
            </div>

            <h2 style="margin:8px 0 8px 0;font-size:22px;">${escapeHtml(activeLesson.title)}</h2>
            <p style="font-size:15px;color:var(--text-secondary);margin-top:0;">
              ${escapeHtml(activeLesson.overview)}
            </p>

            ${specOutcomes.length ? `
              <div class="sqa-spec-box">
                <strong style="display:block;font-size:13.5px;color:#4338ca;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.03em;">
                  🏴󠁧󠁢󠁳󠁣󠁴󠁿 Qualifications Scotland (SQA) N5 Spec — What You Must Know
                </strong>
                <ul class="point-list" style="margin:0;font-size:13.5px;">
                  ${specOutcomes.map(o => `<li style="margin-bottom:5px;">${escapeHtml(o)}</li>`).join("")}
                </ul>
              </div>
            ` : ""}

            <!-- MATCHED YOUTUBE VIDEO PLAYER -->
            <div class="video-card">
              <div class="video-header">
                <div>
                  <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#93c5fd;font-weight:700;display:block;">
                    MATCHED YOUTUBE REVISION VIDEO
                  </span>
                  <h4>▶ ${escapeHtml(videoTitle)}</h4>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  ${videoId ? `
                    <a href="https://www.youtube.com/watch?v=${escapeHtml(videoId)}" target="_blank" rel="noopener" class="btn btn-soft btn-sm">
                      Watch on YouTube ↗
                    </a>
                  ` : ""}
                  <a href="https://www.youtube.com/results?search_query=Your+Business+Tutor+N5+Business+Management+${encodeURIComponent(activeLesson.title)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="background:#4c1d95;color:#fff;border-color:#7c3aed;">
                    Your Business Tutor (N5) ↗
                  </a>
                </div>
              </div>
              ${videoId ? `
                <div class="video-frame-wrap">
                  <iframe
                    src="https://www.youtube-nocookie.com/embed/${escapeHtml(videoId)}?rel=0&playsinline=1&modestbranding=1"
                    title="${escapeHtml(videoTitle)}"
                    referrerpolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowfullscreen
                  ></iframe>
                </div>
              ` : `
                <div style="padding:20px 16px;background:linear-gradient(135deg,#2e1065 0%,#4c1d95 100%);text-align:center;">
                  <p style="margin:0 0 12px 0;color:#ede9fe;font-size:14px;">Watch Scottish National 5 Business Management videos for <strong>${escapeHtml(activeLesson.title)}</strong>:</p>
                  <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                    <a href="https://www.youtube.com/@ScottishEducationalVideos/videos" target="_blank" rel="noopener" class="btn btn-primary btn-sm">▶ @ScottishEducationalVideos ↗</a>
                    <a href="https://www.youtube.com/results?search_query=Your+Business+Tutor+N5+Business+Management+${encodeURIComponent(activeLesson.title)}" target="_blank" rel="noopener" class="btn btn-soft btn-sm">▶ Your Business Tutor (N5) ↗</a>
                  </div>
                </div>
              `}
              <div class="video-footer">
                <span>${escapeHtml(activeLesson.video?.summary || "Watch this video alongside the key points below for missed classes or exam revision.")}</span>
                <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px;width:100%;">
                  <a href="https://www.youtube.com/@ScottishEducationalVideos/videos" target="_blank" rel="noopener" style="color:#ddd6fe;font-weight:700;text-decoration:underline;">▶ @ScottishEducationalVideos ↗</a>
                  <a href="https://www.youtube.com/results?search_query=Your+Business+Tutor+N5+Business+Management+${encodeURIComponent(activeLesson.title)}" target="_blank" rel="noopener" style="color:#ddd6fe;font-weight:700;text-decoration:underline;">▶ Your Business Tutor (${escapeHtml(activeLesson.title)}) ↗</a>
                </div>
                ${isTeacherUser(state.user) ? `
                  <div style="display:flex;gap:6px;align-items:center;width:100%;margin-top:6px;">
                    <input type="text" id="custom-video-input" placeholder="Teacher: Paste any YouTube link or ID for this lesson…" style="flex:1;padding:6px 10px;font-size:12.5px;" />
                    <button type="button" class="btn btn-primary btn-sm" id="btn-save-custom-video" data-lesson-title="${escapeHtml(activeLesson.title)}">
                      Set Lesson Video
                    </button>
                  </div>
                ` : ""}
              </div>
            </div>

            <!-- DETAILED CATCH-UP NOTES & KEY POINTS -->
            <div style="margin-top:18px;">
              <h3 style="font-size:17px;margin-bottom:8px;">Core Qualifications Scotland Knowledge &amp; Catch-Up Notes</h3>
              <ul class="point-list">
                ${mergedPoints.map(pt => `<li style="margin-bottom:7px;">${escapeHtml(pt)}</li>`).join("")}
              </ul>
            </div>

            ${guide && guide.comparisonTable ? `
              <div style="margin-top:14px;">
                <strong style="font-size:14.5px;display:block;margin-bottom:4px;">📊 ${escapeHtml(guide.comparisonTable.title)}</strong>
                <div class="sqa-table-wrap">
                  <table class="sqa-ref-table">
                    <thead>
                      <tr>${guide.comparisonTable.headers.map(h => `<th>${escapeHtml(h)}</th>`).join("")}</tr>
                    </thead>
                    <tbody>
                      ${guide.comparisonTable.rows.map(row => `<tr>${row.map((cell, ci) => `<td>${ci === 0 ? `<strong>${escapeHtml(cell)}</strong>` : escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}
                    </tbody>
                  </table>
                </div>
              </div>
            ` : ""}

            <!-- WORKED BUSINESS EXAMPLE & EXAM TECHNIQUE -->
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin-top:16px;">
              <div class="side-card" style="background:var(--surface-tint);border-color:#bfdbfe;">
                <strong style="color:var(--primary);display:block;margin-bottom:4px;">Scottish Business Example</strong>
                <p style="margin:0;font-size:13.5px;">${escapeHtml(activeLesson.example)}</p>
              </div>
              <div class="side-card" style="background:var(--success-bg);border-color:var(--success-border);">
                <strong style="color:var(--success);display:block;margin-bottom:4px;">SQA Exam Technique Tip</strong>
                <p style="margin:0;font-size:13.5px;">${escapeHtml(activeLesson.examTip)}</p>
              </div>
            </div>

            <!-- ADVANTAGES & DISADVANTAGES (EXTRAS) -->
            ${activeLesson.extras ? `
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin-top:14px;">
                ${activeLesson.extras.benefits ? `
                  <div class="side-card">
                    <strong style="color:var(--success);">✓ Advantages / Benefits (with Business Impacts)</strong>
                    <ul class="point-list" style="font-size:13.5px;">
                      ${activeLesson.extras.benefits.map(b => `<li>${escapeHtml(b)}</li>`).join("")}
                    </ul>
                  </div>
                ` : ""}
                ${activeLesson.extras.limitations ? `
                  <div class="side-card">
                    <strong style="color:var(--danger);">✗ Disadvantages / Drawbacks (with Business Impacts)</strong>
                    <ul class="point-list" style="font-size:13.5px;">
                      ${activeLesson.extras.limitations.map(d => `<li>${escapeHtml(d)}</li>`).join("")}
                    </ul>
                  </div>
                ` : ""}
              </div>
              ${activeLesson.extras.worked ? `
                <div class="side-card" style="margin-top:12px;background:#fefce8;border-color:#fde047;">
                  <strong>Worked Calculation / Example:</strong>
                  <p style="margin:4px 0 0 0;font-size:13.5px;">${escapeHtml(activeLesson.extras.worked)}</p>
                </div>
              ` : ""}
            ` : ""}

            <!-- COMMON EXAM MISTAKES & MODEL SHORT ANSWER -->
            ${lessonMistakes.length || lessonModel ? `
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin-top:14px;">
                ${lessonMistakes.length ? `
                  <div class="side-card" style="background:#fff7ed;border-color:#fed7aa;">
                    <strong style="color:#c2410c;display:block;margin-bottom:4px;">⚠️ Common SQA Exam Mistakes to Avoid</strong>
                    <ul class="point-list" style="font-size:13.5px;margin:0;">
                      ${lessonMistakes.map(m => `<li>${escapeHtml(m)}</li>`).join("")}
                    </ul>
                  </div>
                ` : ""}
                ${lessonModel ? `
                  <div class="side-card" style="background:#f0fdf4;border-color:#bbf7d0;">
                    <strong style="color:#15803d;display:block;margin-bottom:4px;">✓ Qualifications Scotland Model Answer</strong>
                    <p style="margin:0;font-size:13.5px;white-space:pre-line;">${escapeHtml(lessonModel)}</p>
                  </div>
                ` : ""}
              </div>
            ` : ""}

            <!-- KEY TERMS & DEFINITIONS FULL GLOSSARY DISCLOSURE -->
            ${defs.length ? `
              <details style="margin-top:14px;padding:12px 14px;background:#f8fafc;border:1px solid var(--border);border-radius:10px;">
                <summary style="font-weight:700;cursor:pointer;font-size:14px;">📖 All Key Terms &amp; Definitions in This Lesson (${defs.length})</summary>
                <div style="margin-top:10px;display:grid;gap:8px;">
                  ${defs.map(d => `
                    <div style="font-size:13.5px;padding-bottom:6px;border-bottom:1px solid #e2e8f0;">
                      <strong>${escapeHtml(d.term)}:</strong> ${escapeHtml(d.definition)}
                    </div>
                  `).join("")}
                </div>
              </details>
            ` : ""}

            <!-- INTERACTIVE KEY-TERM FLASHCARDS -->
            ${activeCard ? `
              <div style="margin-top:20px;padding-top:18px;border-top:1px solid var(--border);">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                  <h3 id="lesson-fc-heading" style="font-size:17px;margin:0;">Interactive Key-Term Flashcards (${safeCardIdx + 1} of ${defs.length})</h3>
                  <span id="lesson-fc-revise-badge" class="badge badge-warning">${state.reviseTerms.length} flagged for revision</span>
                </div>

                <div class="flashcard-box" id="flashcard-flip-box">
                  <div>
                    <span id="lesson-fc-kicker" class="kicker">${state.flashcardFlipped ? "SQA DEFINITION (CLICK CARD TO FLIP)" : "KEY TERM (CLICK CARD TO REVEAL DEFINITION)"}</span>
                    <h4 id="lesson-fc-text" style="font-size:20px;margin:8px 0;">
                      ${escapeHtml(state.flashcardFlipped ? activeCard.definition : activeCard.term)}
                    </h4>
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:12px;">
                    <span style="font-size:12.5px;color:var(--text-muted);">Click anywhere on card to flip</span>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                      <button type="button" class="btn btn-outline btn-sm no-print" id="btn-lesson-fc-read" data-read-text="${escapeHtml(state.flashcardFlipped ? activeCard.definition : activeCard.term)}" title="Read flashcard aloud">
                        🔊 Read Aloud
                      </button>
                      <button type="button" class="btn btn-outline btn-sm" id="btn-card-need-revise">
                        Flag "Need to revise"
                      </button>
                      <button type="button" class="btn btn-success btn-sm" id="btn-card-know-this">
                        ✓ I know this
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ` : ""}

            <!-- CHECK YOUR UNDERSTANDING TASKS -->
            ${lessonTasks.length ? `
              <div style="margin-top:20px;padding-top:18px;border-top:1px solid var(--border);">
                <h3 style="font-size:17px;margin:0 0 10px 0;">✍️ Check Your Understanding Tasks</h3>
                <div style="display:flex;flex-direction:column;gap:12px;">
                  ${lessonTasks.map((t, idx) => {
                    const tKey = `${activeLesson.topic}|${activeLesson.title}|${idx}`;
                    const tAns = state.lessonTaskAnswers[tKey] || "";
                    const tRev = state.lessonTaskRevealed[tKey];
                    return `
                      <div class="side-card" style="background:#f8fafc;">
                        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                          <strong style="font-size:13.5px;color:#7c3aed;flex:1;">Task ${idx + 1}: ${escapeHtml(t.prompt)}</strong>
                          <button type="button" class="btn btn-outline btn-sm no-print" data-read-text="${escapeHtml(`Task ${idx + 1}. ${t.prompt}`)}" title="Read task aloud" style="white-space:nowrap;">🔊 Read Aloud</button>
                        </div>
                        ${renderAnswerToolsRow()}
                        <textarea rows="2" data-lesson-task-input="${escapeHtml(tKey)}" placeholder="Write your answer first…" style="margin-top:6px;">${escapeHtml(tAns)}</textarea>
                        <div style="margin-top:6px;">
                          <button type="button" class="btn btn-outline btn-sm" data-check-lesson-task="${escapeHtml(tKey)}">
                            ${tRev ? "Hide Suggested Answer" : "Check Answer"}
                          </button>
                        </div>
                        ${tRev ? `
                          <div style="margin-top:8px;padding:10px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;font-size:13.5px;">
                            <strong>Suggested answer:</strong> ${escapeHtml(t.answer)}
                          </div>
                        ` : ""}
                      </div>
                    `;
                  }).join("")}
                </div>
              </div>
            ` : ""}

            ${activeLesson.check && activeLesson.check.length ? `
              <div style="margin-top:16px;padding:14px;background:#f8fafc;border-radius:10px;border:1px solid var(--border);">
                <h4 style="margin:0 0 8px 0;font-size:15px;">✅ Check Your Understanding</h4>
                <ol style="margin:0;padding-left:20px;font-size:13.5px;line-height:1.6;">
                  ${activeLesson.check.map(c => `<li>${escapeHtml(c)}</li>`).join("")}
                </ol>
              </div>
            ` : ""}
          </article>
        </div>
      </section>
    `;
  }

  function renderMonthlyHomeworkSummaryTable(submissions) {
    const months = DATA.homeworkMonths || [];
    return `
      <div class="data-table-wrap" style="margin-bottom:16px;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Month</th>
              <th>Completed</th>
              <th>Marks earned / total</th>
              <th>Accuracy on submitted work</th>
            </tr>
          </thead>
          <tbody>
            ${months.map(m => {
              const mQs = DATA.homework.filter(h => h.month === m);
              const doneQs = mQs.filter(h => submissions.some(s => s.questionId === h.id));
              const earned = doneQs.reduce((sum, h) => {
                const sub = submissions.find(s => s.questionId === h.id);
                return sum + Math.max(0, Math.min(Number(sub?.marks) || 0, Number(sub?.marksAvailable) || h.marks, h.marks));
              }, 0);
              const subMax = doneQs.reduce((sum, h) => sum + h.marks, 0);
              const totalMonthMax = mQs.reduce((sum, h) => sum + h.marks, 0);
              const acc = subMax ? Math.min(100, Math.round((earned / subMax) * 100)) : null;
              return `
                <tr>
                  <td><strong>${escapeHtml(m)}</strong></td>
                  <td>${doneQs.length}/${mQs.length}</td>
                  <td><strong>${earned}/${totalMonthMax}</strong></td>
                  <td>${acc === null ? `<span style="color:var(--text-muted);">Not submitted</span>` : `<span class="badge ${acc >= 70 ? "badge-success" : acc >= 50 ? "badge-warning" : "badge-danger"}">${acc}%</span>`}</td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderPracticeTab() {
    const subtopics = ["All subtopics", ...(DATA.courseAreas[state.practiceTopic] || [])];
    const allYears = ["All years", ...[...new Set(DATA.questions.filter(q => q.topic === state.practiceTopic).map(q => String(q.sourceYear)))].sort()];
    const questions = getPracticeQuestions();
    const safeIdx = questions.length ? Math.min(state.practiceIdx, questions.length - 1) : 0;
    const currentQ = questions[safeIdx];
    const matchingLesson = currentQ
      ? DATA.lessons.find(l => l.topic === currentQ.topic && (l.title.toLowerCase() === (currentQ.subtopic || "").toLowerCase() || l.title.toLowerCase().includes((currentQ.subtopic || "").toLowerCase().split(" ")[0]))) || DATA.lessons.find(l => l.topic === currentQ.topic)
      : null;

    return `
      <section class="section-panel">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
          <div>
            <p class="kicker">TOPIC-ORGANISED SQA PAST-PAPER PRACTICE (2018–2026)</p>
            <h2 style="margin-bottom:4px;">Past-Paper &amp; Exam-Style Questions by Topic, Year &amp; Level</h2>
            <p style="margin:0;color:var(--text-secondary);font-size:14px;">
              Filter by course area, subtopic, past paper year, and difficulty level (<strong>A — Challenge</strong>, <strong>B — Standard</strong>, <strong>C — Support</strong>).
            </p>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-bottom:16px;">
          <div>
            <label style="font-size:12.5px;font-weight:600;">Course Area</label>
            <select id="prac-topic-select">
              ${Object.keys(DATA.courseAreas).map(t => `<option value="${escapeHtml(t)}" ${state.practiceTopic === t ? "selected" : ""}>${escapeHtml(t)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label style="font-size:12.5px;font-weight:600;">Subtopic</label>
            <select id="prac-subtopic-select">
              ${subtopics.map(s => `<option value="${escapeHtml(s)}" ${state.practiceSubtopic === s ? "selected" : ""}>${escapeHtml(s)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label style="font-size:12.5px;font-weight:600;">Past Paper Year</label>
            <select id="prac-year-select">
              ${allYears.map(y => `<option value="${escapeHtml(y)}" ${state.practiceYear === y ? "selected" : ""}>${escapeHtml(y === "All years" ? "All available years" : y)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label style="font-size:12.5px;font-weight:600;">Difficulty Level</label>
            <select id="prac-level-select">
              <option value="C" ${state.practiceLevel === "C" ? "selected" : ""}>Level C — Support</option>
              <option value="B" ${state.practiceLevel === "B" ? "selected" : ""}>Level B — Standard</option>
              <option value="A" ${state.practiceLevel === "A" ? "selected" : ""}>Level A — Challenge</option>
            </select>
          </div>
        </div>

        ${!currentQ ? `
          <div class="question-card">
            <p>No questions in this exact level/subtopic/year filter. Try switching Difficulty Level (A, B, or C), Year ("All available years"), or selecting "All subtopics".</p>
          </div>
        ` : `
          <div class="question-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <span class="badge badge-primary">Command word: ${escapeHtml(currentQ.primaryCommand.toUpperCase())}</span>
                <span class="badge">${currentQ.marks} ${currentQ.marks === 1 ? "mark" : "marks"}</span>
                <span class="badge">Level ${escapeHtml(currentQ.computedLevel || currentQ.level)}</span>
                <span class="badge">${escapeHtml(currentQ.subtopic)}</span>
                <span class="badge">Adapted practice · ${escapeHtml(String(currentQ.sourceYear))} · Q${escapeHtml(currentQ.sourceQuestion)}</span>
              </div>
              <span style="font-size:13px;font-weight:600;color:var(--text-muted);">
                Question ${safeIdx + 1} of ${questions.length}
              </span>
            </div>

            ${currentQ.paperUrl || currentQ.markingUrl ? `
              <div style="font-size:12.5px;margin-bottom:8px;">
                ${currentQ.paperUrl ? `<a href="${escapeHtml(currentQ.paperUrl)}" target="_blank" rel="noopener" style="color:var(--primary);font-weight:600;">Open original SQA paper ↗</a>` : ""}
                ${currentQ.paperUrl && currentQ.markingUrl ? " · " : ""}
                ${currentQ.markingUrl ? `<a href="${escapeHtml(currentQ.markingUrl)}" target="_blank" rel="noopener" style="color:var(--primary);font-weight:600;">Open official SQA marking instructions ↗</a>` : ""}
              </div>
            ` : ""}

            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin:8px 0 12px 0;"><h3 style="font-size:18px;margin:0;flex:1;">${escapeHtml(currentQ.text)}</h3><button type="button" class="btn btn-outline btn-sm no-print" data-read-text="${escapeHtml(`${currentQ.text} (${currentQ.marks} ${currentQ.marks === 1 ? "mark" : "marks"})`)}" title="Read question aloud" aria-label="Read question aloud" style="white-space:nowrap;">🔊 Read Aloud</button></div>

            ${renderAnswerToolsRow({ marks: currentQ.marks, command: currentQ.primaryCommand })}
            <textarea
              id="prac-answer-box"
              rows="5"
              placeholder="Type your own SQA exam answer here…"
            >${escapeHtml(state.practiceAnswer)}</textarea>

            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:12px;">
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-primary" id="btn-mark-prac">
                  ✓ Submit Answer (SQA Auto-Marker)
                </button>
                <button type="button" class="btn btn-outline" id="btn-prac-hint">
                  ${state.practiceHint ? "Hide Hint" : "💡 Give me a hint"}
                </button>
                <button type="button" class="btn btn-outline" id="btn-prac-catchup">
                  ${state.practiceCatchup ? "Close catch-up lesson" : "📖 Catch up on this lesson"}
                </button>
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn btn-outline btn-sm" id="btn-prev-prac">
                  ← Previous
                </button>
                <button type="button" class="btn btn-soft btn-sm" id="btn-next-prac">
                  Another Question →
                </button>
              </div>
            </div>

            ${state.practiceEmptyError ? `
              <div style="margin-top:10px;padding:10px 12px;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;border-radius:8px;font-size:13.5px;font-weight:600;">
                ${escapeHtml(state.practiceEmptyError)}
              </div>
            ` : ""}

            ${state.practiceHint ? `
              <div style="margin-top:12px;padding:12px;background:var(--warning-bg);border:1px solid var(--warning-border);border-radius:8px;font-size:13.5px;">
                <strong>Hint:</strong> ${escapeHtml(currentQ.hint)}
              </div>
            ` : ""}

            ${state.practiceCatchup && matchingLesson ? `
              <div style="margin-top:14px;padding:16px;background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:12px;">
                <span class="kicker">CATCH-UP MINI LESSON</span>
                <h4 style="margin:4px 0 6px 0;font-size:17px;">${escapeHtml(matchingLesson.title)}</h4>
                <p style="margin:0 0 10px 0;font-size:13.5px;color:var(--text-secondary);">${escapeHtml(matchingLesson.overview)}</p>
                <strong style="font-size:13px;">What you need to know:</strong>
                <ul class="point-list" style="font-size:13px;margin-top:4px;">
                  ${(matchingLesson.points || []).map(pt => `<li>${escapeHtml(pt)}</li>`).join("")}
                </ul>
                ${matchingLesson.example ? `<div style="margin-top:8px;font-size:13px;"><strong>Worked example:</strong> ${escapeHtml(matchingLesson.example)}</div>` : ""}
                ${matchingLesson.examTip ? `<div style="margin-top:6px;font-size:13px;color:#7c3aed;"><strong>Exam technique:</strong> ${escapeHtml(matchingLesson.examTip)}</div>` : ""}
              </div>
            ` : ""}

            ${renderFeedbackCard(state.practiceResult, currentQ)}
          </div>
        `}
      </section>
    `;
  }

  function renderCasesTab() {
    const activeCase = DATA.caseStudies.find(c => c.id === state.activeCaseId) || DATA.caseStudies[0];
    return `
      <section class="section-panel">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
          <div>
            <p class="kicker">SQA-STYLE CASE STUDY PRACTICE</p>
            <h2 style="margin-bottom:4px;">Apply Knowledge to a Business Scenario</h2>
            <p style="margin:0;font-size:13.5px;color:var(--text-secondary);">Original practice scenarios aligned to National 5 content, command words and mark allocations.</p>
          </div>
          <span class="badge badge-primary">${DATA.caseStudies.length} Case Study Sets</span>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
          ${DATA.caseStudies.map(c => `
            <button
              type="button"
              class="btn ${activeCase.id === c.id ? "btn-primary" : "btn-outline"} btn-sm"
              data-select-case="${escapeHtml(c.id)}"
            >
              ${escapeHtml(c.title)}
            </button>
          `).join("")}
        </div>

        <div class="side-card" style="margin-bottom:16px;background:var(--surface-tint);border-color:#bfdbfe;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
            <div>
              <span class="badge badge-primary">${escapeHtml(activeCase.focus)}</span>
              <h3 style="margin:8px 0 6px 0;">${escapeHtml(activeCase.title)}</h3>
            </div>
            <button type="button" class="btn btn-outline btn-sm no-print" data-read-text="${escapeHtml(`${activeCase.title}. ${activeCase.scenario}`)}" title="Read case study scenario aloud" style="white-space:nowrap;">🔊 Read Scenario Aloud</button>
          </div>
          <p style="margin:0;font-size:14.5px;line-height:1.6;">${escapeHtml(activeCase.scenario)}</p>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;">
          ${(activeCase.questions || []).map((q, idx) => {
            const key = `${activeCase.id}-${idx}`;
            const res = state.caseResults[key];
            const qText = q.text || q.q || "";
            const qGuidance = q.guidance || q.points || [];
            const myCaseAttempts = state.caseAttempts.filter(c => c.caseId === activeCase.id && c.questionIndex === idx && (c.userId === state.user?.userId || c.userName?.toLowerCase() === state.user?.name?.toLowerCase()));
            return `
              <div class="question-card">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;gap:8px;flex-wrap:wrap;">
                  <strong style="font-size:16px;flex:1;">${idx + 1}. ${escapeHtml(qText)}</strong>
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span class="badge badge-primary">${q.marks} ${q.marks === 1 ? "mark" : "marks"}</span>
                    <button type="button" class="btn btn-outline btn-sm no-print" data-read-text="${escapeHtml(`Question ${idx + 1}. ${qText} (${q.marks} ${q.marks === 1 ? "mark" : "marks"})`)}" title="Read question aloud" style="white-space:nowrap;">🔊 Read Aloud</button>
                  </div>
                </div>
                ${q.hint ? `
                  <div style="margin-bottom:8px;">
                    <button type="button" class="btn btn-outline btn-sm" data-case-hint="${escapeHtml(key)}">
                      ${state.caseHints?.[key] ? "Hide hint" : "💡 Give me a hint"}
                    </button>
                    ${state.caseHints?.[key] ? `
                      <div style="margin-top:6px;padding:10px;background:var(--warning-bg);border:1px solid var(--warning-border);border-radius:8px;font-size:13px;">
                        <strong>Hint:</strong> ${escapeHtml(q.hint)}
                      </div>
                    ` : ""}
                  </div>
                ` : ""}
                ${renderAnswerToolsRow({ marks: q.marks, command: q.command || q.primaryCommand || (qText.split(/\s+/)[0] || "") })}
                <textarea
                  rows="4"
                  data-case-input="${escapeHtml(key)}"
                  placeholder="Type your case-study answer linked to ${escapeHtml(activeCase.title)}…"
                >${escapeHtml(state.caseAnswers[key] || "")}</textarea>
                <div style="margin-top:8px;">
                  <button type="button" class="btn btn-primary btn-sm" data-mark-case="${escapeHtml(activeCase.id)}||${idx}">
                    ✓ ${myCaseAttempts.length ? "Submit Another Attempt" : "Mark This Attempt"}
                  </button>
                </div>
                ${state.caseEmptyErrors?.[key] ? `
                  <div style="margin-top:8px;padding:8px 10px;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;border-radius:8px;font-size:13px;font-weight:600;">
                    ${escapeHtml(state.caseEmptyErrors[key])}
                  </div>
                ` : ""}
                ${renderFeedbackCard(res, { marks: q.marks, acceptedPoints: qGuidance, solution: q.solution || qGuidance.map(g => `• ${g} (1)`).join("\n") })}
                ${myCaseAttempts[0] ? renderTeacherCommentBanner(myCaseAttempts[0]) : ""}
                ${myCaseAttempts.length > 0 ? `
                  <details style="margin-top:10px;padding:10px;background:#f8fafc;border-radius:8px;border:1px solid var(--border);font-size:13px;">
                    <summary style="font-weight:700;cursor:pointer;">Attempt history (${myCaseAttempts.length})</summary>
                    <div style="margin-top:8px;display:grid;gap:8px;">
                      ${myCaseAttempts.map((att, i) => `
                        <div style="padding-bottom:6px;border-bottom:1px solid #e2e8f0;">
                          <strong>Attempt ${myCaseAttempts.length - i}: ${att.marks}/${att.marksAvailable}</strong>
                          <small style="color:var(--text-muted);margin-left:8px;">${escapeHtml(att.createdAt)}</small>
                          <div style="margin-top:2px;">${escapeHtml(att.answer)}</div>
                          ${renderTeacherCommentBanner(att)}
                        </div>
                      `).join("")}
                    </div>
                  </details>
                ` : ""}
              </div>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  function renderHomeworkTab() {
    const subs = getUserHwSubmissions();
    const myDrafts = getPupilHwDrafts();
    const pendingPaths = new Set((state.pendingCloudQueue || []).map(i => i?.path));
    const monthQuestions = DATA.homework.filter(h => h.month === state.activeHwMonth);
    const monthTotalMarks = monthQuestions.reduce((s, h) => s + (Number(h.marks) || 0), 0);
    const monthDeadline = monthQuestions[0]?.deadline || "";
    const totalHwQs = DATA.homework.length || 35;
    const findBestSub = hwId => {
      const matches = subs.filter(s => s.questionId === hwId);
      if (!matches.length) return null;
      return matches.slice().sort((a, b) => {
        if (Boolean(b.teacherOverridden) !== Boolean(a.teacherOverridden)) return b.teacherOverridden ? 1 : -1;
        return new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0);
      })[0];
    };
    const draftCountInMonth = monthQuestions.filter(hw => {
      if (findBestSub(hw.id)) return false;
      const d = state.hwAnswers[hw.id] ?? myDrafts[hw.id] ?? "";
      return String(d).trim().length > 0;
    }).length;

    return `
      <section class="section-panel">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:12px;">
          <div>
            <p class="kicker">HOMEWORK BOOKLET 2026–27</p>
            <h2 style="margin-bottom:4px;">Monthly Homework — Self Marking</h2>
            <p style="margin:0;font-size:13.5px;color:var(--text-secondary);">The 35 questions below match your supplied homework booklet. Your typed drafts auto-save as you write — tap <strong>Mark My Homework</strong> to submit and lock each answer to your record.</p>
          </div>
          <span class="badge badge-primary">35 questions · 79 marks</span>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:10px 14px;background:#f0fdf4;border:1.5px solid #86efac;border-radius:10px;margin-bottom:12px;font-size:13px;color:#14532d;">
          <div>
            <strong>☁️ Auto-Save Active:</strong> ${subs.length} of ${totalHwQs} homework ${subs.length === 1 ? "question" : "questions"} submitted &amp; saved${Object.keys(myDrafts).length ? ` · ${Object.keys(myDrafts).length} draft${Object.keys(myDrafts).length === 1 ? "" : "s"} auto-saved` : ""}.
            ${state.cloudLastSynced ? `<span style="color:#166534;">(Last cloud sync: ${escapeHtml(state.cloudLastSynced)})</span>` : ""}
          </div>
          <button type="button" class="btn btn-outline btn-sm no-print" id="btn-refresh-hw-cloud" style="background:#fff;border-color:#86efac;color:#166534;">
            🔄 Refresh Saved Work
          </button>
        </div>

        ${!isTeacherUser(state.user) ? renderPupilTeacherMessagesCard({ homeworkOnly: true }) : ""}

        ${renderMonthlyHomeworkSummaryTable(subs)}

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          ${DATA.homeworkMonths.map(m => `
            <button
              type="button"
              class="btn ${state.activeHwMonth === m ? "btn-primary" : "btn-outline"} btn-sm"
              data-select-hw-month="${escapeHtml(m)}"
            >
              ${escapeHtml(m)}
            </button>
          `).join("")}
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:10px 14px;background:#f8fafc;border-radius:10px;border:1px solid var(--border);margin-bottom:14px;font-size:13.5px;">
          <strong>${escapeHtml(state.activeHwMonth)}</strong>
          <span>Deadline: <strong>${escapeHtml(monthDeadline)}</strong></span>
          <span>Total: <strong>${monthTotalMarks} marks</strong></span>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;">
          ${monthQuestions.map(hw => {
            const existingSub = findBestSub(hw.id);
            const draftVal = state.hwAnswers[hw.id] !== undefined ? state.hwAnswers[hw.id] : (myDrafts[hw.id] || "");
            const ans = existingSub ? existingSub.answer : draftVal;
            const isPendingCloud = existingSub && pendingPaths.has("homeworkSubmissions/" + safeFirebaseKey(existingSub.id));
            const qText = hw.text || hw.question || "";
            const qAccepted = hw.acceptedPoints || hw.points || [];
            const res = state.hwResults[hw.id] || (existingSub ? {
              marks: existingSub.marks,
              maxMarks: existingSub.marksAvailable || hw.marks,
              percentage: existingSub.percentage,
              feedback: existingSub.feedback,
              commandPassed: true,
              awardedPoints: existingSub.awardedPoints || [],
              improvements: existingSub.improvements || [],
              modelAnswer: hw.solution || qAccepted.map(p => `• ${p} (1)`).join("\n")
            } : null);

            return `
              <div class="question-card">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
                  <div>
                    <span class="badge badge-primary">QUESTION ${hw.number} · ${escapeHtml(hw.topic)}</span>
                    <span class="badge">${hw.marks} marks</span>
                    ${hw.year || hw.ref ? `<span class="badge">${escapeHtml(String(hw.year || ""))} ${escapeHtml(hw.ref || "")} ${hw.slide ? `· Slide ${hw.slide}` : ""}</span>` : ""}
                  </div>
                  ${existingSub
                    ? `<span class="badge badge-success">✓ Submitted (${existingSub.marks}/${hw.marks}) · ${isPendingCloud ? "💾 Saved on Device (Syncing…)" : "☁️ Saved to Cloud"}</span>`
                    : (String(draftVal || "").trim() ? `<span class="badge badge-warning">💾 Draft Auto-Saved — Tap Submit Below</span>` : "")}
                </div>
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin:8px 0;">
                  <h4 style="margin:0;font-size:16.5px;flex:1;">${escapeHtml(qText)}</h4>
                  <button type="button" class="btn btn-outline btn-sm no-print" data-read-text="${escapeHtml(`Question ${hw.number}. ${qText} (${hw.marks} ${hw.marks === 1 ? "mark" : "marks"}).${hw.context ? " Case study extract: " + hw.context : ""}`)}" title="Read homework question aloud" style="white-space:nowrap;">🔊 Read Aloud</button>
                </div>
                ${hw.context ? `
                  <div class="side-card" style="margin-bottom:10px;background:var(--surface-tint);border-color:#bfdbfe;font-size:13.5px;">
                    <strong>Case study extract:</strong>
                    <p style="margin:4px 0 0 0;">${escapeHtml(hw.context)}</p>
                  </div>
                ` : ""}
                ${qText.startsWith("Draw and label") ? `
                  <p style="font-size:12.5px;color:#b45309;background:#fffbeb;padding:8px 10px;border-radius:8px;border:1px solid #fde68a;">
                    Draw the diagram on paper first. Type the features and labels you included for an indicative online checklist, then ask your teacher to check the actual drawing.
                  </p>
                ` : ""}
                ${renderAnswerToolsRow({ locked: Boolean(existingSub), marks: hw.marks, command: hw.command || hw.primaryCommand || (qText.split(/\s+/)[0] || "") })}
                <textarea
                  rows="4"
                  data-hw-input="${escapeHtml(hw.id)}"
                  ${existingSub ? "disabled" : ""}
                  placeholder="Type your homework answer here (auto-saves as you type)…"
                >${escapeHtml(ans)}</textarea>
                ${!existingSub ? `
                  <div style="margin-top:8px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-primary btn-sm" data-submit-hw="${escapeHtml(hw.id)}">
                      ✓ Mark &amp; Save My Homework
                    </button>
                    <span style="font-size:12px;color:var(--text-muted);">Tap when finished to mark and save permanently</span>
                  </div>
                  ${state.hwEmptyErrors?.[hw.id] ? `
                    <div style="margin-top:8px;padding:8px 10px;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;border-radius:8px;font-size:13px;font-weight:600;">
                      ${escapeHtml(state.hwEmptyErrors[hw.id])}
                    </div>
                  ` : ""}
                ` : ""}
                ${renderTeacherCommentBanner(existingSub)}
                ${renderFeedbackCard(res, { marks: hw.marks, acceptedPoints: qAccepted, markingRule: hw.markingRule, solution: hw.solution || qAccepted.map(p => `• ${p} (1)`).join("\n") })}
              </div>
            `;
          }).join("")}
        </div>

        ${draftCountInMonth > 0 ? `
          <div style="margin-top:16px;" class="no-print">
            <button type="button" class="btn btn-primary" id="btn-submit-all-hw" style="width:100%;padding:13px;font-size:15px;">
              ✓ Submit &amp; Save All ${draftCountInMonth} Typed ${draftCountInMonth === 1 ? "Answer" : "Answers"} in ${escapeHtml(state.activeHwMonth)}
            </button>
          </div>
        ` : ""}
      </section>
    `;
  }

  function renderProgressTab(analytics) {
    const myAttempts = getUserAttempts();
    const myHw = getUserHwSubmissions();
    return `
      <section class="section-panel">
        <p class="kicker">YOUR PROGRESS</p>
        <h2 style="margin-bottom:6px;">See Where You Are Improving</h2>

        <div class="dashboard-top-grid" style="margin-bottom:18px;">
          <div class="stat-card">
            <span class="kicker">OVERALL PRACTICE AVERAGE</span>
            <h3 style="font-size:28px;margin:4px 0;">${analytics.avgPct}%</h3>
            <p style="margin:0;font-size:13px;color:var(--text-muted);">Across ${analytics.totalAttempts} marked practice &amp; drill attempts</p>
          </div>
          <div class="stat-card">
            <span class="kicker">WEAKEST COMMAND WORD</span>
            <h3 style="font-size:20px;margin:4px 0;">
              ${analytics.weakestCommands[0] ? `${escapeHtml(analytics.weakestCommands[0].label)} (${analytics.weakestCommands[0].average}%)` : "Complete a drill to diagnose"}
            </h3>
            ${analytics.weakestCommands[0] ? `
              <button type="button" class="btn btn-primary btn-sm" data-goto-drill="${analytics.weakestCommands[0].key}">
                Practise ${escapeHtml(analytics.weakestCommands[0].label)} Drill Now
              </button>
            ` : ""}
          </div>
          <div class="stat-card">
            <span class="kicker">WEAKEST SUBTOPIC</span>
            <h3 style="font-size:20px;margin:4px 0;">
              ${analytics.subtopicStats[0] ? `${escapeHtml(analytics.subtopicStats[0].subtopic)} (${analytics.subtopicStats[0].average}%)` : "No weak subtopics yet"}
            </h3>
            ${analytics.subtopicStats[0] ? `
              <button type="button" class="btn btn-outline btn-sm" data-open-lesson="${escapeHtml(analytics.subtopicStats[0].topic)}||${escapeHtml(analytics.subtopicStats[0].subtopic)}">
                Open Video &amp; Lesson Notes
              </button>
            ` : ""}
          </div>
        </div>

        <h3 style="font-size:17px;margin-bottom:8px;">Homework Marks by Month</h3>
        ${renderMonthlyHomeworkSummaryTable(myHw)}

        <h3 style="font-size:17px;margin-bottom:8px;">Course Areas Progress</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-bottom:20px;">
          ${Object.keys(DATA.courseAreas).map(topic => {
            const tAtt = myAttempts.filter(a => a.topic === topic);
            const tAvg = tAtt.length ? Math.round(tAtt.reduce((s, a) => s + (Number(a.percentage) || 0), 0) / tAtt.length) : 0;
            return `
              <div class="side-card" style="padding:12px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <strong style="font-size:14px;">${escapeHtml(topic)}</strong>
                  <span class="badge ${tAtt.length ? (tAvg >= 75 ? "badge-success" : tAvg >= 55 ? "badge-warning" : "badge-danger") : ""}">${tAtt.length ? tAvg + "%" : "Not started"}</span>
                </div>
                <div style="height:8px;border-radius:6px;background:#e2e8f0;overflow:hidden;margin-bottom:6px;">
                  <div style="height:100%;width:${tAvg}%;background:#7c3aed;"></div>
                </div>
                <small style="color:var(--text-muted);">${tAtt.length ? (tAvg < 60 ? "Priority for practice" : tAvg >= 80 ? "Strong area" : "Keep practising") : "Choose this topic to begin"}</small>
              </div>
            `;
          }).join("")}
        </div>

        <h3 style="font-size:17px;margin-bottom:8px;">Recent Marked Answers (${myAttempts.length})</h3>
        ${myAttempts.length === 0 ? `<p style="color:var(--text-muted);">No attempts recorded yet.</p>` : `
          <div class="data-table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Topic &amp; Subtopic</th>
                  <th>Command Word</th>
                  <th>Score</th>
                  <th>Your Answer &amp; Feedback</th>
                </tr>
              </thead>
              <tbody>
                ${myAttempts.slice(0, 25).map(a => `
                  <tr>
                    <td><strong>${escapeHtml(a.subtopic || a.topic)}</strong><br/><small style="color:var(--text-muted);">${escapeHtml(a.topic)}</small></td>
                    <td><span class="badge badge-primary">${escapeHtml((a.primaryCommand || "describe").toUpperCase())}</span></td>
                    <td><strong>${a.marks}/${a.marksAvailable}</strong> (${a.percentage}%)</td>
                    <td>
                      <div style="font-size:13px;"><strong>Answer:</strong> ${escapeHtml(a.answer)}</div>
                      ${a.improvements?.length ? `<div style="font-size:12.5px;color:var(--warning);margin-top:3px;"><strong>To improve:</strong> ${escapeHtml(a.improvements[0])}</div>` : ""}
                      ${renderTeacherCommentBanner(a)}
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `}
      </section>
    `;
  }

  function renderTeacherTab() {
    const visibleClasses = getVisibleClassesForTeacher();
    const visibleClassCodes = new Set(visibleClasses.map(c => String(c.code || "").toUpperCase()));
    const isOwnerTeacher = Boolean(
      state.user?.owner ||
      state.user?.role === "admin" ||
      (state.user?.name || "").toLowerCase().includes("straub")
    );
    const teacherScopedPupils = isOwnerTeacher || (state.user?.assignedClasses || []).includes("ALL")
      ? state.pupils
      : state.pupils.filter(p => visibleClassCodes.has(String(p.classCode || "").toUpperCase()));

    const searchQuery = (state.teacherSearchQuery || "").trim().toLowerCase();
    const classFilteredPupils = teacherScopedPupils.filter(p => {
      if (state.teacherClassFilter === "ALL") return true;
      const f = String(state.teacherClassFilter || "").toUpperCase();
      const pc = String(p.classCode || "").toUpperCase();
      const pn = String(p.className || "").toUpperCase();
      return pc === f || pn === f || pc.startsWith(f) || f.startsWith(pc) || pn.includes(f);
    });
    const filteredPupils = classFilteredPupils.filter(p =>
      !searchQuery || p.name?.toLowerCase().includes(searchQuery) || p.classCode?.toLowerCase().includes(searchQuery)
    );

    const totalHwQuestions = DATA.homework.length || 35;

    const selectedHwMonth = state.hwMatrixMonth || (DATA.homeworkMonths || [])[0] || "";
    const shortHwMonth = selectedHwMonth ? selectedHwMonth.replace(/\s*20\d{2}/, "") : "Monthly";
    const selectedMonthQs = DATA.homework.filter(h => h.month === selectedHwMonth);
    const selectedMonthQIds = new Set(selectedMonthQs.map(h => h.id));
    const selectedMonthTotalQ = selectedMonthQs.length;

    // Enrich each pupil record with their exact practice, drills, homework, case study, Quizzer, and course-area metrics
    const cutoff48h = Date.now() - (48 * 60 * 60 * 1000);
    const parseRecTs = val => {
      if (!val) return 0;
      const t = Date.parse(val);
      return Number.isFinite(t) ? t : 0;
    };
    const enrichedPupils = filteredPupils.map(p => {
      const pAtt = state.attempts.filter(a => doesRecordBelongToPupil(a, p));
      const pHw = state.homeworkSubmissions.filter(s => doesRecordBelongToPupil(s, p));
      const pCs = state.caseAttempts.filter(c => doesRecordBelongToPupil(c, p));
      const drillsCount = pAtt.filter(a => String(a.mode || "").toLowerCase() === "drill").length;
      const practiceOnlyCount = pAtt.length - drillsCount;
      const avg = pAtt.length ? Math.round(pAtt.reduce((x, y) => x + (Number(y.percentage) || 0), 0) / pAtt.length) : (p.practiceAverage ?? null);
      const hwEarned = pHw.reduce((x, y) => x + Math.max(0, Math.min(Number(y.marks) || 0, Number(y.marksAvailable) || 0)), 0);
      const hwAvail = pHw.reduce((x, y) => x + (Number(y.marksAvailable) || 0), 0);
      const hwAvg = hwAvail > 0 ? Math.round((hwEarned / hwAvail) * 100) : (pHw.length ? Math.round(pHw.reduce((x, y) => x + (Number(y.percentage) || 0), 0) / pHw.length) : (p.homeworkAverage ?? null));
      const monthHwSubs = pHw.filter(s => s.month === selectedHwMonth || selectedMonthQIds.has(s.questionId));
      const monthHwDone = monthHwSubs.length;
      const monthHwEarned = monthHwSubs.reduce((x, y) => x + Math.max(0, Math.min(Number(y.marks) || 0, Number(y.marksAvailable) || 0)), 0);
      const monthHwAvail = monthHwSubs.reduce((x, y) => x + (Number(y.marksAvailable) || 0), 0);
      const monthHwPct = monthHwAvail > 0 ? Math.round((monthHwEarned / monthHwAvail) * 100) : 0;
      const monthHwStatus = monthHwDone === 0 ? "missing" : (selectedMonthTotalQ > 0 && monthHwDone >= selectedMonthTotalQ ? "full" : "partial");
      const topicSet = new Set();
      pAtt.forEach(a => { if (a.topic) topicSet.add(a.topic); });
      pHw.forEach(h => {
        const hwObj = DATA.homework.find(item => item.id === h.questionId);
        if (hwObj?.topic || h.topic) topicSet.add(hwObj?.topic || h.topic);
      });
      const topicsCoveredList = Array.from(topicSet);
      const caseBest = pCs.length ? Math.max(...pCs.map(c => Math.round(((Number(c.marks) || 0) / Math.max(1, Number(c.marksAvailable) || 1)) * 100))) : null;
      const caseLatest = pCs.length ? Math.round(((Number(pCs[0].marks) || 0) / Math.max(1, Number(pCs[0].marksAvailable) || 1)) * 100) : null;
      const weakest = [...pAtt].sort((a, b) => a.percentage - b.percentage)[0];
      const weakSub = weakest ? (weakest.subtopic || weakest.topic) : (p.weakestSubtopic || "—");
      const weakCmd = weakest ? (weakest.primaryCommand || "describe") : (p.weakestCommand || "—");
      const lastAct = p.lastActiveAt || p.lastActivity || (pAtt[0]?.createdAt ? pAtt[0].createdAt : (pHw[0]?.submittedAt || "Not started"));
      const qRec = (state.cloudPupilQuizzer || {})[normalizeNameForCheck(p.name || p.userId)] || null;
      const quizzerDone = Number(qRec?.completed) || 0;
      const quizzerBest = Number(qRec?.bestPct) || 0;
      const latestTs = Math.max(
        parseRecTs(p.lastActiveAt),
        ...pAtt.slice(0, 5).map(a => parseRecTs(a.createdAt)),
        ...pHw.slice(0, 5).map(h => parseRecTs(h.submittedAt)),
        ...pCs.slice(0, 5).map(c => parseRecTs(c.createdAt))
      );
      const isRecent48h = latestTs >= cutoff48h;
      return {
        ...p,
        pAtt,
        pHw,
        pCs,
        drillsCount,
        practiceOnlyCount,
        quizzerDone,
        quizzerBest,
        isRecent48h,
        monthHwDone,
        monthHwPct,
        monthHwStatus,
        topicsCoveredCount: topicsCoveredList.length,
        topicsCoveredList,
        avg,
        hwAvg,
        caseBest,
        caseLatest,
        weakSub,
        weakCmd,
        lastAct
      };
    });

    const allFilteredAttempts = enrichedPupils.flatMap(p => p.pAtt);
    const avgPracticeAll = allFilteredAttempts.length
      ? Math.round(allFilteredAttempts.reduce((s, a) => s + (Number(a.percentage) || 0), 0) / allFilteredAttempts.length)
      : 0;
    const totalHwCount = enrichedPupils.reduce((s, p) => s + p.pHw.length, 0);
    const totalCsCount = enrichedPupils.reduce((s, p) => s + p.pCs.length, 0);
    const below50Count = enrichedPupils.filter(p => p.avg !== null && p.avg < 50).length;
    const recent48hCount = enrichedPupils.filter(p => p.isRecent48h).length;
    const notStartedCount = enrichedPupils.filter(p => p.pAtt.length === 0 && p.pHw.length === 0 && p.pCs.length === 0 && !p.quizzerDone && !p.practiceAttempts).length;
    const hwFullCount = enrichedPupils.filter(p => p.monthHwStatus === "full").length;
    const hwPartialCount = enrichedPupils.filter(p => p.monthHwStatus === "partial").length;
    const hwMissCount = enrichedPupils.filter(p => p.monthHwStatus === "missing").length;

    // Whole-class weakest SQA course areas & command words
    const topicBuckets = {};
    const cmdBuckets = {};
    allFilteredAttempts.forEach(a => {
      const pct = Number(a.percentage) || 0;
      if (a.topic) {
        topicBuckets[a.topic] = topicBuckets[a.topic] || { sum: 0, count: 0 };
        topicBuckets[a.topic].sum += pct;
        topicBuckets[a.topic].count += 1;
      }
      const cmd = String(a.primaryCommand || "").trim().toLowerCase();
      if (cmd) {
        cmdBuckets[cmd] = cmdBuckets[cmd] || { sum: 0, count: 0 };
        cmdBuckets[cmd].sum += pct;
        cmdBuckets[cmd].count += 1;
      }
    });
    const classWeakTopics = Object.entries(topicBuckets)
      .map(([name, b]) => ({ name, avg: Math.round(b.sum / b.count), count: b.count }))
      .sort((a, b) => a.avg - b.avg)
      .slice(0, 2);
    const classWeakCmds = Object.entries(cmdBuckets)
      .map(([name, b]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), avg: Math.round(b.sum / b.count), count: b.count }))
      .sort((a, b) => a.avg - b.avg)
      .slice(0, 2);

    const activeNoticeClassObj = state.teacherClassFilter !== "ALL"
      ? visibleClasses.find(c => String(c.code || "").toUpperCase() === String(state.teacherClassFilter || "").toUpperCase())
      : visibleClasses.find(c => String(c.noticeText || "").trim());
    const currentNoticeText = String(activeNoticeClassObj?.noticeText || "").trim();
    const currentNoticeDue = String(activeNoticeClassObj?.noticeDue || "").trim();

    const inspectedPupil = state.selectedPupilInspect && state.selectedPupilInspect !== "ALL"
      ? enrichedPupils.find(p => p.userId === state.selectedPupilInspect || p.name === state.selectedPupilInspect) ||
        (() => {
          const rawP = state.pupils.find(p => p.userId === state.selectedPupilInspect || p.name === state.selectedPupilInspect);
          if (!rawP) return null;
          const pAtt = state.attempts.filter(a => doesRecordBelongToPupil(a, rawP));
          const pHw = state.homeworkSubmissions.filter(s => doesRecordBelongToPupil(s, rawP));
          const pCs = state.caseAttempts.filter(c => doesRecordBelongToPupil(c, rawP));
          const avg = pAtt.length ? Math.round(pAtt.reduce((x, y) => x + (Number(y.percentage) || 0), 0) / pAtt.length) : (rawP.practiceAverage ?? null);
          const hwAvg = pHw.length ? Math.round(pHw.reduce((x, y) => x + (Number(y.percentage) || 0), 0) / pHw.length) : (rawP.homeworkAverage ?? null);
          const qRec = (state.cloudPupilQuizzer || {})[normalizeNameForCheck(rawP.name || rawP.userId)] || null;
          return { ...rawP, pAtt, pHw, pCs, avg, hwAvg, caseBest: null, quizzerDone: Number(qRec?.completed) || 0, quizzerBest: Number(qRec?.bestPct) || 0, weakSub: rawP.weakestSubtopic || "—", weakCmd: rawP.weakestCommand || "—" };
        })()
      : null;

    const teacherSubTab = state.teacherSubTab || "overview";
    const statusFilter = state.teacherStatusFilter || "all";
    const statusFilteredPupils = enrichedPupils.filter(p => {
      if (statusFilter === "missing_hw") return p.monthHwStatus !== "full";
      if (statusFilter === "done_hw") return p.monthHwStatus === "full";
      if (statusFilter === "low_avg") return p.avg !== null && p.avg < 50;
      if (statusFilter === "recent_48h") return p.isRecent48h;
      if (statusFilter === "not_started") return p.pAtt.length === 0 && p.pHw.length === 0 && p.pCs.length === 0 && !p.quizzerDone && !p.practiceAttempts;
      return true;
    });
    const inspectedFirst = inspectedPupil ? String(inspectedPupil.name || "").trim().split(/\s+/)[0] : "";

    return `
      <section class="section-panel">
        <!-- COMPACT TEACHER COMMAND HEADER -->
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <p class="kicker" style="margin:0;">TEACHER DASHBOARD · ${escapeHtml((state.user?.name || "Mrs Straub").toUpperCase())}</p>
            <h2 style="margin:2px 0 0 0;font-size:19px;">${isOwnerTeacher ? "Class Progress, Homework & Pupil Records" : `${escapeHtml(state.user?.name || "Teacher")}'s Class Dashboard`}</h2>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;" class="no-print">
            <button type="button" class="btn btn-outline btn-sm" id="btn-sync-cloud-now" style="border-color:#16a34a;color:#15803d;font-weight:700;">
              🔄 Refresh Scores${state.cloudLastSynced ? ` (${escapeHtml(state.cloudLastSynced)})` : ""}
            </button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-export-csv">
              ⬇ Export CSV
            </button>
          </div>
        </div>
        ${state.cloudSyncError ? `
          <div style="margin-bottom:10px;padding:9px 12px;border-radius:10px;background:#fef2f2;border:1.5px solid #fca5a5;color:#991b1b;font-size:13px;font-weight:700;">
            ⚠️ ${escapeHtml(state.cloudSyncError)}
          </div>
        ` : ""}

        <!-- COMPACT 1-ROW FILTER BAR (CLASS · HW MONTH · SEARCH · QUICK PUPIL JUMP) -->
        <div class="no-print" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px;margin-bottom:12px;padding:11px 12px;background:#f8fafc;border-radius:12px;border:1px solid var(--border);">
          <div>
            <label for="teacher-class-filter" style="font-size:11.5px;font-weight:800;color:var(--text-muted);display:block;margin-bottom:3px;">CLASS</label>
            <select id="teacher-class-filter" style="width:100%;padding:7px 9px;font-size:13px;">
              <option value="ALL" ${state.teacherClassFilter === "ALL" ? "selected" : ""}>All classes (${teacherScopedPupils.length})</option>
              ${visibleClasses.map(c => `<option value="${escapeHtml(c.code)}" ${state.teacherClassFilter === c.code ? "selected" : ""}>${escapeHtml(c.name)} (${escapeHtml(c.code)})</option>`).join("")}
            </select>
          </div>
          <div>
            <label for="hw-matrix-copy-month" style="font-size:11.5px;font-weight:800;color:var(--text-muted);display:block;margin-bottom:3px;">HOMEWORK MONTH</label>
            <select id="hw-matrix-copy-month" style="width:100%;padding:7px 9px;font-size:13px;font-weight:700;">
              ${(DATA.homeworkMonths || []).map(m => `<option value="${escapeHtml(m)}" ${selectedHwMonth === m ? "selected" : ""}>${escapeHtml(m)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label for="teacher-pupil-search" style="font-size:11.5px;font-weight:800;color:var(--text-muted);display:block;margin-bottom:3px;">SEARCH PUPIL</label>
            <input
              type="text"
              id="teacher-pupil-search"
              placeholder="🔍 Type name..."
              value="${escapeHtml(state.teacherSearchQuery || "")}"
              style="width:100%;padding:7px 9px;font-size:13px;"
            />
          </div>
          <div>
            <label for="teacher-pupil-select" style="font-size:11.5px;font-weight:800;color:var(--primary);display:block;margin-bottom:3px;">JUMP TO PUPIL ANSWERS</label>
            <select id="teacher-pupil-select" style="width:100%;padding:7px 9px;font-size:13px;border-color:var(--primary);font-weight:600;">
              <option value="ALL" ${!inspectedPupil ? "selected" : ""}>Select a pupil…</option>
              ${classFilteredPupils.map(p => `<option value="${escapeHtml(p.userId)}" ${inspectedPupil?.userId === p.userId ? "selected" : ""}>${escapeHtml(p.name)} (${escapeHtml(p.classCode)})</option>`).join("")}
            </select>
          </div>
        </div>

        <!-- 4 CLICKABLE SUMMARY KPI CARDS -->
        <div class="teacher-kpi-grid no-print">
          <button type="button" class="teacher-kpi-card" data-teacher-kpi-jump="overview:all">
            <span class="teacher-kpi-val">👥 ${enrichedPupils.length} Pupils</span>
            <span class="teacher-kpi-lbl">${enrichedPupils.length - notStartedCount} active · ${notStartedCount} not started</span>
          </button>
          <button type="button" class="teacher-kpi-card" data-teacher-kpi-jump="overview:missing_hw" style="border-color:${hwMissCount + hwPartialCount > 0 ? "#fdba74" : "#86efac"};background:${hwMissCount + hwPartialCount > 0 ? "#fff7ed" : "#f0fdf4"};">
            <span class="teacher-kpi-val" style="color:${hwMissCount + hwPartialCount > 0 ? "#9a3412" : "#15803d"};">📅 ${hwFullCount}/${enrichedPupils.length} Full HW</span>
            <span class="teacher-kpi-lbl">${escapeHtml(shortHwMonth)}: ${hwPartialCount} part · ${hwMissCount} missing</span>
          </button>
          <button type="button" class="teacher-kpi-card" data-teacher-kpi-jump="overview:all">
            <span class="teacher-kpi-val">📝 ${allFilteredAttempts.length ? avgPracticeAll + "%" : "—"} Avg</span>
            <span class="teacher-kpi-lbl">${allFilteredAttempts.length} Qs · ${totalHwCount} HW · ${totalCsCount} Cases</span>
          </button>
          <button type="button" class="teacher-kpi-card" data-teacher-kpi-jump="overview:low_avg" style="border-color:${below50Count > 0 ? "#fca5a5" : "var(--border)"};">
            <span class="teacher-kpi-val" style="color:${below50Count > 0 ? "#b91c1c" : "var(--text)"};">⚠️ ${below50Count} Below 50%</span>
            <span class="teacher-kpi-lbl">Click to filter pupils needing support</span>
          </button>
        </div>

        <!-- 5 CLEAN TEACHER SUB-TABS (NO MORE ENDLESS SCROLLING) -->
        <div class="teacher-subtabs no-print" role="tablist" aria-label="Teacher dashboard sections">
          <button type="button" class="teacher-subtab-btn ${teacherSubTab === "overview" ? "active" : ""}" data-teacher-subtab="overview">
            📊 Class Overview (${enrichedPupils.length})
          </button>
          <button type="button" class="teacher-subtab-btn ${teacherSubTab === "homework" ? "active" : ""}" data-teacher-subtab="homework">
            📅 Homework Matrix
          </button>
          <button type="button" class="teacher-subtab-btn ${teacherSubTab === "inspector" ? "active" : ""}" data-teacher-subtab="inspector">
            👤 Pupil Answers${inspectedFirst ? ` · ${escapeHtml(inspectedFirst)}` : ""}
          </button>
          <button type="button" class="teacher-subtab-btn ${teacherSubTab === "tracking" ? "active" : ""}" data-teacher-subtab="tracking">
            📋 Tracking Sheet
          </button>
          <button type="button" class="teacher-subtab-btn ${teacherSubTab === "manage" ? "active" : ""}" data-teacher-subtab="manage">
            🏫 Classes &amp; Staff
          </button>
        </div>

        ${teacherSubTab === "inspector" ? (inspectedPupil ? (() => {
          const fmtDate = raw => {
            if (!raw) return "—";
            const d = new Date(raw);
            if (Number.isNaN(d.getTime())) return String(raw);
            return d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
          };
          const modeLabel = m => {
            if (m === "drill") return "Command Drill";
            if (m === "mock") return "70-Mark Mock";
            if (m === "exam") return "Mini-Exam Sprint";
            return "Practice";
          };
          const scoreBand = pct => (pct >= 70 ? "strong" : pct >= 50 ? "mid" : "low");
          const curIdx = enrichedPupils.findIndex(p => p.userId === inspectedPupil.userId);
          const prevPupil = curIdx > 0 ? enrichedPupils[curIdx - 1] : null;
          const nextPupil = curIdx >= 0 && curIdx < enrichedPupils.length - 1 ? enrichedPupils[curIdx + 1] : null;

          const hwCards = (inspectedPupil.pHw || []).map(h => {
            const hwObj = DATA.homework.find(item => item.id === h.questionId);
            const marksAvail = h.marksAvailable ?? hwObj?.marks ?? 1;
            const marksEarned = h.marks ?? 0;
            const pct = h.percentage ?? (marksAvail ? Math.round((marksEarned / marksAvail) * 100) : 0);
            return {
              recordId: h.id || "",
              section: "homework",
              typeLabel: "Homework",
              title: hwObj ? `Q${hwObj.number} · ${hwObj.month} (${hwObj.topic})` : (h.month ? `${h.month} · ${h.topic || h.questionId}` : h.questionId),
              question: hwObj?.text || hwObj?.question || "",
              commandWord: hwObj?.primaryCommand || "",
              hintUsed: false,
              answer: h.answer || "",
              marks: marksEarned,
              marksAvailable: marksAvail,
              pct,
              dateRaw: h.submittedAt || "",
              dateLabel: fmtDate(h.submittedAt),
              awardedPoints: Array.isArray(h.awardedPoints) ? h.awardedPoints : [],
              feedback: h.feedback || "",
              improvements: Array.isArray(h.improvements) ? h.improvements : [],
              teacherComment: h.teacherComment || "",
              teacherReviewedBy: h.teacherReviewedBy || "",
              teacherOverridden: Boolean(h.teacherOverridden),
              modelAnswer: hwObj?.solution || (Array.isArray(hwObj?.modelPoints) ? hwObj.modelPoints.map(pt => `• ${pt}`).join("\n") : "")
            };
          });

          const practiceCards = (inspectedPupil.pAtt || []).map(a => {
            const qObj = DATA.questions.find(q => q.id === a.questionId);
            const marksAvail = a.marksAvailable ?? qObj?.marks ?? 1;
            const marksEarned = a.marks ?? 0;
            const pct = a.percentage ?? (marksAvail ? Math.round((marksEarned / marksAvail) * 100) : 0);
            return {
              recordId: a.id || "",
              section: "practice",
              typeLabel: modeLabel(a.mode),
              title: `${qObj?.topic || a.topic || "Topic"} — ${a.subtopic || qObj?.subtopic || a.questionId}`,
              question: qObj?.text || a.questionId || "",
              commandWord: a.primaryCommand || qObj?.primaryCommand || "",
              hintUsed: Boolean(a.hintUsed),
              answer: a.answer || "",
              marks: marksEarned,
              marksAvailable: marksAvail,
              pct,
              dateRaw: a.createdAt || "",
              dateLabel: fmtDate(a.createdAt),
              awardedPoints: Array.isArray(a.awardedPoints) ? a.awardedPoints : [],
              feedback: a.feedback || "",
              improvements: Array.isArray(a.improvements) ? a.improvements : [],
              teacherComment: a.teacherComment || "",
              teacherReviewedBy: a.teacherReviewedBy || "",
              teacherOverridden: Boolean(a.teacherOverridden),
              modelAnswer: qObj?.solution || (Array.isArray(qObj?.modelPoints) ? qObj.modelPoints.map(pt => `• ${pt}`).join("\n") : "")
            };
          });

          const caseCards = (inspectedPupil.pCs || []).map(c => {
            const csObj = DATA.caseStudies.find(item => item.id === c.caseId);
            const csQ = csObj?.questions?.[c.questionIndex];
            const marksAvail = c.marksAvailable ?? csQ?.marks ?? 1;
            const marksEarned = c.marks ?? 0;
            const pct = c.percentage ?? (marksAvail ? Math.round((marksEarned / marksAvail) * 100) : 0);
            return {
              recordId: c.id || "",
              section: "cases",
              typeLabel: "Case Study",
              title: `${csObj?.title || c.caseId} — Q${(c.questionIndex || 0) + 1}`,
              question: csQ?.text || csQ?.q || "",
              commandWord: csQ?.command || csQ?.primaryCommand || "",
              hintUsed: false,
              answer: c.answer || "",
              marks: marksEarned,
              marksAvailable: marksAvail,
              pct,
              dateRaw: c.createdAt || "",
              dateLabel: fmtDate(c.createdAt),
              awardedPoints: Array.isArray(c.awardedPoints) ? c.awardedPoints : [],
              feedback: c.feedback || "",
              improvements: Array.isArray(c.improvements) ? c.improvements : [],
              teacherComment: c.teacherComment || "",
              teacherReviewedBy: c.teacherReviewedBy || "",
              teacherOverridden: Boolean(c.teacherOverridden),
              modelAnswer: csQ?.solution || (Array.isArray(csQ?.points) ? csQ.points.map(pt => `• ${pt}`).join("\n") : "")
            };
          });

          const allCards = [...hwCards, ...practiceCards, ...caseCards].sort(
            (x, y) => new Date(y.dateRaw || 0) - new Date(x.dateRaw || 0)
          );
          const sectionCards = state.inspectSection === "homework"
            ? hwCards
            : state.inspectSection === "practice"
              ? practiceCards
              : state.inspectSection === "cases"
                ? caseCards
                : allCards;
          const filteredCards = sectionCards.filter(card => {
            if (state.inspectScoreFilter === "low") return card.pct < 50;
            if (state.inspectScoreFilter === "mid") return card.pct >= 50 && card.pct < 70;
            if (state.inspectScoreFilter === "strong") return card.pct >= 70;
            return true;
          });

          const readerClasses = [
            "pupil-inspector",
            state.inspectTextSize === "lg" ? "reader-size-lg" : state.inspectTextSize === "xl" ? "reader-size-xl" : "",
            state.inspectHighContrast ? "reader-high-contrast" : ""
          ].filter(Boolean).join(" ");

          return `
          <section id="teacher-pupil-inspector" class="${readerClasses}" role="region" aria-label="Pupil Answer Reader for ${escapeHtml(inspectedPupil.name)}">
            <div class="pupil-inspector-header">
              <div>
                <span class="badge badge-primary" style="margin-bottom:6px;">ACCESSIBLE PUPIL ANSWER READER</span>
                <h3 style="margin:0;font-size:1.35em;color:#0f172a;">
                  👤 ${escapeHtml(inspectedPupil.name)}
                  <span style="font-size:0.7em;font-weight:700;color:var(--primary);">· ${escapeHtml(inspectedPupil.className || inspectedPupil.classCode)} (${escapeHtml(inspectedPupil.classCode)})</span>
                </h3>
              </div>
              <div class="pupil-inspector-nav no-print">
                ${prevPupil ? `<button type="button" class="btn btn-outline btn-sm" data-inspect-pupil="${escapeHtml(prevPupil.userId)}" style="background:#fff;" title="View previous pupil: ${escapeHtml(prevPupil.name)}">◀ ${escapeHtml(prevPupil.name)}</button>` : ""}
                ${nextPupil ? `<button type="button" class="btn btn-outline btn-sm" data-inspect-pupil="${escapeHtml(nextPupil.userId)}" style="background:#fff;" title="View next pupil: ${escapeHtml(nextPupil.name)}">${escapeHtml(nextPupil.name)} ▶</button>` : ""}
                <button type="button" class="btn btn-primary btn-sm" id="btn-open-parents-report" data-parents-report-pupil="${escapeHtml(inspectedPupil.userId)}" title="Open 1-page printable Parents' Night progress summary">📄 Parents&rsquo; Night Report</button>
                <button type="button" class="btn btn-soft btn-sm" id="btn-print-pupil-record">🖨️ Print</button>
                <button type="button" class="btn btn-outline btn-sm" id="btn-close-pupil-inspect" style="background:#fff;">← Back to Class</button>
              </div>
            </div>

            <!-- 4 SCANNABLE SUMMARY TILES -->
            <div class="inspector-stat-grid">
              <div class="inspector-stat-tile">
                <span class="inspector-stat-label">Practice &amp; Drills</span>
                <span class="inspector-stat-val">${inspectedPupil.avg === null ? "No attempts" : `${inspectedPupil.avg}% (${inspectedPupil.pAtt.length})`}</span>
              </div>
              <div class="inspector-stat-tile">
                <span class="inspector-stat-label">Homework</span>
                <span class="inspector-stat-val">${inspectedPupil.pHw.length}/${totalHwQuestions}${inspectedPupil.hwAvg !== null ? ` · ${inspectedPupil.hwAvg}%` : ""}</span>
              </div>
              <div class="inspector-stat-tile">
                <span class="inspector-stat-label">Cases &amp; MCQ Quizzer</span>
                <span class="inspector-stat-val" style="font-size:0.95em;">${inspectedPupil.caseBest === null ? "0 cases" : `Case ${inspectedPupil.caseBest}%`} · ${inspectedPupil.quizzerDone ? `Quizzer ${inspectedPupil.quizzerDone} (${inspectedPupil.quizzerBest}%)` : "0 quizzer"}</span>
              </div>
              <div class="inspector-stat-tile">
                <span class="inspector-stat-label">Priority Focus Area</span>
                <span class="inspector-stat-val" style="font-size:1em;">${escapeHtml(inspectedPupil.weakSub)} (${escapeHtml(inspectedPupil.weakCmd)})</span>
              </div>
            </div>

            <!-- TEACHER-TO-PUPIL DIRECT COMMENTS & MISSING HOMEWORK NOTES -->
            ${(() => {
              const sentMsgs = getTeacherMessagesForPupil(inspectedPupil);
              const firstName = String(inspectedPupil.name || "Pupil").trim().split(/\s+/)[0];
              if (state.teacherMsgForPupilId !== inspectedPupil.userId) {
                state.teacherMsgForPupilId = inspectedPupil.userId;
                state.teacherMsgDraft = "";
                state.teacherMsgTemplateIdx = 0;
                state.teacherMsgAutoFilled = true;
              }
              const activeMsgCat = TEACHER_MSG_CATEGORIES[state.teacherMsgCategory] ? state.teacherMsgCategory : "praise";
              const msgTemplates = getTeacherCommentTemplates(inspectedPupil, activeMsgCat);
              const activeTplIdx = Math.min(Math.max(0, Number(state.teacherMsgTemplateIdx) || 0), Math.max(0, msgTemplates.length - 1));
              const fmtShort = iso => {
                try { return new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }); }
                catch { return ""; }
              };
              return `
                <div id="teacher-message-box-panel" class="no-print" style="margin:12px 0;padding:14px 16px;border-radius:12px;background:#faf5ff;border:1.5px solid #c4b5fd;">
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                    <strong style="font-size:14.5px;color:#3b0764;">💬 Send a Comment or Missing Homework Note to ${escapeHtml(inspectedPupil.name)}</strong>
                    <span style="font-size:12px;color:#6d28d9;font-weight:700;">Shows automatically on ${escapeHtml(firstName)}'s dashboard &amp; Homework tab</span>
                  </div>
                  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin-bottom:8px;">
                    <div>
                      <label for="teacher-msg-category" style="display:block;font-size:11.5px;font-weight:800;color:#4c1d95;margin-bottom:3px;">1. COMMENT TYPE (AUTO-FILLS SENTENCE)</label>
                      <select id="teacher-msg-category" style="width:100%;padding:7px 10px;font-size:13px;border-radius:8px;border:1.5px solid #c4b5fd;background:#fff;font-weight:600;">
                        <option value="praise" ${activeMsgCat === "praise" ? "selected" : ""}>⭐ Praise / Well Done</option>
                        <option value="nextsteps" ${activeMsgCat === "nextsteps" ? "selected" : ""}>🎯 Next Steps</option>
                        <option value="homework" ${activeMsgCat === "homework" ? "selected" : ""}>📅 Missing Homework</option>
                        <option value="work" ${activeMsgCat === "work" ? "selected" : ""}>📝 Work / Exam Feedback</option>
                        <option value="reminder" ${activeMsgCat === "reminder" ? "selected" : ""}>📌 Reminder / Support</option>
                      </select>
                    </div>
                    <div>
                      <label for="teacher-msg-template" style="display:block;font-size:11.5px;font-weight:800;color:#4c1d95;margin-bottom:3px;">2. PICK A READY-MADE SENTENCE</label>
                      <select id="teacher-msg-template" style="width:100%;padding:7px 10px;font-size:13px;border-radius:8px;border:1.5px solid #c4b5fd;background:#fff;font-weight:600;">
                        ${msgTemplates.map((tpl, idx) => `<option value="${idx}" ${idx === activeTplIdx ? "selected" : ""}>${escapeHtml(tpl.label)}</option>`).join("")}
                      </select>
                    </div>
                  </div>
                  <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;margin-bottom:8px;">
                    <button type="button" class="btn btn-outline btn-sm" id="btn-insert-msg-template" style="background:#fff;font-size:12px;">✨ Fill Selected Sentence</button>
                    <button type="button" class="btn btn-outline btn-sm" id="btn-append-msg-template" style="background:#fff;font-size:12px;">➕ Add Sentence to Comment</button>
                    <button type="button" class="btn btn-outline btn-sm" id="btn-praise-and-nextstep" style="background:#f0fdf4;border-color:#86efac;color:#166534;font-size:12px;font-weight:700;">⭐+🎯 Praise &amp; Next Step</button>
                    <button type="button" class="btn btn-outline btn-sm" id="btn-clear-msg-draft" style="background:#fff;font-size:12px;color:#64748b;">✕ Clear</button>
                  </div>
                  <textarea id="teacher-msg-input" rows="3" placeholder="Pick a Comment Type or Sentence above to auto-fill a personalised comment for ${escapeHtml(firstName)}, or type your own…" style="width:100%;padding:9px 11px;border-radius:8px;border:1.5px solid #c4b5fd;font-size:13.5px;background:#fff;margin-bottom:8px;">${escapeHtml(state.teacherMsgDraft || "")}</textarea>
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                    <button type="button" class="btn btn-primary btn-sm" id="btn-send-pupil-msg" data-send-pupil-id="${escapeHtml(inspectedPupil.userId)}">
                      📤 Send Comment to ${escapeHtml(firstName)}
                    </button>
                    ${state.teacherMsgSentToast ? `<span style="font-size:12.5px;font-weight:700;color:#15803d;">${escapeHtml(state.teacherMsgSentToast)}</span>` : ""}
                  </div>
                  ${sentMsgs.length ? `
                    <div style="margin-top:12px;padding-top:10px;border-top:1px solid #ddd6fe;">
                      <strong style="font-size:12.5px;color:#4c1d95;display:block;margin-bottom:6px;">Sent Comments (${sentMsgs.length}):</strong>
                      <div style="display:flex;flex-direction:column;gap:6px;">
                        ${sentMsgs.map(m => {
                          const cat = TEACHER_MSG_CATEGORIES[m.category] || TEACHER_MSG_CATEGORIES.work;
                          const isRead = isTeacherMsgReadByPupil(inspectedPupil, m.id);
                          return `
                            <div style="padding:8px 10px;border-radius:8px;background:#fff;border:1px solid #e2e8f0;font-size:12.5px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                              <div style="flex:1;">
                                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:3px;">
                                  <span class="badge ${cat.badge}" style="font-size:11px;">${cat.icon} ${escapeHtml(cat.label)}</span>
                                  <span style="font-size:11px;font-weight:700;color:${isRead ? "#15803d" : "#b45309"};background:${isRead ? "#dcfce7" : "#fef3c7"};padding:1px 7px;border-radius:999px;">${isRead ? "✓ Read by pupil" : "● Unread"}</span>
                                  <span style="font-size:11px;color:var(--text-muted);">${escapeHtml(m.from || "Teacher")} · ${escapeHtml(fmtShort(m.createdAt))}</span>
                                </div>
                                <div style="color:#1e293b;white-space:pre-line;">${escapeHtml(m.text)}</div>
                              </div>
                              <button type="button" class="btn btn-outline btn-sm" data-delete-teacher-msg="${escapeHtml(m.id)}" data-delete-msg-pupil="${escapeHtml(inspectedPupil.userId)}" title="Remove this comment" style="padding:3px 7px;font-size:11.5px;color:#b91c1c;border-color:#fecaca;">🗑️</button>
                            </div>
                          `;
                        }).join("")}
                      </div>
                    </div>
                  ` : ""}
                </div>
              `;
            })()}

            <!-- ACCESSIBILITY & FILTER TOOLBAR -->
            <div class="inspector-toolbar no-print" role="toolbar" aria-label="Reading and filtering controls">
              <div class="inspector-toolbar-row">
                <div class="inspector-pill-group" role="tablist" aria-label="Answer categories">
                  <button type="button" class="inspector-pill ${state.inspectSection === "all" ? "active" : ""}" data-inspect-section="all" aria-pressed="${state.inspectSection === "all"}">📚 All (${allCards.length})</button>
                  <button type="button" class="inspector-pill ${state.inspectSection === "homework" ? "active" : ""}" data-inspect-section="homework" aria-pressed="${state.inspectSection === "homework"}">📅 Homework (${hwCards.length})</button>
                  <button type="button" class="inspector-pill ${state.inspectSection === "practice" ? "active" : ""}" data-inspect-section="practice" aria-pressed="${state.inspectSection === "practice"}">📝 Practice &amp; Drills (${practiceCards.length})</button>
                  <button type="button" class="inspector-pill ${state.inspectSection === "cases" ? "active" : ""}" data-inspect-section="cases" aria-pressed="${state.inspectSection === "cases"}">🏢 Case Studies (${caseCards.length})</button>
                </div>
                <div class="inspector-pill-group" aria-label="Reading accessibility controls">
                  <span style="font-size:12px;font-weight:700;color:#475569;margin-right:2px;">Text:</span>
                  <button type="button" class="inspector-pill ${state.inspectTextSize === "md" ? "active" : ""}" data-inspect-size="md" aria-label="Standard text size" aria-pressed="${state.inspectTextSize === "md"}">A</button>
                  <button type="button" class="inspector-pill ${state.inspectTextSize === "lg" ? "active" : ""}" data-inspect-size="lg" aria-label="Large text size" aria-pressed="${state.inspectTextSize === "lg"}">A+</button>
                  <button type="button" class="inspector-pill ${state.inspectTextSize === "xl" ? "active" : ""}" data-inspect-size="xl" aria-label="Extra large text size" aria-pressed="${state.inspectTextSize === "xl"}">A++</button>
                  <button type="button" class="inspector-pill ${state.inspectHighContrast ? "active" : ""}" id="btn-inspect-contrast" aria-pressed="${state.inspectHighContrast}">🌓 High Contrast</button>
                  <button type="button" class="inspector-pill ${state.inspectShowFeedback ? "active" : ""}" id="btn-inspect-feedback-toggle" aria-pressed="${state.inspectShowFeedback}">${state.inspectShowFeedback ? "💬 Marking Shown" : "💬 Show Marking"}</button>
                </div>
              </div>
              <div class="inspector-toolbar-row">
                <div class="inspector-pill-group" aria-label="Filter by score band">
                  <span style="font-size:12px;font-weight:700;color:#475569;margin-right:2px;">Score:</span>
                  <button type="button" class="inspector-pill ${state.inspectScoreFilter === "all" ? "active" : ""}" data-inspect-score="all" aria-pressed="${state.inspectScoreFilter === "all"}">All scores</button>
                  <button type="button" class="inspector-pill ${state.inspectScoreFilter === "low" ? "active" : ""}" data-inspect-score="low" aria-pressed="${state.inspectScoreFilter === "low"}">🔴 Needs support (&lt;50%)</button>
                  <button type="button" class="inspector-pill ${state.inspectScoreFilter === "mid" ? "active" : ""}" data-inspect-score="mid" aria-pressed="${state.inspectScoreFilter === "mid"}">🟡 Developing (50–69%)</button>
                  <button type="button" class="inspector-pill ${state.inspectScoreFilter === "strong" ? "active" : ""}" data-inspect-score="strong" aria-pressed="${state.inspectScoreFilter === "strong"}">🟢 Strong (70%+)</button>
                </div>
                <span style="font-size:13px;font-weight:700;color:#475569;">Showing ${filteredCards.length} of ${sectionCards.length} ${sectionCards.length === 1 ? "answer" : "answers"}</span>
              </div>
            </div>

            ${(state.inspectSection === "all" || state.inspectSection === "homework") ? `
              <details ${state.inspectSection === "homework" ? "open" : ""} style="background:#fff;padding:14px 16px;border-radius:12px;border:1.5px solid #cbd5e1;margin-bottom:14px;">
                <summary style="font-weight:800;cursor:pointer;font-size:1em;">📅 Monthly Homework Summary Table (${inspectedPupil.pHw.length}/${totalHwQuestions} submitted)</summary>
                <div style="margin-top:10px;">
                  ${renderMonthlyHomeworkSummaryTable(inspectedPupil.pHw)}
                </div>
              </details>
            ` : ""}

            ${filteredCards.length === 0 ? `
              <div style="background:#fff;padding:24px;border-radius:12px;border:1.5px dashed #cbd5e1;text-align:center;color:#475569;">
                <strong>No saved answers match this filter yet.</strong><br/>
                <span style="font-size:0.9em;">Try switching the category tab or score filter above.</span>
              </div>
            ` : `
              <div class="answer-reader-list">
                ${filteredCards.map(card => {
                  const band = scoreBand(card.pct);
                  const speakPayload = `${inspectedPupil.name}. ${card.typeLabel}. ${card.question ? "Question: " + card.question + ". " : ""}Pupil answer: ${card.answer || "No answer written"}. Score: ${card.marks} out of ${card.marksAvailable}, ${card.pct} percent.`;
                  return `
                    <article class="answer-reader-card score-${band}">
                      <div class="answer-card-top">
                        <div>
                          <div class="answer-card-meta">
                            <span class="badge badge-primary">${escapeHtml(card.typeLabel.toUpperCase())}</span>
                            ${card.commandWord ? `<span class="badge" style="font-weight:800;">${escapeHtml(card.commandWord.toUpperCase())}</span>` : ""}
                            ${card.hintUsed ? `<span class="badge badge-warning">💡 Hint used</span>` : ""}
                            <span style="font-size:0.82em;color:#475569;font-weight:600;">🕒 ${escapeHtml(card.dateLabel)}</span>
                          </div>
                          <h4 style="margin:6px 0 0 0;font-size:1.05em;color:#0f172a;">${escapeHtml(card.title)}</h4>
                        </div>
                        <span class="answer-mark-pill ${band}">
                          ${card.marks} / ${card.marksAvailable} ${card.marksAvailable === 1 ? "mark" : "marks"} · ${card.pct}%
                        </span>
                      </div>

                      ${card.question ? `
                        <div class="answer-question-box">
                          <span class="answer-section-kicker">Question</span>
                          <div>${escapeHtml(card.question)}</div>
                        </div>
                      ` : ""}

                      <div class="answer-quote-box">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                          <span class="answer-section-kicker" style="margin:0;color:var(--primary);">Pupil&rsquo;s Written Answer</span>
                          <button type="button" class="btn btn-outline btn-sm no-print" data-read-text="${escapeHtml(speakPayload)}" style="padding:3px 10px;font-size:12.5px;">🔊 Read Aloud</button>
                        </div>
                        ${card.answer && card.answer.trim()
                          ? `<div>${escapeHtml(card.answer)}</div>`
                          : `<div style="color:#64748b;font-style:italic;">No written answer recorded.</div>`}
                      </div>

                      ${state.inspectShowFeedback ? `
                        <div class="answer-feedback-grid">
                          ${card.awardedPoints.length > 0 ? `
                            <div class="answer-points-box">
                              <span class="answer-section-kicker" style="color:#15803d;">✓ Marks Awarded</span>
                              <ul>
                                ${card.awardedPoints.map(pt => `<li>${escapeHtml(pt)}</li>`).join("")}
                              </ul>
                            </div>
                          ` : ""}
                          ${card.feedback ? `
                            <div style="padding:10px 14px;border-radius:10px;background:#f8fafc;border:1px solid #cbd5e1;color:#1e293b;">
                              <span class="answer-section-kicker">Auto-Marker Feedback</span>
                              <div>${escapeHtml(card.feedback)}</div>
                            </div>
                          ` : ""}
                          ${card.improvements.length > 0 ? `
                            <div class="answer-improve-box">
                              <span class="answer-section-kicker" style="color:#92400e;">→ Next Steps / What to Improve</span>
                              <div>${escapeHtml(card.improvements.join(" "))}</div>
                            </div>
                          ` : ""}
                          ${card.modelAnswer ? `
                            <details class="answer-model-details">
                              <summary>📖 Compare with SQA Marking Scheme / Model Answer</summary>
                              <div style="margin-top:8px;white-space:pre-wrap;color:#1e293b;">${escapeHtml(card.modelAnswer)}</div>
                            </details>
                          ` : ""}
                        </div>
                      ` : ""}

                      ${renderTeacherCommentBanner({
                        teacherComment: card.teacherComment,
                        teacherReviewedBy: card.teacherReviewedBy,
                        teacherOverridden: card.teacherOverridden,
                        marks: card.marks,
                        marksAvailable: card.marksAvailable,
                        percentage: card.pct
                      })}

                      ${card.recordId ? `
                        <details class="teacher-override-details no-print">
                          <summary>✏️ ${card.teacherComment || card.teacherOverridden ? "Edit Teacher Mark / Comment" : "Override Mark / Add Teacher Comment"}</summary>
                          <div class="teacher-override-form">
                            <div class="teacher-override-row">
                              <label style="font-size:13px;font-weight:700;">
                                Teacher Mark (0–${card.marksAvailable}):
                                <input type="number" min="0" max="${card.marksAvailable}" step="1" value="${card.marks}" data-override-marks="${escapeHtml(card.section)}||${escapeHtml(card.recordId)}" style="width:74px;margin-left:6px;padding:5px 8px;border-radius:8px;border:1.5px solid #cbd5e1;font-weight:700;" />
                              </label>
                              <span style="font-size:12px;color:var(--text-muted);">Saves &amp; syncs directly to the pupil&rsquo;s view</span>
                            </div>
                            <textarea rows="2" data-override-comment="${escapeHtml(card.section)}||${escapeHtml(card.recordId)}" placeholder="Write a personal comment for ${escapeHtml(inspectedPupil.name)} (e.g. Great example — add 'this means' for the 2nd mark)…">${escapeHtml(card.teacherComment || "")}</textarea>
                            <div>
                              <button type="button" class="btn btn-primary btn-sm" data-save-teacher-override="${escapeHtml(card.section)}||${escapeHtml(card.recordId)}">
                                💾 Save Mark &amp; Comment
                              </button>
                            </div>
                          </div>
                        </details>
                      ` : ""}
                    </article>
                  `;
                }).join("")}
              </div>
            `}
          </section>
          `;
        })() : `
          <div class="side-card" style="text-align:center;padding:24px 16px;">
            <strong style="font-size:16px;display:block;margin-bottom:6px;">👤 Pick a Pupil to View Their Answers &amp; Send Comments</strong>
            <p style="margin:0 0 14px 0;font-size:13.5px;color:var(--text-secondary);">Choose a pupil from the dropdown above, or tap any name below:</p>
            <div style="display:flex;gap:7px;flex-wrap:wrap;justify-content:center;max-height:46vh;overflow:auto;">
              ${enrichedPupils.length === 0
                ? `<span style="color:var(--text-muted);font-size:13px;">No pupils in this class filter yet.</span>`
                : enrichedPupils.map(p => `
                    <button type="button" class="btn btn-outline btn-sm" data-inspect-pupil="${escapeHtml(p.userId)}" style="background:#fff;">
                      👤 ${escapeHtml(p.name)} <small style="color:var(--text-muted);">(${escapeHtml(p.classCode)})</small>
                    </button>
                  `).join("")}
            </div>
          </div>
        `) : ""}

        ${teacherSubTab === "overview" ? `
          <div>
            <!-- PIN A CLASS NOTICE / HOMEWORK DEADLINE (COMPACT COLLAPSIBLE) -->
            <details class="teacher-notice-bar no-print">
              <summary>
                <span>📌 Pin Class Notice / Homework Deadline ${currentNoticeText ? `<span style="font-weight:600;color:var(--text-secondary);">— Active: &ldquo;${escapeHtml(currentNoticeText.slice(0, 58))}${currentNoticeText.length > 58 ? "…" : ""}&rdquo;${currentNoticeDue ? ` (Due ${escapeHtml(currentNoticeDue)})` : ""}</span>` : `<span style="font-weight:500;color:var(--text-muted);">— Tap to post a banner to pupil dashboards</span>`}</span>
                <span style="font-size:11.5px;color:var(--text-muted);">▼ Edit</span>
              </summary>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:9px;">
                <input type="text" id="teacher-notice-text" value="${escapeHtml(currentNoticeText)}" placeholder="e.g. March Homework due Friday 3pm — Prelim focus: Finance & Marketing" style="flex:2.2;min-width:220px;padding:7px 10px;font-size:13px;" />
                <input type="date" id="teacher-notice-due" value="${escapeHtml(currentNoticeDue)}" title="Optional deadline date for pupil countdown" style="width:auto;padding:7px 9px;font-size:13px;" />
                <button type="button" class="btn btn-primary btn-sm" id="btn-save-class-notice">📌 Pin to ${state.teacherClassFilter === "ALL" ? "All Classes" : escapeHtml(state.teacherClassFilter)}</button>
                ${currentNoticeText ? `<button type="button" class="btn btn-outline btn-sm" id="btn-clear-class-notice" style="color:#dc2626;border-color:#fca5a5;">✕ Clear</button>` : ""}
              </div>
            </details>

            <!-- WHOLE-CLASS WEAKEST TOPIC & COMMAND WORD ALERT -->
            ${(classWeakTopics.length || classWeakCmds.length) ? `
              <div class="teacher-focus-alert">
                <strong style="color:#9a3412;">🎯 Class Re-Teach Focus:</strong>
                <div class="teacher-focus-chips">
                  ${classWeakTopics.map(t => `<span class="focus-chip" title="Class average across ${t.count} attempts">📚 ${escapeHtml(t.name)}: ${t.avg}%</span>`).join("")}
                  ${classWeakCmds.map(c => `<span class="focus-chip cmd-chip" title="Class average across ${c.count} attempts">⚡ ${escapeHtml(c.name)}: ${c.avg}%</span>`).join("")}
                </div>
              </div>
            ` : ""}

            <!-- 1-CLICK QUICK STATUS FILTER PILLS + CHASE / PRAISE HW BUTTONS -->
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;" class="no-print">
              <div class="teacher-filter-pills" style="margin:0;">
                <button type="button" class="teacher-filter-pill ${statusFilter === "all" ? "active" : ""}" data-teacher-status-filter="all">All (${enrichedPupils.length})</button>
                <button type="button" class="teacher-filter-pill ${statusFilter === "missing_hw" ? "active" : ""}" data-teacher-status-filter="missing_hw">🔴 Missing ${escapeHtml(shortHwMonth)} HW (${hwMissCount + hwPartialCount})</button>
                <button type="button" class="teacher-filter-pill ${statusFilter === "done_hw" ? "active" : ""}" data-teacher-status-filter="done_hw">✅ Done ${escapeHtml(shortHwMonth)} HW (${hwFullCount})</button>
                <button type="button" class="teacher-filter-pill ${statusFilter === "recent_48h" ? "active" : ""}" data-teacher-status-filter="recent_48h">🆕 Last 48h (${recent48hCount})</button>
                <button type="button" class="teacher-filter-pill ${statusFilter === "low_avg" ? "active" : ""}" data-teacher-status-filter="low_avg">⚠️ &lt;50% Avg (${below50Count})</button>
                <button type="button" class="teacher-filter-pill ${statusFilter === "not_started" ? "active" : ""}" data-teacher-status-filter="not_started">⚪ Not Started (${notStartedCount})</button>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" id="btn-copy-missing-hw" style="font-size:12px;">📋 Copy Missing</button>
                <button type="button" class="btn btn-outline btn-sm" id="btn-remind-missing-hw" style="border-color:#d97706;color:#b45309;font-weight:700;background:#fffbeb;font-size:12px;">💬 Remind Missing (${hwMissCount + hwPartialCount})</button>
                <button type="button" class="btn btn-outline btn-sm" id="btn-praise-completed-hw" style="border-color:#16a34a;color:#15803d;font-weight:700;background:#f0fdf4;font-size:12px;">🌟 Praise Done (${hwFullCount})</button>
              </div>
            </div>

            <div class="teacher-scroll-table">
              <table class="data-table" style="margin:0;">
                <thead>
                  <tr>
                    <th>Pupil / Class</th>
                    <th>${escapeHtml(shortHwMonth)} HW</th>
                    <th>All HW</th>
                    <th>Sections Answered</th>
                    <th>Avg &amp; Focus</th>
                    <th>Inspect &amp; Comment</th>
                  </tr>
                </thead>
                <tbody>
                  ${statusFilteredPupils.length === 0 ? `
                    <tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:18px;">No pupils match this filter. Try tapping <strong>All</strong> above.</td></tr>
                  ` : statusFilteredPupils.map(p => {
                    const msgCount = getTeacherMessagesForPupil(p).length;
                    const monthBadge = p.monthHwStatus === "full"
                      ? `<span class="hw-cell-badge hw-cell-full">✓ ${p.monthHwDone}/${selectedMonthTotalQ} · ${p.monthHwPct}%</span>`
                      : p.monthHwStatus === "partial"
                        ? `<span class="hw-cell-badge hw-cell-part">◐ ${p.monthHwDone}/${selectedMonthTotalQ} · ${p.monthHwPct}%</span>`
                        : `<span class="hw-cell-badge hw-cell-miss">✗ Missing</span>`;
                    const areasTip = p.topicsCoveredList.length ? `Course areas covered: ${p.topicsCoveredList.join(", ")}` : "No course areas answered yet";
                    return `
                      <tr>
                        <td>
                          <button type="button" data-inspect-pupil="${escapeHtml(p.userId)}" style="background:none;border:none;padding:0;color:var(--primary);font-weight:800;font-size:14px;cursor:pointer;text-decoration:underline;text-align:left;">
                            ${escapeHtml(p.name)}
                          </button>
                          <small style="display:block;color:var(--text-muted);font-size:11.5px;">${escapeHtml(p.classCode)} · ${escapeHtml(p.lastAct)}</small>
                        </td>
                        <td>${monthBadge}</td>
                        <td style="white-space:nowrap;">
                          <strong>${p.pHw.length}/${totalHwQuestions}</strong>
                          ${p.hwAvg !== null ? `<span class="badge ${p.hwAvg >= 70 ? "badge-success" : p.hwAvg >= 50 ? "badge-warning" : "badge-danger"}" style="margin-left:4px;font-size:11px;">${p.hwAvg}%</span>` : ""}
                        </td>
                        <td>
                          <div class="section-mini-pills">
                            <span class="sec-pill ${p.drillsCount ? "has-work" : ""}">⚡ Drills: ${p.drillsCount}</span>
                            <span class="sec-pill ${p.practiceOnlyCount ? "has-work" : ""}">📝 Practice: ${p.practiceOnlyCount}</span>
                            <span class="sec-pill ${p.pCs.length ? "has-cases" : ""}">🏢 Cases: ${p.pCs.length}</span>
                            <span class="sec-pill ${p.quizzerDone ? "has-quizzer" : ""}">🎯 Quizzer: ${p.quizzerDone}${p.quizzerBest ? ` (${p.quizzerBest}%)` : ""}</span>
                            <span class="sec-pill ${p.topicsCoveredCount ? "has-areas" : ""}" title="${escapeHtml(areasTip)}">📚 ${p.topicsCoveredCount}/5 Areas</span>
                          </div>
                        </td>
                        <td>
                          ${p.avg !== null ? `<span class="badge ${p.avg >= 70 ? "badge-success" : p.avg >= 50 ? "badge-warning" : "badge-danger"}">${p.avg}%</span>` : `<span style="color:var(--text-muted);font-size:12px;">Not started</span>`}
                          <small style="display:block;color:var(--text-muted);font-size:11.5px;margin-top:2px;">${escapeHtml(p.weakSub)} (${escapeHtml(p.weakCmd)})</small>
                        </td>
                        <td>
                          <div style="display:flex;gap:5px;flex-wrap:nowrap;">
                            <button type="button" class="btn btn-soft btn-sm" data-inspect-pupil="${escapeHtml(p.userId)}" style="white-space:nowrap;padding:5px 9px;font-size:12px;">
                              📋 Answers
                            </button>
                            <button type="button" class="btn btn-outline btn-sm" data-open-msg-pupil="${escapeHtml(p.userId)}" style="white-space:nowrap;padding:5px 9px;font-size:12px;" title="Send a comment or missing homework note to ${escapeHtml(p.name)}">
                              💬 ${msgCount ? `(${msgCount})` : "Note"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join("")}
                </tbody>
              </table>
            </div>
          </div>
        ` : ""}

        ${teacherSubTab === "homework" ? `
          <section class="hw-matrix-card" style="margin:0;" aria-label="1-Glance Homework Completion Grid">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
              <div>
                <h3 style="margin:0;font-size:16px;">📅 All-Months Homework Completion Matrix</h3>
                <p style="margin:2px 0 0 0;font-size:12.5px;color:var(--text-secondary);">
                  <strong>${escapeHtml(shortHwMonth)}:</strong> ${hwFullCount} full · ${hwPartialCount} partial · ${hwMissCount} missing. Tap any pupil name to open their submitted answers.
                </p>
              </div>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;" class="no-print">
                <button type="button" class="btn btn-primary btn-sm" id="btn-copy-missing-hw">
                  📋 Copy Missing ${escapeHtml(shortHwMonth)} Names
                </button>
                <button type="button" class="btn btn-outline btn-sm" id="btn-remind-missing-hw" style="border-color:#d97706;color:#b45309;font-weight:700;background:#fffbeb;">
                  💬 Remind Missing Pupils
                </button>
                <button type="button" class="btn btn-outline btn-sm" id="btn-praise-completed-hw" style="border-color:#16a34a;color:#15803d;font-weight:700;background:#f0fdf4;">
                  🌟 Praise Completed (${hwFullCount})
                </button>
              </div>
            </div>

            <div class="teacher-scroll-table">
              <table class="hw-matrix-table">
                <thead>
                  <tr>
                    <th>Pupil (${enrichedPupils.length})</th>
                    ${(DATA.homeworkMonths || []).map(m => {
                      const mCount = DATA.homework.filter(h => h.month === m).length;
                      const shortM = m.replace(/\s*20\d{2}/, "");
                      return `<th title="${escapeHtml(m)} (${mCount} questions)" style="${m === selectedHwMonth ? "background:#ede9fe;" : ""}">${escapeHtml(shortM)}<br/><small style="font-weight:500;color:var(--text-muted);">/${mCount} Qs</small></th>`;
                    }).join("")}
                  </tr>
                </thead>
                <tbody>
                  ${enrichedPupils.length === 0 ? `
                    <tr><td colspan="${(DATA.homeworkMonths || []).length + 1}" style="text-align:center;color:var(--text-muted);padding:14px;">No pupils in this class filter yet.</td></tr>
                  ` : enrichedPupils.map(p => `
                    <tr>
                      <td>
                        <button type="button" data-inspect-pupil="${escapeHtml(p.userId)}" style="background:none;border:none;padding:0;color:var(--primary);font-weight:700;cursor:pointer;text-decoration:underline;text-align:left;">
                          ${escapeHtml(p.name)}
                        </button>
                        <small style="display:block;color:var(--text-muted);font-size:11px;">${escapeHtml(p.classCode)}</small>
                      </td>
                      ${(DATA.homeworkMonths || []).map(m => {
                        const monthQs = DATA.homework.filter(h => h.month === m);
                        const monthTotalQ = monthQs.length;
                        const monthQIds = new Set(monthQs.map(h => h.id));
                        const pMonthSubs = p.pHw.filter(s => s.month === m || monthQIds.has(s.questionId));
                        const done = pMonthSubs.length;
                        if (done === 0) {
                          return `<td><span class="hw-cell-badge hw-cell-miss">—</span></td>`;
                        }
                        const earned = pMonthSubs.reduce((acc, s) => acc + Math.max(0, Math.min(Number(s.marks) || 0, Number(s.marksAvailable) || 0)), 0);
                        const avail = pMonthSubs.reduce((acc, s) => acc + (Number(s.marksAvailable) || 0), 0);
                        const pct = avail > 0 ? Math.round((earned / avail) * 100) : 0;
                        const cls = done >= monthTotalQ ? "hw-cell-full" : "hw-cell-part";
                        return `<td><span class="hw-cell-badge ${cls}">${done >= monthTotalQ ? "✓ " : ""}${done}/${monthTotalQ} · ${pct}%</span></td>`;
                      }).join("")}
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </section>
        ` : ""}

        ${teacherSubTab === "tracking" ? `
          <div class="side-card" style="background:#ffffff;border:1.5px solid var(--border-strong);">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
              <div>
                <h3 style="margin:0;font-size:16.5px;">📋 Full Class Tracking Sheet (Cloud-Synced)</h3>
                <p style="margin:3px 0 0 0;font-size:12.5px;color:var(--text-muted);">Update targets, prelims, assignment marks &amp; notes here — syncs automatically to Firebase across school PC, tablet, and phone.</p>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;" class="no-print">
                <label class="btn btn-primary btn-sm" style="cursor:pointer;margin:0;">
                  📥 Import Tracking CSV
                  <input type="file" id="tracking-csv-file" accept=".csv,text/csv" style="display:none;" />
                </label>
                <button type="button" class="btn btn-soft btn-sm" id="btn-export-tracking-csv">📤 Export CSV</button>
                <button type="button" class="btn btn-outline btn-sm" id="btn-add-tracking-row">➕ Add Pupil</button>
              </div>
            </div>

            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px;" class="no-print">
              <label style="font-size:13px;font-weight:700;">Filter Class:</label>
              <select id="tracking-class-filter" style="width:auto;min-width:140px;padding:6px 10px;">
                <option value="All" ${state.trackingClassFilter === "All" ? "selected" : ""}>All My Classes</option>
                ${visibleClasses.map(c => `<option value="${escapeHtml(c.name)}" ${state.trackingClassFilter === c.name ? "selected" : ""}>${escapeHtml(c.name)}</option>`).join("")}
              </select>
              <span id="tracking-save-status" style="font-size:12.5px;color:var(--primary);font-weight:600;">☁️ Cloud-synced across all your devices</span>
            </div>

            <div class="teacher-scroll-table">
              <table class="data-table" style="margin:0;">
                <thead>
                  <tr>
                    <th>Pupil Name</th>
                    <th>Class</th>
                    <th>Target</th>
                    <th>Working</th>
                    <th>Prelim %</th>
                    <th>Assignment /30</th>
                    <th>Effort</th>
                    <th>Teacher Notes / Next Steps</th>
                  </tr>
                </thead>
                <tbody>
                  ${(() => {
                    const basePupils = (state.pupils || []).map(p => ({
                      key: (p.name || "").trim().toLowerCase(),
                      name: p.name,
                      className: p.className || p.classCode || ""
                    }));
                    const extraKeys = Object.keys(state.trackingRecords || {}).filter(k => !basePupils.some(p => p.key === k));
                    const allRows = [
                      ...basePupils,
                      ...extraKeys.map(k => ({
                        key: k,
                        name: state.trackingRecords[k]?.name || k,
                        className: state.trackingRecords[k]?.className || ""
                      }))
                    ].filter(r => {
                      const clsUpper = (r.className || "").toUpperCase();
                      const inTeacherScope = isOwnerTeacher || (state.user?.assignedClasses || []).includes("ALL") || [...visibleClassCodes].some(c => clsUpper.includes(c));
                      const matchesFilter = state.trackingClassFilter === "All" || clsUpper.includes(state.trackingClassFilter);
                      return inTeacherScope && matchesFilter;
                    });

                    return allRows.map(r => {
                      const rec = (state.trackingRecords || {})[r.key] || {};
                      const cls = rec.className || r.className || "";
                      return `
                        <tr>
                          <td style="font-weight:700;white-space:nowrap;">${escapeHtml(rec.name || r.name)}</td>
                          <td><input type="text" data-track-key="${escapeHtml(r.key)}" data-track-field="className" value="${escapeHtml(cls)}" style="min-width:68px;padding:5px 7px;font-size:13px;" /></td>
                          <td><input type="text" data-track-key="${escapeHtml(r.key)}" data-track-field="target" value="${escapeHtml(rec.target || "")}" placeholder="A/B/C" style="min-width:58px;padding:5px 7px;font-size:13px;" /></td>
                          <td><input type="text" data-track-key="${escapeHtml(r.key)}" data-track-field="working" value="${escapeHtml(rec.working || "")}" placeholder="A/B/C" style="min-width:58px;padding:5px 7px;font-size:13px;" /></td>
                          <td><input type="text" data-track-key="${escapeHtml(r.key)}" data-track-field="prelim" value="${escapeHtml(rec.prelim || "")}" placeholder="%" style="min-width:64px;padding:5px 7px;font-size:13px;" /></td>
                          <td><input type="text" data-track-key="${escapeHtml(r.key)}" data-track-field="assignment" value="${escapeHtml(rec.assignment || "")}" placeholder="/30" style="min-width:64px;padding:5px 7px;font-size:13px;" /></td>
                          <td><input type="text" data-track-key="${escapeHtml(r.key)}" data-track-field="effort" value="${escapeHtml(rec.effort || "")}" placeholder="1-4" style="min-width:58px;padding:5px 7px;font-size:13px;" /></td>
                          <td><input type="text" data-track-key="${escapeHtml(r.key)}" data-track-field="notes" value="${escapeHtml(rec.notes || "")}" placeholder="Notes / interventions..." style="min-width:170px;padding:5px 7px;font-size:13px;" /></td>
                        </tr>
                      `;
                    }).join("");
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        ` : ""}

        ${teacherSubTab === "manage" ? `
          <div id="manage-classes-teachers-panel" style="display:flex;flex-direction:column;gap:14px;">
            <!-- Add New Class & Copy Pupil Join Links -->
            <div class="side-card" style="background:#fff;">
              <h3 style="margin:0 0 6px 0;font-size:16px;color:#2e1065;">🏫 Add a New Class &amp; Pupil Join Links</h3>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;">
                <input type="text" id="add-class-name" placeholder="Class name (e.g. 4HBM1)" style="flex:1;min-width:160px;padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;font-size:13.5px;" />
                <input type="text" id="add-class-code" placeholder="Join code (e.g. 4HBM1)" style="flex:1;min-width:140px;padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;font-size:13.5px;" />
                <button type="button" class="btn btn-primary btn-sm" id="btn-add-class">➕ Add Class</button>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${visibleClasses.map(c => {
                  const addedBy = getClassAddedByLabel(c);
                  const isCoreClass = CORE_CLASS_CODES.has(String(c.code || "").trim().toUpperCase());
                  const canRemove = (isOwnerTeacher || (c.createdBy && (c.createdBy === state.user?.name || addedBy.toLowerCase() === getCurrentTeacherDisplayName().toLowerCase()))) && !isCoreClass;
                  return `
                    <span style="display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;background:#f5f3ff;border:1px solid #c4b5fd;font-size:12.5px;font-weight:600;color:#4c1d95;">
                      <span>${escapeHtml(c.name)} (Code: ${escapeHtml(c.code)})</span>
                      <span style="font-size:11.5px;font-weight:500;color:#6d28d9;background:#ede9fe;padding:1px 7px;border-radius:999px;">Added by: ${escapeHtml(addedBy)}</span>
                      <button type="button" data-copy-class-link="${escapeHtml(c.code)}" data-copy-class-name="${escapeHtml(c.name)}" style="border:none;background:#7c3aed;color:#fff;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:700;cursor:pointer;" title="Copy single-class pupil join link">🔗 Copy Pupil Link</button>
                      ${canRemove ? `<button type="button" data-remove-class="${escapeHtml(c.id)}" style="border:none;background:none;color:#dc2626;cursor:pointer;font-weight:800;padding:0 2px;" title="Remove class">✕</button>` : ""}
                    </span>
                  `;
                }).join("")}
              </div>
            </div>

            <div class="two-col-layout">
              <div class="side-card">
                <h3 style="font-size:15.5px;margin:0 0 8px 0;">📂 Expandable Class Lists</h3>
                <div style="display:grid;gap:8px;">
                  ${visibleClasses.map(c => {
                    const cCodeUpper = String(c.code || "").toUpperCase();
                    const cNameUpper = String(c.name || "").toUpperCase();
                    const clsPupils = state.pupils.filter(p => {
                      const pc = String(p.classCode || "").toUpperCase();
                      const pn = String(p.className || "").toUpperCase();
                      return pc === cCodeUpper || pn === cNameUpper || (cNameUpper && pc.startsWith(cNameUpper));
                    });
                    const addedBy = getClassAddedByLabel(c);
                    return `
                      <details style="padding:8px 12px;background:#f8fafc;border:1px solid var(--border);border-radius:8px;font-size:13.5px;">
                        <summary style="font-weight:700;cursor:pointer;">${escapeHtml(c.name)} · ${clsPupils.length} pupils <span style="font-weight:500;color:var(--text-muted);font-size:12px;">(${escapeHtml(addedBy)})</span></summary>
                        <p style="margin:6px 0;">Join code: <strong>${escapeHtml(c.code)}</strong></p>
                        <ul style="margin:0;padding-left:18px;">
                          ${clsPupils.map(p => `<li><button type="button" data-inspect-pupil="${escapeHtml(p.userId)}" style="background:none;border:none;padding:0;color:var(--primary);text-decoration:underline;cursor:pointer;">${escapeHtml(p.name)}</button></li>`).join("")}
                        </ul>
                      </details>
                    `;
                  }).join("")}
                </div>
              </div>

              <div class="side-card">
                <h3 style="font-size:15.5px;margin:0 0 6px 0;">📥 Import Additional Pupils &amp; Class Codes</h3>
                <p style="font-size:13px;color:var(--text-secondary);margin:0 0 8px 0;">
                  Paste lines of <code>Pupil Name, Class Code</code> to add more pupils:
                </p>
                <textarea
                  id="import-csv-box"
                  rows="3"
                  placeholder="Jamie Smith, 4GBM1&#10;Ava MacLeod, 4FBM2"
                >${escapeHtml(state.importCsvText)}</textarea>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
                  <button type="button" class="btn btn-soft btn-sm" id="btn-import-roster">
                    ✓ Import Class Codes &amp; Pupils
                  </button>
                  ${state.importStatusMsg ? `<span style="font-size:12.5px;color:var(--success);font-weight:600;">${escapeHtml(state.importStatusMsg)}</span>` : ""}
                </div>
              </div>
            </div>

            ${isOwnerTeacher ? `
              <!-- Manage Teacher Accounts (Owner Only) -->
              <div class="side-card" style="background:#fff;">
                <div style="font-weight:700;font-size:15px;margin-bottom:6px;">👩‍🏫 Teacher Accounts (Give Other Teachers Their Own Login)</div>
                <p style="margin:0 0 10px 0;font-size:12.5px;color:var(--text-secondary);">
                  Other teachers can sign in using the private teacher link (<code>?teacher=1</code>) <strong>or</strong> directly on the main app login screen by entering their Name and Personal PIN.
                </p>
                <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;">
                  <input type="text" id="new-teacher-name" placeholder="Teacher name (e.g. Mr Smith)" style="flex:1.2;min-width:150px;padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;font-size:13.5px;" />
                  <input type="text" id="new-teacher-pin" placeholder="Personal PIN (e.g. 4821)" style="flex:0.8;min-width:120px;padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;font-size:13.5px;" />
                  <input type="text" id="new-teacher-class" placeholder="Starting class (optional, e.g. 4HBM1)" style="flex:1.1;min-width:170px;padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;font-size:13.5px;" />
                  <button type="button" class="btn btn-primary btn-sm" id="btn-add-teacher">➕ Add Teacher</button>
                </div>
                <div style="display:flex;flex-direction:column;gap:6px;">
                  ${(state.teachers || []).map(t => `
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:8px 12px;border-radius:8px;background:#f8fafc;border:1px solid #e2e8f0;font-size:13px;">
                      <div>
                        <strong>${escapeHtml(t.name)}</strong> ${t.isOwner ? `<span class="badge badge-primary" style="margin-left:4px;">Lead Teacher</span>` : ""}
                        · PIN: <code>${escapeHtml(t.pin)}</code>
                        · Classes: <strong>${(t.assignedClasses || []).includes("ALL") ? "All classes" : ((t.assignedClasses || []).length ? escapeHtml(t.assignedClasses.join(", ")) : "No classes yet (can add own)")}</strong>
                      </div>
                      <div style="display:flex;gap:6px;align-items:center;">
                        ${!t.isOwner ? `<button type="button" class="btn btn-outline btn-sm" data-copy-teacher-link="${escapeHtml(t.id)}" style="color:#7c3aed;border-color:#c4b5fd;">📋 Copy Personal Link</button>` : ""}
                        ${!t.isOwner ? `<button type="button" class="btn btn-outline btn-sm" data-remove-teacher="${escapeHtml(t.id)}" style="color:#dc2626;border-color:#fca5a5;">Remove</button>` : ""}
                      </div>
                    </div>
                  `).join("")}
                </div>
              </div>
            ` : ""}
          </div>
        ` : ""}
      </section>
    `;
  }

  let activeReadBtn = null;
  let activeUtterance = null;
  let activeSpeechRunId = 0;
  let speechResumeTimer = null;
  let cachedSpeechVoices = [];

  function loadSpeechVoices() {
    try {
      if ("speechSynthesis" in window && typeof window.speechSynthesis.getVoices === "function") {
        const list = window.speechSynthesis.getVoices();
        if (list && list.length) cachedSpeechVoices = list;
      }
    } catch {}
    return cachedSpeechVoices;
  }

  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    loadSpeechVoices();
    try { window.speechSynthesis.addEventListener?.("voiceschanged", loadSpeechVoices); } catch {}
    try { window.speechSynthesis.onvoiceschanged = loadSpeechVoices; } catch {}
  }

  function pickEnglishVoice() {
    const voices = loadSpeechVoices();
    if (!voices.length) return null;
    const isGB = v => /^en[-_]gb/i.test(String(v?.lang || ""));
    const isEn = v => /^en\b/i.test(String(v?.lang || ""));
    const preferredNames = /serena|daniel|martha|kate|arthur|oliver|google uk english|libby|sonia|ryan/i;
    return (
      voices.find(v => isGB(v) && v.localService && preferredNames.test(v.name || "")) ||
      voices.find(v => isGB(v) && preferredNames.test(v.name || "")) ||
      voices.find(v => isGB(v) && v.localService) ||
      voices.find(isGB) ||
      voices.find(v => isEn(v) && v.localService) ||
      voices.find(isEn) ||
      null
    );
  }

  function splitSpeechChunks(text, maxLen = 180) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return [];
    if (clean.length <= maxLen) return [clean];
    const sentences = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [clean];
    const chunks = [];
    let current = "";
    for (const raw of sentences) {
      const s = raw.trim();
      if (!s) continue;
      if (current && (current.length + 1 + s.length) > maxLen) {
        chunks.push(current);
        current = "";
      }
      if (s.length <= maxLen) {
        current = current ? `${current} ${s}` : s;
      } else {
        const words = s.split(" ");
        for (const w of words) {
          if (current && (current.length + 1 + w.length) > maxLen) {
            chunks.push(current);
            current = w;
          } else {
            current = current ? `${current} ${w}` : w;
          }
        }
      }
    }
    if (current) chunks.push(current);
    return chunks;
  }

  function resetReadBtnUi() {
    if (activeReadBtn) {
      if (activeReadBtn.dataset && activeReadBtn.dataset.origLabel) {
        activeReadBtn.textContent = activeReadBtn.dataset.origLabel;
      }
      activeReadBtn.setAttribute?.("aria-pressed", "false");
      activeReadBtn = null;
    }
  }

  function stopSpeaking(cancelEngine = true) {
    activeSpeechRunId++;
    if (speechResumeTimer) {
      clearInterval(speechResumeTimer);
      speechResumeTimer = null;
    }
    activeUtterance = null;
    state.speakingText = "";
    resetReadBtnUi();
    if (cancelEngine && "speechSynthesis" in window) {
      try {
        const synth = window.speechSynthesis;
        if (synth.speaking || synth.pending || synth.paused) {
          synth.cancel();
        }
      } catch {}
    }
  }

  function speakText(text, btn = null) {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      alert("Read-aloud is not supported on this browser.");
      return;
    }
    const cleanText = String(text || "").replace(/\s+/g, " ").trim();
    if (!cleanText) return;
    const synth = window.speechSynthesis;
    const isSame = Boolean(activeReadBtn && btn && activeReadBtn === btn && state.speakingText === cleanText) ||
      Boolean(!btn && synth.speaking && state.speakingText === cleanText);
    if (isSame) {
      stopSpeaking(true);
      return;
    }

    const wasBusy = Boolean(synth.speaking || synth.pending || synth.paused || activeUtterance);
    if (speechResumeTimer) {
      clearInterval(speechResumeTimer);
      speechResumeTimer = null;
    }
    resetReadBtnUi();
    const runId = ++activeSpeechRunId;
    state.speakingText = cleanText;
    if (btn) {
      if (btn.dataset && !btn.dataset.origLabel) {
        btn.dataset.origLabel = btn.textContent;
      }
      btn.textContent = "⏹ Stop";
      btn.setAttribute?.("aria-pressed", "true");
      activeReadBtn = btn;
    }

    const chunks = splitSpeechChunks(cleanText, 180);
    const voice = pickEnglishVoice();

    const speakChunk = idx => {
      if (runId !== activeSpeechRunId) return;
      if (idx >= chunks.length) {
        stopSpeaking(false);
        return;
      }
      const utter = new SpeechSynthesisUtterance(chunks[idx]);
      utter.volume = 1;
      utter.pitch = 1;
      utter.rate = Number(state.readSpeed) || 0.96;
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang || "en-GB";
      } else {
        utter.lang = "en-GB";
      }
      activeUtterance = utter;
      utter.onend = () => {
        if (runId !== activeSpeechRunId) return;
        speakChunk(idx + 1);
      };
      utter.onerror = () => {
        if (runId !== activeSpeechRunId) return;
        stopSpeaking(false);
      };
      try {
        if (synth.paused) synth.resume();
        synth.speak(utter);
      } catch {
        stopSpeaking(false);
      }
    };

    const startPlayback = () => {
      if (runId !== activeSpeechRunId) return;
      speakChunk(0);
      speechResumeTimer = setInterval(() => {
        if (runId !== activeSpeechRunId) {
          clearInterval(speechResumeTimer);
          speechResumeTimer = null;
          return;
        }
        try {
          if (synth.paused) synth.resume();
        } catch {}
      }, 4000);
    };

    if (wasBusy) {
      try { synth.cancel(); } catch {}
      setTimeout(startPlayback, 60);
    } else {
      // Call synchronously inside the user click gesture (required by iOS Safari & Chrome)
      startPlayback();
    }
  }

  let activeRecognition = null;
  let activeDictateBtn = null;

  function stopDictation() {
    if (activeRecognition) {
      try { activeRecognition.stop(); } catch {}
      activeRecognition = null;
    }
    if (activeDictateBtn) {
      activeDictateBtn.classList?.remove("dictating-active");
      activeDictateBtn.textContent = "🎤 Speak Answer";
      activeDictateBtn.setAttribute?.("aria-pressed", "false");
      activeDictateBtn = null;
    }
  }

  function toggleDictation(textareaEl, btn) {
    if (!textareaEl || textareaEl.disabled) return;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert("Voice dictation works in Chrome, Safari, and Edge. If you are on a phone or iPad, you can also tap the microphone icon on your keyboard!");
      return;
    }
    if (activeDictateBtn && activeDictateBtn === btn) {
      stopDictation();
      return;
    }
    stopDictation();
    try {
      const rec = new SpeechRec();
      rec.lang = "en-GB";
      rec.interimResults = false;
      rec.continuous = true;
      activeRecognition = rec;
      activeDictateBtn = btn;
      if (btn) {
        btn.classList?.add("dictating-active");
        btn.textContent = "🔴 Listening… Tap to Stop";
        btn.setAttribute?.("aria-pressed", "true");
      }
      rec.onresult = evt => {
        let transcript = "";
        for (let i = evt.resultIndex || 0; i < (evt.results?.length || 0); i++) {
          if (evt.results[i]?.isFinal && evt.results[i][0]?.transcript) {
            transcript += (transcript ? " " : "") + evt.results[i][0].transcript.trim();
          }
        }
        if (transcript) {
          const cur = textareaEl.value || "";
          const sep = cur && !/[\s\n]$/.test(cur) ? " " : "";
          textareaEl.value = cur + sep + transcript;
          try {
            textareaEl.dispatchEvent(new Event("input", { bubbles: true }));
          } catch {}
        }
      };
      rec.onerror = evt => {
        stopDictation();
        if (evt?.error === "not-allowed" || evt?.error === "service-not-allowed") {
          alert("Please allow microphone access in your browser settings to speak your answer, or use the microphone button on your phone/tablet keyboard.");
        }
      };
      rec.onend = () => { stopDictation(); };
      rec.start();
    } catch {
      stopDictation();
    }
  }

  function startMiniExam() {
    if (state.examTimerId) clearInterval(state.examTimerId);
    const prevIds = new Set((state.examQuestions || []).map(q => q.id));
    const allQs = [...(DATA.questions || [])];
    const freshQs = allQs.filter(q => !prevIds.has(q.id));
    const pool = (freshQs.length >= 4 ? freshQs : allQs).sort(() => Math.random() - 0.5);
    const picked = [];
    let totalM = 0;
    for (const q of pool) {
      if (picked.length >= 4 || totalM >= 10) break;
      picked.push(q);
      totalM += (Number(q.marks) || 1);
    }
    state.weakQuizMode = false;
    state.weakQuizFocus = "";
    state.examQuestions = picked;
    state.examAnswers = {};
    state.examResults = null;
    state.examSecondsLeft = 900; // 15 mins
    state.examRunning = true;
    state.activeTab = "exam";
    state.examTimerId = setInterval(() => {
      if (!state.examRunning) return;
      state.examSecondsLeft = Math.max(0, state.examSecondsLeft - 1);
      const el = document.getElementById("exam-timer-display");
      if (el) {
        const m = String(Math.floor(state.examSecondsLeft / 60)).padStart(2, "0");
        const s = String(state.examSecondsLeft % 60).padStart(2, "0");
        el.textContent = `${m}:${s}`;
      }
      if (state.examSecondsLeft === 0) {
        clearInterval(state.examTimerId);
        state.examRunning = false;
      }
    }, 1000);
    render();
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch {}
  }

  function startWeakestQuiz() {
    if (state.examTimerId) clearInterval(state.examTimerId);
    const analytics = computeAnalytics();
    const myAttempts = getUserAttempts();
    const weakSubtopics = (analytics.subtopicStats || []).slice(0, 6).map(s => String(s.subtopic || "").toLowerCase());
    const weakCommands = (analytics.weakestCommands || []).slice(0, 3).map(c => String(c.key || "").toLowerCase());

    // Use each pupil's LATEST attempt per question so improved/mastered questions don't repeat forever
    const latestByQId = new Map();
    [...myAttempts]
      .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0))
      .forEach(a => {
        if (a && a.questionId) latestByQId.set(a.questionId, a);
      });
    const masteredQIds = new Set();
    const strugglingQIds = new Set();
    latestByQId.forEach((a, qId) => {
      const pct = Number(a.percentage) || 0;
      if (pct >= 85) masteredQIds.add(qId);
      else if (pct < 70) strugglingQIds.add(qId);
    });

    // Exclude the immediately previous set AND recently served Weakest-5 questions so every new set is fresh
    const prevSetIds = new Set((state.examQuestions || []).map(q => q.id));
    const recentList = Array.isArray(state.weakQuizRecentIds) ? state.weakQuizRecentIds.filter(Boolean) : [];
    const recentSet = new Set(recentList);
    const allQuestions = DATA.questions || [];
    let resetRotation = false;
    let candidatePool = allQuestions.filter(q => !prevSetIds.has(q.id) && !recentSet.has(q.id));
    if (candidatePool.length < 5) {
      resetRotation = true;
      candidatePool = allQuestions.filter(q => !prevSetIds.has(q.id));
    }
    if (candidatePool.length < 5) {
      candidatePool = allQuestions;
    }

    const scored = candidatePool.map(q => {
      let priority = Math.random() * 2.5;
      const qSub = String(q.subtopic || "").toLowerCase();
      const qCmd = getQuestionDrillCategory(q);
      const subIdx = weakSubtopics.indexOf(qSub);
      if (subIdx >= 0) priority += (7 - subIdx);
      const cmdIdx = weakCommands.indexOf(qCmd);
      if (cmdIdx >= 0) priority += (4 - cmdIdx);
      if (strugglingQIds.has(q.id)) priority += 3.5;
      else if (!latestByQId.has(q.id)) priority += 2;
      if (masteredQIds.has(q.id)) priority -= 5;
      return { q, priority, qSub };
    }).sort((a, b) => b.priority - a.priority);

    // Pick 5 distinct questions, preferring variety (max 2 per subtopic on first pass)
    const picked = [];
    const seenIds = new Set();
    const subtopicCounts = {};
    for (const item of scored) {
      if (picked.length >= 5) break;
      if (seenIds.has(item.q.id)) continue;
      const count = subtopicCounts[item.qSub] || 0;
      if (count >= 2) continue;
      seenIds.add(item.q.id);
      subtopicCounts[item.qSub] = count + 1;
      picked.push(item.q);
    }
    if (picked.length < 5) {
      for (const item of scored) {
        if (picked.length >= 5) break;
        if (seenIds.has(item.q.id)) continue;
        seenIds.add(item.q.id);
        picked.push(item.q);
      }
    }

    // Record served IDs in rolling history (keeps up to 8 consecutive fresh sets = 40 unique questions)
    const nextHistory = (resetRotation ? [] : recentList).concat(picked.map(q => q.id)).slice(-40);
    state.weakQuizRecentIds = nextHistory;
    state.weakQuizSetNumber = (Number(state.weakQuizSetNumber) || 0) + 1;
    saveLocalState();

    const focusParts = [];
    if (analytics.subtopicStats?.[0]) focusParts.push(analytics.subtopicStats[0].subtopic);
    if (analytics.weakestCommands?.[0]) focusParts.push(`${analytics.weakestCommands[0].label} command word`);

    state.weakQuizMode = true;
    state.weakQuizFocus = focusParts.length
      ? `Set #${state.weakQuizSetNumber} (5 fresh questions) · Focusing on your priority areas: ${focusParts.join(" · ")}`
      : `Set #${state.weakQuizSetNumber} · Smart 5-question cross-topic diagnostic set (complete these so the hub can pinpoint your weakest areas!)`;
    state.examQuestions = picked;
    state.examAnswers = {};
    state.examResults = null;
    state.examSecondsLeft = 1200; // Relaxed 20 mins for targeted revision
    state.examRunning = true;
    state.activeTab = "exam";
    state.examTimerId = setInterval(() => {
      if (!state.examRunning) return;
      state.examSecondsLeft = Math.max(0, state.examSecondsLeft - 1);
      const el = document.getElementById("exam-timer-display");
      if (el) {
        const m = String(Math.floor(state.examSecondsLeft / 60)).padStart(2, "0");
        const s = String(state.examSecondsLeft % 60).padStart(2, "0");
        el.textContent = `${m}:${s}`;
      }
      if (state.examSecondsLeft === 0) {
        clearInterval(state.examTimerId);
        state.examRunning = false;
      }
    }, 1000);
    render();
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch {}
  }

  function renderMiniExamTab() {
    if (!state.examQuestions.length) {
      return `
        <section class="section-panel">
          <p class="kicker">TIMED SQA MINI-EXAM SPRINT</p>
          <h2>⏱️ 10-Mark Timed SQA Exam Sprint (15 Minutes)</h2>
          <p style="color:var(--text-secondary);font-size:14px;">Practise real SQA exam timing! You will get a random 10+ mark set of SQA past-paper questions with a 15-minute countdown timer, instant auto-marking, and an estimated SQA Grade Band (A–D).</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="btn-start-mini-exam">⏱️ Start 15-Minute SQA Sprint</button>
            <button type="button" class="btn btn-soft" id="btn-new-weakest-quiz">🎯 Fix My Weakest 5 Questions</button>
          </div>
        </section>
      `;
    }
    const mins = String(Math.floor(state.examSecondsLeft / 60)).padStart(2, "0");
    const secs = String(state.examSecondsLeft % 60).padStart(2, "0");
    const totalMarks = state.examQuestions.reduce((s, q) => s + (Number(q.marks) || 1), 0);
    return `
      <section class="section-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div>
            <p class="kicker">${state.weakQuizMode ? "PERSONALISED WEAK-AREA REVISION" : "TIMED SQA MINI-EXAM SPRINT"}</p>
            <h2 style="margin:0;">${state.weakQuizMode ? `🎯 Fix My Weakest ${state.examQuestions.length} Questions (${totalMarks} Marks)` : `⏱️ ${totalMarks}-Mark SQA Sprint`}</h2>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-primary" style="font-size:15px;padding:6px 14px;">⏱️ <span id="exam-timer-display">${mins}:${secs}</span></span>
            ${state.weakQuizMode
              ? `<button type="button" class="btn btn-outline btn-sm" id="btn-new-weakest-quiz">🎯 New Weakest-5 Set</button>`
              : `<button type="button" class="btn btn-outline btn-sm" id="btn-start-mini-exam">↻ New Sprint</button>`}
          </div>
        </div>

        ${state.weakQuizMode && state.weakQuizFocus ? `
          <div class="weak-quiz-banner">
            <strong>🎯 Smart Revision Plan:</strong> ${escapeHtml(state.weakQuizFocus)}
          </div>
        ` : ""}

        ${state.examResults ? `
          <div class="feedback-box ${state.examResults.pct >= 70 ? "full-marks" : state.examResults.pct >= 50 ? "partial-marks" : "zero-marks"}" style="margin-bottom:16px;">
            <h3 style="margin:0 0 6px 0;">${state.weakQuizMode ? "Targeted Revision" : "SQA Sprint"} Result: ${state.examResults.earned} / ${state.examResults.total} marks (${state.examResults.pct}%) — Estimated SQA Band: ${state.examResults.grade}</h3>
            <p style="margin:0 0 10px 0;font-size:13.5px;">Review your individual SQA model answers below to see how to push into Grade A (70%+), then try a fresh set of questions.</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${state.weakQuizMode
                ? `<button type="button" class="btn btn-primary btn-sm" data-new-weakest-quiz="1">🎯 Next Weakest-5 Set (5 Fresh Questions)</button>`
                : `<button type="button" class="btn btn-primary btn-sm" data-start-mini-exam="1">↻ Start Another SQA Sprint</button>`}
            </div>
          </div>
        ` : ""}

        <div style="display:flex;flex-direction:column;gap:14px;">
          ${state.examQuestions.map((q, idx) => {
            const ans = state.examAnswers[q.id] || "";
            const res = state.examResults?.items?.[idx] || null;
            return `
              <div class="question-card">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
                  <div>
                    <span class="badge badge-primary">Q${idx + 1} · ${escapeHtml((q.primaryCommand || "").toUpperCase())}</span>
                    <span class="badge">${q.marks} ${q.marks === 1 ? "mark" : "marks"}</span>
                    <span class="badge">${escapeHtml(q.topic)}${q.subtopic ? ` · ${escapeHtml(q.subtopic)}` : ""}</span>
                  </div>
                  <button type="button" class="btn btn-outline btn-sm no-print" data-read-text="${escapeHtml(`Question ${idx + 1}. ${q.text} (${q.marks} ${q.marks === 1 ? "mark" : "marks"})`)}">🔊 Read Aloud</button>
                </div>
                <h4 style="margin:6px 0 10px 0;font-size:16px;">${escapeHtml(q.text)}</h4>
                ${renderAnswerToolsRow({ marks: q.marks, command: q.primaryCommand })}
                <textarea rows="4" data-exam-input="${escapeHtml(q.id)}" placeholder="Type your SQA exam answer here...">${escapeHtml(ans)}</textarea>
                ${res ? renderFeedbackCard(res, q) : ""}
              </div>
            `;
          }).join("")}
        </div>

        ${!state.examResults ? `
          <div style="margin-top:16px;">
            <button type="button" class="btn btn-primary" id="btn-submit-mini-exam" style="width:100%;padding:13px;font-size:15px;">
              ✓ Finish &amp; Mark My ${state.weakQuizMode ? "Weakest-5 Set" : "SQA Sprint"}
            </button>
          </div>
        ` : `
          <div style="margin-top:16px;">
            ${state.weakQuizMode
              ? `<button type="button" class="btn btn-primary" data-new-weakest-quiz="1" style="width:100%;padding:13px;font-size:15px;">🎯 Start Next Weakest-5 Set (5 Fresh Questions)</button>`
              : `<button type="button" class="btn btn-primary" data-start-mini-exam="1" style="width:100%;padding:13px;font-size:15px;">↻ Start Another 15-Minute SQA Sprint</button>`}
          </div>
        `}
      </section>
    `;
  }

  function getAllFlashcards() {
    const cards = [];
    (DATA.lessons || []).forEach(l => {
      (l.definitions || []).forEach(d => {
        const defText = d && (d.definition || d.meaning || d.text);
        if (d && d.term && defText) {
          cards.push({ topic: l.topic || "Understanding Business", subtopic: l.title || "", term: d.term, meaning: defText });
        }
      });
    });
    return cards;
  }

  function renderFlashcardsTab() {
    const allCards = getAllFlashcards();
    const filtered = state.flashcardTopic === "All"
      ? allCards
      : allCards.filter(c => c.topic === state.flashcardTopic);
    const safeIdx = filtered.length ? Math.max(0, Math.min(state.flashcardIndex, filtered.length - 1)) : 0;
    const card = filtered[safeIdx];
    const masteredSet = new Set(state.masteredTerms || []);
    const masteredCount = filtered.filter(c => masteredSet.has(c.term)).length;

    return `
      <section class="section-panel">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
          <div>
            <p class="kicker">QUICK-FIRE SQA DEFINITIONS · TAP CARD TO FLIP</p>
            <h2 style="margin:0 0 4px 0;">🃏 Key Term Flashcards</h2>
            <p style="margin:0;color:var(--text-secondary);font-size:13.5px;">Master essential SQA National 5 Business Management definitions in 5-minute bursts.</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <select id="flashcard-topic-select" style="padding:8px 10px;border-radius:8px;border:1px solid var(--border);font-size:13.5px;">
              <option value="All" ${state.flashcardTopic === "All" ? "selected" : ""}>All 5 Course Areas (${allCards.length})</option>
              ${Object.keys(DATA.courseAreas).map(t => `<option value="${escapeHtml(t)}" ${state.flashcardTopic === t ? "selected" : ""}>${escapeHtml(t)}</option>`).join("")}
            </select>
            <span class="badge badge-success">✅ Mastered: ${masteredCount} / ${filtered.length}</span>
          </div>
        </div>

        ${card ? `
          <div id="flashcard-box" style="cursor:pointer;min-height:220px;padding:28px 22px;border-radius:18px;background:${state.flashcardFlipped ? "#f5f3ff" : "linear-gradient(135deg,#6d28d9,#4c1d95)"};color:${state.flashcardFlipped ? "#2e1065" : "#ffffff"};border:2px solid #7c3aed;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;box-shadow:0 8px 24px rgba(109,40,217,0.16);transition:all 0.2s ease;">
            <span style="font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;opacity:0.85;margin-bottom:10px;">
              ${escapeHtml(card.topic)} · Card ${safeIdx + 1} of ${filtered.length} · ${state.flashcardFlipped ? "SQA DEFINITION" : "KEY TERM (TAP TO FLIP)"}
            </span>
            <div style="font-size:${state.flashcardFlipped ? "17px" : "24px"};font-weight:${state.flashcardFlipped ? "600" : "800"};line-height:1.45;max-width:620px;">
              ${escapeHtml(state.flashcardFlipped ? card.meaning : card.term)}
            </div>
            ${masteredSet.has(card.term) ? `<span class="badge badge-success" style="margin-top:14px;">✅ Mastered</span>` : ""}
          </div>

          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px;">
            <button type="button" class="btn btn-outline btn-sm" id="btn-fc-prev">← Previous</button>
            <button type="button" class="btn btn-outline btn-sm no-print" data-read-text="${escapeHtml(state.flashcardFlipped ? `${card.term}. ${card.meaning}` : card.term)}" title="Read flashcard aloud">🔊 Read Aloud</button>
            <button type="button" class="btn btn-outline btn-sm" id="btn-fc-revise" style="border-color:#f59e0b;color:#b45309;font-weight:700;">🔁 Revise Again</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-fc-gotit" style="background:#16a34a;border-color:#16a34a;">✅ Got It! (+5 XP)</button>
            <button type="button" class="btn btn-outline btn-sm" id="btn-fc-next">Next →</button>
          </div>
        ` : `<p>No flashcards found for this topic.</p>`}
      </section>
    `;
  }

  function renderGradeBoosterTab() {
    const BDATA = window.BOOSTER_QUIZ_DATA || {
      badgeText: "QUALIFICATIONS SCOTLAND",
      title: "🚀 Grade Booster & Exam Trap Fixer",
      subtitle: "Turn 0-Mark Traps into Easy Exam Marks!",
      bannedWords: [],
      commandRules: [],
      topicTraps: {},
      fixTheTrap: []
    };
    const subTab = state.boosterSubTab || "banned";
    const flipped = state.boosterFlippedCards || {};
    const openRules = state.boosterOpenRules || {};
    const fixAnswers = state.boosterFixAnswers || {};

    const topicTabs = [
      { key: "banned", label: "🚫 1. Banned Words & Hacks" },
      { key: "Understanding Business", label: "🏢 2. Understanding Business" },
      { key: "Management of Marketing", label: "📣 3. Marketing" },
      { key: "Management of Operations", label: "⚙️ 4. Operations" },
      { key: "Management of People", label: "👥 5. People" },
      { key: "Management of Finance", label: "💷 6. Finance" },
      { key: "fix", label: "🔧 7. Fix the Trap!" }
    ];

    const renderBannedAndRules = () => {
      const bwList = BDATA.bannedWords || [];
      const allBwFlipped = bwList.length > 0 && bwList.every(c => flipped[c.id]);
      const rules = BDATA.commandRules || [];
      const allRulesOpen = rules.length > 0 && rules.every(r => openRules[r.id]);

      return `
        <div class="booster-card-panel">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
            <div>
              <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#f87171;text-transform:uppercase;">
                FLAGGED IN 2024 &amp; 2025 SQA COURSE REPORTS
              </div>
              <h3 style="margin:3px 0 4px 0;font-size:18px;color:#ffffff;">🚫 The ${bwList.length} Banned Exam Words (Tap Each Card to Flip!)</h3>
              <p style="margin:0;font-size:13px;color:#cbd5e1;">Writing these vague words gets <strong style="color:#fca5a5;">0 marks</strong> in the exam. Tap any red warning card to reveal the <strong style="color:#6ee7b7;">Green Marks-Winner!</strong></p>
            </div>
            <button type="button" class="btn btn-sm" id="btn-booster-flip-all" style="background:#2563eb;border-color:#3b82f6;color:#fff;">
              🔄 ${allBwFlipped ? "Reset All Cards" : "Flip All Cards"}
            </button>
          </div>

          <div class="banned-grid">
            ${bwList.map(card => {
              const isFlipped = Boolean(flipped[card.id]);
              return `
                <button type="button" class="trap-flip-card ${isFlipped ? "trap-flipped" : "trap-front"}" data-flip-trap="${escapeHtml(card.id)}">
                  ${!isFlipped ? `
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                      <span style="font-size:11px;font-weight:800;background:rgba(239,68,68,0.28);border:1px solid #f87171;color:#fecaca;padding:2px 8px;border-radius:999px;">✕ ${escapeHtml(card.badge)}</span>
                      <span style="font-size:11px;font-weight:700;color:#fde68a;">👆 Tap to Fix</span>
                    </div>
                    <div style="font-size:22px;font-weight:900;color:#ffffff;margin-top:4px;">${escapeHtml(card.word)}</div>
                    <div style="margin-top:auto;padding:9px 10px;border-radius:10px;background:rgba(15,23,42,0.45);border:1px solid rgba(248,113,113,0.4);font-size:12.5px;line-height:1.45;color:#fecaca;">
                      ${escapeHtml(card.trapExample)}
                    </div>
                  ` : `
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                      <span style="font-size:11px;font-weight:800;background:rgba(16,185,129,0.28);border:1px solid #34d399;color:#a7f3d0;padding:2px 8px;border-radius:999px;">✓ GREEN MARKS-WINNER</span>
                      <span style="font-size:11px;font-weight:700;color:#a7f3d0;">↩ Tap to flip back</span>
                    </div>
                    <div style="font-size:15.5px;font-weight:800;color:#ffffff;">${escapeHtml(card.winnerTitle)}</div>
                    <div class="trap-chip-row">
                      ${(card.replacements || []).map(r => `<span class="trap-chip">${escapeHtml(r)}</span>`).join("")}
                    </div>
                    <div style="font-size:12.5px;line-height:1.45;color:#d1fae5;background:rgba(15,23,42,0.4);padding:8px 10px;border-radius:8px;border:1px solid rgba(52,211,153,0.35);">
                      ${escapeHtml(card.winnerExample)}
                    </div>
                  `}
                </button>
              `;
            }).join("")}
          </div>
        </div>

        <div class="booster-card-panel">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <div>
              <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#fbbf24;text-transform:uppercase;">
                1-TAP COMMAND WORD RESCUE
              </div>
              <h3 style="margin:3px 0 4px 0;font-size:18px;color:#ffffff;">🔑 The ${rules.length} Command Word Golden Rules</h3>
              <p style="margin:0;font-size:13px;color:#cbd5e1;">Tap each command word to see the exact SQA golden rule &amp; sentence starter that unlocks the mark.</p>
            </div>
            <button type="button" class="btn btn-sm" id="btn-booster-toggle-rules" style="background:#2563eb;border-color:#3b82f6;color:#fff;">
              📂 ${allRulesOpen ? "Collapse All" : "Expand All"}
            </button>
          </div>

          <div>
            ${rules.map(r => {
              const isOpen = Boolean(openRules[r.id]);
              return `
                <div class="cmd-rule-item">
                  <button type="button" class="cmd-rule-btn" data-toggle-rule="${escapeHtml(r.id)}">
                    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                      <span style="display:inline-block;padding:4px 10px;border-radius:8px;font-size:12px;font-weight:900;background:${r.color};color:#ffffff;letter-spacing:0.03em;">
                        ${escapeHtml(r.num)}. ${escapeHtml(r.tag)}
                      </span>
                      <span style="font-size:14px;font-weight:700;color:#f1f5f9;">${escapeHtml(r.summary)}</span>
                    </div>
                    <span style="font-size:18px;font-weight:800;color:#94a3b8;">${isOpen ? "−" : "+"}</span>
                  </button>
                  ${isOpen ? `
                    <div class="cmd-rule-body">
                      <p style="margin:10px 0 8px 0;color:#fde68a;font-weight:700;">⚡ Golden Rule: <span style="color:#f8fafc;font-weight:600;">${escapeHtml(r.rule)}</span></p>
                      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">
                        <div style="padding:8px 10px;border-radius:8px;background:rgba(30,41,59,0.85);border:1px solid #334155;">
                          <div style="font-size:11px;font-weight:800;color:#38bdf8;text-transform:uppercase;margin-bottom:3px;">Sentence Starter</div>
                          <div style="font-size:12.5px;white-space:pre-line;color:#e2e8f0;">${escapeHtml(r.starter)}</div>
                        </div>
                        <div style="padding:8px 10px;border-radius:8px;background:rgba(6,78,59,0.45);border:1px solid rgba(52,211,153,0.4);">
                          <div style="font-size:11px;font-weight:800;color:#6ee7b7;text-transform:uppercase;margin-bottom:3px;">Full-Mark Example</div>
                          <div style="font-size:12.5px;color:#ecfdf5;">${escapeHtml(r.example)}</div>
                        </div>
                      </div>
                    </div>
                  ` : ""}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    };

    const renderTopicTraps = (topicName) => {
      const traps = (BDATA.topicTraps && BDATA.topicTraps[topicName]) || [];
      const allFlipped = traps.length > 0 && traps.every(t => flipped[t.id]);
      return `
        <div class="booster-card-panel">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
            <div>
              <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#f87171;text-transform:uppercase;">
                COMMON EXAM TRAPS · ${escapeHtml(topicName.toUpperCase())}
              </div>
              <h3 style="margin:3px 0 4px 0;font-size:18px;color:#ffffff;">⚠️ Tap Each Red Trap to Reveal the SQA Marks-Winner!</h3>
              <p style="margin:0;font-size:13px;color:#cbd5e1;">Spot the exact mistakes pupils lose marks on in ${escapeHtml(topicName)} and memorise the winning phrasing.</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-sm" id="btn-booster-flip-all" style="background:#2563eb;border-color:#3b82f6;color:#fff;">
                🔄 ${allFlipped ? "Reset Cards" : "Flip All"}
              </button>
              <button type="button" class="btn btn-sm" data-launch-topic-quiz="${escapeHtml(topicName)}" style="background:#10b981;border-color:#34d399;color:#fff;font-weight:700;">
                🎯 Quiz Me on This Topic →
              </button>
            </div>
          </div>

          <div class="banned-grid">
            ${traps.map((t, idx) => {
              const isFlipped = Boolean(flipped[t.id]);
              return `
                <button type="button" class="trap-flip-card ${isFlipped ? "trap-flipped" : "trap-front"}" data-flip-trap="${escapeHtml(t.id)}">
                  ${!isFlipped ? `
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <span style="font-size:11px;font-weight:800;background:rgba(239,68,68,0.28);border:1px solid #f87171;color:#fecaca;padding:2px 8px;border-radius:999px;">✕ EXAM TRAP ${idx + 1}</span>
                      <span style="font-size:11px;font-weight:700;color:#fde68a;">👆 Tap to Fix</span>
                    </div>
                    <div style="font-size:16px;font-weight:800;color:#ffffff;line-height:1.35;">${escapeHtml(t.trapTitle)}</div>
                    <div style="margin-top:auto;padding:9px 10px;border-radius:10px;background:rgba(15,23,42,0.45);border:1px solid rgba(248,113,113,0.4);font-size:12.5px;line-height:1.45;color:#fecaca;">
                      ${escapeHtml(t.trapDetail)}
                    </div>
                  ` : `
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <span style="font-size:11px;font-weight:800;background:rgba(16,185,129,0.28);border:1px solid #34d399;color:#a7f3d0;padding:2px 8px;border-radius:999px;">✓ MARKS-WINNER</span>
                      <span style="font-size:11px;font-weight:700;color:#a7f3d0;">↩ Tap to flip back</span>
                    </div>
                    <div style="font-size:15.5px;font-weight:800;color:#ffffff;">${escapeHtml(t.winnerTitle)}</div>
                    <div style="margin-top:auto;font-size:12.5px;line-height:1.5;color:#d1fae5;background:rgba(15,23,42,0.4);padding:9px 10px;border-radius:8px;border:1px solid rgba(52,211,153,0.35);">
                      ${escapeHtml(t.winnerDetail)}
                    </div>
                  `}
                </button>
              `;
            }).join("")}
          </div>
        </div>
      `;
    };

    const renderFixTheTrap = () => {
      const items = BDATA.fixTheTrap || [];
      const answeredCount = items.filter(it => fixAnswers[it.id] !== undefined).length;
      const correctCount = items.filter(it => fixAnswers[it.id] === it.correctIndex).length;
      return `
        <div class="booster-card-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
            <div>
              <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#34d399;text-transform:uppercase;">
                INTERACTIVE EXAM TRAP CHALLENGE
              </div>
              <h3 style="margin:3px 0 4px 0;font-size:18px;color:#ffffff;">🔧 Fix the 0-Mark Answer!</h3>
              <p style="margin:0;font-size:13px;color:#cbd5e1;">Read each 0-mark pupil answer below and tap the <strong style="color:#6ee7b7;">Green Marks-Winner</strong> rewrite.</p>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span style="font-size:13px;font-weight:800;padding:5px 12px;border-radius:999px;background:rgba(16,185,129,0.22);border:1px solid #34d399;color:#a7f3d0;">
                Score: ${correctCount} / ${items.length} (${answeredCount} tried)
              </span>
              ${answeredCount > 0 ? `<button type="button" class="btn btn-sm" id="btn-reset-fix-trap" style="background:#334155;border-color:#475569;color:#fff;">↻ Try Again</button>` : ""}
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:14px;">
            ${items.map((item, idx) => {
              const chosen = fixAnswers[item.id];
              const isAnswered = chosen !== undefined;
              return `
                <div style="padding:14px;border-radius:12px;background:rgba(15,23,42,0.75);border:1px solid #334155;">
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                    <span style="font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:#1d4ed8;color:#fff;">#${idx + 1} · ${escapeHtml(item.command)}</span>
                    <span style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:#334155;color:#cbd5e1;">${escapeHtml(item.topic)}</span>
                  </div>
                  <div style="font-size:15px;font-weight:700;color:#ffffff;margin-bottom:8px;">${escapeHtml(item.question)}</div>
                  <div style="padding:8px 11px;border-radius:9px;background:rgba(127,29,29,0.45);border:1px solid #f87171;color:#fecaca;font-size:13px;margin-bottom:10px;">
                    <strong>✕ 0-Mark Trap Answer:</strong> ${escapeHtml(item.badAnswer)}
                  </div>
                  <div style="display:grid;grid-template-columns:1fr;gap:7px;">
                    ${item.options.map((opt, oIdx) => {
                      let bg = "rgba(30,41,59,0.9)";
                      let brd = "#475569";
                      let col = "#f1f5f9";
                      if (isAnswered) {
                        if (oIdx === item.correctIndex) {
                          bg = "rgba(6,95,70,0.75)";
                          brd = "#34d399";
                          col = "#ecfdf5";
                        } else if (oIdx === chosen) {
                          bg = "rgba(153,27,27,0.7)";
                          brd = "#f87171";
                          col = "#fef2f2";
                        }
                      }
                      return `
                        <button type="button" data-fix-id="${escapeHtml(item.id)}" data-fix-opt="${oIdx}" ${isAnswered ? "disabled" : ""} style="width:100%;text-align:left;padding:10px 12px;border-radius:10px;border:1.5px solid ${brd};background:${bg};color:${col};font-size:13.5px;font-weight:600;cursor:${isAnswered ? "default" : "pointer"};font-family:inherit;line-height:1.45;">
                          <strong>${String.fromCharCode(65 + oIdx)}.</strong> ${escapeHtml(opt)}
                        </button>
                      `;
                    }).join("")}
                  </div>
                  ${isAnswered ? `
                    <div style="margin-top:9px;padding:9px 11px;border-radius:9px;background:${chosen === item.correctIndex ? "rgba(6,78,59,0.55)" : "rgba(120,53,15,0.45)"};border:1px solid ${chosen === item.correctIndex ? "#34d399" : "#fbbf24"};font-size:13px;color:#f8fafc;">
                      <strong>${chosen === item.correctIndex ? "✓ Spot on!" : "→ Better choice: Option " + String.fromCharCode(65 + item.correctIndex)}</strong> — ${escapeHtml(item.why)}
                    </div>
                  ` : ""}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    };

    return `
      <section class="booster-shell">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span style="font-size:11px;font-weight:900;letter-spacing:0.06em;padding:4px 10px;border-radius:999px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#0f172a;">
              ${escapeHtml(BDATA.badgeText)}
            </span>
            <h2 style="margin:0;font-size:21px;color:#ffffff;">${escapeHtml(BDATA.title)}</h2>
          </div>
          <span style="font-size:12.5px;font-weight:800;color:#6ee7b7;">${escapeHtml(BDATA.subtitle)}</span>
        </div>

        <div class="booster-subtabs">
          ${topicTabs.map(t => `
            <button type="button" class="booster-subtab ${subTab === t.key ? "active" : ""}" data-booster-subtab="${escapeHtml(t.key)}">
              ${escapeHtml(t.label)}
            </button>
          `).join("")}
        </div>

        ${subTab === "banned" ? renderBannedAndRules() : ""}
        ${subTab === "fix" ? renderFixTheTrap() : ""}
        ${subTab !== "banned" && subTab !== "fix" ? renderTopicTraps(subTab) : ""}

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:8px;padding-top:12px;border-top:1px solid #334155;">
          <span style="font-size:13px;color:#cbd5e1;">Ready to test your knowledge at speed?</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm" data-tab="quizzer" style="background:#10b981;border-color:#34d399;color:#fff;font-weight:700;">🎯 Open Multiple Choice Quizzer →</button>
            <button type="button" class="btn btn-sm" data-tab="drills" style="background:#7c3aed;border-color:#8b5cf6;color:#fff;font-weight:700;">⚡ Practise Command Word Drills →</button>
          </div>
        </div>
      </section>
    `;
  }

  function buildQuizzerPool(topicFilter) {
    const BDATA = window.BOOSTER_QUIZ_DATA || { mcqs: [] };
    const curated = (BDATA.mcqs || []).map(item => ({ ...item, source: "curated" }));

    // Also generate fresh definition MCQs from hub lessons so pupils never run out of questions
    const allCards = getAllFlashcards();
    const generated = [];
    if (topicFilter !== "Exam Traps & Command Words" && allCards.length >= 4) {
      allCards.forEach((card, idx) => {
        if (topicFilter !== "ALL" && card.topic !== topicFilter) return;
        const sameTopic = allCards.filter(c => c.term !== card.term && c.topic === card.topic);
        const others = allCards.filter(c => c.term !== card.term);
        const distractorPool = (sameTopic.length >= 3 ? sameTopic : others)
          .slice()
          .sort(() => Math.random() - 0.5)
          .slice(0, 3);
        if (distractorPool.length < 3) return;
        generated.push({
          id: `defq-${idx}-${card.term.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 14)}`,
          topic: card.topic,
          q: `Which SQA key term matches this definition?\n"${card.meaning}"`,
          options: [card.term, ...distractorPool.map(d => d.term)],
          correct: 0,
          explanation: `${card.term}: ${card.meaning}`,
          source: "definition"
        });
      });
    }

    const filteredCurated = topicFilter === "ALL"
      ? curated
      : curated.filter(m => m.topic === topicFilter);

    return { curated: filteredCurated, generated };
  }

  function shuffleMcqOptions(item) {
    const tagged = (item.options || []).map((text, idx) => ({ text, isCorrect: idx === item.correct }));
    for (let i = tagged.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
    }
    return {
      ...item,
      options: tagged.map(t => t.text),
      correct: tagged.findIndex(t => t.isCorrect)
    };
  }

  function stopQuizzerTimer() {
    if (state.quizzerTimerId) {
      clearInterval(state.quizzerTimerId);
      state.quizzerTimerId = null;
    }
  }

  function recordQuizzerCompletion() {
    stopQuizzerTimer();
    const totalQ = state.quizzerQuestions.length;
    if (!totalQ) return;
    const pct = Math.round((state.quizzerScore / totalQ) * 100);
    const prev = state.quizzerStats || { completed: 0, bestPct: 0, bestStreak: 0, totalAnswered: 0, lastDate: "" };
    state.quizzerStats = {
      completed: (Number(prev.completed) || 0) + 1,
      bestPct: Math.max(Number(prev.bestPct) || 0, pct),
      bestStreak: Math.max(Number(prev.bestStreak) || 0, Number(state.quizzerBestStreak) || 0),
      totalAnswered: (Number(prev.totalAnswered) || 0) + totalQ,
      lastDate: new Date().toISOString().slice(0, 10)
    };
    touchDailyStreak();
    state.progressUpdatedAt = Date.now();
    saveLocalState();
    syncPupilProgressToCloud(true);
  }

  function startQuizzer(customQuestions = null) {
    stopQuizzerTimer();
    let picked = [];
    if (Array.isArray(customQuestions) && customQuestions.length) {
      picked = customQuestions.map(shuffleMcqOptions);
    } else {
      const targetLen = Number(state.quizzerLength) || 10;
      const { curated, generated } = buildQuizzerPool(state.quizzerTopic || "ALL");
      const recentSet = new Set(state.quizzerRecentIds || []);

      const freshCurated = curated.filter(q => !recentSet.has(q.id)).sort(() => Math.random() - 0.5);
      const oldCurated = curated.filter(q => recentSet.has(q.id)).sort(() => Math.random() - 0.5);
      const freshGen = generated.filter(q => !recentSet.has(q.id)).sort(() => Math.random() - 0.5);
      const oldGen = generated.filter(q => recentSet.has(q.id)).sort(() => Math.random() - 0.5);

      // Blend ~70% curated SQA scenario/trap MCQs + ~30% key-term MCQs (or 100% curated for Exam Traps)
      const wantCurated = state.quizzerTopic === "Exam Traps & Command Words"
        ? targetLen
        : Math.min(curated.length, Math.ceil(targetLen * 0.7));
      const chosen = [];
      const usedIds = new Set();
      const addFrom = (arr, limit) => {
        for (const q of arr) {
          if (chosen.length >= limit) break;
          if (usedIds.has(q.id)) continue;
          usedIds.add(q.id);
          chosen.push(q);
        }
      };
      addFrom(freshCurated, wantCurated);
      addFrom(freshGen, targetLen);
      addFrom(oldCurated, targetLen);
      addFrom(oldGen, targetLen);

      picked = chosen.sort(() => Math.random() - 0.5).map(shuffleMcqOptions);
      state.quizzerRecentIds = [...(state.quizzerRecentIds || []), ...picked.map(q => q.id)].slice(-90);
    }

    state.quizzerQuestions = picked;
    state.quizzerIndex = 0;
    state.quizzerSelected = null;
    state.quizzerScore = 0;
    state.quizzerStreak = 0;
    state.quizzerBestStreak = 0;
    state.quizzerHistory = [];
    state.quizzerDone = false;
    state.quizzerSecondsLeft = state.quizzerTimedMode ? Math.max(60, picked.length * 35) : 0;
    state.activeTab = "quizzer";
    if (state.quizzerTimedMode && picked.length) {
      state.quizzerTimerId = setInterval(() => {
        if (state.activeTab !== "quizzer" || state.quizzerDone) {
          stopQuizzerTimer();
          return;
        }
        state.quizzerSecondsLeft = Math.max(0, state.quizzerSecondsLeft - 1);
        const el = document.getElementById("quizzer-timer-display");
        if (el) {
          const m = String(Math.floor(state.quizzerSecondsLeft / 60)).padStart(2, "0");
          const s = String(state.quizzerSecondsLeft % 60).padStart(2, "0");
          el.textContent = `${m}:${s}`;
        }
        if (state.quizzerSecondsLeft === 0) {
          state.quizzerDone = true;
          recordQuizzerCompletion();
          render();
        }
      }, 1000);
    }
    render();
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch {}
  }

  function renderQuizzerTab() {
    const BDATA = window.BOOSTER_QUIZ_DATA || { level: "SQA", mcqs: [] };
    const allCards = getAllFlashcards();
    const countForTopic = (t) => {
      if (t === "ALL") return (BDATA.mcqs || []).length + allCards.length;
      if (t === "Exam Traps & Command Words") return (BDATA.mcqs || []).filter(m => m.topic === t).length;
      return (BDATA.mcqs || []).filter(m => m.topic === t).length + allCards.filter(c => c.topic === t).length;
    };
    const topicOptions = [
      { value: "ALL", label: `All 5 Course Areas + Exam Traps (${countForTopic("ALL")} Qs)` },
      { value: "Exam Traps & Command Words", label: `🚫 Exam Traps & Command Words (${countForTopic("Exam Traps & Command Words")} Qs)` },
      ...Object.keys(DATA.courseAreas).map(t => ({ value: t, label: `${t} (${countForTopic(t)} Qs)` }))
    ];
    const hasActiveQuiz = Array.isArray(state.quizzerQuestions) && state.quizzerQuestions.length > 0;
    const totalQ = state.quizzerQuestions.length;
    const stats = state.quizzerStats || { completed: 0, bestPct: 0, bestStreak: 0 };

    const renderSetupBar = () => `
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end;padding:14px;border-radius:12px;background:var(--surface-alt);border:1px solid var(--border);margin-bottom:16px;">
        <div style="flex:1;min-width:210px;">
          <label for="quizzer-topic-select" style="display:block;font-size:12px;font-weight:800;color:var(--text-secondary);margin-bottom:4px;">TOPIC / FOCUS</label>
          <select id="quizzer-topic-select" style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid var(--border);font-size:13.5px;font-weight:600;background:#fff;">
            ${topicOptions.map(opt => `<option value="${escapeHtml(opt.value)}" ${state.quizzerTopic === opt.value ? "selected" : ""}>${escapeHtml(opt.label)}</option>`).join("")}
          </select>
        </div>
        <div>
          <label for="quizzer-length-select" style="display:block;font-size:12px;font-weight:800;color:var(--text-secondary);margin-bottom:4px;">QUESTIONS</label>
          <select id="quizzer-length-select" style="padding:8px 10px;border-radius:8px;border:1px solid var(--border);font-size:13.5px;font-weight:600;background:#fff;">
            ${[
              [5, "5 Questions (Quick)"],
              [10, "10 Questions (Standard)"],
              [15, "15 Questions (Challenge)"],
              [20, "20 Questions (Big Blitz)"],
              [30, "30 Questions (Full Marathon)"]
            ].map(([n, lbl]) => `<option value="${n}" ${Number(state.quizzerLength) === n ? "selected" : ""}>${lbl}</option>`).join("")}
          </select>
        </div>
        <div>
          <button type="button" class="btn ${state.quizzerTimedMode ? "btn-primary" : "btn-outline"} btn-sm" id="btn-toggle-quizzer-timer" style="padding:9px 12px;${state.quizzerTimedMode ? "background:#d97706;border-color:#d97706;" : ""}">
            ⏱️ Timed Mode: ${state.quizzerTimedMode ? "ON" : "OFF"}
          </button>
        </div>
        <button type="button" class="btn btn-primary" id="btn-start-quizzer" style="padding:9px 18px;">
          ${hasActiveQuiz ? "↻ Start Fresh Quiz" : "🎯 Start Multiple Choice Quiz"}
        </button>
      </div>
    `;

    if (!hasActiveQuiz) {
      const totalPool = countForTopic("ALL");
      const quickPacks = [
        { topic: "ALL", len: 10, icon: "🔥", title: "10-Question Mixed Blitz", desc: "All 5 course areas + exam traps" },
        { topic: "ALL", len: 30, icon: "🏆", title: "30-Question Full Marathon", desc: `Ultimate ${BDATA.level} course challenge` },
        { topic: "Exam Traps & Command Words", len: 10, icon: "🚫", title: "Banned Words & Command Rules", desc: "Master SQA exam technique fast" },
        { topic: "Understanding Business", len: 15, icon: "🏢", title: "Understanding Business", desc: `${countForTopic("Understanding Business")} SQA questions available` },
        { topic: "Management of Marketing", len: 15, icon: "📣", title: "Management of Marketing", desc: `${countForTopic("Management of Marketing")} SQA questions available` },
        { topic: "Management of Operations", len: 15, icon: "⚙️", title: "Management of Operations", desc: `${countForTopic("Management of Operations")} SQA questions available` },
        { topic: "Management of People", len: 15, icon: "👥", title: "Management of People", desc: `${countForTopic("Management of People")} SQA questions available` },
        { topic: "Management of Finance", len: 15, icon: "💷", title: "Management of Finance", desc: `${countForTopic("Management of Finance")} SQA questions & calculations` }
      ];
      return `
        <section class="section-panel">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
            <div>
              <p class="kicker">EXPANDED MULTIPLE CHOICE QUIZZER · ${escapeHtml(BDATA.level.toUpperCase())}</p>
              <h2 style="margin:0 0 6px 0;">🎯 Multiple Choice Quizzer (${totalPool} Questions!)</h2>
              <p style="margin:0;color:var(--text-secondary);font-size:14px;">
                Practise <strong>${(BDATA.mcqs || []).length} curated Qualifications Scotland scenario, calculation &amp; exam-trap MCQs</strong> plus <strong>${allCards.length} key-term definition questions</strong> — choose 5 to 30 questions, untimed or timed!
              </p>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <span class="badge badge-primary">Quizzes Done: ${stats.completed}</span>
              <span class="badge badge-success">Best Score: ${stats.bestPct}%</span>
              <span class="badge badge-warning">🔥 Best Streak: ${stats.bestStreak}</span>
            </div>
          </div>

          ${renderSetupBar()}

          <h3 style="font-size:15px;margin:0 0 10px 0;">1-Tap Quiz Packs (All Course Areas)</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(205px,1fr));gap:10px;">
            ${quickPacks.map(p => `
              <button type="button" class="mastery-row-btn" data-quick-quiz-topic="${escapeHtml(p.topic)}" data-quick-quiz-len="${p.len}">
                <strong style="display:block;font-size:14.5px;margin-bottom:2px;">${p.icon} ${escapeHtml(p.title)}</strong>
                <span style="font-size:12.5px;color:var(--text-secondary);">${escapeHtml(p.desc)}</span>
              </button>
            `).join("")}
          </div>
        </section>
      `;
    }

    if (state.quizzerDone) {
      const pct = totalQ ? Math.round((state.quizzerScore / totalQ) * 100) : 0;
      const band = pct >= 70 ? "Grade A" : pct >= 60 ? "Grade B" : pct >= 50 ? "Grade C" : pct >= 40 ? "Grade D" : "Keep Practising!";
      const missed = (state.quizzerHistory || []).filter(h => !h.isCorrect);
      return `
        <section class="section-panel">
          <p class="kicker">QUIZ COMPLETE · ${escapeHtml(BDATA.level.toUpperCase())}</p>
          <h2 style="margin:0 0 12px 0;">🎯 Multiple Choice Quizzer Results</h2>
          ${renderSetupBar()}

          <div class="feedback-box ${pct >= 70 ? "full-marks" : pct >= 50 ? "partial-marks" : "zero-marks"}" style="margin-top:0;margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <div>
                <h3 style="margin:0 0 4px 0;font-size:20px;">You scored ${state.quizzerScore} / ${totalQ} (${pct}%) — ${band}</h3>
                <p style="margin:0;font-size:13.5px;">Best Streak: <strong>🔥 ${state.quizzerBestStreak} in a row</strong> · Personal Best: <strong>${stats.bestPct}%</strong> · ${missed.length === 0 ? "Flawless round — zero mistakes!" : `${missed.length} ${missed.length === 1 ? "question" : "questions"} to review below.`}</p>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${missed.length > 0 ? `<button type="button" class="btn btn-outline btn-sm" id="btn-quizzer-retry-missed" style="background:#fff;">🔁 Retry ${missed.length} Missed</button>` : ""}
                <button type="button" class="btn btn-primary btn-sm" id="btn-quizzer-play-again">🎯 Play Fresh Quiz</button>
              </div>
            </div>
          </div>

          ${missed.length > 0 ? `
            <h3 style="font-size:15.5px;margin:0 0 10px 0;">Questions to Review</h3>
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${missed.map(h => `
                <div class="question-card" style="padding:14px;">
                  <div style="font-size:12px;font-weight:800;color:var(--primary);margin-bottom:4px;">${escapeHtml(h.item.topic)}</div>
                  <div style="font-weight:700;font-size:14.5px;margin-bottom:6px;white-space:pre-line;">${escapeHtml(h.item.q)}</div>
                  <div style="font-size:13px;color:#b91c1c;margin-bottom:3px;">✕ Your answer: ${escapeHtml(h.item.options[h.chosen] || "")}</div>
                  <div style="font-size:13px;color:#15803d;font-weight:700;margin-bottom:5px;">✓ Correct answer: ${escapeHtml(h.item.options[h.item.correct] || "")}</div>
                  <div style="font-size:13px;color:var(--text-secondary);background:var(--surface-alt);padding:8px 10px;border-radius:8px;">💡 ${escapeHtml(h.item.explanation)}</div>
                </div>
              `).join("")}
            </div>
          ` : ""}
        </section>
      `;
    }

    const q = state.quizzerQuestions[state.quizzerIndex];
    const isAnswered = state.quizzerSelected !== null;
    const isRight = isAnswered && state.quizzerSelected === q.correct;
    const progressPct = Math.round(((state.quizzerIndex + (isAnswered ? 1 : 0)) / totalQ) * 100);
    const qMins = String(Math.floor(state.quizzerSecondsLeft / 60)).padStart(2, "0");
    const qSecs = String(state.quizzerSecondsLeft % 60).padStart(2, "0");

    return `
      <section class="section-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <p class="kicker">MULTIPLE CHOICE QUIZZER · ${escapeHtml(BDATA.level.toUpperCase())}</p>
            <h2 style="margin:0;">🎯 Question ${state.quizzerIndex + 1} of ${totalQ}</h2>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            ${state.quizzerTimedMode ? `<span class="badge badge-primary">⏱️ <span id="quizzer-timer-display">${qMins}:${qSecs}</span></span>` : ""}
            <span class="badge badge-success">✓ Score: ${state.quizzerScore}/${state.quizzerIndex + (isAnswered ? 1 : 0)}</span>
            <span class="badge badge-warning">🔥 Streak: ${state.quizzerStreak}</span>
            <button type="button" class="btn btn-outline btn-sm" id="btn-quizzer-change-topic">⚙ Change Topic</button>
          </div>
        </div>

        <div class="quizzer-progress-track">
          <div class="quizzer-progress-fill" style="width:${progressPct}%;"></div>
        </div>

        <div class="question-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <span class="badge badge-primary">${escapeHtml(q.topic)}</span>
            <button type="button" class="btn btn-outline btn-sm no-print" data-read-text="${escapeHtml(`${q.q}. Option A: ${q.options[0]}. Option B: ${q.options[1]}. Option C: ${q.options[2]}. Option D: ${q.options[3]}.`)}">🔊 Read Aloud</button>
          </div>
          <h3 style="margin:0 0 14px 0;font-size:17.5px;line-height:1.45;white-space:pre-line;">${escapeHtml(q.q)}</h3>

          <div style="display:flex;flex-direction:column;gap:9px;">
            ${q.options.map((opt, idx) => {
              let cls = "";
              if (isAnswered) {
                if (idx === q.correct) cls = "opt-correct";
                else if (idx === state.quizzerSelected) cls = "opt-wrong";
                else cls = "opt-dim";
              }
              return `
                <button type="button" class="quizzer-opt-btn ${cls}" data-quizzer-opt="${idx}" ${isAnswered ? "disabled" : ""}>
                  <span class="quizzer-letter">${String.fromCharCode(65 + idx)}</span>
                  <span style="flex:1;">${escapeHtml(opt)}</span>
                </button>
              `;
            }).join("")}
          </div>

          ${isAnswered ? `
            <div class="feedback-box ${isRight ? "full-marks" : "zero-marks"}" style="margin-top:14px;">
              <strong style="display:block;font-size:15px;margin-bottom:4px;">
                ${isRight ? "✅ Correct! Great SQA knowledge!" : `❌ Not quite — the correct answer is ${String.fromCharCode(65 + q.correct)}.`}
              </strong>
              <p style="margin:0 0 12px 0;font-size:13.5px;">💡 ${escapeHtml(q.explanation)}</p>
              <button type="button" class="btn btn-primary" id="btn-quizzer-next">
                ${state.quizzerIndex + 1 < totalQ ? "Next Question →" : "See Final Results →"}
              </button>
            </div>
          ` : ""}
        </div>
      </section>
    `;
  }

  let readingRulerBound = false;
  function syncReadingRuler() {
    if (typeof document === "undefined") return;
    let ruler = document.getElementById("hub-reading-ruler");
    if (!ruler) {
      ruler = document.createElement("div");
      ruler.id = "hub-reading-ruler";
      ruler.setAttribute("aria-hidden", "true");
      document.body.appendChild(ruler);
    }
    ruler.style.display = state.hubReadingRuler ? "block" : "none";
    if (!readingRulerBound) {
      readingRulerBound = true;
      const moveRuler = (clientY) => {
        const el = document.getElementById("hub-reading-ruler");
        if (!el || !state.hubReadingRuler) return;
        const y = Math.max(0, Math.min(window.innerHeight - 46, clientY - 23));
        el.style.top = `${y}px`;
      };
      window.addEventListener("mousemove", e => moveRuler(e.clientY), { passive: true });
      window.addEventListener("touchmove", e => {
        if (e.touches && e.touches[0]) moveRuler(e.touches[0].clientY);
      }, { passive: true });
    }
  }

  const DYSLEXIA_TINT_PRESETS = [
    { key: "none", label: "Default White", swatch: "#ffffff", base: "#ffffff" },
    { key: "cream", label: "Warm Cream", swatch: "#fdf6e3", base: "#f5dfa3" },
    { key: "yellow", label: "Soft Yellow", swatch: "#fef9c3", base: "#fde047" },
    { key: "peach", label: "Warm Peach", swatch: "#ffedd5", base: "#fdba74" },
    { key: "pink", label: "Rose Pink", swatch: "#fce7f3", base: "#f9a8d4" },
    { key: "lilac", label: "Soft Lilac", swatch: "#f3e8ff", base: "#d8b4fe" },
    { key: "blue", label: "Soft Blue", swatch: "#dbeafe", base: "#93c5fd" },
    { key: "aqua", label: "Calm Aqua", swatch: "#ccfbf1", base: "#5eead4" },
    { key: "mint", label: "Mint Green", swatch: "#dcfce7", base: "#86efac" },
    { key: "grey", label: "Soft Grey", swatch: "#e2e8f0", base: "#cbd5e1" }
  ];

  function blendHexWithWhite(hex, ratio) {
    const clean = String(hex || "#ffffff").replace("#", "").trim();
    const full = clean.length === 3 ? clean.split("").map(c => c + c).join("") : clean;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return "#ffffff";
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    const k = Math.max(0, Math.min(1, Number(ratio) || 0));
    const mix = c => Math.round(255 + (c - 255) * k);
    return "#" + [mix(r), mix(g), mix(b)].map(v => v.toString(16).padStart(2, "0")).join("");
  }

  function getDyslexiaThemeVars() {
    const activeTint = state.hubTint || (state.hubCreamMode ? "cream" : "none");
    if (activeTint === "none") return null;
    const preset = DYSLEXIA_TINT_PRESETS.find(p => p.key === activeTint);
    const baseHex = activeTint === "custom" ? (state.hubCustomTint || "#dbeafe") : (preset ? preset.base : "#f5dfa3");
    const strength = state.hubTintStrength || "medium";
    const ratios = strength === "light"
      ? { bg: 0.24, surface: 0.14, border: 0.44 }
      : strength === "strong"
        ? { bg: 0.66, surface: 0.44, border: 0.78 }
        : { bg: 0.44, surface: 0.26, border: 0.62 };
    const inkMap = { charcoal: "#1e293b", navy: "#0f2942", black: "#000000" };
    const textHex = inkMap[state.hubTextInk] || "#1e293b";
    return {
      bg: blendHexWithWhite(baseHex, ratios.bg),
      surface: blendHexWithWhite(baseHex, ratios.surface),
      border: blendHexWithWhite(baseHex, ratios.border),
      text: textHex
    };
  }

  function syncDyslexiaBodyBg() {
    if (typeof document === "undefined" || !document.body) return;
    if (state.user && state.hubDarkMode) {
      document.body.style.backgroundColor = "#0f172a";
      return;
    }
    const vars = state.user ? getDyslexiaThemeVars() : null;
    document.body.style.backgroundColor = vars ? vars.bg : "";
  }

  function renderDyslexiaFriendlyTab() {
    const activeTint = state.hubTint || (state.hubCreamMode ? "cream" : "none");
    const strength = state.hubTintStrength || "medium";
    const ink = state.hubTextInk || "charcoal";
    const customHex = state.hubCustomTint || "#dbeafe";
    const sampleReadText = "A private limited company has limited liability, which means shareholders can only lose the capital they invested in shares, protecting their personal assets.";

    return `
      <section class="section-panel">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
          <div>
            <p class="kicker">DYSLEXIA-FRIENDLY READING &amp; REVISION TOOLKIT</p>
            <h2 style="margin:0 0 4px 0;">🧩 Dyslexia-Friendly Settings, Overlays &amp; Dark Mode</h2>
            <p style="margin:0;color:var(--text-secondary);font-size:14px;">
              Choose your preferred screen colour, Dark Mode, tint strength, text ink, font, and spacing. Every setting applies instantly across the <strong>entire hub</strong> and stays saved on your device.
            </p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn ${state.hubDarkMode ? "btn-primary" : "btn-outline"} btn-sm" data-toggle-dark="1" style="${state.hubDarkMode ? "background:#0f172a;border-color:#334155;color:#f8fafc;" : ""}">
              ${state.hubDarkMode ? "☀️ Switch to Light Mode" : "🌙 Dark Mode"}
            </button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-dyslexia-preset" style="background:#059669;border-color:#059669;">
              ✨ Apply Recommended Dyslexia Mode
            </button>
            <button type="button" class="btn btn-outline btn-sm" id="btn-dyslexia-reset">
              ↺ Reset to Default
            </button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;">
          <!-- 1. Pastel Screen Overlays & Custom Colour Picker -->
          <div class="side-card">
            <strong style="font-size:15px;display:block;margin-bottom:4px;">🎨 1. Choose Your Screen Overlay Colour</strong>
            <p style="margin:0 0 8px 0;font-size:13px;color:var(--text-secondary);">Tap any school-overlay colour below, or pick your own custom colour:</p>
            <div class="dyslexia-swatch-grid">
              ${DYSLEXIA_TINT_PRESETS.map(t => `
                <button type="button" class="dyslexia-swatch-btn ${activeTint === t.key ? "active" : ""}" data-hub-tint="${t.key}">
                  <span class="dyslexia-swatch-dot" style="background:${t.swatch};"></span>
                  <span>${escapeHtml(t.label)}</span>
                </button>
              `).join("")}
            </div>

            <div class="custom-color-picker-row">
              <label for="input-custom-tint" style="font-size:13px;font-weight:800;display:flex;align-items:center;gap:8px;cursor:pointer;">
                <input type="color" id="input-custom-tint" class="custom-color-input" value="${escapeHtml(customHex)}" aria-label="Pick a custom dyslexia overlay colour" />
                <span>🎨 Pick Your Own Custom Colour ${activeTint === "custom" ? "(Active ✓)" : ""}</span>
              </label>
            </div>

            <div style="margin-top:12px;">
              <strong style="font-size:13.5px;display:block;margin-bottom:6px;">🎚️ Tint Strength (How Soft or Strong the Colour Is)</strong>
              <div style="display:flex;gap:7px;flex-wrap:wrap;">
                <button type="button" class="btn ${strength === "light" ? "btn-primary" : "btn-outline"} btn-sm" data-tint-strength="light">Soft (Light)</button>
                <button type="button" class="btn ${strength === "medium" ? "btn-primary" : "btn-outline"} btn-sm" data-tint-strength="medium">Medium</button>
                <button type="button" class="btn ${strength === "strong" ? "btn-primary" : "btn-outline"} btn-sm" data-tint-strength="strong">Rich (Strong)</button>
              </div>
            </div>

            <div style="margin-top:12px;">
              <strong style="font-size:13.5px;display:block;margin-bottom:6px;">✒️ Text Ink Colour (Glare Control)</strong>
              <div style="display:flex;gap:7px;flex-wrap:wrap;">
                <button type="button" class="btn ${ink === "charcoal" ? "btn-primary" : "btn-outline"} btn-sm" data-text-ink="charcoal">Soft Charcoal</button>
                <button type="button" class="btn ${ink === "navy" ? "btn-primary" : "btn-outline"} btn-sm" data-text-ink="navy">Dark Navy</button>
                <button type="button" class="btn ${ink === "black" ? "btn-primary" : "btn-outline"} btn-sm" data-text-ink="black">Deep Black</button>
              </div>
            </div>
          </div>

          <!-- 2. Font, Spacing & Text Size -->
          <div class="side-card" style="display:flex;flex-direction:column;gap:12px;">
            <div>
              <strong style="font-size:15px;display:block;margin-bottom:6px;">🔤 2. Dyslexia-Friendly Font &amp; Size</strong>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn ${state.hubDyslexiaFont ? "btn-primary" : "btn-outline"} btn-sm" id="btn-dyslexia-font-toggle">
                  ${state.hubDyslexiaFont ? "✓ Dyslexia-Friendly Font: ON" : "Dyslexia-Friendly Font: OFF"}
                </button>
                <button type="button" class="btn ${state.hubTextSize === "md" ? "btn-primary" : "btn-outline"} btn-sm" data-hub-size="md">A Normal</button>
                <button type="button" class="btn ${state.hubTextSize === "lg" ? "btn-primary" : "btn-outline"} btn-sm" data-hub-size="lg">A+ Large</button>
                <button type="button" class="btn ${state.hubTextSize === "xl" ? "btn-primary" : "btn-outline"} btn-sm" data-hub-size="xl">A++ Extra Large</button>
              </div>
            </div>

            <div>
              <strong style="font-size:15px;display:block;margin-bottom:6px;">↔️ 3. Letter, Word &amp; Line Spacing</strong>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn ${state.hubSpacing === "normal" ? "btn-primary" : "btn-outline"} btn-sm" data-hub-spacing="normal">Normal</button>
                <button type="button" class="btn ${state.hubSpacing === "relaxed" ? "btn-primary" : "btn-outline"} btn-sm" data-hub-spacing="relaxed">Relaxed Spacing</button>
                <button type="button" class="btn ${state.hubSpacing === "wide" ? "btn-primary" : "btn-outline"} btn-sm" data-hub-spacing="wide">Extra-Wide Spacing</button>
              </div>
            </div>

            <div>
              <strong style="font-size:15px;display:block;margin-bottom:6px;">📏 4. Interactive Reading Ruler (Line Focus Strip)</strong>
              <p style="margin:0 0 8px 0;font-size:13px;color:var(--text-secondary);">Follows your mouse or finger to keep your eyes locked on one line at a time.</p>
              <button type="button" class="btn ${state.hubReadingRuler ? "btn-primary" : "btn-outline"} btn-sm" id="btn-reading-ruler-toggle" style="${state.hubReadingRuler ? "background:#d97706;border-color:#d97706;" : ""}">
                ${state.hubReadingRuler ? "✓ Reading Ruler: ON (Move mouse/finger)" : "📏 Turn ON Reading Ruler"}
              </button>
            </div>
          </div>
        </div>

        <!-- 5. Audio Read-Aloud & Voice Dictation Studio -->
        <div class="side-card" style="margin-top:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <strong style="font-size:15px;display:block;margin-bottom:3px;">🔊 5. Read-Aloud Voice Speed &amp; 🎤 Speech-to-Text Dictation</strong>
              <p style="margin:0;font-size:13px;color:var(--text-secondary);">Every lesson, question, flashcard, and quiz has a <strong>🔊 Read Aloud</strong> button, and every answer box has a <strong>🎤 Dictate Answer</strong> microphone button!</p>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <button type="button" class="a11y-pill ${state.readSpeed <= 0.8 ? "active" : ""}" data-read-speed="0.75">0.75× Slower</button>
              <button type="button" class="a11y-pill ${state.readSpeed > 0.8 && state.readSpeed < 1.05 ? "active" : ""}" data-read-speed="0.96">1× Normal</button>
              <button type="button" class="a11y-pill ${state.readSpeed >= 1.05 ? "active" : ""}" data-read-speed="1.15">1.15× Faster</button>
              <button type="button" class="btn btn-primary btn-sm" data-read-text="${escapeHtml(sampleReadText)}">🔊 Test Voice</button>
            </div>
          </div>
        </div>

        <!-- Live Reading Comfort Preview -->
        <div class="question-card" style="margin-top:14px;">
          <span class="badge badge-primary" style="margin-bottom:8px;">LIVE READING PREVIEW</span>
          <h3 style="margin:0 0 6px 0;font-size:17px;">How Your SQA Revision Text Looks Right Now</h3>
          <p style="margin:0 0 8px 0;">
            ${escapeHtml(sampleReadText)}
          </p>
          <ul class="point-list" style="margin:0;">
            <li><strong>Point 1:</strong> Write 1 clear bullet sentence per mark so answers stay neat and easy to check.</li>
            <li><strong>Point 2:</strong> Tap <strong>🔊 Read My Answer</strong> before clicking Mark to hear any missing words or typos!</li>
          </ul>
        </div>

        <!-- Qualifications Scotland (SQA) Dyslexia Exam Tips -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin-top:14px;">
          <div class="side-card" style="background:var(--surface-tint);">
            <strong style="display:block;margin-bottom:5px;">✍️ SQA Spelling Tolerance</strong>
            <p style="margin:0;font-size:13.5px;">Qualifications Scotland Business Management markers award marks for <strong>clear business meaning</strong>, not perfect spelling! As long as the word can be understood phonetically, you still earn full marks.</p>
          </div>
          <div class="side-card" style="background:#f0fdf4;border-color:#86efac;">
            <strong style="display:block;margin-bottom:5px;">🧱 Bullet-Point Chunking</strong>
            <p style="margin:0;font-size:13.5px;">You NEVER have to write long essays! For a 3-mark question, write <strong>3 clearly spaced bullet sentences</strong> (one per mark) and use link words like <em>"which means that…"</em> for Explain questions.</p>
          </div>
          <div class="side-card" style="background:#fffbeb;border-color:#fde68a;">
            <strong style="display:block;margin-bottom:5px;">📋 SQA Assessment Arrangements</strong>
            <p style="margin:0;font-size:13.5px;">If you have dyslexia support at school, speak with your teacher/Support for Learning about official SQA arrangements such as <strong>extra time, coloured paper/overlays, digital question papers, or ICT/scribe support</strong>.</p>
          </div>
        </div>
      </section>
    `;
  }

  function renderAssignmentTab() {
    const mk = (code, tip) => `<span style="display:inline-block;padding:1px 7px;margin:0 2px;border-radius:999px;background:#dcfce7;border:1px solid #86efac;color:#15803d;font-size:11.5px;font-weight:800;vertical-align:middle;" title="${escapeHtml(tip)}">✓ +${escapeHtml(code)}</span>`;
    const mkZero = (reason) => `<span style="display:inline-block;padding:1px 7px;margin:0 2px;border-radius:999px;background:#fee2e2;border:1px solid #fca5a5;color:#b91c1c;font-size:11.5px;font-weight:800;vertical-align:middle;">✗ 0 marks — ${escapeHtml(reason)}</span>`;

    const sections = [
      {
        id: "background",
        title: "1. Background Information (4 marks)",
        marks: "4 marks",
        rule: "1 mark for a clear statement of purpose & organisation (1P) + up to 3 marks for background facts (history, structure/sector, target market, location/branches, products/services, operations, or mission/awards). Max 3/4 if no purpose is stated.",
        items: [
          { id: "a1", text: "State the name of the real organisation and a clear, specific purpose for your report (1P)." },
          { id: "a2", text: "Include at least 3 distinct background facts about the organisation (e.g. when/where established, sector/ownership, products/services, locations, or target market) (3 marks)." }
        ],
        sqaExampleTitle: "Official SQA Marked Example — 4/4 Marks Granted",
        sqaExampleHtml: `
          <p style="margin:0 0 8px 0;line-height:1.65;">
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;"><strong>I am investigating the promotion methods of</strong> Caledonian Bakery Ltd.</span> ${mk("1P", "Clear statement of purpose and organisation chosen")}
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">The business was established in Glasgow in 2012</span> ${mk("1B", "Brief history — where and when established")}
            and operates as a <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">private limited company in the tertiary sector employing 18 staff.</span> ${mk("1B", "Structure — ownership, sector, number of workers")}
            It sells <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">freshly baked artisan bread, cakes and takeaway coffee across 3 city-centre branches.</span> ${mk("1B", "Products/services & locations")}
          </p>
        `,
        zeroTrapHtml: `
          <div><strong>Why marks are missed:</strong> Writing <em>"Caledonian Bakery is a great local bakery that makes nice cakes"</em> without stating your report's purpose caps this section at <strong>max 3/4</strong>, and vague opinions earn ${mkZero("no factual background")}.</div>
        `,
        tip: "SQA Rule: Always open with 'The purpose of this report is to investigate [specific topic] of [Organisation]' to bank your 1P mark immediately."
      },
      {
        id: "research",
        title: "2. Research Methods and Sources (6 marks)",
        marks: "6 marks",
        rule: "Up to 3 marks for stating the reason/purpose for using each source (1P) + marks for EXPLAINING the value (strengths/weaknesses) of each source (1V). At least 2 sources required for 6/6 (max 5/6 if only 1 source).",
        items: [
          { id: "a3", text: "Use at least TWO different research methods/sources (e.g. company website, TripAdvisor reviews, customer survey/questionnaire, interview, news article) and note brief source details/URLs." },
          { id: "a4", text: "State the specific REASON you chose each source (1P per source, max 3 marks)." },
          { id: "a5", text: "EXPLAIN the value (strengths and/or limitations) of each source — e.g. WHY it is up to date, reliable, biased, or limited (1V per explained point)." }
        ],
        sqaExampleTitle: "Official SQA Marked Example — 6/6 Marks Granted",
        sqaExampleHtml: `
          <p style="margin:0 0 8px 0;line-height:1.65;">
            <strong>Source 1 (Company Website):</strong>
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">I used the Caledonian Bakery website (see Appendix 1) to find out information about the range of products and current promotions the business offers.</span> ${mk("1P", "Reason for choosing source 1")}
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">This information is up to date because the website was last updated two months ago with their new seasonal menu.</span> ${mk("1V", "Explained value — why up to date")}
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">However, the website may be biased because the business wants to promote itself positively and may hide negative customer feedback.</span> ${mk("1V", "Explained limitation — why biased")}
          </p>
          <p style="margin:0;line-height:1.65;">
            <strong>Source 2 (Customer Survey):</strong>
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">I carried out a primary survey of 30 local customers (see Appendix 2) to find out which promotional offers actually encouraged them to visit.</span> ${mk("1P", "Reason for choosing source 2")}
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">This was valuable because I could ask specific questions tailored directly to my report topic, giving relevant first-hand data.</span> ${mk("1V", "Explained strength — specific & first-hand")}
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">A limitation is that 30 people is a small sample size, so the views may not represent all customers across Glasgow.</span> ${mk("1V", "Explained weakness — sample size")}
          </p>
        `,
        zeroTrapHtml: `
          <div><strong>Why marks are missed:</strong> Simply listing <em>"I used the website and Google. The website was quick, reliable, up to date and biased"</em> earns ${mkZero("values listed without explaining WHY")}. No marks are awarded just for naming a source!</div>
        `,
        tableExampleTitle: "Recommended SQA Table Layout — 6/6 Marks + Common Research Methods Guide",
        tableExampleHtml: `
          <p style="margin:0 0 8px 0;font-size:13px;color:var(--text-secondary);">
            <strong>Why use a table for Section 2?</strong> A table makes it easy for SQA markers to spot every <code>1P</code> (reason) and <code>1V</code> (explained strength/limitation), keeps your word count concise, <strong>and counts as a display material</strong> towards Section 5 (<code>1D</code>).
          </p>
          <div style="overflow-x:auto;margin-bottom:14px;">
            <table style="width:100%;border-collapse:collapse;font-size:12.5px;min-width:620px;background:#fff;">
              <thead>
                <tr style="background:#ede9fe;color:#2e1065;text-align:left;">
                  <th scope="col" style="padding:8px 10px;border:1px solid #c4b5fd;width:20%;">Source &amp; Method</th>
                  <th scope="col" style="padding:8px 10px;border:1px solid #c4b5fd;width:24%;">Reason Chosen (1P)</th>
                  <th scope="col" style="padding:8px 10px;border:1px solid #c4b5fd;width:28%;">Explained Strength (1V)</th>
                  <th scope="col" style="padding:8px 10px;border:1px solid #c4b5fd;width:28%;">Explained Limitation (1V)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style="padding:8px 10px;border:1px solid #ddd6fe;vertical-align:top;"><strong>Company Website</strong><br/><span style="color:var(--text-muted);font-size:11.5px;">Secondary · Appendix 1</span></td>
                  <td style="padding:8px 10px;border:1px solid #ddd6fe;vertical-align:top;">To find out Caledonian Bakery's product range and current promotional offers. ${mk("1P", "Reason for source 1")}</td>
                  <td style="padding:8px 10px;border:1px solid #ddd6fe;vertical-align:top;">Up to date because the site was updated two months ago with their new seasonal menu. ${mk("1V", "Explained strength — why up to date")}</td>
                  <td style="padding:8px 10px;border:1px solid #ddd6fe;vertical-align:top;">May be biased because the business wants to promote itself positively and may leave out negative customer feedback. ${mk("1V", "Explained limitation — why biased")}</td>
                </tr>
                <tr style="background:#faf5ff;">
                  <td style="padding:8px 10px;border:1px solid #ddd6fe;vertical-align:top;"><strong>Customer Survey (30 shoppers)</strong><br/><span style="color:var(--text-muted);font-size:11.5px;">Primary · Appendix 2</span></td>
                  <td style="padding:8px 10px;border:1px solid #ddd6fe;vertical-align:top;">To find out directly which promotions encouraged local shoppers to visit the shop. ${mk("1P", "Reason for source 2")}</td>
                  <td style="padding:8px 10px;border:1px solid #ddd6fe;vertical-align:top;">Relevant first-hand data because I wrote specific questions tailored directly to my report topic. ${mk("1V", "Explained strength — specific & first-hand")}</td>
                  <td style="padding:8px 10px;border:1px solid #ddd6fe;vertical-align:top;">Small sample of 30 customers, so the results may not represent the views of all customers across Glasgow. ${mk("1V", "Explained limitation — sample size")}</td>
                </tr>
                <tr>
                  <td style="padding:8px 10px;border:1px solid #ddd6fe;vertical-align:top;"><strong>TripAdvisor Reviews</strong><br/><span style="color:var(--text-muted);font-size:11.5px;">Secondary · Appendix 3 (Optional 3rd source)</span></td>
                  <td style="padding:8px 10px;border:1px solid #ddd6fe;vertical-align:top;">To gather independent opinions on customer service and value for money. ${mk("1P", "Optional 3rd reason — max 3P total")}</td>
                  <td style="padding:8px 10px;border:1px solid #ddd6fe;vertical-align:top;">Independent of the business, giving more honest feedback on real experiences than company adverts. ${mk("1V", "Explained strength — independent")}</td>
                  <td style="padding:8px 10px;border:1px solid #ddd6fe;vertical-align:top;">Reviews can be extreme or unverified because unhappy customers are more likely to post than satisfied ones. ${mk("1V", "Explained limitation — unverified / extreme views")}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div style="margin-bottom:12px;padding:8px 10px;border-radius:8px;background:#f5f3ff;border:1px solid #c4b5fd;font-size:12.5px;color:#3b0764;">
            <strong>Easy 6/6 Paths:</strong> Use <strong>2 sources</strong> (1P + 2V each = 6/6) <strong>OR</strong> <strong>3 sources</strong> (1P + 1V each = 6/6). Always explain <em>because…</em> for every strength and limitation!
          </div>

          <details style="padding:10px 12px;border-radius:8px;background:#f8fafc;border:1px solid #cbd5e1;">
            <summary style="font-weight:800;font-size:13px;color:#1e293b;cursor:pointer;">📚 Quick Reference Table: Common N5 Research Methods &amp; How to Explain Their Value</summary>
            <div style="overflow-x:auto;margin-top:8px;">
              <table style="width:100%;border-collapse:collapse;font-size:12px;min-width:600px;background:#fff;">
                <thead>
                  <tr style="background:#e2e8f0;color:#0f172a;text-align:left;">
                    <th scope="col" style="padding:7px 9px;border:1px solid #cbd5e1;">Method / Source</th>
                    <th scope="col" style="padding:7px 9px;border:1px solid #cbd5e1;">Type</th>
                    <th scope="col" style="padding:7px 9px;border:1px solid #cbd5e1;">Example Strength (Always Explain WHY)</th>
                    <th scope="col" style="padding:7px 9px;border:1px solid #cbd5e1;">Example Limitation (Always Explain WHY)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;"><strong>Questionnaire / Survey</strong></td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Primary</td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Questions can be written specifically for your topic, and closed questions are easy to turn into charts.</td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Small sample size or friends/family answering may not represent the whole target market; respondents may rush answers.</td>
                  </tr>
                  <tr style="background:#f8fafc;">
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;"><strong>Interview (Manager / Staff)</strong></td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Primary</td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Gives detailed insider knowledge directly from someone who runs the business, and you can ask follow-up questions.</td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Time-consuming to arrange and the manager may give biased answers to make their business look good.</td>
                  </tr>
                  <tr>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;"><strong>Observation / Mystery Visit</strong></td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Primary</td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Shows real customer behaviour and actual store layout/prices first-hand without relying on people's opinions.</td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Only captures one day/time (snapshot) and does not explain <em>why</em> customers make their choices.</td>
                  </tr>
                  <tr style="background:#f8fafc;">
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;"><strong>Company Website</strong></td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Secondary</td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Quick, free to access, and usually accurate for official prices, locations, and current product ranges.</td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Created for marketing, so it is biased towards positives and rarely shows weaknesses or competitor comparisons.</td>
                  </tr>
                  <tr>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;"><strong>Online Reviews (TripAdvisor / Trustpilot)</strong></td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Secondary</td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Independent of the company and includes recent star ratings/comments from real paying customers.</td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Cannot verify if every review is genuine, and angry customers are more likely to leave reviews than happy ones.</td>
                  </tr>
                  <tr style="background:#f8fafc;">
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;"><strong>News / Newspaper Article</strong></td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Secondary</td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">Written by independent journalists from reputable outlets (e.g. BBC News), giving trustworthy market facts.</td>
                    <td style="padding:7px 9px;border:1px solid #e2e8f0;">May be out of date if published months/years ago, or only cover general news rather than your exact research question.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </details>
        `,
        tip: "SQA Rule: If you use 2 sources, write 1 Reason (1P) + 2 Explained Values (2V) for EACH source = 6/6 marks. If you use 3 sources, write 1 Reason (1P) + 1 Explained Value (1V) for each = 6/6 marks."
      },
      {
        id: "analysis",
        title: "3. Findings, Analysis and Interpretation (12 marks)",
        marks: "12 marks",
        rule: "1 mark per relevant, referenced finding (1F, max 6 finding marks) + 1 mark per analytical/interpretative point (1A). Maximum 3 marks total from any single finding (e.g. 1F + 1A + 1A).",
        items: [
          { id: "a6", text: "State clear, relevant findings referenced to your sources/appendices (up to 6 × 1F marks)." },
          { id: "a7", text: "Analyse and interpret EACH finding (up to 2 × 1A marks per finding) using phrases like 'This means that…', 'This could be because…', 'As a result…', 'The impact is…'." },
          { id: "a8", text: "Avoid repeating the same analysis point across different sources — if two sources show a similar finding, give DIFFERENT analysis points for each." }
        ],
        sqaExampleTitle: "Official SQA Marking Instructions Example — Where Marks Stop!",
        sqaExampleHtml: `
          <p style="margin:0 0 8px 0;line-height:1.65;">
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">TripAdvisor (see Appendix 1) showed that 40% of people thought that XXX had poor quality staff.</span> ${mk("1F", "Relevant referenced finding from Source 1")}
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">This means that XXX is not good at recruiting and selecting the right people.</span> ${mk("1A", "Analysis point explaining what the finding shows")}
          </p>
          <p style="margin:0;line-height:1.65;">
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">My survey (see Appendix 2) showed that 50% of people thought there was poor quality staff at XXX.</span> ${mk("1F", "Similar finding from a DIFFERENT source still earns 1F")}
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">This could be because of poor staff training,</span> ${mk("1A", "1st analysis point on this finding — different from above")}
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">or it might be due to the untidy appearance of the shop assistants.</span> ${mk("1A", "2nd analysis point on this finding (reaches 3-mark cap: 1F + 2A)")}
            <span style="background:#fee2e2;padding:1px 4px;border-radius:4px;text-decoration:line-through;">The impact of this is that customers may go to competitors.</span> ${mkZero("max 3 marks already awarded from this one finding")}
          </p>
        `,
        zeroTrapHtml: `
          <div><strong>Why marks are missed:</strong> (1) Copying generic textbook theory with no link to your research earns at most <strong>1 mark total (1GF)</strong>. (2) Trying to get 4–5 marks out of one finding stops at <strong>3 marks max (1F + 1A + 1A)</strong> — move on to your next finding!</div>
        `,
        tip: "SQA Golden Formula for 12/12: Aim for 4 to 6 separate referenced findings, each with 1–2 sharp analysis/impact points (e.g. 4 findings × 3 marks = 12/12, or 6 findings × 2 marks = 12/12)."
      },
      {
        id: "conclusions",
        title: "4. Conclusion(s) and Recommendation(s) (6 marks)",
        marks: "6 marks",
        rule: "1 mark per justified conclusion (1C) or justified recommendation (1R) linked to Section 3 findings + 1 mark per development/impact (1D). At least 2 justified conclusions/recommendations needed for 6/6. Max 1/6 across the whole section if NOT linked to evidence!",
        items: [
          { id: "a9", text: "Write at least TWO justified conclusions and/or recommendations explicitly linked back to findings in Section 3 (1C / 1R)." },
          { id: "a10", text: "Develop each recommendation/conclusion by explaining the likely business impact (e.g. higher sales revenue, improved reputation, customer loyalty) (1D)." }
        ],
        sqaExampleTitle: "Official SQA Marking Instructions Example — 3/6 Marks Shown",
        sqaExampleHtml: `
          <p style="margin:0 0 8px 0;line-height:1.65;">
            <strong>Justified Conclusion:</strong>
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">I conclude that people are happy with the current level of customer service because the results from my questionnaire confirm that 82% rated staff as friendly and helpful.</span> ${mk("1C", "Conclusion justified by evidence from Section 3")}
          </p>
          <p style="margin:0;line-height:1.65;">
            <strong>Justified Recommendation + Impact:</strong>
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">I recommend that XXX lengthens its opening hours to close at 6 pm because my survey found that 65% of commuters pass the shop on their way home from work and want to buy products then.</span> ${mk("1R", "Recommendation justified by Section 3 finding")}
            <span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">This should increase the sales revenue and market share of XXX.</span> ${mk("1D", "Development — business impact of recommendation")}
          </p>
        `,
        zeroTrapHtml: `
          <div><strong>Why marks are missed:</strong> Writing <em>"I recommend XXX lowers its prices and opens a TikTok account"</em> when you never researched prices or TikTok in Section 3 earns ${mkZero("not linked to findings — caps ENTIRE section at max 1/6")}.</div>
        `,
        tip: "SQA Rule: Always include the word 'because' pointing back to a specific finding from Section 3, then add a second sentence starting with 'This will result in…' to earn the development mark (1D)."
      },
      {
        id: "collating",
        title: "5. Collating and Reporting (2 marks)",
        marks: "2 marks",
        rule: "1 mark for appropriate & consistent use of the 4 SQA section headings (1H) + 1 mark for appropriate use of at least TWO different display materials (1D). Max 1,300 words (+10% tolerance) and max 2 A4 pages of appendices.",
        items: [
          { id: "a11", text: "Use the exact 4 SQA section headings consistently: Background Information, Research Methods and Sources, Findings/Analysis and Interpretation, Conclusion(s)/Recommendation(s) (1H)." },
          { id: "a12", text: "Include at least TWO different relevant display materials (e.g. a bar/pie chart of your survey results AND a table, map, product photo, or logo) (1D)." },
          { id: "a13", text: "Check word count is 1,300 words or fewer (penalty applies above 1,430 words), appendices are max 2 A4 pages, and formatting uses clear size-12 font, 1.5 line spacing, numbered pages & SCN in footer." }
        ],
        sqaExampleTitle: "Official SQA Marked Example — 2/2 Marks Granted",
        sqaExampleHtml: `
          <ul style="margin:0;padding-left:18px;line-height:1.65;">
            <li><span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">All 4 SQA headings used clearly in order across the report</span> ${mk("1H", "Appropriate and consistent headings")}</li>
            <li><span style="background:#dcfce7;padding:1px 4px;border-radius:4px;">Bar chart showing customer survey results + table comparing competitor prices (2 different display types)</span> ${mk("1D", "At least two different display materials")}</li>
            <li style="margin-top:4px;"><span style="background:#fee2e2;padding:1px 4px;border-radius:4px;">Pasting the same company logo twice with no other charts/tables/images</span> ${mkZero("repetition does not count as two different displays")}</li>
          </ul>
        `,
        zeroTrapHtml: `
          <div><strong>Word Count Penalty Warning:</strong> The official SQA limit is <strong>1,300 words</strong> (appendices excluded, max 2 A4 pages). Exceeding 1,300 words by more than 10% (over <strong>1,430 words</strong>) triggers an automatic SQA marking penalty!</div>
        `,
        tip: "SQA Tip: Easy 2/2 marks! Use the SQA template headings, put your survey results into a labelled bar/pie chart, and add one other different visual (e.g. a table, map, or photo)."
      }
    ];
    const cl = state.assignmentChecklist || {};
    const allItems = sections.flatMap(s => s.items);
    const doneCount = allItems.filter(i => cl[i.id]).length;
    const pct = Math.round((doneCount / allItems.length) * 100);

    return `
      <section class="section-panel">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
          <div>
            <p class="kicker">QUALIFICATIONS SCOTLAND (SQA) N5 ASSIGNMENT · 30 RAW MARKS (SCALED TO 20 = 22% OF GRADE)</p>
            <h2 style="margin:0 0 4px 0;">📋 N5 Business Assignment Guide, SQA Marked Examples &amp; Checklist</h2>
            <p style="margin:0;color:var(--text-secondary);font-size:13.5px;">See <strong>exactly where SQA markers grant marks</strong> (<code>1P</code>, <code>1B</code>, <code>1V</code>, <code>1F</code>, <code>1A</code>, <code>1C</code>, <code>1R</code>, <code>1D</code>, <code>1H</code>), avoid 0-mark traps, and tick off your checklist as you write.</p>
          </div>
          <span class="badge badge-primary" style="font-size:14px;padding:6px 12px;">Checklist: ${doneCount} / ${allItems.length} (${pct}%)</span>
        </div>

        <!-- OFFICIAL SQA 30-MARK BREAKDOWN BAR & LINKS -->
        <div style="padding:14px 16px;border-radius:12px;background:#f5f3ff;border:1.5px solid #c4b5fd;margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <strong style="font-size:14.5px;color:#2e1065;">🎯 Official SQA 30-Mark Breakdown (Max 1,300 words + 2 A4 pages of appendices)</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a href="https://www.sqa.org.uk/sqa/files_ccc/n5-cat-bus-management.pdf" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" style="border-color:#7c3aed;color:#6d28d9;">📄 Official SQA CAT &amp; Marking Instructions ↗</a>
              <a href="https://www.understandingstandards.org.uk/Subjects/BusinessManagement/national5/Assignment" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" style="border-color:#7c3aed;color:#6d28d9;">🎓 Understanding Standards (Assignment) ↗</a>
              <a href="https://www.sqa.org.uk/sqa/47436.html" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" style="border-color:#7c3aed;color:#6d28d9;">📚 Official N5 Course &amp; Template Page ↗</a>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;">
            <div style="background:#fff;padding:8px 10px;border-radius:8px;border:1px solid #ddd6fe;font-size:12.5px;">
              <div style="font-weight:800;color:#7c3aed;">4 marks</div>
              <div style="font-weight:600;color:var(--text);">1. Background Info</div>
              <div style="color:var(--text-muted);font-size:11.5px;">1P purpose + 3 facts</div>
            </div>
            <div style="background:#fff;padding:8px 10px;border-radius:8px;border:1px solid #ddd6fe;font-size:12.5px;">
              <div style="font-weight:800;color:#7c3aed;">6 marks</div>
              <div style="font-weight:600;color:var(--text);">2. Research Methods</div>
              <div style="color:var(--text-muted);font-size:11.5px;">1P reason + 1V values</div>
            </div>
            <div style="background:#fff;padding:8px 10px;border-radius:8px;border:1px solid #ddd6fe;font-size:12.5px;">
              <div style="font-weight:800;color:#7c3aed;">12 marks</div>
              <div style="font-weight:600;color:var(--text);">3. Findings &amp; Analysis</div>
              <div style="color:var(--text-muted);font-size:11.5px;">Max 6F + 1A (max 3/finding)</div>
            </div>
            <div style="background:#fff;padding:8px 10px;border-radius:8px;border:1px solid #ddd6fe;font-size:12.5px;">
              <div style="font-weight:800;color:#7c3aed;">6 marks</div>
              <div style="font-weight:600;color:var(--text);">4. Conclusions / Recs</div>
              <div style="color:var(--text-muted);font-size:11.5px;">1C/1R justified + 1D</div>
            </div>
            <div style="background:#fff;padding:8px 10px;border-radius:8px;border:1px solid #ddd6fe;font-size:12.5px;">
              <div style="font-weight:800;color:#7c3aed;">2 marks</div>
              <div style="font-weight:600;color:var(--text);">5. Collating &amp; Report</div>
              <div style="color:var(--text-muted);font-size:11.5px;">1H headings + 1D displays</div>
            </div>
          </div>
          <div style="margin-top:10px;font-size:12px;color:#4c1d95;display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
            <strong>SQA Marker Codes Key:</strong>
            <span class="badge badge-success">1P = Purpose / Reason</span>
            <span class="badge badge-success">1B = Background Fact</span>
            <span class="badge badge-success">1V = Explained Value</span>
            <span class="badge badge-success">1F = Referenced Finding</span>
            <span class="badge badge-success">1A = Analysis Point</span>
            <span class="badge badge-success">1C / 1R = Justified Conclusion / Rec</span>
            <span class="badge badge-success">1D = Development / Display</span>
            <span class="badge badge-success">1H = Headings</span>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;">
          ${sections.map(sec => `
            <div style="padding:16px 18px;border-radius:12px;background:#fff;border:1.5px solid var(--border);box-shadow:var(--shadow-sm);">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
                <strong style="font-size:16px;color:#2e1065;">${sec.title}</strong>
                <span class="badge badge-primary" style="font-weight:700;">${sec.marks}</span>
              </div>
              <p style="margin:0 0 10px 0;font-size:12.5px;color:var(--text-secondary);background:#f8fafc;padding:8px 10px;border-radius:8px;border:1px solid var(--border);">
                <strong>How SQA awards marks:</strong> ${escapeHtml(sec.rule)}
              </p>

              <!-- SQA ANNOTATED MARK-GRANTED EXAMPLE -->
              <details open style="margin-bottom:12px;padding:12px 14px;border-radius:10px;background:#f0fdf4;border:1.5px solid #86efac;">
                <summary style="font-weight:800;font-size:13.5px;color:#15803d;cursor:pointer;margin-bottom:6px;">
                  ✅ ${escapeHtml(sec.sqaExampleTitle)} (Highlighted where marks are granted)
                </summary>
                <div style="margin-top:8px;padding:10px 12px;border-radius:8px;background:#ffffff;border:1px solid #bbf7d0;font-size:13.5px;color:var(--text);">
                  ${sec.sqaExampleHtml}
                </div>
                <div style="margin-top:8px;padding:8px 10px;border-radius:8px;background:#fef2f2;border:1px solid #fecaca;font-size:12.5px;color:#7f1d1d;">
                  ${sec.zeroTrapHtml}
                </div>
              </details>

              ${sec.tableExampleHtml ? `
                <details open style="margin-bottom:12px;padding:12px 14px;border-radius:10px;background:#faf5ff;border:1.5px solid #c4b5fd;">
                  <summary style="font-weight:800;font-size:13.5px;color:#5b21b6;cursor:pointer;margin-bottom:6px;">
                    📊 ${escapeHtml(sec.tableExampleTitle || "Recommended Table Example")}
                  </summary>
                  <div style="margin-top:8px;">
                    ${sec.tableExampleHtml}
                  </div>
                </details>
              ` : ""}

              <!-- CHECKLIST ITEMS -->
              <div style="display:flex;flex-direction:column;gap:7px;">
                ${sec.items.map(it => `
                  <label style="display:flex;gap:10px;align-items:flex-start;cursor:pointer;font-size:13.5px;">
                    <input type="checkbox" data-assign-check="${it.id}" ${cl[it.id] ? "checked" : ""} style="margin-top:3px;width:17px;height:17px;accent-color:#7c3aed;" />
                    <span style="${cl[it.id] ? "text-decoration:line-through;color:var(--text-muted);" : ""}">${escapeHtml(it.text)}</span>
                  </label>
                `).join("")}
              </div>
              <div style="margin-top:10px;padding:8px 10px;border-radius:8px;background:#f5f3ff;color:#4c1d95;font-size:12.5px;font-weight:600;">
                💡 ${escapeHtml(sec.tip)}
              </div>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }

  function startFullMockExam() {
    if (state.mockTimerId) clearInterval(state.mockTimerId);
    const caseObj = (DATA.caseStudies || [])[Math.floor(Math.random() * Math.max(1, (DATA.caseStudies || []).length))] || null;
    const sec1Questions = caseObj ? (caseObj.questions || []).slice(0, 6) : [];
    const sec2Sections = Object.keys(DATA.courseAreas).map(topic => {
      const pool = (DATA.questions || []).filter(q => q.topic === topic).sort(() => Math.random() - 0.5);
      const picked = [];
      let m = 0;
      for (const q of pool) {
        const qm = Number(q.marks) || 2;
        if (m + qm <= 10 || picked.length < 3) {
          picked.push(q);
          m += qm;
        }
        if (m >= 10) break;
      }
      return { topic, questions: picked, marks: m };
    });
    state.mockPaper = { caseObj, sec1Questions, sec2Sections };
    state.mockAnswers = {};
    state.mockResults = null;
    state.mockSecondsLeft = 5400; // 1 hr 30 mins
    state.activeTab = "mock";
    state.mockTimerId = setInterval(() => {
      if (state.mockSecondsLeft > 0 && !state.mockResults) {
        state.mockSecondsLeft--;
        const el = document.getElementById("mock-timer-display");
        if (el) {
          const m = String(Math.floor(state.mockSecondsLeft / 60)).padStart(2, "0");
          const s = String(state.mockSecondsLeft % 60).padStart(2, "0");
          el.textContent = `${m}:${s}`;
        }
      } else if (state.mockSecondsLeft <= 0) {
        clearInterval(state.mockTimerId);
      }
    }, 1000);
    render();
  }

  function renderFullMockTab() {
    if (!state.mockPaper) {
      return `
        <section class="section-panel">
          <p class="kicker">FULL SQA EXAM PAPER GENERATOR · 70 MARKS · 1 HOUR 30 MINUTES</p>
          <h2>📄 Full 70-Mark SQA National 5 Mock Exam</h2>
          <p style="color:var(--text-secondary);font-size:14px;">
            Generates a complete SQA-style National 5 Business Management exam paper:
            <strong>Section 1</strong> (Case Study stimulus questions) + <strong>Section 2</strong> (five 10-mark sections across all 5 course areas), with a 90-minute countdown timer, instant SQA auto-marking, estimated Grade Band (A–D), and a printable summary for parents' night.
          </p>
          <button type="button" class="btn btn-primary" id="btn-start-full-mock">📄 Generate &amp; Start 70-Mark Mock Exam</button>
        </section>
      `;
    }
    const mins = String(Math.floor(state.mockSecondsLeft / 60)).padStart(2, "0");
    const secs = String(state.mockSecondsLeft % 60).padStart(2, "0");
    const { caseObj, sec1Questions, sec2Sections } = state.mockPaper;

    return `
      <section class="section-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div>
            <p class="kicker">SQA NATIONAL 5 MOCK EXAM · 1 HOUR 30 MINUTES</p>
            <h2 style="margin:0;">📄 Full Mock Exam Paper</h2>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;" class="no-print">
            <span class="badge badge-primary" style="font-size:15px;padding:6px 14px;">⏱️ <span id="mock-timer-display">${mins}:${secs}</span></span>
            <button type="button" class="btn btn-outline btn-sm" id="btn-start-full-mock">↻ New Paper</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.print()">🖨️ Print Summary</button>
          </div>
        </div>

        ${state.mockResults ? `
          <div class="feedback-box ${state.mockResults.pct >= 70 ? "full-marks" : state.mockResults.pct >= 50 ? "partial-marks" : "zero-marks"}" style="margin-bottom:16px;">
            <h3 style="margin:0 0 6px 0;">Mock Exam Result: ${state.mockResults.earned} / ${state.mockResults.total} marks (${state.mockResults.pct}%) — Estimated SQA Band: ${state.mockResults.grade}</h3>
            <p style="margin:0;font-size:13.5px;">Pupil: <strong>${escapeHtml(state.user?.name || "Pupil")}</strong> · Date: ${new Date().toLocaleDateString("en-GB")} · Use the Print Summary button above for parents' night or teacher review.</p>
          </div>
        ` : ""}

        ${caseObj ? `
          <div style="padding:16px;border-radius:12px;background:#f5f3ff;border:1.5px solid #c4b5fd;margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:6px;">
              <div>
                <p class="kicker" style="margin-bottom:4px;">SECTION 1 · CASE STUDY STIMULUS</p>
                <h3 style="margin:0;">${escapeHtml(caseObj.title)}</h3>
              </div>
              <button type="button" class="btn btn-outline btn-sm no-print" data-read-text="${escapeHtml(`${caseObj.title}. ${caseObj.scenario || caseObj.stimulus || ""}`)}" title="Read case study aloud" style="white-space:nowrap;">🔊 Read Case Study Aloud</button>
            </div>
            <p style="margin:0 0 12px 0;font-size:13.5px;white-space:pre-line;">${escapeHtml(caseObj.scenario || caseObj.stimulus || "")}</p>
            ${sec1Questions.map((q, idx) => {
              const qKey = "s1-" + idx;
              const res = state.mockResults?.details?.[qKey];
              const qText = q.text || q.question || q.prompt || "";
              const qMarks = q.marks || 2;
              const partLetter = String.fromCharCode(97 + idx);
              return `
                <div style="padding:12px;background:#fff;border-radius:10px;border:1px solid var(--border);margin-bottom:10px;">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                    <div style="font-weight:700;font-size:14px;flex:1;">1(${partLetter}) ${escapeHtml(qText)} <span class="badge badge-primary">${qMarks} ${qMarks === 1 ? "mark" : "marks"}</span></div>
                    <button type="button" class="btn btn-outline btn-sm no-print" data-read-text="${escapeHtml(`Question 1 ${partLetter}. ${qText} (${qMarks} ${qMarks === 1 ? "mark" : "marks"})`)}" title="Read question aloud" style="white-space:nowrap;">🔊 Read Aloud</button>
                  </div>
                  ${renderAnswerToolsRow({ marks: qMarks, command: q.primaryCommand || q.command || (qText.split(/\s+/)[0] || "") })}
                  <textarea rows="3" data-mock-q="${qKey}" onpaste="return false;" placeholder="Type your SQA answer here..." style="width:100%;padding:9px;border-radius:8px;border:1px solid #cbd5e1;font-size:13.5px;">${escapeHtml(state.mockAnswers[qKey] || "")}</textarea>
                  ${res ? `<div style="margin-top:6px;font-size:13px;font-weight:700;color:${res.marks === res.marksAvailable ? "#15803d" : "#b45309"};">Marked: ${res.marks} / ${res.marksAvailable} marks</div>` : ""}
                </div>
              `;
            }).join("")}
          </div>
        ` : ""}

        <div style="display:flex;flex-direction:column;gap:14px;">
          ${sec2Sections.map((sec, sIdx) => `
            <div style="padding:16px;border-radius:12px;background:#fff;border:1.5px solid var(--border);">
              <p class="kicker" style="margin-bottom:4px;">SECTION 2 · QUESTION ${sIdx + 2} (${sec.marks} MARKS)</p>
              <h3 style="margin:0 0 10px 0;">${escapeHtml(sec.topic)}</h3>
              ${sec.questions.map((q, qIdx) => {
                const qKey = `s2-${sIdx}-${qIdx}`;
                const res = state.mockResults?.details?.[qKey];
                const qText = q.question || q.prompt || q.text || "";
                const qMarks = q.marks || 2;
                const partLetter = String.fromCharCode(97 + qIdx);
                return `
                  <div style="margin-bottom:12px;">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                      <div style="font-weight:700;font-size:14px;flex:1;">${sIdx + 2}(${partLetter}) ${escapeHtml(qText)} <span class="badge badge-primary">${qMarks} ${qMarks === 1 ? "mark" : "marks"}</span></div>
                      <button type="button" class="btn btn-outline btn-sm no-print" data-read-text="${escapeHtml(`Question ${sIdx + 2} ${partLetter}. ${qText} (${qMarks} ${qMarks === 1 ? "mark" : "marks"})`)}" title="Read question aloud" style="white-space:nowrap;">🔊 Read Aloud</button>
                    </div>
                    ${renderAnswerToolsRow({ marks: qMarks, command: q.primaryCommand || q.command || (qText.split(/\s+/)[0] || "") })}
                    <textarea rows="3" data-mock-q="${qKey}" onpaste="return false;" placeholder="Type your SQA answer here..." style="width:100%;padding:9px;border-radius:8px;border:1px solid #cbd5e1;font-size:13.5px;">${escapeHtml(state.mockAnswers[qKey] || "")}</textarea>
                    ${res ? `<div style="margin-top:6px;font-size:13px;font-weight:700;color:${res.marks === res.marksAvailable ? "#15803d" : "#b45309"};">Marked: ${res.marks} / ${res.marksAvailable} marks</div>` : ""}
                  </div>
                `;
              }).join("")}
            </div>
          `).join("")}
        </div>

        ${!state.mockResults ? `
          <div style="margin-top:16px;" class="no-print">
            <button type="button" class="btn btn-primary" id="btn-submit-full-mock" style="width:100%;padding:13px;font-size:15px;">
              ✅ Submit &amp; Auto-Mark Full Mock Exam
            </button>
          </div>
        ` : ""}
      </section>
    `;
  }

  function renderPupilClassNoticeBanner() {
    if (!state.user || isTeacherUser(state.user)) return "";
    const myCode = String(state.user.classCode || "").trim().toUpperCase();
    const myName = String(state.user.className || "").trim().toUpperCase();
    if (!myCode) return "";
    const cls = (state.classes || []).find(c => {
      const cc = String(c.code || "").trim().toUpperCase();
      const cn = String(c.name || "").trim().toUpperCase();
      return cc === myCode || (myName && cn === myName) || (cc && myCode.startsWith(cc));
    });
    const text = String(cls?.noticeText || "").trim();
    if (!text) return "";
    const dueStr = String(cls?.noticeDue || "").trim();
    let dueBadge = "";
    if (dueStr) {
      const dueDate = new Date(dueStr + "T23:59:59");
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const diffDays = Math.round((dueDate.getTime() - todayStart.getTime()) / (24 * 60 * 60 * 1000));
      let dueLabel = "";
      let urgent = false;
      if (diffDays < 0) { dueLabel = `⚠️ Due ${dueStr}`; urgent = true; }
      else if (diffDays === 0) { dueLabel = "🔴 Due Today!"; urgent = true; }
      else if (diffDays === 1) { dueLabel = "⏳ Due Tomorrow"; urgent = true; }
      else { dueLabel = `⏳ ${diffDays} days left (${dueStr})`; }
      dueBadge = `<span class="pupil-notice-due ${urgent ? "urgent" : ""}">${escapeHtml(dueLabel)}</span>`;
    }
    return `
      <div class="pupil-notice-banner" role="region" aria-label="Pinned class notice from your teacher">
        <div style="flex:1;min-width:200px;">
          <strong style="display:block;font-size:13.5px;color:#92400e;margin-bottom:2px;">📌 Class Notice${cls?.noticeBy ? ` from ${escapeHtml(cls.noticeBy)}` : ""}</strong>
          <div style="font-size:14px;font-weight:700;color:#78350f;line-height:1.4;">${escapeHtml(text)}</div>
        </div>
        ${dueBadge}
      </div>
    `;
  }

  function renderDailyMissionAndCountdownCard(analytics) {
    if (!state.user || isTeacherUser(state.user)) return "";
    const todayIso = new Date().toISOString().slice(0, 10);
    const quizDoneToday = String(state.quizzerStats?.lastDate || "") === todayIso;
    const myAtt = getUserAttempts();
    const myHw = getUserHwSubmissions();
    const myCs = (state.caseAttempts || []).filter(c => doesRecordBelongToPupil(c, state.user));
    const wroteToday = myAtt.some(a => getRecordDayKey(a.createdAt) === todayIso) ||
      myHw.some(h => getRecordDayKey(h.submittedAt) === todayIso) ||
      myCs.some(c => getRecordDayKey(c.createdAt) === todayIso);
    const fcCountToday = (state.dailyFlashcards && state.dailyFlashcards.date === todayIso) ? (Number(state.dailyFlashcards.count) || 0) : 0;
    const fcDoneToday = fcCountToday >= 3;
    const doneCount = (quizDoneToday ? 1 : 0) + (wroteToday ? 1 : 0) + (fcDoneToday ? 1 : 0);

    // Next SQA N5 Business Management Exam Window (May 2027, auto-rolls forward if passed)
    const now = new Date();
    let examYear = 2027;
    let examDate = new Date("2027-05-05T09:00:00");
    if (now > examDate) {
      examYear = now.getFullYear() + 1;
      examDate = new Date(`${examYear}-05-05T09:00:00`);
    }
    const daysToExam = Math.max(0, Math.ceil((examDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)));

    return `
      <div class="daily-mission-card no-print">
        <div class="mission-header">
          <div>
            <strong style="font-size:14.5px;color:var(--text);">🚀 Today&rsquo;s 10-Minute Mission</strong>
            <span style="font-size:12px;font-weight:700;color:${doneCount === 3 ? "#15803d" : "var(--text-secondary)"};margin-left:6px;">
              ${doneCount === 3 ? "🏆 All 3 Complete! Brilliant effort!" : `${doneCount}/3 completed today`}
            </span>
          </div>
          <span class="exam-countdown-pill" title="Estimated SQA National 5 Business Management exam window">
            ⏳ SQA N5 Exam: ${daysToExam} days (May ${examYear})
          </span>
        </div>
        <div class="mission-tasks-grid">
          <button type="button" class="mission-task-btn ${quizDoneToday ? "done" : ""}" data-tab="quizzer">
            <span class="mission-check">${quizDoneToday ? "✓" : "1"}</span>
            <span>🎯 1 MCQ Quizzer Round<small style="display:block;font-weight:500;opacity:0.8;">${quizDoneToday ? "Done today!" : "Quick 10-question check"}</small></span>
          </button>
          <button type="button" class="mission-task-btn ${wroteToday ? "done" : ""}" data-mission-action="weakest">
            <span class="mission-check">${wroteToday ? "✓" : "2"}</span>
            <span>✍️ 1 Written SQA Answer<small style="display:block;font-weight:500;opacity:0.8;">${wroteToday ? "Done today!" : "Drill, Practice or HW"}</small></span>
          </button>
          <button type="button" class="mission-task-btn ${fcDoneToday ? "done" : ""}" data-tab="flashcards">
            <span class="mission-check">${fcDoneToday ? "✓" : "3"}</span>
            <span>🃏 Review 3 Flashcards<small style="display:block;font-weight:500;opacity:0.8;">${fcDoneToday ? "Done today!" : `${fcCountToday}/3 reviewed today`}</small></span>
          </button>
        </div>
      </div>
    `;
  }

  function renderParentsNightReportModal() {
    if (!state.parentsReportPupilId) return "";
    const pupil = (state.pupils || []).find(p => p.userId === state.parentsReportPupilId || p.name === state.parentsReportPupilId);
    if (!pupil) return "";
    const pAtt = (state.attempts || []).filter(a => doesRecordBelongToPupil(a, pupil));
    const pHw = (state.homeworkSubmissions || []).filter(s => doesRecordBelongToPupil(s, pupil));
    const pCs = (state.caseAttempts || []).filter(c => doesRecordBelongToPupil(c, pupil));
    const avg = pAtt.length ? Math.round(pAtt.reduce((s, a) => s + (Number(a.percentage) || 0), 0) / pAtt.length) : (pupil.practiceAverage ?? null);
    const totalHwQ = DATA.homework.length || 35;
    const hwPctDone = Math.round((pHw.length / Math.max(1, totalHwQ)) * 100);
    const hwEarned = pHw.reduce((x, y) => x + Math.max(0, Math.min(Number(y.marks) || 0, Number(y.marksAvailable) || 0)), 0);
    const hwAvail = pHw.reduce((x, y) => x + (Number(y.marksAvailable) || 0), 0);
    const hwAvg = hwAvail > 0 ? Math.round((hwEarned / hwAvail) * 100) : null;
    const qRec = (state.cloudPupilQuizzer || {})[normalizeNameForCheck(pupil.name || pupil.userId)] || null;
    const topicMap = {};
    pAtt.forEach(a => {
      if (!a.topic) return;
      topicMap[a.topic] = topicMap[a.topic] || { sum: 0, count: 0 };
      topicMap[a.topic].sum += (Number(a.percentage) || 0);
      topicMap[a.topic].count += 1;
    });
    const topicStats = Object.entries(topicMap).map(([name, b]) => ({ name, avg: Math.round(b.sum / b.count), count: b.count }));
    const strongest = [...topicStats].sort((a, b) => b.avg - a.avg)[0];
    const weakest = [...topicStats].sort((a, b) => a.avg - b.avg)[0];
    const trackKey = String(pupil.name || "").trim().toLowerCase();
    const track = (state.trackingRecords || {})[trackKey] || {};
    const teacherMsgs = getTeacherMessagesForPupil(pupil).slice(0, 4);
    const todayStr = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

    return `
      <div id="parents-report-modal" class="parents-report-backdrop" role="dialog" aria-modal="true" aria-label="Parents' Night Progress Summary">
        <div class="parents-report-sheet">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;padding-bottom:12px;border-bottom:2px solid var(--primary);">
            <div>
              <p class="kicker" style="margin:0;">NATIONAL 5 BUSINESS MANAGEMENT · PROGRESS SUMMARY</p>
              <h2 style="margin:3px 0 0 0;font-size:21px;">${escapeHtml(pupil.name)}</h2>
              <p style="margin:3px 0 0 0;font-size:13px;color:#475569;">
                Class: <strong>${escapeHtml(pupil.className || pupil.classCode)}</strong> · Date: <strong>${escapeHtml(todayStr)}</strong> · Teacher: <strong>${escapeHtml(state.user?.name || "Business Dept")}</strong>
              </p>
            </div>
            <div style="display:flex;gap:8px;" class="no-print">
              <button type="button" class="btn btn-primary btn-sm" id="btn-do-print-parents-report">🖨️ Print 1-Page Report</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-close-parents-report">✕ Close</button>
            </div>
          </div>

          <div class="parents-report-grid">
            <div class="parents-report-stat">
              <strong>${pHw.length}/${totalHwQ} (${hwPctDone}%)</strong>
              <span>📅 Homework Done${hwAvg !== null ? ` · ${hwAvg}% avg` : ""}</span>
            </div>
            <div class="parents-report-stat">
              <strong>${avg !== null ? `${avg}%` : "—"}</strong>
              <span>📝 Practice &amp; Drills (${pAtt.length} Qs)</span>
            </div>
            <div class="parents-report-stat">
              <strong>${pCs.length}</strong>
              <span>🏢 Case Studies Completed</span>
            </div>
            <div class="parents-report-stat">
              <strong>${qRec?.completed ? `${qRec.bestPct || 0}%` : "—"}</strong>
              <span>🎯 MCQ Quizzer (${Number(qRec?.completed) || 0} rounds)</span>
            </div>
          </div>

          ${(track.target || track.working || track.prelim || track.assignment || track.effort) ? `
            <div style="padding:11px 14px;border-radius:10px;background:#f8fafc;border:1px solid #cbd5e1;margin-bottom:12px;font-size:13px;display:flex;flex-wrap:wrap;gap:14px;">
              ${track.target ? `<span>Target Grade: <strong>${escapeHtml(track.target)}</strong></span>` : ""}
              ${track.working ? `<span>Working Grade: <strong>${escapeHtml(track.working)}</strong></span>` : ""}
              ${track.prelim ? `<span>Prelim: <strong>${escapeHtml(track.prelim)}</strong></span>` : ""}
              ${track.assignment ? `<span>Assignment: <strong>${escapeHtml(track.assignment)}/30</strong></span>` : ""}
              ${track.effort ? `<span>Effort: <strong>${escapeHtml(track.effort)}</strong></span>` : ""}
            </div>
          ` : ""}

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:14px;">
            <div style="padding:12px;border-radius:10px;background:#f0fdf4;border:1px solid #86efac;">
              <strong style="display:block;font-size:13px;color:#166534;margin-bottom:3px;">✅ Strongest Course Area</strong>
              <span style="font-size:13.5px;">${strongest ? `${escapeHtml(strongest.name)} (${strongest.avg}% across ${strongest.count} Qs)` : "More practice attempts needed to identify."}</span>
            </div>
            <div style="padding:12px;border-radius:10px;background:#fff7ed;border:1px solid #fdba74;">
              <strong style="display:block;font-size:13px;color:#9a3412;margin-bottom:3px;">🎯 Next Step / Revision Priority</strong>
              <span style="font-size:13.5px;">${weakest ? `${escapeHtml(weakest.name)} (${weakest.avg}%) — focus on developing full SQA points.` : "Keep completing monthly homework and MCQ Quizzer rounds."}</span>
            </div>
          </div>

          <div style="margin-bottom:12px;">
            <strong style="display:block;font-size:13.5px;margin-bottom:6px;">📅 Monthly Homework Breakdown</strong>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${(DATA.homeworkMonths || []).map(m => {
                const mQs = DATA.homework.filter(h => h.month === m);
                const mIds = new Set(mQs.map(h => h.id));
                const done = pHw.filter(s => s.month === m || mIds.has(s.questionId)).length;
                const cls = done === 0 ? "hw-cell-miss" : (done >= mQs.length ? "hw-cell-full" : "hw-cell-part");
                return `<span class="hw-cell-badge ${cls}">${escapeHtml(m.replace(/\s*20\d{2}/, ""))}: ${done}/${mQs.length}</span>`;
              }).join("")}
            </div>
          </div>

          ${(track.notes || teacherMsgs.length) ? `
            <div style="padding:12px 14px;border-radius:10px;background:#f8fafc;border:1px solid #cbd5e1;">
              <strong style="display:block;font-size:13.5px;margin-bottom:5px;">💬 Teacher Notes &amp; Feedback</strong>
              ${track.notes ? `<p style="margin:0 0 6px 0;font-size:13px;"><strong>Tracking Note:</strong> ${escapeHtml(track.notes)}</p>` : ""}
              ${teacherMsgs.map(m => `
                <div style="font-size:12.5px;padding:5px 0;border-top:1px solid #e2e8f0;">
                  <strong>${escapeHtml(m.from || "Teacher")}:</strong> ${escapeHtml(m.text)}
                </div>
              `).join("")}
            </div>
          ` : ""}
        </div>
      </div>
    `;
  }

  function renderClassLeaderboardCard() {
    const myClass = String(state.user?.classCode || "").toUpperCase();
    if (!myClass || myClass === "TEACHER") return "";
    const classmates = (state.pupils || []).filter(p => String(p.classCode || "").toUpperCase() === myClass);
    const enrichedClass = classmates.map(p => {
      const pAtt = (state.attempts || []).filter(a => doesRecordBelongToPupil(a, p));
      const bestByQ = new Map();
      pAtt.forEach(a => {
        const qKey = String(a.questionId || a.id || "").trim().toLowerCase();
        if (!qKey) return;
        const pct = Number(a.percentage) || 0;
        if (!bestByQ.has(qKey) || pct > bestByQ.get(qKey)) bestByQ.set(qKey, pct);
      });
      let xp = 0;
      bestByQ.forEach(pct => {
        xp += 10 + (pct === 100 ? 15 : 0);
      });
      // Improvement delta: compare latest 3 attempts vs earlier attempts
      let improveDelta = 0;
      if (pAtt.length >= 4) {
        const sorted = [...pAtt].sort((a, b) => Date.parse(a.createdAt || 0) - Date.parse(b.createdAt || 0));
        const recent = sorted.slice(-3);
        const earlier = sorted.slice(0, -3);
        const rAvg = recent.reduce((s, a) => s + (Number(a.percentage) || 0), 0) / recent.length;
        const eAvg = earlier.reduce((s, a) => s + (Number(a.percentage) || 0), 0) / earlier.length;
        improveDelta = Math.round(rAvg - eAvg);
      }
      const parts = String(p.name || "Pupil").trim().split(/\s+/);
      const shortName = parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : parts[0];
      return {
        userId: p.userId,
        shortName,
        xp,
        improveDelta,
        isMe: p.userId === state.user?.userId || p.name?.toLowerCase() === state.user?.name?.toLowerCase()
      };
    });
    const ranked = [...enrichedClass].sort((a, b) => b.xp - a.xp).slice(0, 5);
    if (!ranked.length) return "";
    const mostImproved = [...enrichedClass].filter(c => c.improveDelta >= 5).sort((a, b) => b.improveDelta - a.improveDelta)[0];

    // Effort badges for logged-in pupil
    const myAtt = getUserAttempts();
    const myHw = getUserHwSubmissions();
    const streakDays = Number(state.streakData?.days) || 1;
    const topicsDone = new Set(myAtt.map(a => a.topic).filter(Boolean)).size;
    const anyFullHwMonth = (DATA.homeworkMonths || []).some(m => {
      const mQs = DATA.homework.filter(h => h.month === m);
      if (!mQs.length) return false;
      const mIds = new Set(mQs.map(h => h.id));
      return myHw.filter(s => s.month === m || mIds.has(s.questionId)).length >= mQs.length;
    });
    const myRecord = enrichedClass.find(c => c.isMe);
    const badges = [
      { label: streakDays >= 7 ? "🔥 7-Day Streak" : "🔥 3-Day Streak", earned: streakDays >= 3 },
      { label: "📅 Homework Hero", earned: anyFullHwMonth },
      { label: "🎯 Quizzer Ace (80%+)", earned: (Number(state.quizzerStats?.bestPct) || 0) >= 80 },
      { label: topicsDone >= 5 ? "👑 All 5 Areas" : "📚 3+ Course Areas", earned: topicsDone >= 3 },
      { label: "📈 Rising Star", earned: Boolean(myRecord && myRecord.improveDelta >= 5) }
    ];

    return `
      <div style="margin-top:14px;padding:14px 16px;border-radius:12px;background:#faf5ff;border:1.5px solid #c4b5fd;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
          <strong style="font-size:14.5px;color:#2e1065;">🏆 Class ${escapeHtml(state.user?.className || myClass)} XP Leaderboard</strong>
          <span class="badge badge-primary">🔥 ${streakDays}-day streak</span>
        </div>
        ${mostImproved ? `
          <div class="most-improved-banner">
            <span><strong>📈 Most Improved in ${escapeHtml(state.user?.className || myClass)}:</strong> ${escapeHtml(mostImproved.shortName)} ${mostImproved.isMe ? "(You!)" : ""}</span>
            <span style="font-weight:800;">+${mostImproved.improveDelta}% recent jump!</span>
          </div>
        ` : ""}
        <div style="display:flex;flex-direction:column;gap:5px;">
          ${ranked.map((r, i) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-radius:8px;background:${r.isMe ? "#ede9fe" : "#fff"};border:1px solid ${r.isMe ? "#7c3aed" : "#e2e8f0"};font-size:13px;">
              <span><strong>#${i + 1}</strong> ${escapeHtml(r.shortName)} ${r.isMe ? "<strong>(You)</strong>" : ""}</span>
              <span style="font-weight:700;color:#6d28d9;">${r.xp} XP</span>
            </div>
          `).join("")}
        </div>
        <div class="effort-badges-row" aria-label="Your Effort Badges">
          <span style="font-size:11.5px;font-weight:800;color:#4c1d95;align-self:center;">🏅 Your Badges:</span>
          ${badges.map(b => `<span class="effort-badge ${b.earned ? "earned" : "locked"}" title="${b.earned ? "Unlocked!" : "Keep revising to unlock"}">${b.earned ? "✓ " : ""}${b.label}</span>`).join("")}
        </div>
      </div>
    `;
  }

  function renderMainHub() {
    const analytics = computeAnalytics();
    const isTeacher = isTeacherUser(state.user);
    const isOwnerTeacher = Boolean(
      state.user?.owner ||
      state.user?.role === "admin" ||
      (state.user?.name || "").toLowerCase().includes("straub")
    );
    const teacherVisibleClassCodes = new Set(getVisibleClassesForTeacher().map(c => String(c.code || "").toUpperCase()));
    const teacherPupilCount = isTeacher
      ? (isOwnerTeacher || (state.user?.assignedClasses || []).includes("ALL")
          ? state.pupils.length
          : state.pupils.filter(p => teacherVisibleClassCodes.has(String(p.classCode || "").toUpperCase())).length)
      : 0;
    const topicsPractisedCount = new Set(getUserAttempts().map(a => a.topic).filter(Boolean)).size;
    const activeTint = state.hubTint || (state.hubCreamMode ? "cream" : "none");
    const dysVars = state.hubDarkMode ? null : getDyslexiaThemeVars();
    const shellStyle = dysVars
      ? ` style="--dys-bg:${dysVars.bg};--dys-surface:${dysVars.surface};--dys-border:${dysVars.border};--dys-text:${dysVars.text};"`
      : "";
    const shellClasses = [
      "app-shell",
      state.hubTextSize === "lg" ? "hub-text-lg" : state.hubTextSize === "xl" ? "hub-text-xl" : "",
      state.hubDarkMode ? "hub-dark" : (dysVars ? "hub-tinted" : ""),
      state.hubDyslexiaFont ? "hub-dyslexia-font" : "",
      state.hubSpacing === "relaxed" ? "hub-spacing-relaxed" : state.hubSpacing === "wide" ? "hub-spacing-wide" : ""
    ].filter(Boolean).join(" ");
    const cloudInfo = getCloudStatusState();
    const curSpeed = Number(state.readSpeed) || 0.96;

    return `
      <div class="${shellClasses}"${shellStyle}>
        <header class="top-bar">
          <div class="brand-row">
            <span class="brand-badge">N5 BUSINESS</span>
            <div>
              <strong style="font-size:16px;display:block;">National 5 Business Management Revision Hub</strong>
              <span style="font-size:12.5px;color:var(--text-muted);">Qualifications Scotland (SQA) Course &amp; Marking Guidance</span>
            </div>
          </div>
          <div class="user-pill-row">
            <span id="cloud-status-pill" class="${cloudInfo.cls}" role="status" aria-live="polite">${escapeHtml(cloudInfo.text)}</span>
            ${!isTeacher && getUnreadTeacherMessagesForPupil(state.user).length ? `
              <button type="button" class="btn btn-sm no-print" id="btn-jump-teacher-msgs" style="background:#f59e0b;color:#fff;border:none;font-weight:800;">
                💬 ${getUnreadTeacherMessagesForPupil(state.user).length} New Teacher ${getUnreadTeacherMessagesForPupil(state.user).length === 1 ? "Note" : "Notes"}
              </button>
            ` : ""}
            ${!isTeacher ? `
              <button type="button" class="btn btn-outline btn-sm no-print" id="btn-enable-pupil-notifs" style="${getNotifPermissionState() === "granted" ? "background:#f0fdf4;border-color:#86efac;color:#15803d;font-weight:700;" : ""}" title="Enable teacher comment notifications &amp; Home Screen icon badge alerts">
                ${getNotifPermissionState() === "granted" ? "🔔 Alerts ON" : "🔔 Enable Alerts"}
              </button>
            ` : ""}
            <button type="button" class="btn btn-outline btn-sm no-print" data-toggle-dark="1" title="Toggle Dark Mode / Light Mode">
              ${state.hubDarkMode ? "☀️ Light" : "🌙 Dark"}
            </button>
            <button type="button" class="btn btn-sm no-print" data-tab="dyslexia" style="background:#0f766e;color:#fff;border:1.5px solid #0f766e;font-weight:700;" title="Open Dyslexia-Friendly Reading Support: Pastel Overlays, Dyslexia Font, Reading Ruler &amp; Read Aloud">
              🧩 Dyslexia Friendly
            </button>
            <button type="button" class="btn btn-outline btn-sm no-print" id="btn-toggle-a11y" aria-expanded="${Boolean(state.showA11yBar)}" title="Reading accessibility controls: Text Size, Dyslexia Overlays &amp; Read Aloud Speed">
              ♿ Reading
            </button>
            ${!isStandaloneApp ? `
              <button type="button" class="btn btn-primary btn-sm" id="btn-top-install-app" style="background:#7c3aed;">
                📲 Add App to Phone
              </button>
            ` : ""}
            <span class="badge badge-primary">
              👤 ${escapeHtml(state.user.name)} ${state.user.classCode ? `(${escapeHtml(state.user.classCode)})` : "(Teacher)"}
            </span>
            <button type="button" class="btn btn-outline btn-sm" id="btn-logout">
              Sign out
            </button>
          </div>
        </header>
        ${!isTeacher ? renderPupilNotificationBanner() : ""}
        ${state.showA11yBar ? `
          <div class="a11y-toolbar no-print" role="toolbar" aria-label="Reading and accessibility controls">
            <div class="a11y-group">
              <span class="a11y-label">Text Size:</span>
              <button type="button" class="a11y-pill ${state.hubTextSize === "md" ? "active" : ""}" data-hub-size="md" aria-pressed="${state.hubTextSize === "md"}">A</button>
              <button type="button" class="a11y-pill ${state.hubTextSize === "lg" ? "active" : ""}" data-hub-size="lg" aria-pressed="${state.hubTextSize === "lg"}">A+</button>
              <button type="button" class="a11y-pill ${state.hubTextSize === "xl" ? "active" : ""}" data-hub-size="xl" aria-pressed="${state.hubTextSize === "xl"}">A++</button>
            </div>
            <div class="a11y-group">
              <span class="a11y-label">Theme / Tint:</span>
              <button type="button" class="a11y-pill ${state.hubDarkMode ? "active" : ""}" data-toggle-dark="1">${state.hubDarkMode ? "☀️ Light" : "🌙 Dark"}</button>
              ${[
                ["none", "White", "#ffffff"],
                ["cream", "Cream", "#fdf6e3"],
                ["blue", "Blue", "#dbeafe"],
                ["mint", "Mint", "#dcfce7"],
                ["pink", "Pink", "#fce7f3"],
                ["lilac", "Lilac", "#f3e8ff"],
                ["yellow", "Yellow", "#fef9c3"]
              ].map(([k, lbl, col]) => `
                <button type="button" class="a11y-pill ${!state.hubDarkMode && activeTint === k ? "active" : ""}" data-hub-tint="${k}" style="display:inline-flex;align-items:center;gap:4px;">
                  <span style="width:10px;height:10px;border-radius:50%;background:${col};border:1px solid rgba(15,23,42,0.3);display:inline-block;"></span>${lbl}
                </button>
              `).join("")}
            </div>
            <div class="a11y-group">
              <span class="a11y-label">Read Aloud Speed:</span>
              <button type="button" class="a11y-pill ${Math.abs(curSpeed - 0.8) < 0.05 ? "active" : ""}" data-read-speed="0.8">0.8×</button>
              <button type="button" class="a11y-pill ${Math.abs(curSpeed - 0.96) < 0.06 ? "active" : ""}" data-read-speed="0.96">1×</button>
              <button type="button" class="a11y-pill ${Math.abs(curSpeed - 1.15) < 0.05 ? "active" : ""}" data-read-speed="1.15">1.15×</button>
            </div>
            <div class="a11y-group">
              <button type="button" class="a11y-pill ${state.activeTab === "dyslexia" ? "active" : ""}" data-tab="dyslexia">🧩 More Colours &amp; Tools →</button>
            </div>
          </div>
        ` : ""}
        ${state.showTopPhoneModal && !isStandaloneApp ? `
          <div style="margin:12px auto 0;max-width:1180px;padding:12px 16px;background:#f5f3ff;border:1.5px solid #7c3aed;border-radius:12px;font-size:13.5px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
            <div>
              <strong>📲 Add the Green "N5 Business" App Icon to Your Phone Screen:</strong><br/>
              🍎 <strong>iPhone (Safari):</strong> Tap <strong>Share (↑)</strong> at the bottom &rarr; tap <strong>"Add to Home Screen" (➕)</strong> &rarr; <strong>Add</strong>.<br/>
              🤖 <strong>Android (Chrome):</strong> Tap the <strong>3 dots (⋮)</strong> top-right &rarr; tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.
            </div>
            <button type="button" class="btn btn-outline btn-sm" id="btn-close-top-install">Got it</button>
          </div>
        ` : ""}

        <!-- NAVIGATION TABS -->
        <nav class="nav-tabs" id="hub-workspace" style="margin-top:14px;">
          ${isTeacher ? `
            <button type="button" class="nav-tab ${state.activeTab === "teacher" ? "active" : ""}" data-tab="teacher" style="font-weight:800;">
              🎓 Teacher Dashboard (${teacherPupilCount} ${teacherPupilCount === 1 ? "Pupil" : "Pupils"} · Results &amp; Homework)
            </button>
          ` : ""}
          <button type="button" class="nav-tab ${state.activeTab === "dashboard" ? "active" : ""}" data-tab="dashboard">
            🏠 My Dashboard
          </button>
          <button type="button" class="nav-tab ${state.activeTab === "drills" ? "active" : ""}" data-tab="drills">
            ⚡ Command Word Drills
          </button>
          <button type="button" class="nav-tab ${state.activeTab === "practice" ? "active" : ""}" data-tab="practice">
            📝 Practice
          </button>
          <button type="button" class="nav-tab ${state.activeTab === "lessons" ? "active" : ""}" data-tab="lessons">
            ▶ Lessons &amp; Videos
          </button>
          <button type="button" class="nav-tab ${state.activeTab === "cases" ? "active" : ""}" data-tab="cases">
            🏢 Case Studies
          </button>
          <button type="button" class="nav-tab ${state.activeTab === "homework" ? "active" : ""}" data-tab="homework">
            📅 Homework
          </button>
          <button type="button" class="nav-tab ${state.activeTab === "booster" ? "active" : ""}" data-tab="booster">
            🚀 Grade Booster
          </button>
          <button type="button" class="nav-tab ${state.activeTab === "quizzer" ? "active" : ""}" data-tab="quizzer">
            🎯 Quizzer
          </button>
          <button type="button" class="nav-tab ${state.activeTab === "revlab" ? "active" : ""}" data-tab="revlab">
            🧮 Revision Lab
          </button>
          <button type="button" class="nav-tab ${state.activeTab === "dyslexia" ? "active" : ""}" data-tab="dyslexia" style="${state.activeTab === "dyslexia" ? "background:#0f766e;border-color:#0f766e;color:#fff;" : "background:#f0fdfa;border-color:#5eead4;color:#0f766e;font-weight:800;"}">
            🧩 Dyslexia Friendly
          </button>
          <button type="button" class="nav-tab ${state.activeTab === "progress" ? "active" : ""}" data-tab="progress">
            📊 My Progress
          </button>
        </nav>

        ${state.activeTab === "teacher" ? renderTeacherTab() : ""}

        ${state.activeTab === "dashboard" ? `
          <section class="dashboard-overview">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div>
                <p class="kicker">YOUR REVISION SPACE · LEARNING OVERVIEW</p>
                <h1 style="font-size:20px;margin:0;">Hi ${escapeHtml(String(state.user.name || "there").split(/\s+/)[0])} 👋 — ready to revise?</h1>
                <p style="margin:3px 0 0 0;font-size:13px;color:var(--text-secondary);">Tap any card below to learn, practise SQA questions, or boost your grade.</p>
              </div>
              <button type="button" class="btn btn-soft btn-sm" data-tab="progress">📊 My Progress →</button>
            </div>

            <div class="dash-stats-strip">
              <div class="dash-stat-box">
                <span class="dash-stat-num">${analytics.totalAttempts}</span>
                <span class="dash-stat-lbl">📝 Attempted</span>
              </div>
              <div class="dash-stat-box">
                <span class="dash-stat-num" style="color:var(--success);">${analytics.avgPct}%</span>
                <span class="dash-stat-lbl">🎯 Avg Mark</span>
              </div>
              <div class="dash-stat-box">
                <span class="dash-stat-num">${topicsPractisedCount} / 5</span>
                <span class="dash-stat-lbl">📚 Topics Done</span>
              </div>
              <div class="dash-stat-box">
                <span class="dash-stat-num" style="color:var(--primary);">🔥 ${analytics.totalAttempts * 10 + (analytics.fullMarksCount || 0) * 15}</span>
                <span class="dash-stat-lbl">⚡ Total XP</span>
              </div>
            </div>

            ${!isTeacher ? renderPupilClassNoticeBanner() : ""}
            ${!isTeacher ? renderPupilTeacherMessagesCard() : ""}
            ${!isTeacher ? renderPupilNotifOptInCard() : ""}
            ${!isTeacher ? renderDailyMissionAndCountdownCard(analytics) : ""}

            ${(() => {
              const isDyslexiaOn = activeTint !== "none" || Boolean(state.hubDyslexiaFont) || state.hubSpacing !== "normal" || Boolean(state.hubReadingRuler);
              const quickTints = [
                { key: "cream", label: "Cream", color: "#fdf6e3" },
                { key: "blue", label: "Blue", color: "#dbeafe" },
                { key: "mint", label: "Mint", color: "#dcfce7" },
                { key: "pink", label: "Pink", color: "#fce7f3" },
                { key: "lilac", label: "Lilac", color: "#f3e8ff" },
                { key: "peach", label: "Peach", color: "#ffedd5" },
                { key: "yellow", label: "Yellow", color: "#fef9c3" },
                { key: "none", label: "White", color: "#ffffff" }
              ];
              return `
                <div class="dash-dyslexia-card no-print">
                  <div style="flex:1;min-width:230px;">
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                      <strong style="font-size:15px;color:#115e59;">🧩 Dyslexia-Friendly Reading Support</strong>
                      <span style="font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:${isDyslexiaOn ? "#dcfce7" : "#ccfbf1"};color:${isDyslexiaOn ? "#166534" : "#0f766e"};">
                        ${isDyslexiaOn ? "✓ Active" : "10+ Overlays · Custom Colour · Ruler · Audio"}
                      </span>
                    </div>
                    <p style="margin:0 0 8px 0;font-size:12.5px;color:#134e4a;line-height:1.4;">
                      Pick any screen colour below (or choose your own custom colour) — saved automatically for every lesson, quiz &amp; past paper.
                    </p>
                    <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                      <span style="font-size:11px;font-weight:800;color:#0f766e;">Colour:</span>
                      ${quickTints.map(t => `
                        <button type="button" data-hub-tint="${t.key}" style="display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:999px;border:${activeTint === t.key ? "2px solid #0f766e" : "1px solid #99f6e4"};background:${activeTint === t.key ? "#ccfbf1" : "#ffffff"};font-size:11.5px;font-weight:700;color:#134e4a;cursor:pointer;">
                          <span style="width:11px;height:11px;border-radius:50%;background:${t.color};border:1px solid rgba(15,23,42,0.28);display:inline-block;"></span>
                          ${t.label}
                        </button>
                      `).join("")}
                      <label for="input-dash-custom-tint" style="display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;border:${activeTint === "custom" ? "2px solid #0f766e" : "1px dashed #0d9488"};background:${activeTint === "custom" ? "#ccfbf1" : "#ffffff"};font-size:11.5px;font-weight:700;color:#0f766e;cursor:pointer;" title="Pick any custom overlay colour">
                        <input type="color" id="input-dash-custom-tint" value="${escapeHtml(state.hubCustomTint || "#dbeafe")}" style="width:16px;height:16px;padding:0;border:none;background:transparent;cursor:pointer;" aria-label="Pick custom dyslexia colour" />
                        <span>🎨 Custom</span>
                      </label>
                    </div>
                  </div>
                  <div class="dash-dyslexia-actions">
                    <button type="button" class="btn btn-primary btn-sm" id="btn-dash-dyslexia-toggle" style="background:${isDyslexiaOn ? "#059669" : "#0f766e"};border-color:${isDyslexiaOn ? "#059669" : "#0f766e"};padding:9px 14px;">
                      ${isDyslexiaOn ? "↺ Default View" : "✨ Dyslexia Mode"}
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" data-tab="dyslexia" style="background:#ffffff;border:1.5px solid #0f766e;color:#0f766e;font-weight:800;padding:9px 14px;">
                      🧩 Full Toolkit →
                    </button>
                  </div>
                </div>
              `;
            })()}

            <div class="dash-hub-section">
              <p class="dash-hub-heading">⚡ Quick Revision &amp; Grade Boosters</p>
              <div class="dash-tile-grid">
                <button type="button" class="dash-tile tile-quizzer" data-tab="quizzer">
                  <span class="dash-tile-icon">🎯</span>
                  <span class="dash-tile-title">MCQ Quizzer</span>
                  <span class="dash-tile-sub">297 quick SQA questions</span>
                </button>
                <button type="button" class="dash-tile tile-booster" data-tab="booster">
                  <span class="dash-tile-icon">🚀</span>
                  <span class="dash-tile-title">Grade Booster</span>
                  <span class="dash-tile-sub">Banned words &amp; rules</span>
                </button>
                <button type="button" class="dash-tile tile-weakest" id="btn-launch-weakest-quiz">
                  <span class="dash-tile-icon">🎯</span>
                  <span class="dash-tile-title">Fix Weakest 5</span>
                  <span class="dash-tile-sub">Personal target quiz</span>
                </button>
                <button type="button" class="dash-tile tile-primary" data-tab="drills">
                  <span class="dash-tile-icon">⚡</span>
                  <span class="dash-tile-title">Command Drills</span>
                  <span class="dash-tile-sub">Identify, Describe, Explain</span>
                </button>
              </div>
            </div>

            <div class="dash-hub-section">
              <p class="dash-hub-heading">🧮 Interactive Revision Lab (Sims, Gap Buster &amp; Games)</p>
              <div class="dash-tile-grid">
                <button type="button" class="dash-tile" data-open-revlab="finance">
                  <span class="dash-tile-icon">📈</span>
                  <span class="dash-tile-title">Break-Even Sim</span>
                  <span class="dash-tile-sub">Live sliders &amp; profit chart</span>
                </button>
                <button type="button" class="dash-tile" data-open-revlab="finance">
                  <span class="dash-tile-icon">🧮</span>
                  <span class="dash-tile-title">Finance Calc Gym</span>
                  <span class="dash-tile-sub">8 formulas + 60s sprint</span>
                </button>
                <button type="button" class="dash-tile" data-open-revlab="gapbuster">
                  <span class="dash-tile-icon">⚠️</span>
                  <span class="dash-tile-title">SQA Gap Buster</span>
                  <span class="dash-tile-sub">Commonly dropped marks</span>
                </button>
                <button type="button" class="dash-tile" data-open-revlab="games">
                  <span class="dash-tile-icon">🧩</span>
                  <span class="dash-tile-title">Match-Up &amp; Gaps</span>
                  <span class="dash-tile-sub">Fast interactive games</span>
                </button>
              </div>
            </div>

            <div class="dash-hub-section">
              <p class="dash-hub-heading">📚 Learn &amp; Practise</p>
              <div class="dash-tile-grid">
                <button type="button" class="dash-tile" data-tab="lessons">
                  <span class="dash-tile-icon">▶</span>
                  <span class="dash-tile-title">Lessons &amp; Videos</span>
                  <span class="dash-tile-sub">31 SQA guides &amp; notes</span>
                </button>
                <button type="button" class="dash-tile" data-tab="homework">
                  <span class="dash-tile-icon">📅</span>
                  <span class="dash-tile-title">Monthly Homework</span>
                  <span class="dash-tile-sub">Class tasks &amp; deadlines</span>
                </button>
                <button type="button" class="dash-tile" data-tab="flashcards">
                  <span class="dash-tile-icon">🃏</span>
                  <span class="dash-tile-title">Flashcards</span>
                  <span class="dash-tile-sub">Key SQA definitions</span>
                </button>
                <button type="button" class="dash-tile" data-tab="practice">
                  <span class="dash-tile-icon">📝</span>
                  <span class="dash-tile-title">Past Papers</span>
                  <span class="dash-tile-sub">Full SQA exam bank</span>
                </button>
              </div>
            </div>

            <div class="dash-hub-section">
              <p class="dash-hub-heading">🏆 Exam Prep &amp; Assignment</p>
              <div class="dash-tile-grid">
                <button type="button" class="dash-tile" data-tab="cases">
                  <span class="dash-tile-icon">🏢</span>
                  <span class="dash-tile-title">Case Studies</span>
                  <span class="dash-tile-sub">Stimulus exam practice</span>
                </button>
                <button type="button" class="dash-tile" data-tab="assignment">
                  <span class="dash-tile-icon">📋</span>
                  <span class="dash-tile-title">N5 Assignment</span>
                  <span class="dash-tile-sub">Marked examples &amp; guide</span>
                </button>
                <button type="button" class="dash-tile" id="btn-launch-mini-exam">
                  <span class="dash-tile-icon">⏱️</span>
                  <span class="dash-tile-title">10-Mark Sprint</span>
                  <span class="dash-tile-sub">Fast timed exam check</span>
                </button>
                <button type="button" class="dash-tile" data-tab="mock">
                  <span class="dash-tile-icon">📄</span>
                  <span class="dash-tile-title">70-Mark Mock</span>
                  <span class="dash-tile-sub">Full timed N5 paper</span>
                </button>
              </div>
            </div>

            ${renderClassLeaderboardCard()}

            <details style="margin-top:12px;font-size:13px;color:var(--text-secondary);background:var(--surface-alt);padding:10px 12px;border-radius:10px;border:1px solid var(--border);">
              <summary style="font-weight:700;cursor:pointer;color:var(--text);">Official Qualifications Scotland (SQA) exam links</summary>
              <p style="margin:6px 0 0 0;line-height:1.55;">
                <strong>2026–27 exam:</strong> 70 marks in 1 hour 30 minutes. Section 1: one 20-mark stimulus question. Section 2: five 10-mark questions. The assignment has 30 raw marks, scaled to 20 (22% of the overall assessment).<br/>
                <a href="https://www.sqa.org.uk/sqa/files_ccc/n5-course-spec-bus-management.pdf" target="_blank" rel="noopener noreferrer" style="color:var(--primary);font-weight:600;">Official course specification ↗</a> ·
                <a href="https://www.sqa.org.uk/sqa/files_ccc/n5-sqp-business-management.pdf" target="_blank" rel="noopener noreferrer" style="color:var(--primary);font-weight:600;">2026 specimen paper &amp; marking instructions ↗</a> ·
                <a href="https://www.understandingstandards.org.uk/Subjects/BusinessManagement/national5" target="_blank" rel="noopener noreferrer" style="color:var(--primary);font-weight:600;">Understanding Standards (N5) ↗</a> ·
                <a href="https://www.sqa.org.uk/pastpapers/findpastpaper.htm?subject=Business+Management&amp;level=N5" target="_blank" rel="noopener noreferrer" style="color:var(--primary);font-weight:600;">Official Past Papers Finder ↗</a>
              </p>
            </details>

            <h3 style="font-size:15px;margin:16px 0 8px 0;">National 5 Course Areas</h3>
            <div class="course-grid">
              ${Object.entries(DATA.courseAreas).map(([topic, subtopics], idx) => `
                <div class="course-card">
                  <div>
                    <span class="course-num">0${idx + 1}</span>
                    <h3 style="font-size:15.5px;margin:0 0 4px 0;">${escapeHtml(topic)}</h3>
                    <p style="margin:0;font-size:12.5px;color:var(--text-muted);">
                      ${subtopics.length} video lessons · SQA notes, flashcards &amp; drills
                    </p>
                  </div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
                    <button type="button" class="btn btn-outline btn-sm" data-card-lessons="${escapeHtml(topic)}">
                      ▶ Lessons
                    </button>
                    <button type="button" class="btn btn-soft btn-sm" data-drill-topic="${escapeHtml(topic)}">
                      ⚡ Drills
                    </button>
                  </div>
                </div>
              `).join("")}
            </div>
          </section>
        ` : ""}

        ${state.activeTab === "drills" ? renderDrillsTab(analytics) : ""}
        ${state.activeTab === "lessons" ? renderLessonsTab() : ""}
        ${state.activeTab === "practice" ? renderPracticeTab() : ""}
        ${state.activeTab === "cases" ? renderCasesTab() : ""}
        ${state.activeTab === "homework" ? renderHomeworkTab() : ""}
        ${state.activeTab === "progress" ? renderProgressTab(analytics) : ""}
        ${state.activeTab === "exam" ? renderMiniExamTab() : ""}
        ${state.activeTab === "flashcards" ? renderFlashcardsTab() : ""}
        ${state.activeTab === "booster" ? renderGradeBoosterTab() : ""}
        ${state.activeTab === "quizzer" ? renderQuizzerTab() : ""}
        ${state.activeTab === "revlab" && window.RevisionLab ? window.RevisionLab.renderRevisionLabTab(state, DATA) : ""}
        ${state.activeTab === "dyslexia" ? renderDyslexiaFriendlyTab() : ""}
        ${state.activeTab === "assignment" ? renderAssignmentTab() : ""}
        ${state.activeTab === "mock" ? renderFullMockTab() : ""}

        <!-- MOBILE BOTTOM NAVIGATION DOCK -->
        <nav class="mobile-dock">
          ${isTeacher ? `<button type="button" class="${state.activeTab === "teacher" ? "active" : ""}" data-tab="teacher">🎓<span>Staff</span></button>` : ""}
          <button type="button" class="${state.activeTab === "dashboard" ? "active" : ""}" data-tab="dashboard">🏠<span>Home</span></button>
          <button type="button" class="${state.activeTab === "quizzer" ? "active" : ""}" data-tab="quizzer">🎯<span>Quiz</span></button>
          <button type="button" class="${state.activeTab === "revlab" ? "active" : ""}" data-tab="revlab">🧮<span>Lab</span></button>
          <button type="button" class="${state.activeTab === "lessons" ? "active" : ""}" data-tab="lessons">▶<span>Learn</span></button>
          <button type="button" class="${state.activeTab === "homework" ? "active" : ""}" data-tab="homework">📅<span>HW</span></button>
          <button type="button" class="${state.activeTab === "dyslexia" ? "active" : ""}" data-tab="dyslexia">🧩<span>Dyslexia</span></button>
        </nav>
      </div>
      ${renderParentsNightReportModal()}
      ${window.RevisionLab ? window.RevisionLab.renderLessonWorksheetModal(state, DATA) : ""}
    `;
  }

  function render() {
    const root = document.getElementById("app");
    if (!root) return;
    root.innerHTML = state.user ? renderMainHub() : renderLogin();
    syncReadingRuler();
    syncDyslexiaBodyBg();
    bindEvents();
  }

  let pupilActivitySyncTimer = null;
  function schedulePupilActivitySync() {
    if (!state.user || state.user.role !== "user" || isExcludedPupil(state.user)) return;
    clearTimeout(pupilActivitySyncTimer);
    pupilActivitySyncTimer = setTimeout(() => {
      if (!state.user || state.user.role !== "user") return;
      const uid = state.user.userId || ("pupil-" + String(state.user.name || "").toLowerCase().replace(/\s+/g, "-"));
      cloudPut("pupils/" + safeFirebaseKey(uid), {
        userId: uid,
        name: state.user.name,
        classCode: String(state.user.classCode || "").toUpperCase(),
        className: state.user.className || state.user.classCode || "",
        lastActiveAt: new Date().toISOString()
      });
      syncPupilProgressToCloud();
    }, 300);
  }

  function recordAttempt(q, answer, result, mode) {
    touchDailyStreak();
    const qId = q.id || makeUniqueId("q");
    const normQId = String(qId).trim().toLowerCase();
    const modeKey = String(mode || "practice").trim().toLowerCase();
    const normAns = normalizeNameForCheck(answer);
    const today = new Date().toISOString().slice(0, 10);
    const myExisting = state.user
      ? (state.attempts || []).filter(a => a && doesRecordBelongToPupil(a, state.user))
      : [];

    // 1. Block exact duplicate clicks (same question + identical answer)
    const exactDupe = normAns && myExisting.find(a =>
      String(a.questionId || "").trim().toLowerCase() === normQId &&
      normalizeNameForCheck(a.answer) === normAns
    );
    if (exactDupe) {
      return { status: "duplicate", attempt: exactDupe };
    }

    const marksAvail = Number(q.marks) || Number(result.marksAvailable) || Number(result.maxMarks) || 1;
    const nowIso = new Date().toISOString();

    // 2. If pupil edits & re-marks the same question on the same day, update in place (no duplicate row)
    const sameDayExisting = myExisting.find(a =>
      String(a.questionId || "").trim().toLowerCase() === normQId &&
      String(a.mode || "practice").trim().toLowerCase() === modeKey &&
      getRecordDayKey(a.createdAt) === today
    );
    if (sameDayExisting) {
      if (!sameDayExisting.teacherOverridden) {
        sameDayExisting.answer = answer;
        sameDayExisting.marks = result.marks;
        sameDayExisting.marksAvailable = marksAvail;
        sameDayExisting.percentage = result.percentage;
        sameDayExisting.awardedPoints = result.awardedPoints;
        sameDayExisting.improvements = result.improvements;
        sameDayExisting.createdAt = nowIso;
        saveLocalState();
        cloudPut("attempts/" + safeFirebaseKey(sameDayExisting.id), sameDayExisting);
        schedulePupilActivitySync();
      }
      return { status: "updated", attempt: sameDayExisting };
    }

    const att = {
      id: makeUniqueId("att"),
      userId: state.user?.userId || "local-user",
      userName: state.user?.name || "Pupil",
      classCode: state.user?.classCode || "BM4B1",
      questionId: qId,
      topic: q.topic || "General",
      subtopic: q.subtopic || q.topic || "Exam Practice",
      primaryCommand: q.primaryCommand || "describe",
      level: q.computedLevel || q.level || "B",
      mode,
      answer,
      marks: result.marks,
      marksAvailable: marksAvail,
      percentage: result.percentage,
      awardedPoints: result.awardedPoints,
      improvements: result.improvements,
      createdAt: nowIso
    };
    state.attempts.unshift(att);
    saveLocalState();
    cloudPut("attempts/" + safeFirebaseKey(att.id), att);
    schedulePupilActivitySync();

    fetch("/_api/mark-answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: att.userId,
        userName: att.userName,
        classCode: att.classCode,
        questionId: att.questionId,
        answer,
        mode
      })
    }).catch(() => {});
    return { status: "created", attempt: att };
  }

  function bindEvents() {
    // Login form
    const loginForm = document.getElementById("pupil-login-form");
    if (loginForm) {
      const nameIn = document.getElementById("pupil-name");
      const codeIn = document.getElementById("class-code");
      const hintEl = document.getElementById("pupil-recognition-hint");

      const updateRecognitionHint = () => {
        if (!hintEl) return;
        const matched = findExistingPupilByName(state.loginName, state.loginCode);
        if (matched) {
          hintEl.style.color = "var(--success)";
          hintEl.textContent = `✓ Returning pupil recognised: ${matched.name} (${matched.className || matched.classCode} · Code ${matched.classCode}) — no class code needed!`;
        } else if (state.loginName.trim().length >= 2) {
          hintEl.style.color = "var(--text-muted)";
          hintEl.textContent = "First time logging in? Enter your class code below once (4GBM1, 4FBM2, 4CBM3, or ABCD).";
        } else {
          hintEl.style.color = "var(--text-muted)";
          hintEl.textContent = "Already logged in before? Leave the class code box blank.";
        }
      };

      const syncInputsFromDom = () => {
        if (nameIn) state.loginName = nameIn.value;
        if (codeIn) state.loginCode = codeIn.value;
      };
      nameIn?.addEventListener("input", e => {
        state.loginName = e.target.value;
        state.loginError = "";
        updateRecognitionHint();
      });
      nameIn?.addEventListener("change", e => {
        state.loginName = e.target.value;
        state.loginError = "";
        updateRecognitionHint();
      });
      codeIn?.addEventListener("input", e => {
        state.loginCode = e.target.value;
        state.loginError = "";
        updateRecognitionHint();
      });
      codeIn?.addEventListener("change", e => {
        state.loginCode = e.target.value;
        state.loginError = "";
        updateRecognitionHint();
      });

      let loginSubmitting = false;
      loginForm.addEventListener("submit", async e => {
        e.preventDefault();
        if (loginSubmitting) return;
        loginSubmitting = true;
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        const origBtnText = submitBtn ? submitBtn.textContent : "";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Signing in…";
        }
        try {
        syncInputsFromDom();
        const name = (nameIn ? nameIn.value : state.loginName).trim();
        const code = (codeIn ? codeIn.value : state.loginCode).trim().toUpperCase();
        // Private Teacher Access directly from the installed phone app (no teacher buttons shown to pupils)
        let syncedBeforeCheck = false;
        let matchedTeacher = matchTeacherAccount(name, code);
        if (!matchedTeacher && code.length >= 3) {
          await syncFromServer();
          syncedBeforeCheck = true;
          matchedTeacher = matchTeacherAccount(name, code);
        }
        if (matchedTeacher) {
          state.user = matchedTeacher;
          state.teacherUnlocked = true;
          state.activeTab = "teacher";
          state.teacherClassFilter = "ALL";
          state.loginError = "";
          saveLocalState();
          render();
          syncFromServer();
          return;
        }
        if (name.toLowerCase() === "lee morgan") {
          state.user = {
            userId: "teacher-lee-morgan",
            name: "Lee Morgan",
            role: "teacher",
            teacher: true,
            owner: false,
            pinVerified: true,
            assignedClasses: ["4CBM", "4CBM3"],
            classCode: "TEACHER",
            className: "Teacher"
          };
          state.teacherUnlocked = true;
          state.activeTab = "teacher";
          state.teacherClassFilter = "ALL";
          state.loginError = "";
          saveLocalState();
          render();
          syncFromServer();
          return;
        }
        if (name.toLowerCase() === "craig stephenson") {
          state.user = {
            userId: "teacher-craig-stephenson",
            name: "Craig Stephenson",
            role: "teacher",
            teacher: true,
            owner: false,
            pinVerified: true,
            assignedClasses: ["ABCD"],
            classCode: "TEACHER",
            className: "Teacher"
          };
          state.teacherUnlocked = true;
          state.activeTab = "teacher";
          state.teacherClassFilter = "ALL";
          state.loginError = "";
          saveLocalState();
          render();
          syncFromServer();
          return;
        }
        if (name.toLowerCase() === "rebecca" || name.toLowerCase().startsWith("rebecca ")) {
          const customOwn = (state.classes || []).filter(c => c.createdBy === "Rebecca" || c.createdBy === name).map(c => String(c.code).toUpperCase());
          state.user = {
            userId: "teacher-rebecca",
            name: name || "Rebecca",
            role: "teacher",
            teacher: true,
            owner: false,
            pinVerified: true,
            assignedClasses: customOwn,
            classCode: "TEACHER",
            className: "Teacher"
          };
          state.teacherUnlocked = true;
          state.activeTab = "teacher";
          state.teacherClassFilter = "ALL";
          state.loginError = "";
          saveLocalState();
          render();
          syncFromServer();
          return;
        }
        const nameParts = name.split(/\s+/).filter(Boolean);
        if (nameParts.length < 2 || nameParts[0].length < 2 || nameParts[nameParts.length - 1].length < 2) {
          state.loginError = "Please enter your full First Name and Surname (e.g. Sophie Miller).";
          return render();
        }
        if (isBlockedCelebrityOrFakeName(name)) {
          state.loginError = "Please enter your real First Name and Surname — celebrity, fictional, or joke names are not allowed.";
          return render();
        }
        if (!String(window.location.hostname || "").endsWith("github.io")) {
          try {
            const res = await fetchWithTimeout("/_api/pupil-class-login", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name, code })
            }, 2500);
            if (res.ok) {
              const data = await res.json();
              state.user = data.user;
              state.rememberedPupil = data.user;
              state.loginError = "";
              hasSyncedCloudProgress = false;
              saveLocalState();
              render();
              syncFromServer();
              return;
            } else if (res.status === 400) {
              const errData = await res.json().catch(() => ({}));
              if (errData.error && !findExistingPupilByName(name, code)) {
                state.loginError = errData.error;
                return render();
              }
            }
          } catch {}
        }

        // Sync from Firebase first if pupil isn't cached locally yet (links website & phone app sign-in)
        let existingPupil = findExistingPupilByName(name, code);
        if (!existingPupil && !syncedBeforeCheck) {
          await syncFromServer();
          syncedBeforeCheck = true;
          existingPupil = findExistingPupilByName(name, code);
        }
        if (existingPupil) {
          state.user = { ...existingPupil, role: "user" };
          state.rememberedPupil = state.user;
          state.loginError = "";
        } else {
          if (code.length < 2) {
            state.loginError = "First time logging in? Please enter your Class Code once (4GBM1, 4FBM2, 4CBM3, or ABCD). Next time you will only need your name!";
            return render();
          }
          let matchedClass = findValidClassByCode(code);
          if (!matchedClass && !syncedBeforeCheck) {
            await syncFromServer();
            syncedBeforeCheck = true;
            matchedClass = findValidClassByCode(code);
          }
          if (!matchedClass) {
            state.loginError = `Class code "${code}" was not recognised. Please check your class code with your teacher (e.g. 4GBM1, 4FBM2, 4CBM3, ABCD, or your teacher's class code).`;
            return render();
          }
          const finalCode = String(matchedClass.code || code).toUpperCase();
          const finalClassName = matchedClass.name || finalCode;
          state.user = {
            userId: "pupil-" + name.toLowerCase().replace(/\s+/g, "-"),
            name,
            classCode: finalCode,
            className: finalClassName,
            role: "user"
          };
          state.rememberedPupil = state.user;
          const newPupil = { userId: state.user.userId, name, classCode: finalCode, className: finalClassName, lastActiveAt: new Date().toISOString() };
          state.pupils.push(newPupil);
          state.loginError = "";
        }
        if (state.user && state.user.role === "user") {
          await cloudPut("pupils/" + safeFirebaseKey(state.user.userId), {
            userId: state.user.userId,
            name: state.user.name,
            classCode: state.user.classCode,
            className: state.user.className || state.user.classCode,
            lastActiveAt: new Date().toISOString()
          });
        }
        hasSyncedCloudProgress = false;
        restorePupilHwDrafts();
        saveLocalState();
        render();
        syncFromServer();
        } finally {
          loginSubmitting = false;
          if (submitBtn && document.body?.contains?.(submitBtn)) {
            submitBtn.disabled = false;
            submitBtn.textContent = origBtnText || "Enter Revision Hub (Pupil)";
          }
        }
      });
    }

    document.getElementById("btn-continue-remembered")?.addEventListener("click", async () => {
      if (state.rememberedPupil) {
        state.user = { ...state.rememberedPupil, role: "user" };
        hasSyncedCloudProgress = false;
        restorePupilHwDrafts();
        saveLocalState();
        render();
        syncFromServer();
      }
    });

    document.getElementById("btn-install-phone-app")?.addEventListener("click", async () => {
      if (deferredInstallPrompt) {
        try {
          deferredInstallPrompt.prompt();
          await deferredInstallPrompt.userChoice;
          deferredInstallPrompt = null;
          return;
        } catch {}
      }
      state.showPhoneAppModal = !state.showPhoneAppModal;
      render();
    });

    document.getElementById("btn-top-install-app")?.addEventListener("click", async () => {
      if (deferredInstallPrompt) {
        try {
          deferredInstallPrompt.prompt();
          await deferredInstallPrompt.userChoice;
          deferredInstallPrompt = null;
          return;
        } catch {}
      }
      state.showTopPhoneModal = !state.showTopPhoneModal;
      render();
    });

    document.getElementById("btn-close-top-install")?.addEventListener("click", () => {
      state.showTopPhoneModal = false;
      render();
    });

    document.querySelectorAll("[data-demo-pupil]").forEach(btn => {
      btn.addEventListener("click", () => {
        const [pName, pCode] = btn.getAttribute("data-demo-pupil").split("||");
        state.loginName = pName;
        state.loginCode = pCode;
        const found = state.pupils.find(p => p.name.toLowerCase() === pName.toLowerCase());
        state.user = found ? { ...found, role: "user" } : { userId: "pupil-demo", name: pName, classCode: pCode, role: "user" };
        state.rememberedPupil = state.user;
        state.activeTab = "dashboard";
        saveLocalState();
        render();
      });
    });

    const teacherNameEl = document.getElementById("teacher-name-field");
    const teacherPinEl = document.getElementById("teacher-pin-field");
    teacherNameEl?.addEventListener("input", e => {
      state.teacherNameInput = e.target.value;
    });
    teacherNameEl?.addEventListener("change", e => {
      state.teacherNameInput = e.target.value;
    });
    teacherNameEl?.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        document.getElementById("btn-teacher-login")?.click();
      }
    });

    teacherPinEl?.addEventListener("input", e => {
      state.teacherPinInput = e.target.value;
      state.teacherPinError = "";
    });
    teacherPinEl?.addEventListener("change", e => {
      state.teacherPinInput = e.target.value;
      state.teacherPinError = "";
    });

    teacherPinEl?.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        document.getElementById("btn-teacher-login")?.click();
      }
    });

    let teacherSubmitting = false;
    document.getElementById("btn-teacher-login")?.addEventListener("click", async () => {
      if (teacherSubmitting) return;
      teacherSubmitting = true;
      const tBtn = document.getElementById("btn-teacher-login");
      const origTBtn = tBtn ? tBtn.textContent : "";
      if (tBtn) {
        tBtn.disabled = true;
        tBtn.textContent = "Unlocking…";
      }
      try {
        const liveTeacherName = (teacherNameEl ? teacherNameEl.value : state.teacherNameInput) || "";
        const liveTeacherPin = (teacherPinEl ? teacherPinEl.value : state.teacherPinInput) || "";
        state.teacherNameInput = liveTeacherName;
        state.teacherPinInput = liveTeacherPin;
        let matchedTeacher = matchTeacherAccount(liveTeacherName, liveTeacherPin);
        if (!matchedTeacher) {
          await syncFromServer();
          matchedTeacher = matchTeacherAccount(liveTeacherName, liveTeacherPin);
        }
        if (!matchedTeacher) {
          state.teacherPinError = "Incorrect Teacher Name or PIN. Please enter your Teacher Name and PIN to access the Teacher Dashboard.";
          render();
          return;
        }
        state.teacherPinError = "";
        state.showTeacherLogin = false;
        state.teacherUnlocked = true;
        state.user = matchedTeacher;
        state.teacherClassFilter = "ALL";
        state.activeTab = "teacher";
        saveLocalState();
        render();
        syncFromServer();
      } finally {
        teacherSubmitting = false;
        if (tBtn && document.body?.contains?.(tBtn)) {
          tBtn.disabled = false;
          tBtn.textContent = origTBtn || "🎓 Unlock Teacher Dashboard";
        }
      }
    });

    document.getElementById("btn-logout")?.addEventListener("click", async () => {
      const btn = document.getElementById("btn-logout");
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Saving…";
      }
      // Capture any live typed homework drafts from the DOM before signing out
      document.querySelectorAll("[data-hw-input]").forEach(box => {
        if (box.disabled) return;
        const hwId = box.getAttribute("data-hw-input");
        if (hwId && String(box.value || "").trim()) {
          setPupilHwDraft(hwId, box.value);
        }
      });
      if (state.user && state.user.role === "user") {
        if (hwDraftSyncTimer) {
          clearTimeout(hwDraftSyncTimer);
          hwDraftSyncTimer = null;
        }
        await syncPupilProgressToCloud(true).catch(() => {});
        await waitForPendingCloudSaves(2500);
      }
      state.user = null;
      state.activePopupNotifMsg = null;
      state.notifStatusNote = "";
      state.activeTab = "dashboard";
      syncHomeScreenBadge();
      syncNotifConfigToServiceWorker();
      state.showTeacherLogin = isTeacherUrl;
      state.teacherUnlocked = false;
      state.teacherPinInput = "";
      state.hwAnswers = {};
      state.hwResults = {};
      state.caseAnswers = {};
      state.caseResults = {};
      state.masteredTerms = [];
      state.reviseTerms = [];
      state.assignmentChecklist = {};
      state.progressUpdatedAt = 0;
      hasSyncedCloudProgress = false;
      saveLocalState();
      render();
    });

    // Main Tabs
    document.querySelectorAll("[data-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        stopSpeaking();
        state.activeTab = btn.getAttribute("data-tab");
        render();
        if (!isVideoActiveOnPage() && Date.now() - lastSyncTimestamp > 5000) {
          syncFromServer();
        }
      });
    });

    // Course card quick-launch
    document.querySelectorAll("[data-card-lessons]").forEach(btn => {
      btn.addEventListener("click", () => {
        const topic = btn.getAttribute("data-card-lessons");
        state.lessonTopic = topic;
        state.lessonTitle = DATA.courseAreas[topic]?.[0] || "";
        state.activeTab = "lessons";
        render();
        document.getElementById("hub-workspace")?.scrollIntoView({ behavior: "smooth" });
      });
    });

    document.querySelectorAll("[data-drill-topic]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.drillTopic = btn.getAttribute("data-drill-topic");
        state.drillIndex = 0;
        state.drillAnswer = "";
        state.drillResult = null;
        state.activeTab = "drills";
        render();
        document.getElementById("hub-workspace")?.scrollIntoView({ behavior: "smooth" });
      });
    });

    document.querySelectorAll("[data-open-lesson]").forEach(btn => {
      btn.addEventListener("click", () => {
        const [topic, sub] = btn.getAttribute("data-open-lesson").split("||");
        state.lessonTopic = topic;
        state.lessonTitle = sub;
        state.activeTab = "lessons";
        render();
        document.getElementById("hub-workspace")?.scrollIntoView({ behavior: "smooth" });
      });
    });

    document.querySelectorAll("[data-goto-drill]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.drillCategory = btn.getAttribute("data-goto-drill");
        state.drillIndex = 0;
        state.drillAnswer = "";
        state.drillResult = null;
        state.drillShowHint = false;
        state.drillShowSolution = false;
        state.drillEmptyError = "";
        state.activeTab = "drills";
        render();
        setTimeout(() => {
          document.getElementById("drill-question-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 40);
      });
    });

    // READ ALOUD, DICTATION, ACCESSIBILITY, TIMED MINI-EXAM & WEAKEST-5 QUIZ EVENTS
    document.querySelectorAll("[data-read-text]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation?.();
        speakText(btn.getAttribute("data-read-text") || "", btn);
      });
    });

    const findRelatedTextarea = el => {
      const startNode = el.closest?.(".answer-tools-row") || el.closest?.(".answer-scaffold-box") || el.closest?.(".live-banned-alert") || el;
      let sib = startNode?.nextElementSibling;
      while (sib) {
        if (String(sib.tagName || "").toUpperCase() === "TEXTAREA") return sib;
        if (sib.classList?.contains("answer-tools-row")) break;
        const inner = sib.querySelector?.("textarea");
        if (inner) return inner;
        sib = sib.nextElementSibling;
      }
      const parent = startNode?.parentElement;
      return parent?.querySelector?.("textarea") || null;
    };

    const findRelatedSibling = (el, selector) => {
      const row = el.closest?.(".answer-tools-row") || el;
      let sib = row?.nextElementSibling;
      while (sib) {
        if (sib.matches?.(selector)) return sib;
        if (String(sib.tagName || "").toUpperCase() === "TEXTAREA" || sib.classList?.contains("answer-tools-row")) break;
        sib = sib.nextElementSibling;
      }
      return null;
    };

    const renderLiveBannedForBox = (ta, alertEl) => {
      if (!ta || !alertEl) return;
      const hits = detectSqaBannedWords(ta.value);
      if (!hits.length) {
        alertEl.hidden = true;
        alertEl.innerHTML = "";
        return;
      }
      alertEl.hidden = false;
      alertEl.innerHTML = `<strong>⚠️ SQA Word Upgrade Tip:</strong> ${hits.map(h => `<span class="live-banned-chip">Avoid &ldquo;${escapeHtml(h.word)}&rdquo; → try ${escapeHtml(h.tip)}</span>`).join(" ")}`;
    };

    document.querySelectorAll("[data-live-banned-alert]").forEach(alertEl => {
      const ta = findRelatedTextarea(alertEl);
      if (!ta) return;
      renderLiveBannedForBox(ta, alertEl);
      ta.addEventListener("input", () => renderLiveBannedForBox(ta, alertEl));
    });

    document.querySelectorAll("[data-toggle-scaffold]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation?.();
        const box = findRelatedSibling(btn, "[data-scaffold-box]");
        if (!box) return;
        const willShow = box.hidden;
        box.hidden = !willShow;
        btn.setAttribute("aria-expanded", String(willShow));
      });
    });

    document.querySelectorAll("[data-insert-starter]").forEach(chip => {
      chip.addEventListener("click", e => {
        e.stopPropagation?.();
        const phrase = chip.getAttribute("data-insert-starter") || "";
        const ta = findRelatedTextarea(chip);
        if (!ta || ta.disabled || !phrase) return;
        const cur = ta.value || "";
        const start = typeof ta.selectionStart === "number" ? ta.selectionStart : cur.length;
        const end = typeof ta.selectionEnd === "number" ? ta.selectionEnd : cur.length;
        const prefix = cur.slice(0, start);
        const suffix = cur.slice(end);
        const needSpace = prefix.length > 0 && !/[\s\n]$/.test(prefix);
        const inserted = (needSpace ? "\n" : "") + phrase;
        ta.value = prefix + inserted + suffix;
        const newPos = prefix.length + inserted.length;
        ta.focus();
        try { ta.setSelectionRange(newPos, newPos); } catch {}
        try { ta.dispatchEvent(new Event("input", { bubbles: true })); } catch {}
      });
    });

    document.querySelectorAll("[data-dictate-answer]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation?.();
        const ta = findRelatedTextarea(btn);
        if (ta) toggleDictation(ta, btn);
      });
    });

    document.querySelectorAll("[data-read-my-answer]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation?.();
        const ta = findRelatedTextarea(btn);
        const val = String(ta?.value || "").trim();
        if (!val) {
          const orig = btn.textContent;
          btn.textContent = "✏️ Type an answer first";
          setTimeout(() => { btn.textContent = orig; }, 1800);
          return;
        }
        speakText("Your answer: " + val, btn);
      });
    });

    document.getElementById("btn-toggle-a11y")?.addEventListener("click", () => {
      state.showA11yBar = !state.showA11yBar;
      render();
    });

    document.querySelectorAll("[data-hub-size]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.hubTextSize = btn.getAttribute("data-hub-size") || "md";
        saveLocalState();
        render();
      });
    });

    document.getElementById("btn-hub-cream")?.addEventListener("click", () => {
      const isCream = (state.hubTint || (state.hubCreamMode ? "cream" : "none")) === "cream";
      state.hubTint = isCream ? "none" : "cream";
      state.hubCreamMode = !isCream;
      saveLocalState();
      render();
    });

    document.querySelectorAll("[data-toggle-dark]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.hubDarkMode = !state.hubDarkMode;
        saveLocalState();
        syncDyslexiaBodyBg();
        render();
      });
    });

    document.querySelectorAll("[data-open-revlab]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.revLabSubTab = btn.getAttribute("data-open-revlab") || "finance";
        state.activeTab = "revlab";
        render();
      });
    });

    if (window.RevisionLab && typeof window.RevisionLab.bindRevisionLabEvents === "function") {
      window.RevisionLab.bindRevisionLabEvents({ state, DATA, saveLocalState, render, touchDailyStreak });
    }

    document.querySelectorAll("[data-hub-tint]").forEach(btn => {
      btn.addEventListener("click", () => {
        const tint = btn.getAttribute("data-hub-tint") || "none";
        state.hubDarkMode = false;
        state.hubTint = tint;
        state.hubCreamMode = tint === "cream";
        saveLocalState();
        render();
      });
    });

    document.getElementById("btn-dyslexia-font-toggle")?.addEventListener("click", () => {
      state.hubDyslexiaFont = !state.hubDyslexiaFont;
      saveLocalState();
      render();
    });

    document.querySelectorAll("[data-hub-spacing]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.hubSpacing = btn.getAttribute("data-hub-spacing") || "normal";
        saveLocalState();
        render();
      });
    });

    document.getElementById("btn-reading-ruler-toggle")?.addEventListener("click", () => {
      state.hubReadingRuler = !state.hubReadingRuler;
      syncReadingRuler();
      saveLocalState();
      render();
    });

    document.getElementById("btn-dyslexia-preset")?.addEventListener("click", () => {
      state.hubDarkMode = false;
      state.hubTint = "cream";
      state.hubCreamMode = true;
      state.hubDyslexiaFont = true;
      state.hubSpacing = "relaxed";
      state.hubTextSize = "lg";
      saveLocalState();
      render();
    });

    document.getElementById("btn-dash-dyslexia-toggle")?.addEventListener("click", () => {
      const curTint = state.hubTint || (state.hubCreamMode ? "cream" : "none");
      const isOn = curTint !== "none" || Boolean(state.hubDyslexiaFont) || state.hubSpacing !== "normal" || Boolean(state.hubReadingRuler);
      state.hubDarkMode = false;
      if (isOn) {
        state.hubTint = "none";
        state.hubCreamMode = false;
        state.hubDyslexiaFont = false;
        state.hubSpacing = "normal";
        state.hubTextSize = "md";
        state.hubReadingRuler = false;
        syncReadingRuler();
      } else {
        state.hubTint = "cream";
        state.hubCreamMode = true;
        state.hubDyslexiaFont = true;
        state.hubSpacing = "relaxed";
        state.hubTextSize = "lg";
      }
      saveLocalState();
      render();
    });

    const applyLiveCustomTint = (hexVal, finalize) => {
      if (!hexVal) return;
      state.hubDarkMode = false;
      state.hubCustomTint = hexVal;
      state.hubTint = "custom";
      state.hubCreamMode = false;
      saveLocalState();
      if (finalize) {
        render();
      } else {
        const vars = getDyslexiaThemeVars();
        const shell = document.querySelector(".app-shell");
        if (vars && shell) {
          shell.classList.remove("hub-dark");
          shell.classList.add("hub-tinted");
          shell.style.setProperty("--dys-bg", vars.bg);
          shell.style.setProperty("--dys-surface", vars.surface);
          shell.style.setProperty("--dys-border", vars.border);
          shell.style.setProperty("--dys-text", vars.text);
        }
        syncDyslexiaBodyBg();
      }
    };

    ["input-custom-tint", "input-dash-custom-tint"].forEach(id => {
      const el = document.getElementById(id);
      el?.addEventListener("input", e => applyLiveCustomTint(e.target.value, false));
      el?.addEventListener("change", e => applyLiveCustomTint(e.target.value, true));
    });

    document.querySelectorAll("[data-tint-strength]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.hubDarkMode = false;
        state.hubTintStrength = btn.getAttribute("data-tint-strength") || "medium";
        if (state.hubTint === "none") {
          state.hubTint = "cream";
          state.hubCreamMode = true;
        }
        saveLocalState();
        render();
      });
    });

    document.querySelectorAll("[data-text-ink]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.hubDarkMode = false;
        state.hubTextInk = btn.getAttribute("data-text-ink") || "charcoal";
        if (state.hubTint === "none") {
          state.hubTint = "cream";
          state.hubCreamMode = true;
        }
        saveLocalState();
        render();
      });
    });

    document.getElementById("btn-dyslexia-reset")?.addEventListener("click", () => {
      state.hubDarkMode = false;
      state.hubTint = "none";
      state.hubCreamMode = false;
      state.hubTintStrength = "medium";
      state.hubTextInk = "charcoal";
      state.hubDyslexiaFont = false;
      state.hubSpacing = "normal";
      state.hubTextSize = "md";
      state.hubReadingRuler = false;
      state.readSpeed = 0.96;
      syncReadingRuler();
      syncDyslexiaBodyBg();
      saveLocalState();
      render();
    });

    document.querySelectorAll("[data-read-speed]").forEach(btn => {
      btn.addEventListener("click", () => {
        const spd = parseFloat(btn.getAttribute("data-read-speed") || "0.96");
        state.readSpeed = Number.isFinite(spd) ? spd : 0.96;
        saveLocalState();
        render();
      });
    });

    document.getElementById("btn-launch-mini-exam")?.addEventListener("click", startMiniExam);
    document.getElementById("btn-start-mini-exam")?.addEventListener("click", startMiniExam);
    document.querySelectorAll("[data-start-mini-exam]").forEach(btn => btn.addEventListener("click", startMiniExam));
    document.getElementById("btn-launch-weakest-quiz")?.addEventListener("click", startWeakestQuiz);
    document.getElementById("btn-new-weakest-quiz")?.addEventListener("click", startWeakestQuiz);
    document.querySelectorAll("[data-new-weakest-quiz]").forEach(btn => btn.addEventListener("click", startWeakestQuiz));

    // GRADE BOOSTER & MULTIPLE CHOICE QUIZZER EVENTS
    document.querySelectorAll("[data-booster-subtab]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.boosterSubTab = btn.getAttribute("data-booster-subtab") || "banned";
        render();
      });
    });

    document.querySelectorAll("[data-flip-trap]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-flip-trap");
        if (!id) return;
        state.boosterFlippedCards = state.boosterFlippedCards || {};
        state.boosterFlippedCards[id] = !state.boosterFlippedCards[id];
        render();
      });
    });

    document.getElementById("btn-booster-flip-all")?.addEventListener("click", () => {
      const BDATA = window.BOOSTER_QUIZ_DATA || {};
      const subTab = state.boosterSubTab || "banned";
      const list = subTab === "banned"
        ? (BDATA.bannedWords || [])
        : ((BDATA.topicTraps && BDATA.topicTraps[subTab]) || []);
      state.boosterFlippedCards = state.boosterFlippedCards || {};
      const allFlipped = list.length > 0 && list.every(c => state.boosterFlippedCards[c.id]);
      list.forEach(c => { state.boosterFlippedCards[c.id] = !allFlipped; });
      render();
    });

    document.querySelectorAll("[data-toggle-rule]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-toggle-rule");
        if (!id) return;
        state.boosterOpenRules = state.boosterOpenRules || {};
        state.boosterOpenRules[id] = !state.boosterOpenRules[id];
        render();
      });
    });

    document.getElementById("btn-booster-toggle-rules")?.addEventListener("click", () => {
      const rules = (window.BOOSTER_QUIZ_DATA && window.BOOSTER_QUIZ_DATA.commandRules) || [];
      state.boosterOpenRules = state.boosterOpenRules || {};
      const allOpen = rules.length > 0 && rules.every(r => state.boosterOpenRules[r.id]);
      rules.forEach(r => { state.boosterOpenRules[r.id] = !allOpen; });
      render();
    });

    document.querySelectorAll("[data-fix-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-fix-id");
        const opt = parseInt(btn.getAttribute("data-fix-opt"), 10);
        if (!id || Number.isNaN(opt)) return;
        state.boosterFixAnswers = state.boosterFixAnswers || {};
        if (state.boosterFixAnswers[id] !== undefined) return;
        state.boosterFixAnswers[id] = opt;
        render();
      });
    });

    document.getElementById("btn-reset-fix-trap")?.addEventListener("click", () => {
      state.boosterFixAnswers = {};
      render();
    });

    document.querySelectorAll("[data-launch-topic-quiz]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.quizzerTopic = btn.getAttribute("data-launch-topic-quiz") || "ALL";
        state.quizzerLength = 10;
        startQuizzer();
      });
    });

    document.getElementById("quizzer-topic-select")?.addEventListener("change", e => {
      state.quizzerTopic = e.target.value || "ALL";
    });

    document.getElementById("quizzer-length-select")?.addEventListener("change", e => {
      state.quizzerLength = parseInt(e.target.value, 10) || 10;
    });

    document.getElementById("btn-toggle-quizzer-timer")?.addEventListener("click", () => {
      state.quizzerTimedMode = !state.quizzerTimedMode;
      if (!state.quizzerTimedMode) stopQuizzerTimer();
      render();
    });

    document.getElementById("btn-start-quizzer")?.addEventListener("click", () => {
      const tSel = document.getElementById("quizzer-topic-select");
      const lSel = document.getElementById("quizzer-length-select");
      if (tSel) state.quizzerTopic = tSel.value || "ALL";
      if (lSel) state.quizzerLength = parseInt(lSel.value, 10) || 10;
      startQuizzer();
    });

    document.querySelectorAll("[data-quick-quiz-topic]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.quizzerTopic = btn.getAttribute("data-quick-quiz-topic") || "ALL";
        state.quizzerLength = parseInt(btn.getAttribute("data-quick-quiz-len"), 10) || 10;
        startQuizzer();
      });
    });

    document.querySelectorAll("[data-quizzer-opt]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (state.quizzerSelected !== null || state.quizzerDone) return;
        const optIdx = parseInt(btn.getAttribute("data-quizzer-opt"), 10);
        const curQ = state.quizzerQuestions[state.quizzerIndex];
        if (!curQ || Number.isNaN(optIdx)) return;
        state.quizzerSelected = optIdx;
        const isCorrect = optIdx === curQ.correct;
        if (isCorrect) {
          state.quizzerScore += 1;
          state.quizzerStreak += 1;
          if (state.quizzerStreak > state.quizzerBestStreak) state.quizzerBestStreak = state.quizzerStreak;
        } else {
          state.quizzerStreak = 0;
        }
        state.quizzerHistory.push({ item: curQ, chosen: optIdx, isCorrect });
        render();
      });
    });

    document.getElementById("btn-quizzer-next")?.addEventListener("click", () => {
      if (state.quizzerIndex + 1 < state.quizzerQuestions.length) {
        state.quizzerIndex += 1;
        state.quizzerSelected = null;
      } else {
        state.quizzerDone = true;
        recordQuizzerCompletion();
      }
      render();
    });

    document.getElementById("btn-quizzer-change-topic")?.addEventListener("click", () => {
      stopQuizzerTimer();
      state.quizzerQuestions = [];
      state.quizzerSelected = null;
      state.quizzerDone = false;
      render();
    });

    document.getElementById("btn-quizzer-play-again")?.addEventListener("click", () => {
      startQuizzer();
    });

    document.getElementById("btn-quizzer-retry-missed")?.addEventListener("click", () => {
      const missedItems = (state.quizzerHistory || []).filter(h => !h.isCorrect).map(h => h.item);
      if (missedItems.length) startQuizzer(missedItems);
    });

    document.querySelectorAll("[data-exam-input]").forEach(box => {
      box.addEventListener("input", e => {
        state.examAnswers[box.getAttribute("data-exam-input")] = e.target.value;
      });
    });

    document.getElementById("btn-submit-mini-exam")?.addEventListener("click", () => {
      if (state.examResults) return;
      if (state.examTimerId) clearInterval(state.examTimerId);
      state.examRunning = false;
      let earned = 0, total = 0;
      const items = state.examQuestions.map(q => {
        const ans = state.examAnswers[q.id] || "";
        const res = markSqaClient(q, ans);
        earned += res.marks;
        total += res.maxMarks;
        if (ans.trim()) recordAttempt(q, ans, res, "exam");
        return res;
      });
      const pct = total ? Math.round((earned / total) * 100) : 0;
      const grade = pct >= 70 ? "Grade A" : pct >= 60 ? "Grade B" : pct >= 50 ? "Grade C" : pct >= 40 ? "Grade D" : "No Award (Keep Practising!)";
      state.examResults = { earned, total, pct, grade, items };
      render();
    });

    document.getElementById("btn-print-teacher-report")?.addEventListener("click", () => {
      window.print();
    });

    // CLASS TRACKING IMPORT / EDIT / EXPORT EVENTS
    document.getElementById("tracking-class-filter")?.addEventListener("change", e => {
      state.trackingClassFilter = e.target.value;
      render();
    });

    let trackSyncTimers = {};
    document.querySelectorAll("[data-track-key]").forEach(inp => {
      inp.addEventListener("input", e => {
        const key = inp.getAttribute("data-track-key");
        const field = inp.getAttribute("data-track-field");
        state.trackingRecords = state.trackingRecords || {};
        if (!state.trackingRecords[key]) {
          const p = (state.pupils || []).find(x => (x.name || "").trim().toLowerCase() === key);
          state.trackingRecords[key] = { name: p?.name || key, className: p?.className || p?.classCode || "" };
        }
        state.trackingRecords[key][field] = e.target.value;
        saveLocalState();
        clearTimeout(trackSyncTimers[key]);
        trackSyncTimers[key] = setTimeout(() => {
          cloudPut("trackingRecords/" + safeFirebaseKey(key), state.trackingRecords[key]);
        }, 500);
        const st = document.getElementById("tracking-save-status");
        if (st) st.textContent = "✓ Saved & synced";
      });
    });

    document.getElementById("btn-add-tracking-row")?.addEventListener("click", () => {
      const name = prompt("Enter pupil full name:");
      if (!name || !name.trim()) return;
      const cls = prompt("Enter class (e.g. 4GBM, 4FBM, 4CBM, 4E):", state.trackingClassFilter !== "All" ? state.trackingClassFilter : "4GBM") || "";
      const key = name.trim().toLowerCase();
      state.trackingRecords = state.trackingRecords || {};
      state.trackingRecords[key] = { ...(state.trackingRecords[key] || {}), name: name.trim(), className: cls.trim() };
      cloudPut("trackingRecords/" + safeFirebaseKey(key), state.trackingRecords[key]);
      saveLocalState();
      render();
    });

    document.getElementById("tracking-csv-file")?.addEventListener("change", e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        const text = String(ev.target?.result || "");
        const lines = text.split(/\r?\n/).filter(l => l.trim());
        if (lines.length < 2) { alert("CSV file appears empty."); return; }
        const parseCsvLine = line => {
          const res = []; let cur = ""; let inQ = false;
          for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '"') { inQ = !inQ; }
            else if (ch === ',' && !inQ) { res.push(cur.trim()); cur = ""; }
            else cur += ch;
          }
          res.push(cur.trim());
          return res;
        };
        const headers = parseCsvLine(lines[0]).map(h => h.toLowerCase());
        const findCol = keys => headers.findIndex(h => keys.some(k => h.includes(k)));
        const iName = Math.max(0, findCol(["name", "pupil", "student"]));
        const iClass = findCol(["class", "reg", "group"]);
        const iTarget = findCol(["target", "tg"]);
        const iWork = findCol(["work", "current", "grade", "wg"]);
        const iPrelim = findCol(["prelim", "exam", "test", "score"]);
        const iAssign = findCol(["assign", "coursework"]);
        const iEffort = findCol(["effort", "behav", "att"]);
        const iNotes = findCol(["note", "comment", "next", "interven"]);

        state.trackingRecords = state.trackingRecords || {};
        let count = 0;
        for (let i = 1; i < lines.length; i++) {
          const cols = parseCsvLine(lines[i]);
          const name = (cols[iName] || "").trim();
          if (!name) continue;
          const key = name.toLowerCase();
          const prev = state.trackingRecords[key] || {};
          state.trackingRecords[key] = {
            ...prev,
            name,
            className: iClass >= 0 ? (cols[iClass] || prev.className || "") : (prev.className || ""),
            target: iTarget >= 0 ? (cols[iTarget] || prev.target || "") : (prev.target || ""),
            working: iWork >= 0 ? (cols[iWork] || prev.working || "") : (prev.working || ""),
            prelim: iPrelim >= 0 ? (cols[iPrelim] || prev.prelim || "") : (prev.prelim || ""),
            assignment: iAssign >= 0 ? (cols[iAssign] || prev.assignment || "") : (prev.assignment || ""),
            effort: iEffort >= 0 ? (cols[iEffort] || prev.effort || "") : (prev.effort || ""),
            notes: iNotes >= 0 ? (cols[iNotes] || prev.notes || "") : (prev.notes || "")
          };
          cloudPut("trackingRecords/" + safeFirebaseKey(key), state.trackingRecords[key]);
          count++;
        }
        saveLocalState();
        alert(`Imported tracking data for ${count} pupils!`);
        render();
      };
      reader.readAsText(file);
    });

    document.getElementById("btn-export-tracking-csv")?.addEventListener("click", () => {
      const esc = v => '"' + String(v || "").replace(/"/g, '""') + '"';
      const rows = [["Pupil Name", "Class", "Target Grade", "Working Grade", "Prelim %", "Assignment /30", "Effort", "Teacher Notes"]];
      const seen = new Set();
      for (const p of (state.pupils || [])) {
        const key = (p.name || "").trim().toLowerCase();
        seen.add(key);
        const rec = (state.trackingRecords || {})[key] || {};
        rows.push([rec.name || p.name, rec.className || p.className || p.classCode || "", rec.target || "", rec.working || "", rec.prelim || "", rec.assignment || "", rec.effort || "", rec.notes || ""]);
      }
      for (const [key, rec] of Object.entries(state.trackingRecords || {})) {
        if (seen.has(key)) continue;
        rows.push([rec.name || key, rec.className || "", rec.target || "", rec.working || "", rec.prelim || "", rec.assignment || "", rec.effort || "", rec.notes || ""]);
      }
      const csv = rows.map(r => r.map(esc).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "N5_Business_Class_Tracking.csv";
      a.click();
      URL.revokeObjectURL(url);
    });

    // Prevent copy/paste cheating into pupil answer boxes
    document.querySelectorAll("#drill-answer-box, #prac-answer-box, [data-case-input], [data-hw-input], [data-exam-input]").forEach(box => {
      box.addEventListener("paste", e => {
        e.preventDefault();
        alert("✏️ Please type your answer in your own words — pasting is disabled so you remember it for the SQA exam!");
      });
    });

    // DRILLS TAB EVENTS
    document.querySelectorAll("[data-drill-cat]").forEach(el => {
      el.addEventListener("click", () => {
        state.drillCategory = el.getAttribute("data-drill-cat");
        state.drillIndex = 0;
        state.drillAnswer = "";
        state.drillResult = null;
        state.drillShowHint = false;
        state.drillShowSolution = false;
        state.drillEmptyError = "";
        render();
        if (window.innerWidth <= 920) {
          setTimeout(() => {
            document.getElementById("drill-question-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 40);
        }
      });
    });

    document.getElementById("drill-topic-select")?.addEventListener("change", e => {
      state.drillTopic = e.target.value;
      state.drillIndex = 0;
      state.drillAnswer = "";
      state.drillResult = null;
      state.drillShowSolution = false;
      state.drillEmptyError = "";
      render();
    });

    document.getElementById("drill-level-select")?.addEventListener("change", e => {
      state.drillLevel = e.target.value;
      state.drillIndex = 0;
      state.drillAnswer = "";
      state.drillResult = null;
      state.drillShowSolution = false;
      state.drillEmptyError = "";
      render();
    });

    document.getElementById("btn-reset-drill-filters")?.addEventListener("click", () => {
      state.drillTopic = "All topics";
      state.drillLevel = "All levels";
      state.drillIndex = 0;
      state.drillAnswer = "";
      state.drillResult = null;
      state.drillShowSolution = false;
      state.drillEmptyError = "";
      render();
    });

    document.getElementById("btn-toggle-drill-blueprint")?.addEventListener("click", () => {
      state.drillShowBlueprint = !state.drillShowBlueprint;
      render();
    });

    document.getElementById("btn-toggle-drill-video")?.addEventListener("click", () => {
      state.drillShowVideo = !state.drillShowVideo;
      render();
    });

    document.getElementById("drill-question-jump")?.addEventListener("change", e => {
      state.drillIndex = Number(e.target.value) || 0;
      state.drillAnswer = "";
      state.drillResult = null;
      state.drillShowHint = false;
      state.drillShowSolution = false;
      state.drillEmptyError = "";
      render();
    });

    const drillBox = document.getElementById("drill-answer-box");
    if (drillBox) {
      drillBox.addEventListener("input", e => {
        state.drillAnswer = e.target.value;
        if (state.drillEmptyError && state.drillAnswer.trim()) {
          state.drillEmptyError = "";
        }
      });
    }

    document.getElementById("btn-mark-drill")?.addEventListener("click", () => {
      const questions = getDrillQuestions();
      const q = questions[Math.min(state.drillIndex, questions.length - 1)];
      if (!q) return;
      if (!state.drillAnswer.trim()) {
        state.drillEmptyError = "✏️ Please type your answer in the box above before clicking Mark — or tap '👁 SQA Model Answer' to view the official solution!";
        render();
        document.getElementById("drill-answer-box")?.focus();
        return;
      }
      state.drillEmptyError = "";
      const res = markSqaClient(q, state.drillAnswer);
      const recRes = recordAttempt(q, state.drillAnswer, res, "drill");
      if (recRes?.status === "duplicate") {
        res.attemptStatusNote = "✓ Already recorded for this answer — edit your answer or move to the next question.";
      } else if (recRes?.status === "updated") {
        res.attemptStatusNote = "✓ Updated your saved attempt for this question today.";
      }
      state.drillResult = res;
      render();
    });

    document.getElementById("btn-drill-hint")?.addEventListener("click", () => {
      state.drillShowHint = !state.drillShowHint;
      render();
    });

    document.getElementById("btn-drill-solution")?.addEventListener("click", () => {
      state.drillShowSolution = !state.drillShowSolution;
      render();
    });

    const goPrevDrill = () => {
      const questions = getDrillQuestions();
      state.drillIndex = questions.length ? (state.drillIndex - 1 + questions.length) % questions.length : 0;
      state.drillAnswer = "";
      state.drillResult = null;
      state.drillShowHint = false;
      state.drillShowSolution = false;
      state.drillEmptyError = "";
      render();
    };

    const goNextDrill = () => {
      const questions = getDrillQuestions();
      state.drillIndex = questions.length ? (state.drillIndex + 1) % questions.length : 0;
      state.drillAnswer = "";
      state.drillResult = null;
      state.drillShowHint = false;
      state.drillShowSolution = false;
      state.drillEmptyError = "";
      render();
    };

    document.getElementById("btn-prev-drill")?.addEventListener("click", goPrevDrill);
    document.getElementById("btn-top-prev-drill")?.addEventListener("click", goPrevDrill);
    document.getElementById("btn-next-drill")?.addEventListener("click", goNextDrill);
    document.getElementById("btn-top-next-drill")?.addEventListener("click", goNextDrill);

    // LESSONS TAB EVENTS
    document.querySelectorAll("[data-select-lesson-topic]").forEach(btn => {
      btn.addEventListener("click", () => {
        const t = btn.getAttribute("data-select-lesson-topic");
        state.lessonTopic = t;
        state.lessonTitle = DATA.courseAreas[t]?.[0] || "";
        state.flashcardIdx = 0;
        state.flashcardFlipped = false;
        render();
      });
    });

    document.querySelectorAll("[data-select-lesson-title]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.lessonTitle = btn.getAttribute("data-select-lesson-title");
        state.flashcardIdx = 0;
        state.flashcardFlipped = false;
        render();
      });
    });

    const updateLessonFlashcardInPlace = () => {
      const topicLessons = DATA.lessons.filter(l => l.topic === state.lessonTopic);
      const activeLesson = topicLessons.find(l => l.title === state.lessonTitle) || topicLessons[0];
      const defs = activeLesson?.definitions || [];
      if (!defs.length) return;
      const safeIdx = state.flashcardIdx % defs.length;
      const card = defs[safeIdx];
      const headingEl = document.getElementById("lesson-fc-heading");
      const badgeEl = document.getElementById("lesson-fc-revise-badge");
      const kickerEl = document.getElementById("lesson-fc-kicker");
      const textEl = document.getElementById("lesson-fc-text");
      const readBtn = document.getElementById("btn-lesson-fc-read");
      if (headingEl) headingEl.textContent = `Interactive Key-Term Flashcards (${safeIdx + 1} of ${defs.length})`;
      if (badgeEl) badgeEl.textContent = `${state.reviseTerms.length} flagged for revision`;
      if (kickerEl) kickerEl.textContent = state.flashcardFlipped ? "SQA DEFINITION (CLICK CARD TO FLIP)" : "KEY TERM (CLICK CARD TO REVEAL DEFINITION)";
      if (textEl) textEl.textContent = state.flashcardFlipped ? card.definition : card.term;
      if (readBtn) readBtn.setAttribute("data-read-text", state.flashcardFlipped ? `${card.term}. ${card.definition}` : card.term);
    };

    document.getElementById("flashcard-flip-box")?.addEventListener("click", e => {
      if (e.target.closest("button")) return;
      state.flashcardFlipped = !state.flashcardFlipped;
      updateLessonFlashcardInPlace();
    });

    document.getElementById("btn-card-need-revise")?.addEventListener("click", () => {
      const topicLessons = DATA.lessons.filter(l => l.topic === state.lessonTopic);
      const activeLesson = topicLessons.find(l => l.title === state.lessonTitle) || topicLessons[0];
      const term = activeLesson?.definitions?.[state.flashcardIdx % activeLesson.definitions.length]?.term;
      if (term && !state.reviseTerms.includes(term)) {
        state.reviseTerms.push(term);
      }
      touchDailyStreak();
      state.progressUpdatedAt = Date.now();
      state.flashcardIdx++;
      state.flashcardFlipped = false;
      saveLocalState();
      syncPupilProgressToCloud();
      updateLessonFlashcardInPlace();
    });

    document.getElementById("btn-card-know-this")?.addEventListener("click", () => {
      const topicLessons = DATA.lessons.filter(l => l.topic === state.lessonTopic);
      const activeLesson = topicLessons.find(l => l.title === state.lessonTitle) || topicLessons[0];
      const term = activeLesson?.definitions?.[state.flashcardIdx % activeLesson.definitions.length]?.term;
      if (term) {
        state.reviseTerms = state.reviseTerms.filter(t => t !== term);
        state.masteredTerms = Array.from(new Set([...(state.masteredTerms || []), term]));
      }
      touchDailyStreak();
      state.progressUpdatedAt = Date.now();
      state.flashcardIdx++;
      state.flashcardFlipped = false;
      saveLocalState();
      syncPupilProgressToCloud();
      updateLessonFlashcardInPlace();
    });

    document.querySelectorAll("[data-lesson-task-input]").forEach(box => {
      box.addEventListener("input", e => {
        state.lessonTaskAnswers[box.getAttribute("data-lesson-task-input")] = e.target.value;
      });
    });

    document.querySelectorAll("[data-check-lesson-task]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-check-lesson-task");
        state.lessonTaskRevealed[key] = !state.lessonTaskRevealed[key];
        render();
      });
    });

    document.getElementById("btn-save-custom-video")?.addEventListener("click", async e => {
      const lessonTitle = e.currentTarget.getAttribute("data-lesson-title");
      const rawUrl = document.getElementById("custom-video-input")?.value || "";
      const vid = extractYouTubeId(rawUrl);
      if (!vid) {
        alert("Please paste a valid YouTube URL or 11-character YouTube Video ID.");
        return;
      }
      const entry = {
        lessonTitle,
        videoId: vid,
        title: `Custom Teacher Video — ${lessonTitle}`,
        updatedBy: getCurrentTeacherDisplayName(),
        updatedAt: Date.now()
      };
      state.customVideos[lessonTitle] = entry;
      saveLocalState();
      cloudPut("customVideos/" + safeFirebaseKey(lessonTitle), entry);
      render();
    });

    // PRACTICE TAB EVENTS
    document.getElementById("prac-topic-select")?.addEventListener("change", e => {
      state.practiceTopic = e.target.value;
      state.practiceSubtopic = "All subtopics";
      state.practiceYear = "All years";
      state.practiceIdx = 0;
      state.practiceAnswer = "";
      state.practiceResult = null;
      state.practiceEmptyError = "";
      render();
    });

    document.getElementById("prac-subtopic-select")?.addEventListener("change", e => {
      state.practiceSubtopic = e.target.value;
      state.practiceIdx = 0;
      state.practiceAnswer = "";
      state.practiceResult = null;
      state.practiceEmptyError = "";
      render();
    });

    document.getElementById("prac-year-select")?.addEventListener("change", e => {
      state.practiceYear = e.target.value;
      state.practiceIdx = 0;
      state.practiceAnswer = "";
      state.practiceResult = null;
      state.practiceEmptyError = "";
      render();
    });

    document.getElementById("prac-level-select")?.addEventListener("change", e => {
      state.practiceLevel = e.target.value;
      state.practiceIdx = 0;
      state.practiceAnswer = "";
      state.practiceResult = null;
      state.practiceEmptyError = "";
      render();
    });

    document.getElementById("prac-answer-box")?.addEventListener("input", e => {
      state.practiceAnswer = e.target.value;
      if (state.practiceEmptyError && state.practiceAnswer.trim()) {
        state.practiceEmptyError = "";
      }
    });

    document.getElementById("btn-mark-prac")?.addEventListener("click", () => {
      const questions = getPracticeQuestions();
      const q = questions[Math.min(state.practiceIdx, questions.length - 1)];
      if (!q) return;
      if (!state.practiceAnswer.trim()) {
        state.practiceEmptyError = "✏️ Please type your answer in the box above before clicking Submit Answer!";
        render();
        document.getElementById("prac-answer-box")?.focus();
        return;
      }
      state.practiceEmptyError = "";
      const res = markSqaClient(q, state.practiceAnswer);
      const recRes = recordAttempt(q, state.practiceAnswer, res, "practice");
      if (recRes?.status === "duplicate") {
        res.attemptStatusNote = "✓ Already recorded for this answer — edit your answer or move to the next question.";
      } else if (recRes?.status === "updated") {
        res.attemptStatusNote = "✓ Updated your saved attempt for this question today.";
      }
      state.practiceResult = res;
      render();
    });

    document.getElementById("btn-prac-hint")?.addEventListener("click", () => {
      state.practiceHint = !state.practiceHint;
      render();
    });

    document.getElementById("btn-prac-catchup")?.addEventListener("click", () => {
      state.practiceCatchup = !state.practiceCatchup;
      render();
    });

    document.getElementById("btn-prev-prac")?.addEventListener("click", () => {
      const questions = getPracticeQuestions();
      state.practiceIdx = questions.length ? (state.practiceIdx - 1 + questions.length) % questions.length : 0;
      state.practiceAnswer = "";
      state.practiceResult = null;
      state.practiceEmptyError = "";
      render();
    });

    document.getElementById("btn-next-prac")?.addEventListener("click", () => {
      const questions = getPracticeQuestions();
      state.practiceIdx = questions.length ? (state.practiceIdx + 1) % questions.length : 0;
      state.practiceAnswer = "";
      state.practiceResult = null;
      state.practiceEmptyError = "";
      render();
    });

    // CASE STUDIES EVENTS
    document.querySelectorAll("[data-select-case]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activeCaseId = btn.getAttribute("data-select-case");
        render();
      });
    });

    document.querySelectorAll("[data-case-hint]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-case-hint");
        state.caseHints = state.caseHints || {};
        state.caseHints[key] = !state.caseHints[key];
        render();
      });
    });

    document.querySelectorAll("[data-case-input]").forEach(box => {
      box.addEventListener("input", e => {
        const k = box.getAttribute("data-case-input");
        state.caseAnswers[k] = e.target.value;
        if (state.caseEmptyErrors?.[k] && e.target.value.trim()) {
          delete state.caseEmptyErrors[k];
        }
      });
    });

    document.querySelectorAll("[data-mark-case]").forEach(btn => {
      btn.addEventListener("click", () => {
        const [caseId, idxStr] = btn.getAttribute("data-mark-case").split("||");
        const idx = Number(idxStr);
        const cs = DATA.caseStudies.find(c => c.id === caseId);
        const qObj = cs?.questions?.[idx];
        const key = `${caseId}-${idx}`;
        const ans = state.caseAnswers[key] || "";
        if (!qObj) return;
        if (!ans.trim()) {
          state.caseEmptyErrors = state.caseEmptyErrors || {};
          state.caseEmptyErrors[key] = "✏️ Please type your case study answer in the box above before clicking Mark!";
          render();
          return;
        }
        if (state.caseEmptyErrors?.[key]) delete state.caseEmptyErrors[key];
        const qText = qObj.text || qObj.q || "";
        const qGuidance = qObj.guidance || qObj.points || [];
        const res = markSqaClient({
          marks: qObj.marks,
          acceptedPoints: qGuidance,
          primaryCommand: qText.trim().split(/\s+/)[0].toLowerCase(),
          solution: qObj.solution || qGuidance.map(g => `• ${g} (1)`).join("\n")
        }, ans);
        state.caseResults[key] = res;
        touchDailyStreak();
        const normCaseAns = normalizeNameForCheck(ans);
        const todayCase = new Date().toISOString().slice(0, 10);
        const myCaseExisting = state.user
          ? (state.caseAttempts || []).filter(c => c && doesRecordBelongToPupil(c, state.user) && c.caseId === caseId && Number(c.questionIndex) === idx)
          : [];
        const exactCaseDupe = normCaseAns && myCaseExisting.find(c => normalizeNameForCheck(c.answer) === normCaseAns);
        if (exactCaseDupe) {
          res.attemptStatusNote = "✓ Already recorded for this answer — edit your answer or move to the next question.";
          render();
          return;
        }
        const sameDayCase = myCaseExisting.find(c => getRecordDayKey(c.createdAt) === todayCase);
        if (sameDayCase) {
          if (!sameDayCase.teacherOverridden) {
            sameDayCase.answer = ans;
            sameDayCase.marks = res.marks;
            sameDayCase.marksAvailable = qObj.marks;
            sameDayCase.percentage = res.percentage;
            sameDayCase.createdAt = new Date().toLocaleString("en-GB");
            saveLocalState();
            cloudPut("caseAttempts/" + safeFirebaseKey(sameDayCase.id), sameDayCase);
          }
          res.attemptStatusNote = "✓ Updated your saved attempt for this case-study question today.";
          syncCurrentPupilToCloud();
          syncPupilProgressToCloud();
          render();
          return;
        }
        const csAtt = {
          id: makeUniqueId("csatt"),
          userId: state.user?.userId || "local",
          userName: state.user?.name || "Pupil",
          classCode: state.user?.classCode || "",
          caseId,
          questionIndex: idx,
          answer: ans,
          marks: res.marks,
          marksAvailable: qObj.marks,
          percentage: res.percentage,
          createdAt: new Date().toLocaleString("en-GB")
        };
        state.caseAttempts.unshift(csAtt);
        saveLocalState();
        cloudPut("caseAttempts/" + safeFirebaseKey(csAtt.id), csAtt);
        syncCurrentPupilToCloud();
        syncPupilProgressToCloud();
        render();
      });
    });

    // HOMEWORK EVENTS
    document.querySelectorAll("[data-select-hw-month]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activeHwMonth = btn.getAttribute("data-select-hw-month");
        render();
      });
    });

    document.getElementById("btn-refresh-hw-cloud")?.addEventListener("click", async () => {
      const btn = document.getElementById("btn-refresh-hw-cloud");
      if (btn) {
        btn.disabled = true;
        btn.textContent = "🔄 Syncing…";
      }
      await syncFromServer();
      restorePupilHwDrafts();
      render();
    });

    document.querySelectorAll("[data-hw-input]").forEach(box => {
      const saveDraft = e => {
        const hwId = box.getAttribute("data-hw-input");
        setPupilHwDraft(hwId, e.target.value);
        if (state.hwEmptyErrors?.[hwId] && e.target.value.trim()) {
          delete state.hwEmptyErrors[hwId];
        }
      };
      box.addEventListener("input", saveDraft);
      box.addEventListener("change", saveDraft);
    });

    async function submitHomeworkQuestion(hwId, opts = {}) {
      const hw = DATA.homework.find(h => h.id === hwId);
      if (!hw) return false;
      const liveBox = Array.from(document.querySelectorAll("[data-hw-input]")).find(b => b.getAttribute("data-hw-input") === hwId);
      const ans = String(liveBox ? liveBox.value : (state.hwAnswers[hwId] ?? getPupilHwDrafts()[hwId] ?? ""));
      if (!ans.trim()) {
        if (!opts.skipEmptyError) {
          state.hwEmptyErrors = state.hwEmptyErrors || {};
          state.hwEmptyErrors[hwId] = "✏️ Please type your homework answer in the box above before clicking Mark & Save!";
          render();
        }
        return false;
      }
      // Prevent duplicate submission for the same pupil & question
      const alreadySubmitted = getUserHwSubmissions().some(s => s.questionId === hw.id);
      if (alreadySubmitted) {
        clearPupilHwDraft(hw.id);
        saveLocalState();
        if (!opts.silentRender) render();
        return true;
      }
      if (state.hwEmptyErrors?.[hwId]) delete state.hwEmptyErrors[hwId];
      const qText = hw.text || hw.question || "";
      const qAccepted = hw.acceptedPoints || hw.points || [];
      const res = markSqaClient({
        marks: hw.marks,
        acceptedPoints: qAccepted,
        primaryCommand: qText.trim().split(/\s+/)[0].toLowerCase(),
        solution: hw.solution || qAccepted.map(p => `• ${p} (1)`).join("\n")
      }, ans);
      state.hwResults[hwId] = res;
      touchDailyStreak();
      const canonicalCls = getCanonicalClassCode(state.user?.classCode || state.user?.className);
      const hwSub = {
        id: makeUniqueId("hwsub"),
        userId: state.user?.userId || ("pupil-" + normalizeNameForCheck(state.user?.name || "pupil").replace(/\s+/g, "-")),
        userName: state.user?.name || "Pupil",
        classCode: canonicalCls || state.user?.classCode || "",
        questionId: hw.id,
        month: hw.month,
        topic: hw.topic,
        answer: ans,
        marks: res.marks,
        marksAvailable: hw.marks,
        percentage: res.percentage,
        feedback: res.feedback,
        awardedPoints: res.awardedPoints,
        improvements: res.improvements,
        submittedAt: new Date().toISOString()
      };
      state.homeworkSubmissions.push(hwSub);
      clearPupilHwDraft(hw.id);
      saveLocalState();
      if (!opts.silentRender) render();
      const putOk = await cloudPut("homeworkSubmissions/" + safeFirebaseKey(hwSub.id), hwSub);
      await syncCurrentPupilToCloud();
      await syncPupilProgressToCloud(true);
      if (putOk && !opts.silentRender && state.activeTab === "homework" && !isVideoActiveOnPage()) {
        const tag = (document.activeElement && document.activeElement.tagName || "").toUpperCase();
        if (tag !== "TEXTAREA" && tag !== "INPUT") render();
      }
      return true;
    }

    document.querySelectorAll("[data-submit-hw]").forEach(btn => {
      btn.addEventListener("click", async () => {
        const hwId = btn.getAttribute("data-submit-hw");
        btn.disabled = true;
        btn.textContent = "Saving…";
        await submitHomeworkQuestion(hwId);
      });
    });

    document.getElementById("btn-submit-all-hw")?.addEventListener("click", async () => {
      const btn = document.getElementById("btn-submit-all-hw");
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Saving all typed answers…";
      }
      const monthQuestions = DATA.homework.filter(h => h.month === state.activeHwMonth);
      let submittedAny = false;
      for (const hw of monthQuestions) {
        if (getUserHwSubmissions().some(s => s.questionId === hw.id)) continue;
        const ok = await submitHomeworkQuestion(hw.id, { silentRender: true, skipEmptyError: true });
        if (ok) submittedAny = true;
      }
      if (submittedAny) showCloudSyncToast("✓ All homework answers saved!");
      render();
    });

    // TEACHER EVENTS
    document.getElementById("new-class-name")?.addEventListener("input", e => { state.newClassName = e.target.value; });
    document.getElementById("new-class-code")?.addEventListener("input", e => { state.newClassCode = e.target.value; });

    document.getElementById("btn-save-class")?.addEventListener("click", async () => {
      const name = state.newClassName.trim();
      const code = state.newClassCode.trim().toUpperCase().replace(/\s+/g, "");
      if (!name || !code) return;
      if (!state.classes.some(c => String(c.code || "").toUpperCase() === code)) {
        const newCls = {
          id: "cls-" + Date.now(),
          name,
          code,
          createdBy: getCurrentTeacherDisplayName()
        };
        state.classes.push(newCls);
        cloudPut("classes/" + safeFirebaseKey(code), newCls);
      }
      if (state.user && Array.isArray(state.user.assignedClasses) && !state.user.assignedClasses.includes("ALL")) {
        if (!state.user.assignedClasses.includes(code)) {
          state.user.assignedClasses.push(code);
        }
        const tRec = (state.teachers || []).find(t => t.id === state.user.userId || String(t.name).toLowerCase() === String(state.user.name || "").toLowerCase());
        if (tRec && Array.isArray(tRec.assignedClasses) && !tRec.assignedClasses.includes("ALL") && !tRec.assignedClasses.includes(code)) {
          tRec.assignedClasses.push(code);
          cloudPut("teachers/" + safeFirebaseKey(tRec.id), tRec);
        }
      }
      state.newClassName = "";
      state.newClassCode = "";
      saveLocalState();
      fetch("/_api/school-classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, code })
      }).catch(() => {});
      render();
    });

    document.getElementById("import-csv-box")?.addEventListener("input", e => {
      state.importCsvText = e.target.value;
    });

    document.getElementById("btn-import-roster")?.addEventListener("click", async () => {
      const lines = state.importCsvText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const rows = [];
      for (const line of lines) {
        const parts = line.split(",").map(s => s.replace(/^"|"$/g, "").trim());
        if (parts[0]?.toLowerCase() === "pupil") continue; // skip CSV header
        if (parts.length >= 2) {
          rows.push({ name: parts[0], code: parts[1].toUpperCase() });
        }
      }
      if (rows.length === 0) return;
      rows.forEach(r => {
        const existingCls = findValidClassByCode(r.code);
        let finalCode = existingCls ? String(existingCls.code).toUpperCase() : r.code;
        let finalName = existingCls ? existingCls.name : "Class " + r.code;
        if (!existingCls) {
          const newCls = {
            id: "cls-" + Date.now() + Math.random(),
            name: finalName,
            code: finalCode,
            createdBy: getCurrentTeacherDisplayName()
          };
          state.classes.push(newCls);
          cloudPut("classes/" + safeFirebaseKey(finalCode), newCls);
        }
        if (!state.pupils.some(p => p.name.toLowerCase() === r.name.toLowerCase() && p.classCode.toUpperCase() === finalCode)) {
          const newPupil = {
            userId: "pupil-" + r.name.toLowerCase().replace(/\s+/g, "-"),
            name: r.name,
            classCode: finalCode,
            className: finalName
          };
          state.pupils.push(newPupil);
          cloudPut("pupils/" + safeFirebaseKey(newPupil.userId), newPupil);
        }
      });
      state.importStatusMsg = `Imported ${rows.length} pupil records & class codes!`;
      state.importCsvText = "";
      saveLocalState();
      fetch("/_api/import-roster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows })
      }).catch(() => {});
      render();
    });

    document.querySelectorAll("[data-teacher-subtab]").forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-teacher-subtab") || "overview";
        state.teacherSubTab = tab;
        if (tab === "overview" || tab === "homework") {
          state.teacherLastListTab = tab;
        }
        render();
      });
    });

    document.querySelectorAll("[data-teacher-status-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.teacherStatusFilter = btn.getAttribute("data-teacher-status-filter") || "all";
        render();
      });
    });

    document.querySelectorAll("[data-teacher-kpi-jump]").forEach(card => {
      card.addEventListener("click", () => {
        const spec = card.getAttribute("data-teacher-kpi-jump") || "overview:all";
        const [tab, filter] = spec.split(":");
        state.teacherSubTab = tab || "overview";
        if (tab === "overview" || tab === "homework") {
          state.teacherLastListTab = tab;
        }
        if (filter) {
          state.teacherStatusFilter = filter;
        }
        render();
      });
    });

    document.getElementById("teacher-class-filter")?.addEventListener("change", e => {
      state.teacherClassFilter = e.target.value;
      state.selectedPupilInspect = null;
      render();
    });

    document.getElementById("teacher-pupil-select")?.addEventListener("change", e => {
      const val = e.target.value;
      if (val === "ALL") {
        state.selectedPupilInspect = null;
        if (state.teacherSubTab === "inspector") {
          state.teacherSubTab = state.teacherLastListTab || "overview";
        }
      } else {
        if (state.teacherSubTab === "overview" || state.teacherSubTab === "homework") {
          state.teacherLastListTab = state.teacherSubTab;
        }
        state.selectedPupilInspect = val;
        state.teacherSubTab = "inspector";
      }
      render();
      if (state.selectedPupilInspect) {
        document.getElementById("teacher-pupil-inspector")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    document.getElementById("teacher-pupil-search")?.addEventListener("input", e => {
      state.teacherSearchQuery = e.target.value;
      render();
      const inputEl = document.getElementById("teacher-pupil-search");
      if (inputEl) {
        inputEl.focus();
        inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
      }
    });

    document.querySelectorAll("[data-inspect-pupil]").forEach(btn => {
      btn.addEventListener("click", () => {
        const uid = btn.getAttribute("data-inspect-pupil");
        if (!uid) return;
        if (state.teacherSubTab === "overview" || state.teacherSubTab === "homework") {
          state.teacherLastListTab = state.teacherSubTab;
        }
        state.selectedPupilInspect = uid;
        state.teacherSubTab = "inspector";
        render();
        document.getElementById("teacher-pupil-inspector")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    document.getElementById("btn-close-pupil-inspect")?.addEventListener("click", () => {
      state.selectedPupilInspect = null;
      state.teacherSubTab = state.teacherLastListTab || "overview";
      render();
    });

    document.getElementById("btn-print-pupil-record")?.addEventListener("click", () => {
      try { window.print(); } catch {}
    });

    document.querySelectorAll("[data-inspect-section]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.inspectSection = btn.getAttribute("data-inspect-section") || "all";
        render();
      });
    });

    document.querySelectorAll("[data-inspect-score]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.inspectScoreFilter = btn.getAttribute("data-inspect-score") || "all";
        render();
      });
    });

    document.querySelectorAll("[data-inspect-size]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.inspectTextSize = btn.getAttribute("data-inspect-size") || "md";
        render();
      });
    });

    document.getElementById("btn-inspect-contrast")?.addEventListener("click", () => {
      state.inspectHighContrast = !state.inspectHighContrast;
      render();
    });

    document.getElementById("btn-inspect-feedback-toggle")?.addEventListener("click", () => {
      state.inspectShowFeedback = !state.inspectShowFeedback;
      render();
    });

    document.getElementById("btn-export-csv")?.addEventListener("click", () => {
      const headers = [
        "Pupil",
        "Class",
        "Practice attempts",
        "Practice average %",
        "Homework submitted",
        "Homework average %",
        "Case-study attempts",
        "Weakest subtopic",
        "Weakest command word",
        "Last activity"
      ];
      const rows = state.pupils.map(p => {
        const pAtt = state.attempts.filter(a => doesRecordBelongToPupil(a, p));
        const pHw = state.homeworkSubmissions.filter(s => doesRecordBelongToPupil(s, p));
        const pCs = state.caseAttempts.filter(c => doesRecordBelongToPupil(c, p));
        const avg = pAtt.length ? Math.round(pAtt.reduce((x, y) => x + (Number(y.percentage) || 0), 0) / pAtt.length) : (p.practiceAverage ?? "");
        const hwAvg = pHw.length ? Math.round(pHw.reduce((x, y) => x + (Number(y.percentage) || 0), 0) / pHw.length) : (p.homeworkAverage ?? "");
        const weakest = [...pAtt].sort((a, b) => a.percentage - b.percentage)[0];
        const weakSub = weakest ? (weakest.subtopic || weakest.topic) : (p.weakestSubtopic || "—");
        const weakCmd = weakest ? (weakest.primaryCommand || "describe") : (p.weakestCommand || "—");
        const lastAct = p.lastActiveAt || p.lastActivity || (pAtt[0]?.createdAt ? new Date(pAtt[0].createdAt).toLocaleString("en-GB") : "");
        return [p.name, p.classCode, pAtt.length, avg, pHw.length, hwAvg, pCs.length, weakSub, weakCmd, lastAct];
      });
      const csv = "\uFEFF" + [headers, ...rows].map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "n5-business-class-report.csv";
      a.click();
    });

    document.getElementById("btn-add-class")?.addEventListener("click", () => {
      const nameInput = document.getElementById("add-class-name");
      const codeInput = document.getElementById("add-class-code");
      const rawName = (nameInput?.value || "").trim();
      const rawCode = (codeInput?.value || "").trim();
      const clsName = rawName || rawCode;
      const clsCode = (rawCode || rawName).toUpperCase().replace(/\s+/g, "");
      if (!clsName || !clsCode) {
        alert("Please enter a Class Name (e.g. 4HBM1) before clicking Add Class.");
        return;
      }
      if (!state.classes.some(c => String(c.code).toUpperCase() === clsCode)) {
        const newCls = {
          id: "cls-" + Date.now(),
          name: clsName,
          code: clsCode,
          createdBy: getCurrentTeacherDisplayName()
        };
        state.classes.push(newCls);
        cloudPut("classes/" + safeFirebaseKey(clsCode), newCls);
      }
      // If a colleague teacher adds a class under their own account, automatically assign it to them
      if (state.user && Array.isArray(state.user.assignedClasses) && !state.user.assignedClasses.includes("ALL")) {
        if (!state.user.assignedClasses.includes(clsCode)) {
          state.user.assignedClasses.push(clsCode);
        }
        const tRec = (state.teachers || []).find(t => t.id === state.user.userId || String(t.name).toLowerCase() === String(state.user.name || "").toLowerCase());
        if (tRec && Array.isArray(tRec.assignedClasses) && !tRec.assignedClasses.includes("ALL") && !tRec.assignedClasses.includes(clsCode)) {
          tRec.assignedClasses.push(clsCode);
          cloudPut("teachers/" + safeFirebaseKey(tRec.id), tRec);
        }
      }
      saveLocalState();
      render();
    });

    document.querySelectorAll("[data-save-teacher-override]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-save-teacher-override") || "";
        const [section, recId] = key.split("||");
        if (!section || !recId) return;
        const form = btn.closest?.(".teacher-override-form");
        const marksInput = form?.querySelector?.("[data-override-marks]") ||
          Array.from(document.querySelectorAll("[data-override-marks]")).find(el => el.getAttribute("data-override-marks") === key);
        const commentInput = form?.querySelector?.("[data-override-comment]") ||
          Array.from(document.querySelectorAll("[data-override-comment]")).find(el => el.getAttribute("data-override-comment") === key);

        let collection = null;
        let cloudPrefix = "";
        if (section === "homework") {
          collection = state.homeworkSubmissions;
          cloudPrefix = "homeworkSubmissions";
        } else if (section === "cases") {
          collection = state.caseAttempts;
          cloudPrefix = "caseAttempts";
        } else {
          collection = state.attempts;
          cloudPrefix = "attempts";
        }
        const rec = (collection || []).find(item => item && String(item.id) === String(recId));
        if (!rec) return;

        const maxMarks = Math.max(1, Number(rec.marksAvailable) || 1);
        const parsedMark = marksInput ? Number(marksInput.value) : Number(rec.marks);
        const safeMark = Number.isFinite(parsedMark) ? Math.max(0, Math.min(maxMarks, Math.round(parsedMark))) : (Number(rec.marks) || 0);
        const commentText = String(commentInput?.value || "").trim();

        rec.marks = safeMark;
        rec.percentage = Math.round((safeMark / maxMarks) * 100);
        rec.teacherComment = commentText;
        rec.teacherReviewedBy = getCurrentTeacherDisplayName();
        rec.teacherReviewedAt = new Date().toISOString();
        rec.teacherOverridden = true;

        saveLocalState();
        cloudPut(`${cloudPrefix}/${safeFirebaseKey(rec.id)}`, rec);
        render();
      });
    });

    document.getElementById("hw-matrix-copy-month")?.addEventListener("change", e => {
      state.hwMatrixMonth = e.target.value;
      render();
    });

    document.getElementById("btn-copy-missing-hw")?.addEventListener("click", () => {
      const btn = document.getElementById("btn-copy-missing-hw");
      const monthSel = document.getElementById("hw-matrix-copy-month");
      const selectedMonth = monthSel?.value || state.hwMatrixMonth || DATA.homeworkMonths[0] || "";
      state.hwMatrixMonth = selectedMonth;

      const visibleClasses = getVisibleClassesForTeacher();
      const visibleClassCodes = new Set(visibleClasses.map(c => String(c.code || "").toUpperCase()));
      const isOwnerTeacher = Boolean(
        state.user?.owner ||
        state.user?.role === "admin" ||
        (state.user?.name || "").toLowerCase().includes("straub")
      );
      const scoped = isOwnerTeacher || (state.user?.assignedClasses || []).includes("ALL")
        ? state.pupils
        : state.pupils.filter(p => visibleClassCodes.has(String(p.classCode || "").toUpperCase()));
      const searchQ = (state.teacherSearchQuery || "").trim().toLowerCase();
      const targetPupils = scoped.filter(p => {
        if (state.teacherClassFilter !== "ALL") {
          const f = String(state.teacherClassFilter || "").toUpperCase();
          const pc = String(p.classCode || "").toUpperCase();
          const pn = String(p.className || "").toUpperCase();
          if (!(pc === f || pn === f || pc.startsWith(f) || f.startsWith(pc) || pn.includes(f))) return false;
        }
        return !searchQ || p.name?.toLowerCase().includes(searchQ) || p.classCode?.toLowerCase().includes(searchQ);
      });

      const monthQs = DATA.homework.filter(h => h.month === selectedMonth);
      const monthTotalQ = monthQs.length;
      const monthQIds = new Set(monthQs.map(h => h.id));

      const missingLines = [];
      targetPupils.forEach(p => {
        const pHw = state.homeworkSubmissions.filter(s => s.userId === p.userId || s.userName?.toLowerCase() === p.name?.toLowerCase());
        const done = pHw.filter(s => s.month === selectedMonth || monthQIds.has(s.questionId)).length;
        if (done < monthTotalQ) {
          const status = done === 0 ? "Not started" : `${done}/${monthTotalQ} done`;
          missingLines.push(`- ${p.name} (${p.className || p.classCode}) — ${status}`);
        }
      });

      const reportText = missingLines.length
        ? `Missing ${selectedMonth} Homework (${missingLines.length} ${missingLines.length === 1 ? "pupil" : "pupils"}):\n${missingLines.join("\n")}`
        : `All ${targetPupils.length} pupils have completed ${selectedMonth} Homework!`;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        const origLabel = btn?.textContent || "📋 Copy Missing Names";
        navigator.clipboard.writeText(reportText).then(() => {
          if (btn) {
            btn.textContent = `✓ Copied (${missingLines.length})`;
            setTimeout(() => { btn.textContent = origLabel; }, 2400);
          }
        }).catch(() => prompt(`Missing ${selectedMonth} Homework:`, reportText));
      } else {
        prompt(`Missing ${selectedMonth} Homework:`, reportText);
      }
    });

    // TEACHER-TO-PUPIL COMMENTS, HOME SCREEN ALERTS & MISSING HOMEWORK REMINDERS
    document.getElementById("btn-jump-teacher-msgs")?.addEventListener("click", () => {
      openPupilTeacherCommentsView();
    });

    document.getElementById("btn-enable-pupil-notifs")?.addEventListener("click", () => {
      if (getNotifPermissionState() === "granted") {
        state.notifStatusNote = "✓ Notifications are ON! You'll get alerts & Home Screen badge numbers whenever your teacher sends a comment.";
        state.notifPromptDismissed = false;
        showDeviceTeacherNotification(
          `🔔 Test Alert — ${HUB_SHORT_TITLE}`,
          "Notifications are working! Any new teacher comments or missing homework notes will appear like this.",
          `test-${Date.now()}`
        );
        render();
      } else {
        requestPupilNotifications();
      }
    });

    document.getElementById("btn-optin-pupil-notifs")?.addEventListener("click", () => {
      requestPupilNotifications();
    });

    document.getElementById("btn-dismiss-notif-prompt")?.addEventListener("click", () => {
      state.notifPromptDismissed = true;
      state.notifStatusNote = "";
      saveLocalState();
      render();
    });

    document.getElementById("btn-popup-open-comment")?.addEventListener("click", () => {
      openPupilTeacherCommentsView();
    });

    document.getElementById("btn-popup-mark-read")?.addEventListener("click", () => {
      const msgId = document.getElementById("btn-popup-mark-read")?.getAttribute("data-popup-msg-id");
      if (msgId) markTeacherMessagesRead([msgId]);
      state.activePopupNotifMsg = null;
      render();
    });

    document.getElementById("btn-popup-dismiss")?.addEventListener("click", () => {
      state.activePopupNotifMsg = null;
      render();
    });

    document.querySelectorAll("[data-mark-msg-read]").forEach(btn => {
      btn.addEventListener("click", () => {
        const msgId = btn.getAttribute("data-mark-msg-read");
        if (msgId) markTeacherMessagesRead([msgId]);
        render();
      });
    });

    document.getElementById("btn-mark-all-msgs-read")?.addEventListener("click", () => {
      const unreadIds = getUnreadTeacherMessagesForPupil(state.user).map(m => m.id);
      if (unreadIds.length) markTeacherMessagesRead(unreadIds);
      render();
    });

    document.querySelectorAll("[data-open-msg-pupil]").forEach(btn => {
      btn.addEventListener("click", () => {
        const uid = btn.getAttribute("data-open-msg-pupil");
        if (!uid) return;
        if (state.teacherSubTab === "overview" || state.teacherSubTab === "homework") {
          state.teacherLastListTab = state.teacherSubTab;
        }
        state.selectedPupilInspect = uid;
        state.teacherSubTab = "inspector";
        state.teacherMsgSentToast = "";
        render();
        setTimeout(() => {
          const panel = document.getElementById("teacher-message-box-panel");
          panel?.scrollIntoView({ behavior: "smooth", block: "center" });
          document.getElementById("teacher-msg-input")?.focus();
        }, 40);
      });
    });

    const getInspectedPupilObj = () => (state.pupils || []).find(p => p.userId === state.selectedPupilInspect || p.name === state.selectedPupilInspect);

    document.getElementById("teacher-msg-category")?.addEventListener("change", e => {
      const cat = e.target.value || "praise";
      state.teacherMsgCategory = cat;
      state.teacherMsgTemplateIdx = 0;
      const targetPupil = getInspectedPupilObj();
      const templates = getTeacherCommentTemplates(targetPupil, cat);
      const tplSel = document.getElementById("teacher-msg-template");
      if (tplSel) {
        tplSel.innerHTML = templates.map((tpl, idx) => `<option value="${idx}">${escapeHtml(tpl.label)}</option>`).join("");
        tplSel.value = "0";
      }
      const box = document.getElementById("teacher-msg-input");
      const firstText = templates[0]?.text || "";
      if (firstText && (!String(state.teacherMsgDraft || "").trim() || state.teacherMsgAutoFilled !== false)) {
        state.teacherMsgDraft = firstText;
        state.teacherMsgAutoFilled = true;
        if (box) {
          box.value = firstText;
          box.focus();
        }
      }
    });

    document.getElementById("teacher-msg-template")?.addEventListener("change", e => {
      const idx = parseInt(e.target.value, 10) || 0;
      state.teacherMsgTemplateIdx = idx;
      const targetPupil = getInspectedPupilObj();
      const cat = document.getElementById("teacher-msg-category")?.value || state.teacherMsgCategory || "praise";
      const templates = getTeacherCommentTemplates(targetPupil, cat);
      const text = templates[idx]?.text || "";
      if (!text) return;
      state.teacherMsgDraft = text;
      state.teacherMsgAutoFilled = true;
      const box = document.getElementById("teacher-msg-input");
      if (box) {
        box.value = text;
        box.focus();
      }
    });

    document.getElementById("btn-insert-msg-template")?.addEventListener("click", () => {
      const targetPupil = getInspectedPupilObj();
      const cat = document.getElementById("teacher-msg-category")?.value || state.teacherMsgCategory || "praise";
      const idx = parseInt(document.getElementById("teacher-msg-template")?.value || "0", 10) || 0;
      const templates = getTeacherCommentTemplates(targetPupil, cat);
      const text = templates[idx]?.text || "";
      if (!text) return;
      state.teacherMsgCategory = cat;
      state.teacherMsgTemplateIdx = idx;
      state.teacherMsgDraft = text;
      state.teacherMsgAutoFilled = true;
      const box = document.getElementById("teacher-msg-input");
      if (box) {
        box.value = text;
        box.focus();
      }
    });

    document.getElementById("btn-append-msg-template")?.addEventListener("click", () => {
      const targetPupil = getInspectedPupilObj();
      const cat = document.getElementById("teacher-msg-category")?.value || state.teacherMsgCategory || "praise";
      const idx = parseInt(document.getElementById("teacher-msg-template")?.value || "0", 10) || 0;
      const templates = getTeacherCommentTemplates(targetPupil, cat);
      const addition = templates[idx]?.text || "";
      if (!addition) return;
      const box = document.getElementById("teacher-msg-input");
      const current = String(box ? box.value : state.teacherMsgDraft || "").trim();
      const combined = current ? `${current}\n\n${addition}` : addition;
      state.teacherMsgDraft = combined;
      state.teacherMsgAutoFilled = false;
      if (box) {
        box.value = combined;
        box.focus();
      }
    });

    document.getElementById("btn-praise-and-nextstep")?.addEventListener("click", () => {
      const targetPupil = getInspectedPupilObj();
      const praiseText = getTeacherCommentTemplates(targetPupil, "praise")[0]?.text || "";
      const nextStepText = getTeacherCommentTemplates(targetPupil, "nextsteps")[0]?.text || "";
      const combined = [praiseText, nextStepText].filter(Boolean).join("\n\n");
      state.teacherMsgCategory = "nextsteps";
      state.teacherMsgDraft = combined;
      state.teacherMsgAutoFilled = false;
      const sel = document.getElementById("teacher-msg-category");
      const tplSel = document.getElementById("teacher-msg-template");
      const box = document.getElementById("teacher-msg-input");
      if (sel) sel.value = "nextsteps";
      if (tplSel) {
        const templates = getTeacherCommentTemplates(targetPupil, "nextsteps");
        tplSel.innerHTML = templates.map((tpl, idx) => `<option value="${idx}">${escapeHtml(tpl.label)}</option>`).join("");
        tplSel.value = "0";
      }
      if (box) {
        box.value = combined;
        box.focus();
      }
    });

    document.getElementById("btn-clear-msg-draft")?.addEventListener("click", () => {
      state.teacherMsgDraft = "";
      state.teacherMsgAutoFilled = true;
      const box = document.getElementById("teacher-msg-input");
      if (box) {
        box.value = "";
        box.focus();
      }
    });

    document.getElementById("teacher-msg-input")?.addEventListener("input", e => {
      state.teacherMsgDraft = e.target.value;
      state.teacherMsgAutoFilled = !String(e.target.value || "").trim();
    });

    document.getElementById("btn-send-pupil-msg")?.addEventListener("click", async () => {
      const btn = document.getElementById("btn-send-pupil-msg");
      const uid = btn?.getAttribute("data-send-pupil-id") || state.selectedPupilInspect;
      const targetPupil = (state.pupils || []).find(p => p.userId === uid || p.name === uid);
      const box = document.getElementById("teacher-msg-input");
      const sel = document.getElementById("teacher-msg-category");
      const text = String(box ? box.value : state.teacherMsgDraft || "").trim();
      const cat = sel ? sel.value : (state.teacherMsgCategory || "praise");
      if (!targetPupil || !text) {
        alert("Please pick a sentence from the dropdown or type a comment before clicking Send.");
        box?.focus();
        return;
      }
      if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }
      await sendTeacherMessageToPupil(targetPupil, text, cat);
      state.teacherMsgDraft = "";
      state.teacherMsgAutoFilled = true;
      state.teacherMsgSentToast = `✓ Sent & synced to ${targetPupil.name}!`;
      render();
      setTimeout(() => {
        if (state.teacherMsgSentToast) {
          state.teacherMsgSentToast = "";
          const tag = (document.activeElement && document.activeElement.tagName || "").toUpperCase();
          if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") render();
        }
      }, 4000);
    });

    document.querySelectorAll("[data-delete-teacher-msg]").forEach(btn => {
      btn.addEventListener("click", async () => {
        const msgId = btn.getAttribute("data-delete-teacher-msg");
        const uid = btn.getAttribute("data-delete-msg-pupil") || state.selectedPupilInspect;
        const targetPupil = (state.pupils || []).find(p => p.userId === uid || p.name === uid);
        if (!targetPupil || !msgId) return;
        if (!confirm(`Remove this comment from ${targetPupil.name}'s dashboard?`)) return;
        await deleteTeacherMessageForPupil(targetPupil, msgId);
        render();
      });
    });

    document.getElementById("btn-remind-missing-hw")?.addEventListener("click", async () => {
      const btn = document.getElementById("btn-remind-missing-hw");
      const monthSel = document.getElementById("hw-matrix-copy-month");
      const selectedMonth = monthSel?.value || state.hwMatrixMonth || DATA.homeworkMonths[0] || "";
      state.hwMatrixMonth = selectedMonth;

      const visibleClasses = getVisibleClassesForTeacher();
      const visibleClassCodes = new Set(visibleClasses.map(c => String(c.code || "").toUpperCase()));
      const isOwnerTeacher = Boolean(
        state.user?.owner ||
        state.user?.role === "admin" ||
        (state.user?.name || "").toLowerCase().includes("straub")
      );
      const scoped = isOwnerTeacher || (state.user?.assignedClasses || []).includes("ALL")
        ? state.pupils
        : state.pupils.filter(p => visibleClassCodes.has(String(p.classCode || "").toUpperCase()));
      const searchQ = (state.teacherSearchQuery || "").trim().toLowerCase();
      const targetPupils = scoped.filter(p => {
        if (state.teacherClassFilter !== "ALL") {
          const f = String(state.teacherClassFilter || "").toUpperCase();
          const pc = String(p.classCode || "").toUpperCase();
          const pn = String(p.className || "").toUpperCase();
          if (!(pc === f || pn === f || pc.startsWith(f) || f.startsWith(pc) || pn.includes(f))) return false;
        }
        return !searchQ || p.name?.toLowerCase().includes(searchQ) || p.classCode?.toLowerCase().includes(searchQ);
      });

      const monthQs = DATA.homework.filter(h => h.month === selectedMonth);
      const monthTotalQ = monthQs.length;
      const monthQIds = new Set(monthQs.map(h => h.id));
      const missingPupils = targetPupils.filter(p => {
        const pHw = state.homeworkSubmissions.filter(s => doesRecordBelongToPupil(s, p));
        const done = new Set(pHw.filter(s => s.month === selectedMonth || monthQIds.has(s.questionId)).map(s => s.questionId)).size;
        return done < monthTotalQ;
      });

      if (!missingPupils.length) {
        alert(`All ${targetPupils.length} pupils in this view have completed ${selectedMonth} Homework!`);
        return;
      }

      const defaultMsg = `Reminder: Please complete your missing ${selectedMonth} Homework on the Homework tab as soon as possible.`;
      const customMsg = prompt(
        `Send a Missing Homework comment to ${missingPupils.length} ${missingPupils.length === 1 ? "pupil" : "pupils"} who have not completed ${selectedMonth} Homework?\n\nEdit your message below (or click Cancel):`,
        defaultMsg
      );
      if (!customMsg || !customMsg.trim()) return;
      if (btn) { btn.disabled = true; btn.textContent = `Sending to ${missingPupils.length}…`; }
      await Promise.all(missingPupils.map(p => sendTeacherMessageToPupil(p, customMsg.trim(), "homework")));
      showCloudSyncToast(`✓ Sent ${selectedMonth} reminder to ${missingPupils.length} pupils`);
      render();
    });

    document.getElementById("btn-praise-completed-hw")?.addEventListener("click", async () => {
      const btn = document.getElementById("btn-praise-completed-hw");
      const monthSel = document.getElementById("hw-matrix-copy-month");
      const selectedMonth = monthSel?.value || state.hwMatrixMonth || DATA.homeworkMonths[0] || "";
      state.hwMatrixMonth = selectedMonth;

      const visibleClasses = getVisibleClassesForTeacher();
      const visibleClassCodes = new Set(visibleClasses.map(c => String(c.code || "").toUpperCase()));
      const isOwnerTeacher = Boolean(
        state.user?.owner ||
        state.user?.role === "admin" ||
        (state.user?.name || "").toLowerCase().includes("straub")
      );
      const scoped = isOwnerTeacher || (state.user?.assignedClasses || []).includes("ALL")
        ? state.pupils
        : state.pupils.filter(p => visibleClassCodes.has(String(p.classCode || "").toUpperCase()));
      const searchQ = (state.teacherSearchQuery || "").trim().toLowerCase();
      const targetPupils = scoped.filter(p => {
        if (state.teacherClassFilter !== "ALL") {
          const f = String(state.teacherClassFilter || "").toUpperCase();
          const pc = String(p.classCode || "").toUpperCase();
          const pn = String(p.className || "").toUpperCase();
          if (!(pc === f || pn === f || pc.startsWith(f) || f.startsWith(pc) || pn.includes(f))) return false;
        }
        return !searchQ || p.name?.toLowerCase().includes(searchQ) || p.classCode?.toLowerCase().includes(searchQ);
      });

      const monthQs = DATA.homework.filter(h => h.month === selectedMonth);
      const monthTotalQ = monthQs.length;
      const monthQIds = new Set(monthQs.map(h => h.id));
      const completedPupils = targetPupils.filter(p => {
        const pHw = state.homeworkSubmissions.filter(s => doesRecordBelongToPupil(s, p));
        const done = new Set(pHw.filter(s => s.month === selectedMonth || monthQIds.has(s.questionId)).map(s => s.questionId)).size;
        return monthTotalQ > 0 && done >= monthTotalQ;
      });

      if (!completedPupils.length) {
        alert(`No pupils in this view have completed 100% of ${selectedMonth} Homework yet.`);
        return;
      }

      const defaultPraise = `Well done! You completed all of your ${selectedMonth} Homework — brilliant effort keeping on top of your National 5 Business revision! 🌟`;
      const customMsg = prompt(
        `Send a Praise comment to ${completedPupils.length} ${completedPupils.length === 1 ? "pupil" : "pupils"} who completed ${selectedMonth} Homework?\n\nEdit your message below (or click Cancel):`,
        defaultPraise
      );
      if (!customMsg || !customMsg.trim()) return;
      if (btn) { btn.disabled = true; btn.textContent = `Praising ${completedPupils.length}…`; }
      await Promise.all(completedPupils.map(p => sendTeacherMessageToPupil(p, customMsg.trim(), "praise")));
      showCloudSyncToast(`🌟 Sent praise to ${completedPupils.length} pupils!`);
      render();
    });

    document.getElementById("btn-save-class-notice")?.addEventListener("click", async () => {
      const txt = String(document.getElementById("teacher-notice-text")?.value || "").trim();
      const due = String(document.getElementById("teacher-notice-due")?.value || "").trim();
      if (!txt) {
        alert("Please type a short notice or homework deadline before pinning.");
        return;
      }
      const visibleClasses = getVisibleClassesForTeacher();
      const targets = state.teacherClassFilter === "ALL"
        ? visibleClasses
        : visibleClasses.filter(c => String(c.code || "").toUpperCase() === String(state.teacherClassFilter || "").toUpperCase());
      const now = Date.now();
      const by = getCurrentTeacherDisplayName();
      await Promise.all(targets.map(c => {
        c.noticeText = txt;
        c.noticeDue = due;
        c.noticeBy = by;
        c.noticeUpdatedAt = now;
        return cloudPut("classes/" + safeFirebaseKey(c.code), c);
      }));
      saveLocalState();
      showCloudSyncToast(`📌 Pinned notice to ${targets.length} ${targets.length === 1 ? "class" : "classes"}`);
      render();
    });

    document.getElementById("btn-clear-class-notice")?.addEventListener("click", async () => {
      const visibleClasses = getVisibleClassesForTeacher();
      const targets = state.teacherClassFilter === "ALL"
        ? visibleClasses
        : visibleClasses.filter(c => String(c.code || "").toUpperCase() === String(state.teacherClassFilter || "").toUpperCase());
      await Promise.all(targets.map(c => {
        c.noticeText = "";
        c.noticeDue = "";
        c.noticeUpdatedAt = Date.now();
        return cloudPut("classes/" + safeFirebaseKey(c.code), c);
      }));
      saveLocalState();
      showCloudSyncToast("✓ Class notice cleared");
      render();
    });

    document.getElementById("btn-open-parents-report")?.addEventListener("click", e => {
      const uid = e.currentTarget?.getAttribute?.("data-parents-report-pupil") || state.selectedPupilInspect;
      if (!uid) return;
      state.parentsReportPupilId = uid;
      render();
    });

    document.getElementById("btn-close-parents-report")?.addEventListener("click", () => {
      state.parentsReportPupilId = null;
      document.body.classList.remove("printing-parents-report");
      render();
    });

    document.getElementById("parents-report-modal")?.addEventListener("click", e => {
      if (e.target && e.target.id === "parents-report-modal") {
        state.parentsReportPupilId = null;
        document.body.classList.remove("printing-parents-report");
        render();
      }
    });

    document.getElementById("btn-do-print-parents-report")?.addEventListener("click", () => {
      document.body.classList.add("printing-parents-report");
      const cleanup = () => {
        document.body.classList.remove("printing-parents-report");
        window.removeEventListener("afterprint", cleanup);
      };
      window.addEventListener("afterprint", cleanup);
      try { window.print(); } catch {}
      setTimeout(cleanup, 2500);
    });

    document.querySelectorAll("[data-mission-action]").forEach(btn => {
      btn.addEventListener("click", () => {
        const act = btn.getAttribute("data-mission-action");
        if (act === "weakest") {
          startWeakestQuiz();
        }
      });
    });

    document.querySelectorAll("[data-copy-class-link]").forEach(btn => {
      btn.addEventListener("click", () => {
        const clsCode = btn.getAttribute("data-copy-class-link") || "";
        const clsName = btn.getAttribute("data-copy-class-name") || clsCode;
        const base = window.location.href.split("?")[0];
        const link = `${base}?class=${encodeURIComponent(clsName)}&code=${encodeURIComponent(clsCode)}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(link).then(() => {
            btn.textContent = "✓ Copied!";
            setTimeout(() => { btn.textContent = "🔗 Copy Pupil Link"; }, 2200);
          }).catch(() => prompt("Copy this pupil join link for " + clsName + ":", link));
        } else {
          prompt("Copy this pupil join link for " + clsName + ":", link);
        }
      });
    });

    document.querySelectorAll("[data-remove-class]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-remove-class");
        const removed = state.classes.find(c => c.id === id);
        state.classes = state.classes.filter(c => c.id !== id);
        if (removed) cloudDelete("classes/" + safeFirebaseKey(removed.code));
        if (state.teacherClassFilter !== "ALL" && !state.classes.some(c => c.code === state.teacherClassFilter)) {
          state.teacherClassFilter = "ALL";
        }
        saveLocalState();
        render();
      });
    });

    document.getElementById("btn-add-teacher")?.addEventListener("click", () => {
      const tName = (document.getElementById("new-teacher-name")?.value || "").trim();
      const tPin = (document.getElementById("new-teacher-pin")?.value || "").trim().toUpperCase();
      const tClassRaw = (document.getElementById("new-teacher-class")?.value || "").trim();
      if (!tName || tPin.length < 3) {
        alert("Please enter a Teacher Name and a Personal PIN (at least 3 characters).");
        return;
      }
      const assignedClasses = [];
      if (tClassRaw) {
        const clsCode = tClassRaw.toUpperCase().replace(/\s+/g, "");
        assignedClasses.push(clsCode);
        if (!state.classes.some(c => String(c.code).toUpperCase() === clsCode)) {
          const newCls = { id: "cls-" + Date.now(), name: tClassRaw, code: clsCode, createdBy: tName };
          state.classes.push(newCls);
          cloudPut("classes/" + safeFirebaseKey(clsCode), newCls);
        }
      }
      state.teachers = state.teachers || [];
      const newTeacher = {
        id: "teacher-" + Date.now(),
        name: tName,
        pin: tPin,
        isOwner: false,
        assignedClasses
      };
      state.teachers.push(newTeacher);
      cloudPut("teachers/" + safeFirebaseKey(newTeacher.id), newTeacher);
      saveLocalState();
      render();
    });

    document.querySelectorAll("[data-copy-teacher-link]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-copy-teacher-link");
        const t = (state.teachers || []).find(x => x.id === id);
        if (!t) return;
        const base = window.location.origin + window.location.pathname;
        const q = new URLSearchParams({
          teacher: "1",
          tName: t.name,
          tPin: t.pin,
          tClasses: (t.assignedClasses || ["ALL"]).join(",")
        });
        const url = `${base}?${q.toString()}`;
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(url).then(() => {
            btn.textContent = "✓ Link Copied!";
            setTimeout(() => { btn.textContent = "📋 Copy Personal Link"; }, 2000);
          }).catch(() => window.prompt("Copy this teacher's personal link:", url));
        } else {
          window.prompt("Copy this teacher's personal link:", url);
        }
      });
    });

    document.querySelectorAll("[data-remove-teacher]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-remove-teacher");
        state.teachers = (state.teachers || []).filter(t => t.id !== id || t.isOwner);
        saveLocalState();
        render();
      });
    });

    // FLASHCARDS EVENTS
    document.getElementById("flashcard-topic-select")?.addEventListener("change", e => {
      state.flashcardTopic = e.target.value;
      state.flashcardIndex = 0;
      state.flashcardFlipped = false;
      render();
    });

    document.getElementById("flashcard-box")?.addEventListener("click", () => {
      state.flashcardFlipped = !state.flashcardFlipped;
      render();
    });

    document.getElementById("btn-fc-prev")?.addEventListener("click", () => {
      const all = getAllFlashcards().filter(c => state.flashcardTopic === "All" || c.topic === state.flashcardTopic);
      if (!all.length) return;
      state.flashcardIndex = (state.flashcardIndex - 1 + all.length) % all.length;
      state.flashcardFlipped = false;
      render();
    });

    document.getElementById("btn-fc-next")?.addEventListener("click", () => {
      const all = getAllFlashcards().filter(c => state.flashcardTopic === "All" || c.topic === state.flashcardTopic);
      if (!all.length) return;
      state.flashcardIndex = (state.flashcardIndex + 1) % all.length;
      state.flashcardFlipped = false;
      render();
    });

    const bumpDailyFlashcardCount = () => {
      const todayIso = new Date().toISOString().slice(0, 10);
      const prev = state.dailyFlashcards && state.dailyFlashcards.date === todayIso ? (Number(state.dailyFlashcards.count) || 0) : 0;
      state.dailyFlashcards = { date: todayIso, count: prev + 1 };
    };

    document.getElementById("btn-fc-gotit")?.addEventListener("click", () => {
      const all = getAllFlashcards().filter(c => state.flashcardTopic === "All" || c.topic === state.flashcardTopic);
      const card = all[state.flashcardIndex];
      if (card) {
        state.masteredTerms = Array.from(new Set([...(state.masteredTerms || []), card.term]));
        state.reviseTerms = (state.reviseTerms || []).filter(t => t !== card.term);
        touchDailyStreak();
        bumpDailyFlashcardCount();
        state.progressUpdatedAt = Date.now();
        state.flashcardIndex = (state.flashcardIndex + 1) % Math.max(1, all.length);
        state.flashcardFlipped = false;
        saveLocalState();
        syncPupilProgressToCloud();
        render();
      }
    });

    document.getElementById("btn-fc-revise")?.addEventListener("click", () => {
      const all = getAllFlashcards().filter(c => state.flashcardTopic === "All" || c.topic === state.flashcardTopic);
      const card = all[state.flashcardIndex];
      if (card) {
        state.reviseTerms = Array.from(new Set([...(state.reviseTerms || []), card.term]));
        state.masteredTerms = (state.masteredTerms || []).filter(t => t !== card.term);
        touchDailyStreak();
        bumpDailyFlashcardCount();
        state.progressUpdatedAt = Date.now();
        state.flashcardIndex = (state.flashcardIndex + 1) % Math.max(1, all.length);
        state.flashcardFlipped = false;
        saveLocalState();
        syncPupilProgressToCloud();
        render();
      }
    });

    // N5 ASSIGNMENT CHECKLIST EVENTS
    document.querySelectorAll("[data-assign-check]").forEach(cb => {
      cb.addEventListener("change", () => {
        const id = cb.getAttribute("data-assign-check");
        state.assignmentChecklist = state.assignmentChecklist || {};
        state.assignmentChecklist[id] = cb.checked;
        state.progressUpdatedAt = Date.now();
        saveLocalState();
        syncPupilProgressToCloud();
        render();
      });
    });

    // FULL 70-MARK MOCK EXAM EVENTS
    document.getElementById("btn-start-full-mock")?.addEventListener("click", () => {
      startFullMockExam();
    });

    document.querySelectorAll("[data-mock-q]").forEach(ta => {
      ta.addEventListener("input", e => {
        state.mockAnswers[ta.getAttribute("data-mock-q")] = e.target.value;
      });
    });

    document.getElementById("btn-submit-full-mock")?.addEventListener("click", () => {
      if (!state.mockPaper || state.mockResults) return;
      if (state.mockTimerId) clearInterval(state.mockTimerId);
      const details = {};
      let earned = 0;
      let total = 0;
      (state.mockPaper.sec1Questions || []).forEach((q, idx) => {
        const qKey = "s1-" + idx;
        const ans = state.mockAnswers[qKey] || "";
        const qNorm = {
          ...q,
          id: q.id || ("mock-" + qKey),
          topic: q.topic || "Case Study (Mock Section 1)",
          subtopic: q.subtopic || (state.mockPaper.sec1Case?.title || "Mock Exam Section 1"),
          primaryCommand: q.primaryCommand || String(q.text || q.question || q.prompt || "describe").trim().split(/\s+/)[0].toLowerCase(),
          question: q.text || q.question || q.prompt || "",
          markingPoints: q.markingPoints || q.guidance || [],
          marks: q.marks || 2
        };
        const res = markSqaClient(qNorm, ans);
        details[qKey] = res;
        earned += res.marks;
        total += res.marksAvailable;
        if (ans.trim()) recordAttempt(qNorm, ans, res, "mock");
      });
      (state.mockPaper.sec2Sections || []).forEach((sec, sIdx) => {
        (sec.questions || []).forEach((q, qIdx) => {
          const qKey = `s2-${sIdx}-${qIdx}`;
          const ans = state.mockAnswers[qKey] || "";
          const qNorm = {
            ...q,
            id: q.id || ("mock-" + qKey),
            topic: q.topic || sec.topic || "Mock Section 2",
            subtopic: q.subtopic || sec.topic || "Mock Exam Section 2"
          };
          const res = markSqaClient(qNorm, ans);
          details[qKey] = res;
          earned += res.marks;
          total += res.marksAvailable;
          if (ans.trim()) recordAttempt(qNorm, ans, res, "mock");
        });
      });
      const pct = total > 0 ? Math.round((earned / total) * 100) : 0;
      const grade = pct >= 70 ? "A" : pct >= 60 ? "B" : pct >= 50 ? "C" : pct >= 40 ? "D" : "No Award";
      state.mockResults = { earned, total, pct, grade, details };
      saveLocalState();
      render();
    });
  }

  let pendingUrlLogin = null;
  function applyUrlPupilLogin(urlPupil, urlCode, allowError) {
    if (!urlPupil || urlPupil.length < 2) return false;
    if (isBlockedCelebrityOrFakeName(urlPupil)) {
      state.loginError = "Please enter your real First Name and Surname — celebrity, fictional, or joke names are not allowed.";
      return false;
    }
    const matched = findExistingPupilByName(urlPupil, urlCode);
    if (matched) {
      state.user = { ...matched, role: "user" };
      state.rememberedPupil = state.user;
      state.loginError = "";
      saveLocalState();
      return true;
    }
    if (urlCode.length >= 2) {
      const matchedClass = findValidClassByCode(urlCode);
      if (matchedClass) {
        const finalCode = String(matchedClass.code || urlCode).toUpperCase();
        const finalClassName = matchedClass.name || finalCode;
        state.user = {
          userId: "pupil-" + urlPupil.toLowerCase().replace(/\s+/g, "-"),
          name: urlPupil,
          classCode: finalCode,
          className: finalClassName,
          role: "user"
        };
        state.rememberedPupil = state.user;
        if (!state.pupils.some(p => p.userId === state.user.userId)) {
          state.pupils.push({
            userId: state.user.userId,
            name: urlPupil,
            classCode: finalCode,
            className: finalClassName,
            lastActiveAt: new Date().toISOString()
          });
        }
        state.loginError = "";
        saveLocalState();
        return true;
      }
      state.loginName = urlPupil;
      state.loginCode = urlCode;
      if (allowError) {
        state.loginError = `Class code "${urlCode}" was not recognised. Please check your class code with your teacher (e.g. 4GBM1, 4FBM2, 4CBM3, ABCD, or your teacher's class code).`;
      }
      return false;
    }
    state.loginName = urlPupil;
    return false;
  }

  // Support 1-tap launch from Google Classroom / Phone Quick-Login button (?pupil=Name&code=4GBM1) or Private Teacher Link (?teacher=1)
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has("teacher")) {
      const tName = (params.get("tName") || "").trim();
      const tPin = (params.get("tPin") || "").trim().toUpperCase();
      const tClassesRaw = (params.get("tClasses") || "").trim();
      if (tName && tPin) {
        const existingTeacherRec = (state.teachers || []).find(t => !t.isOwner && String(t.name).toLowerCase() === tName.toLowerCase());
        const existingCustomOwn = (state.classes || [])
          .filter(c => String(c.createdBy || "").toLowerCase() === tName.toLowerCase())
          .map(c => String(c.code).toUpperCase());
        const urlAssigned = tClassesRaw
          ? tClassesRaw.split(",").map(c => c.trim().toUpperCase()).filter(Boolean)
          : [];
        const assignedClasses = Array.from(new Set([...(existingTeacherRec?.assignedClasses || []), ...existingCustomOwn, ...urlAssigned]));
        // Ensure assigned classes exist in state.classes
        assignedClasses.forEach(code => {
          if (code !== "ALL" && !state.classes.some(c => String(c.code).toUpperCase() === code)) {
            state.classes.push({ id: "cls-" + code.toLowerCase(), name: code, code });
          }
        });
        // Register or update this colleague's teacher account on their device
        state.teachers = state.teachers || [];
        const existingIdx = state.teachers.findIndex(t => !t.isOwner && String(t.name).toLowerCase() === tName.toLowerCase());
        const rec = {
          id: existingIdx >= 0 ? state.teachers[existingIdx].id : ("teacher-" + Date.now()),
          name: tName,
          pin: tPin,
          isOwner: false,
          assignedClasses
        };
        if (existingIdx >= 0) state.teachers[existingIdx] = rec;
        else state.teachers.push(rec);
        // Automatically open their own Teacher Dashboard immediately (zero setup needed!)
        state.user = {
          userId: rec.id,
          name: rec.name,
          role: "teacher",
          teacher: true,
          owner: false,
          pinVerified: true,
          assignedClasses: rec.assignedClasses,
          classCode: "TEACHER",
          className: "Teacher"
        };
        state.showTeacherLogin = false;
        state.teacherUnlocked = true;
        state.teacherClassFilter = "ALL";
        state.activeTab = "teacher";
      } else if (state.user && isTeacherUser(state.user) && state.user.pinVerified) {
        state.showTeacherLogin = false;
        state.teacherUnlocked = true;
        state.activeTab = "teacher";
      } else {
        state.showTeacherLogin = true;
        state.user = null;
      }
      saveLocalState();
    } else if (state.user?.role === "admin") {
      if (state.user.pinVerified) {
        state.teacherUnlocked = true;
        state.activeTab = "teacher";
      } else {
        state.user = null;
        saveLocalState();
      }
    } else if (state.user && (state.user.name || "").trim().toLowerCase() === "lee morgan") {
      const customOwn = (state.classes || []).filter(c => c.createdBy === "Lee Morgan").map(c => String(c.code).toUpperCase());
      state.user = {
        userId: "teacher-lee-morgan",
        name: "Lee Morgan",
        role: "teacher",
        teacher: true,
        owner: false,
        pinVerified: true,
        assignedClasses: Array.from(new Set(["4CBM", "4CBM3", ...customOwn])),
        classCode: "TEACHER",
        className: "Teacher"
      };
      state.teacherUnlocked = true;
      state.teacherClassFilter = "ALL";
      state.activeTab = "teacher";
      saveLocalState();
    } else if (state.user && (state.user.name || "").trim().toLowerCase() === "craig stephenson") {
      const customOwn = (state.classes || []).filter(c => c.createdBy === "Craig Stephenson").map(c => String(c.code).toUpperCase());
      state.user = {
        userId: "teacher-craig-stephenson",
        name: "Craig Stephenson",
        role: "teacher",
        teacher: true,
        owner: false,
        pinVerified: true,
        assignedClasses: Array.from(new Set(["ABCD", ...customOwn])),
        classCode: "TEACHER",
        className: "Teacher"
      };
      state.teacherUnlocked = true;
      state.teacherClassFilter = "ALL";
      state.activeTab = "teacher";
      saveLocalState();
    } else if (state.user && ((state.user.name || "").trim().toLowerCase() === "rebecca" || (state.user.name || "").trim().toLowerCase().startsWith("rebecca "))) {
      const customOwn = (state.classes || []).filter(c => c.createdBy === "Rebecca" || c.createdBy === state.user.name).map(c => String(c.code).toUpperCase());
      state.user = {
        userId: "teacher-rebecca",
        name: state.user.name || "Rebecca",
        role: "teacher",
        teacher: true,
        owner: false,
        pinVerified: true,
        assignedClasses: customOwn,
        classCode: "TEACHER",
        className: "Teacher"
      };
      state.teacherUnlocked = true;
      state.teacherClassFilter = "ALL";
      state.activeTab = "teacher";
      saveLocalState();
    } else if (state.user?.role === "teacher" || state.user?.teacher) {
      state.teacherUnlocked = true;
      state.activeTab = "teacher";
    }
    const urlPupil = (params.get("pupil") || "").trim();
    const urlClassRaw = (params.get("class") || "").trim();
    const urlCode = (params.get("code") || urlClassRaw || "").trim().toUpperCase();
    if (urlCode.length >= 2 && !params.has("teacher")) {
      state.loginCode = urlCode;
      state.inviteClassLabel = urlClassRaw || urlCode;
      if (!findValidClassByCode(urlCode) && urlClassRaw) {
        state.classes.push({
          id: "cls-" + safeFirebaseKey(urlCode).toLowerCase(),
          name: urlClassRaw,
          code: urlCode,
          aliases: [urlClassRaw.toUpperCase(), urlCode],
          createdBy: "Mrs Straub"
        });
      }
    }
    if (urlPupil.length >= 2) {
      const ok = applyUrlPupilLogin(urlPupil, urlCode, false);
      if (!ok && !isBlockedCelebrityOrFakeName(urlPupil)) {
        pendingUrlLogin = { pupil: urlPupil, code: urlCode };
      }
    }
  } catch {}

  if (state.user && !isTeacherUser(state.user) && isBlockedCelebrityOrFakeName(state.user.name)) {
    state.user = null;
  }
  if (state.rememberedPupil && isBlockedCelebrityOrFakeName(state.rememberedPupil.name)) {
    state.rememberedPupil = null;
  }
  state.pupils = cleanPupilList(state.pupils);
  state.attempts = deduplicateAttempts((state.attempts || []).filter(a => !isBlockedCelebrityOrFakeName(a?.userName))).kept;
  state.caseAttempts = deduplicateCaseAttempts((state.caseAttempts || []).filter(a => !isBlockedCelebrityOrFakeName(a?.userName)));
  state.homeworkSubmissions = deduplicateHomeworkSubmissions((state.homeworkSubmissions || []).filter(a => !isBlockedCelebrityOrFakeName(a?.userName)));
  if (state.user && state.user.role === "user") restorePupilHwDrafts();
  saveLocalState();
  render();
  const flushDraftsOnLeave = () => {
    try {
      let changed = false;
      document.querySelectorAll("[data-hw-input]").forEach(box => {
        if (box.disabled) return;
        const hwId = box.getAttribute("data-hw-input");
        if (hwId && String(box.value || "").trim()) {
          const key = getPupilDraftKey();
          if (key) {
            state.hwDraftsByPupil = state.hwDraftsByPupil || {};
            state.hwDraftsByPupil[key] = state.hwDraftsByPupil[key] || {};
            state.hwDraftsByPupil[key][hwId] = box.value;
            changed = true;
          }
        }
      });
      if (changed) saveLocalState();
    } catch {}
  };
  window.addEventListener("pagehide", flushDraftsOnLeave);
  window.addEventListener("beforeunload", flushDraftsOnLeave);
  const wantsOpenCommentsOnBoot = (() => {
    try { return new URLSearchParams(window.location.search).get("openComments") === "1"; } catch { return false; }
  })();
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("message", e => {
      if (e.data && e.data.type === "OPEN_TEACHER_COMMENTS") {
        openPupilTeacherCommentsView();
      }
    });
  }
  syncHomeScreenBadge();
  syncFromServer().then(async () => {
    if (pendingUrlLogin && !state.user) {
      const { pupil, code } = pendingUrlLogin;
      pendingUrlLogin = null;
      if (applyUrlPupilLogin(pupil, code, true)) {
        hasSyncedCloudProgress = false;
        await syncFromServer();
      }
      render();
    }
    if (wantsOpenCommentsOnBoot && state.user && state.user.role === "user") {
      try { window.history.replaceState({}, "", window.location.pathname); } catch {}
      openPupilTeacherCommentsView();
    }
  });
  setInterval(() => {
    if (document.visibilityState === "visible" && !isVideoActiveOnPage() && (state.user || state.activeTab === "teacher")) {
      syncFromServer();
    }
  }, 15000);
  const syncOnResume = () => {
    if (document.visibilityState === "visible" && !isVideoActiveOnPage() && Date.now() - lastSyncTimestamp > 4000) {
      syncFromServer();
    }
  };
  document.addEventListener("visibilitychange", syncOnResume);
  window.addEventListener("pageshow", syncOnResume);
  window.addEventListener("focus", syncOnResume);
  window.addEventListener("offline", () => {
    state.isOnline = false;
    updateCloudStatusPillInPlace();
  });
  window.addEventListener("online", () => {
    state.isOnline = true;
    updateCloudStatusPillInPlace();
    flushPendingCloudQueue().then(flushed => {
      if (flushed === 0) showCloudSyncToast("✓ Back online");
      if (!isVideoActiveOnPage()) syncFromServer();
    });
  });
  document.addEventListener("click", e => {
    const btn = e.target && e.target.closest && e.target.closest("#btn-sync-cloud-now");
    if (btn) {
      btn.textContent = "🔄 Syncing…";
      syncFromServer();
    }
  });
})();
