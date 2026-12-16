(function () {
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function ensureLabState(state, LAB) {
    if (!state.revLabSubTab) state.revLabSubTab = "finance";
    if (!state.simState) state.simState = { ...(LAB.defaultSim || { price: 25, varCost: 10, fixedCost: 6000, plannedOutput: 550 }) };
    if (!state.calcSkillId) state.calcSkillId = "MIXED";
    if (!state.calcMastery || typeof state.calcMastery !== "object") state.calcMastery = {};
    if (!Array.isArray(state.gapBusterSolved)) state.gapBusterSolved = [];
    if (typeof state.gapIndex !== "number") state.gapIndex = 0;
    if (state.gapSelected === undefined) state.gapSelected = null;
    if (!state.gameMode) state.gameMode = "matchup";
    if (!state.gameTopic) state.gameTopic = "ALL";
    if (typeof state.calcSprintBest !== "number") state.calcSprintBest = 0;
    if (!state.worksheetModal) state.worksheetModal = null;
  }

  function computeBreakEven(sim) {
    const price = Math.max(2, Number(sim.price) || 25);
    const varCost = Math.max(1, Number(sim.varCost) || 10);
    const fixedCost = Math.max(500, Number(sim.fixedCost) || 6000);
    const planned = Math.max(50, Number(sim.plannedOutput) || 550);
    const contrib = price - varCost;
    const beUnits = contrib > 0 ? Math.ceil(fixedCost / contrib) : null;
    const beRev = beUnits !== null ? beUnits * price : null;
    const revenue = planned * price;
    const totalCost = fixedCost + planned * varCost;
    const profit = revenue - totalCost;
    const mos = beUnits !== null ? planned - beUnits : null;
    return { price, varCost, fixedCost, planned, contrib, beUnits, beRev, revenue, totalCost, profit, mos };
  }

  function buildBreakEvenSvg(sim) {
    const m = computeBreakEven(sim);
    const maxUnits = Math.max(1000, m.planned * 1.25, m.beUnits ? m.beUnits * 1.45 : 1000);
    const niceMaxU = Math.ceil(maxUnits / 200) * 200;
    const maxMoney = Math.max(m.price * niceMaxU, m.fixedCost + m.varCost * niceMaxU, 5000);
    const niceMaxM = Math.ceil(maxMoney / 5000) * 5000;

    const W = 520;
    const H = 290;
    const padL = 64;
    const padR = 20;
    const padT = 18;
    const padB = 42;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const xOf = u => padL + (u / niceMaxU) * plotW;
    const yOf = val => padT + plotH - (val / niceMaxM) * plotH;

    const fcY = yOf(m.fixedCost);
    const tcEndY = yOf(m.fixedCost + m.varCost * niceMaxU);
    const trEndY = yOf(m.price * niceMaxU);
    const planX = xOf(Math.min(m.planned, niceMaxU));
    const beInRange = m.beUnits !== null && m.beUnits <= niceMaxU;
    const beX = beInRange ? xOf(m.beUnits) : null;
    const beY = beInRange ? yOf(m.beUnits * m.price) : null;

    const gridLines = [0, 0.25, 0.5, 0.75, 1].map(f => {
      const y = padT + plotH * (1 - f);
      const val = Math.round(niceMaxM * f);
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1" />
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#64748b">£${val >= 1000 ? (val / 1000).toFixed(0) + "k" : val}</text>
      `;
    }).join("");

    const xTicks = [0, 0.25, 0.5, 0.75, 1].map(f => {
      const u = Math.round(niceMaxU * f);
      const x = xOf(u);
      return `
        <line x1="${x.toFixed(1)}" y1="${padT + plotH}" x2="${x.toFixed(1)}" y2="${padT + plotH + 5}" stroke="#94a3b8" stroke-width="1" />
        <text x="${x.toFixed(1)}" y="${padT + plotH + 18}" text-anchor="middle" font-size="10.5" fill="#64748b">${u}</text>
      `;
    }).join("");

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;" role="img" aria-label="Interactive Break-Even Chart">
        ${gridLines}
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#64748b" stroke-width="1.5" />
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#64748b" stroke-width="1.5" />
        ${xTicks}
        <text x="${padL + plotW / 2}" y="${H - 5}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#475569">Output / Sales (Units)</text>

        <!-- Fixed Costs Line -->
        <line x1="${padL}" y1="${fcY.toFixed(1)}" x2="${W - padR}" y2="${fcY.toFixed(1)}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6,4" />
        <!-- Total Costs Line -->
        <line x1="${padL}" y1="${fcY.toFixed(1)}" x2="${W - padR}" y2="${tcEndY.toFixed(1)}" stroke="#ef4444" stroke-width="2.6" />
        <!-- Total Revenue Line -->
        <line x1="${padL}" y1="${yOf(0).toFixed(1)}" x2="${W - padR}" y2="${trEndY.toFixed(1)}" stroke="#16a34a" stroke-width="2.6" />

        <!-- Planned Output Vertical Line -->
        <line x1="${planX.toFixed(1)}" y1="${padT}" x2="${planX.toFixed(1)}" y2="${padT + plotH}" stroke="#7c3aed" stroke-width="1.8" stroke-dasharray="4,3" />
        <text x="${Math.min(W - 60, Math.max(padL + 35, planX))}" y="${padT + 12}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#7c3aed">Planned (${m.planned})</text>

        <!-- Break-Even Point Dot -->
        ${beInRange ? `
          <line x1="${beX.toFixed(1)}" y1="${beY.toFixed(1)}" x2="${beX.toFixed(1)}" y2="${padT + plotH}" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="3,3" />
          <circle cx="${beX.toFixed(1)}" cy="${beY.toFixed(1)}" r="6" fill="#f59e0b" stroke="#ffffff" stroke-width="2" />
          <text x="${Math.min(W - 70, Math.max(padL + 45, beX + 8))}" y="${Math.max(padT + 26, beY - 10)}" font-size="11" font-weight="800" fill="#b45309">BE: ${m.beUnits}u</text>
        ` : ""}
      </svg>
      <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:11.5px;margin-top:6px;justify-content:center;">
        <span><strong style="color:#16a34a;">━━</strong> Total Revenue</span>
        <span><strong style="color:#ef4444;">━━</strong> Total Costs</span>
        <span><strong style="color:#64748b;">╌╌</strong> Fixed Costs</span>
        <span><strong style="color:#f59e0b;">●</strong> Break-Even Point</span>
        <span><strong style="color:#7c3aed;">┆</strong> Planned Output</span>
      </div>
    `;
  }

  function pickCalcQuestion(state, LAB) {
    const skills = LAB.calcSkills || [];
    if (!skills.length) return null;
    const skill = state.calcSkillId === "MIXED"
      ? skills[Math.floor(Math.random() * skills.length)]
      : (skills.find(s => s.id === state.calcSkillId) || skills[0]);
    const generated = skill.generate();
    return {
      skillId: skill.id,
      skillName: skill.name,
      category: skill.category,
      formula: skill.formula,
      ...generated
    };
  }

  function buildMatchUpRound(DATA, topic) {
    const pool = [];
    (DATA.lessons || []).forEach(l => {
      if (topic !== "ALL" && l.topic !== topic) return;
      (l.definitions || []).forEach(d => {
        if (d && d.term && (d.def || d.definition)) {
          pool.push({ term: d.term, def: d.def || d.definition, topic: l.topic });
        }
      });
    });
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const chosen = [];
    const seen = new Set();
    for (const item of shuffled) {
      const k = item.term.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      chosen.push(item);
      if (chosen.length >= 5) break;
    }
    const defOptions = [...chosen].map(c => c.def).sort(() => Math.random() - 0.5);
    return { pairs: chosen, defOptions, picks: {}, checked: false };
  }

  function buildFillGapQuestion(LAB, topic, recentIds) {
    const all = (LAB.fillGaps || []).filter(g => topic === "ALL" || g.topic === topic);
    const source = all.length ? all : (LAB.fillGaps || []);
    if (!source.length) return null;
    const fresh = source.filter(g => !(recentIds || []).includes(g.id));
    const pool = fresh.length ? fresh : source;
    const item = pool[Math.floor(Math.random() * pool.length)];
    return { ...item, shuffledChoices: [...item.choices].sort(() => Math.random() - 0.5) };
  }

  function renderFinanceSubTab(state, LAB) {
    const sim = state.simState;
    const m = computeBreakEven(sim);
    if (!state.calcCurrentQ) state.calcCurrentQ = pickCalcQuestion(state, LAB);
    const cq = state.calcCurrentQ;
    const sprintActive = Boolean(state.calcSprintRunning);

    return `
      <!-- 1. INTERACTIVE BREAK-EVEN SIMULATOR -->
      <div class="question-card" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <p class="kicker" style="margin:0;">INTERACTIVE FINANCE SIMULATOR</p>
            <h3 style="margin:2px 0 0 0;font-size:17px;">📈 Live Break-Even Chart &amp; Margin of Safety Explorer</h3>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" data-sim-preset="cost_rise">📈 Supplier Costs +25%</button>
            <button type="button" class="btn btn-outline btn-sm" data-sim-preset="price_cut">🏷️ Cut Price £4</button>
            <button type="button" class="btn btn-outline btn-sm" data-sim-preset="expand">🏭 Larger Premises</button>
            <button type="button" class="btn btn-soft btn-sm" data-sim-preset="reset">↺ Reset</button>
          </div>
        </div>

        <div class="breakeven-kpis" id="sim-kpi-strip">
          <div class="breakeven-kpi">
            <strong id="sim-kpi-be">${m.beUnits !== null ? `${m.beUnits} units` : "Never"}</strong>
            <span>⚖️ Break-Even Point</span>
          </div>
          <div class="breakeven-kpi">
            <strong id="sim-kpi-contrib" style="color:${m.contrib > 0 ? "#0284c7" : "#dc2626"};">£${m.contrib}</strong>
            <span>💷 Contribution / Unit</span>
          </div>
          <div class="breakeven-kpi">
            <strong id="sim-kpi-mos" style="color:${m.mos !== null && m.mos >= 0 ? "#16a34a" : "#dc2626"};">${m.mos !== null ? `${m.mos >= 0 ? "+" : ""}${m.mos} units` : "—"}</strong>
            <span>🛡️ Margin of Safety</span>
          </div>
          <div class="breakeven-kpi">
            <strong id="sim-kpi-profit" style="color:${m.profit >= 0 ? "#16a34a" : "#dc2626"};">${m.profit >= 0 ? "+" : "−"}£${Math.abs(m.profit).toLocaleString()}</strong>
            <span>${m.profit >= 0 ? "📈 Profit" : "📉 Loss"} at Planned Output</span>
          </div>
        </div>

        <div class="breakeven-grid">
          <div class="breakeven-sliders">
            <div class="sim-slider-row">
              <label for="sim-price"><span>🏷️ Selling Price per Unit</span><strong id="sim-val-price">£${sim.price}</strong></label>
              <input type="range" id="sim-price" min="5" max="100" step="1" value="${sim.price}" />
            </div>
            <div class="sim-slider-row">
              <label for="sim-varcost"><span>📦 Variable Cost per Unit</span><strong id="sim-val-varcost">£${sim.varCost}</strong></label>
              <input type="range" id="sim-varcost" min="2" max="70" step="1" value="${sim.varCost}" />
            </div>
            <div class="sim-slider-row">
              <label for="sim-fixed"><span>🏢 Fixed Costs (Rent, Salaries)</span><strong id="sim-val-fixed">£${Number(sim.fixedCost).toLocaleString()}</strong></label>
              <input type="range" id="sim-fixed" min="1000" max="30000" step="500" value="${sim.fixedCost}" />
            </div>
            <div class="sim-slider-row">
              <label for="sim-output"><span>🎯 Planned Sales Output</span><strong id="sim-val-output">${sim.plannedOutput} units</strong></label>
              <input type="range" id="sim-output" min="50" max="1500" step="25" value="${sim.plannedOutput}" />
            </div>
            <div style="font-size:12px;color:var(--text-secondary);padding:8px 10px;border-radius:9px;background:var(--surface-alt);border:1px dashed var(--border);">
              💡 <strong>SQA Formula:</strong> Break-Even = Fixed Costs ÷ (Selling Price − Variable Cost)
            </div>
          </div>
          <div class="breakeven-svg-wrap" id="sim-svg-container">
            ${buildBreakEvenSvg(sim)}
          </div>
        </div>
      </div>

      <!-- 2. BUSINESS FINANCE CALCULATION GYM + 60-SECOND SPRINT -->
      <div class="question-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <p class="kicker" style="margin:0;">${esc(LAB.level.toUpperCase())} FINANCE CALCULATION GYM</p>
            <h3 style="margin:2px 0 0 0;font-size:17px;">🧮 Master SQA Calculations &amp; 60-Second Sprint</h3>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            ${sprintActive
              ? `<span class="badge badge-danger" style="font-size:13px;">⏱️ <span id="calc-sprint-timer">${state.calcSprintSeconds}s</span> · Score: ${state.calcSprintScore || 0}</span>
                 <button type="button" class="btn btn-outline btn-sm" id="btn-calc-sprint-stop">⏹ Stop Sprint</button>`
              : `<span class="badge badge-primary">🏆 Best 60s Sprint: ${state.calcSprintBest || 0}</span>
                 <button type="button" class="btn btn-primary btn-sm" id="btn-calc-sprint-start" style="background:#ea580c;border-color:#ea580c;">⚡ Start 60s Sprint</button>`
            }
          </div>
        </div>

        <div class="calc-gym-skills">
          <button type="button" class="calc-skill-btn ${state.calcSkillId === "MIXED" ? "active" : ""}" data-calc-skill="MIXED">
            <strong style="font-size:13px;display:block;">🔀 Mixed Workout</strong>
            <span style="font-size:11.5px;color:var(--text-muted);">All ${(LAB.calcSkills || []).length} SQA formulas</span>
          </button>
          ${(LAB.calcSkills || []).map(sk => {
            const mastery = Math.min(5, Number(state.calcMastery[sk.id]) || 0);
            return `
              <button type="button" class="calc-skill-btn ${state.calcSkillId === sk.id ? "active" : ""}" data-calc-skill="${esc(sk.id)}">
                <strong style="font-size:12.5px;display:block;">${esc(sk.name)}</strong>
                <span style="font-size:11px;color:var(--text-muted);">${mastery >= 5 ? "★ Mastered" : mastery >= 3 ? "Secure" : `${mastery}/5`}</span>
                <div class="calc-mastery-bar">
                  ${[1, 2, 3, 4, 5].map(n => `<span class="calc-mastery-seg ${n <= mastery ? "filled" : ""}"></span>`).join("")}
                </div>
              </button>
            `;
          }).join("")}
        </div>

        ${state.calcSprintSummary ? `
          <div class="feedback-box full-marks" style="margin-bottom:12px;">
            <strong>🏁 60-Second Sprint Finished!</strong> You solved <strong>${state.calcSprintSummary.score}</strong> calculation${state.calcSprintSummary.score === 1 ? "" : "s"} (Best: ${state.calcSprintBest})!
          </div>
        ` : ""}

        ${cq ? `
          <div style="padding:14px;border-radius:12px;background:var(--surface-alt);border:1.5px solid var(--border);">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
              <span class="badge badge-primary">${esc(cq.category)} · ${esc(cq.skillName)}</span>
              <span style="font-size:12px;color:var(--text-muted);">${esc(cq.formula)}</span>
            </div>
            <p style="font-size:15.5px;font-weight:700;line-height:1.5;white-space:pre-line;margin:8px 0 12px 0;">${esc(cq.prompt)}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <input type="text" id="calc-gym-input" inputmode="decimal" placeholder="Enter answer (e.g. ${cq.unit === ":1" ? "1.5" : cq.unit === "%" ? "25" : "400"})" value="${esc(state.calcInputVal || "")}" style="max-width:220px;font-size:15px;font-weight:700;padding:8px 11px;" ${state.calcFeedback ? "disabled" : ""} />
              <span style="font-weight:800;font-size:14px;color:var(--text-secondary);">${esc(cq.unit)}</span>
              ${!state.calcFeedback
                ? `<button type="button" class="btn btn-primary btn-sm" id="btn-calc-check">✓ Check Answer</button>`
                : `<button type="button" class="btn btn-primary btn-sm" id="btn-calc-next">Next Calculation →</button>`
              }
            </div>
            ${state.calcFeedback ? `
              <div class="feedback-box ${state.calcFeedback.correct ? "full-marks" : "zero-marks"}" style="margin-top:12px;">
                <strong style="display:block;margin-bottom:4px;">${state.calcFeedback.correct ? "✅ Correct! Great calculation!" : `❌ Not quite — the correct answer is ${cq.unit === "£" ? "£" + Number(cq.answer).toLocaleString() : cq.answer + " " + cq.unit}`}</strong>
                <div style="font-size:13px;line-height:1.5;">
                  ${(cq.steps || []).map(st => `<div>• ${esc(st)}</div>`).join("")}
                </div>
              </div>
            ` : ""}
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderGapBusterSubTab(state, LAB) {
    const items = LAB.gapBuster || [];
    if (!items.length) return "";
    const idx = Math.max(0, Math.min(state.gapIndex || 0, items.length - 1));
    const item = items[idx];
    const solvedSet = new Set(state.gapBusterSolved || []);
    const isAnswered = state.gapSelected !== null;
    const isRight = isAnswered && state.gapSelected === item.correct;
    const pct = Math.round((solvedSet.size / items.length) * 100);

    return `
      <div class="question-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <p class="kicker" style="margin:0;">SQA COURSE REPORT · COMMONLY DROPPED MARKS</p>
            <h3 style="margin:2px 0 0 0;font-size:18px;">🎯 ${esc(LAB.level)} Gap Buster (${solvedSet.size}/${items.length} Traps Busted)</h3>
          </div>
          <span class="badge ${solvedSet.size === items.length ? "badge-success" : "badge-primary"}">${pct}% Exam-Trap Proof</span>
        </div>

        <div class="quizzer-progress-track" style="margin-bottom:12px;">
          <div class="quizzer-progress-fill" style="width:${pct}%;"></div>
        </div>

        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:14px;">
          ${items.map((it, i) => `
            <button type="button" class="btn btn-sm ${i === idx ? "btn-primary" : "btn-outline"}" data-gap-jump="${i}" style="padding:4px 9px;font-size:12px;${solvedSet.has(it.id) && i !== idx ? "border-color:#16a34a;color:#15803d;background:#f0fdf4;" : ""}">
              ${solvedSet.has(it.id) ? "✓ " : ""}${i + 1}
            </button>
          `).join("")}
        </div>

        <div style="padding:14px;border-radius:12px;background:var(--surface-alt);border:1.5px solid var(--border);">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
            <span class="badge badge-warning">⚠️ Trap #${idx + 1}: ${esc(item.trapTitle)}</span>
            <span class="badge badge-primary">${esc(item.topic)}</span>
          </div>
          <h4 style="margin:0 0 12px 0;font-size:16.5px;line-height:1.45;">${esc(item.q)}</h4>

          <div style="display:flex;flex-direction:column;gap:8px;">
            ${item.options.map((opt, oIdx) => {
              let cls = "";
              if (isAnswered) {
                if (oIdx === item.correct) cls = "opt-correct";
                else if (oIdx === state.gapSelected) cls = "opt-wrong";
                else cls = "opt-dim";
              }
              return `
                <button type="button" class="quizzer-opt-btn ${cls}" data-gap-opt="${oIdx}" ${isAnswered ? "disabled" : ""}>
                  <span class="quizzer-letter">${String.fromCharCode(65 + oIdx)}</span>
                  <span style="flex:1;">${esc(opt)}</span>
                </button>
              `;
            }).join("")}
          </div>

          ${isAnswered ? `
            <div class="feedback-box ${isRight ? "full-marks" : "zero-marks"}" style="margin-top:14px;">
              <strong style="display:block;font-size:14.5px;margin-bottom:4px;">
                ${isRight ? "✅ Trap Busted! You avoided this classic SQA mistake!" : "❌ Watch out — that's the exact trap pupils fall into!"}
              </strong>
              <p style="margin:0 0 12px 0;font-size:13.5px;line-height:1.5;">
                <strong>🏴󠁧󠁢󠁳󠁣󠁴󠁿 SQA Examiner Note:</strong> ${esc(item.examinerNote)}
              </p>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-primary btn-sm" id="btn-gap-next">
                  ${idx + 1 < items.length ? "Next SQA Trap →" : "Review Trap 1 →"}
                </button>
                <button type="button" class="btn btn-outline btn-sm" data-gap-open-lesson="${esc(item.topic)}||${esc(item.lessonTitle)}">
                  ▶ Read Matching Lesson: ${esc(item.lessonTitle)}
                </button>
              </div>
            </div>
          ` : ""}
        </div>
      </div>
    `;
  }

  function renderGamesSubTab(state, DATA, LAB) {
    const topics = Object.keys(DATA.courseAreas || {});
    if (state.gameMode === "matchup") {
      if (!state.matchUpRound) state.matchUpRound = buildMatchUpRound(DATA, state.gameTopic || "ALL");
      const r = state.matchUpRound;
      const rightCount = r.checked
        ? r.pairs.filter((p, i) => r.picks[i] === p.def).length
        : 0;

      return `
        <div class="question-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <div>
              <p class="kicker" style="margin:0;">INTERACTIVE REVISION GAMES</p>
              <h3 style="margin:2px 0 0 0;font-size:17.5px;">🧩 SQA Key Terms Match-Up</h3>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <button type="button" class="btn btn-primary btn-sm" data-game-mode="matchup">🧩 Match-Up</button>
              <button type="button" class="btn btn-outline btn-sm" data-game-mode="fillgaps">✏️ Fill-the-Gaps</button>
              <select id="game-topic-select" style="width:auto;padding:6px 9px;font-size:12.5px;">
                <option value="ALL" ${state.gameTopic === "ALL" ? "selected" : ""}>All 5 Course Areas</option>
                ${topics.map(t => `<option value="${esc(t)}" ${state.gameTopic === t ? "selected" : ""}>${esc(t)}</option>`).join("")}
              </select>
            </div>
          </div>

          <p style="margin:0 0 10px 0;font-size:13px;color:var(--text-secondary);">Match each SQA Business term on the left to its exact definition on the right:</p>

          ${r.pairs.map((p, i) => {
            const picked = r.picks[i] || "";
            const rowCls = r.checked ? (picked === p.def ? "is-right" : "is-wrong") : "";
            return `
              <div class="matchup-row ${rowCls}">
                <div>
                  <strong style="font-size:14px;">${i + 1}. ${esc(p.term)}</strong>
                  <small style="display:block;font-size:11px;color:var(--text-muted);">${esc(p.topic)}</small>
                </div>
                <div>
                  <select data-matchup-pick="${i}" style="width:100%;padding:7px 9px;font-size:13px;" ${r.checked ? "disabled" : ""}>
                    <option value="">-- Choose matching definition --</option>
                    ${r.defOptions.map(def => `<option value="${esc(def)}" ${picked === def ? "selected" : ""}>${esc(def)}</option>`).join("")}
                  </select>
                  ${r.checked && picked !== p.def ? `<small style="display:block;margin-top:4px;color:#15803d;font-weight:700;">✓ Correct: ${esc(p.def)}</small>` : ""}
                </div>
              </div>
            `;
          }).join("")}

          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px;">
            ${!r.checked
              ? `<button type="button" class="btn btn-primary btn-sm" id="btn-matchup-check">✅ Check My Matches</button>`
              : `<span class="badge ${rightCount === r.pairs.length ? "badge-success" : "badge-warning"}" style="font-size:13px;">Score: ${rightCount}/${r.pairs.length}</span>`
            }
            <button type="button" class="btn btn-soft btn-sm" id="btn-matchup-new">🔄 New 5 Pairs</button>
          </div>
        </div>
      `;
    }

    // Fill-the-Gaps mode
    if (!state.fillGapCurrent) state.fillGapCurrent = buildFillGapQuestion(LAB, state.gameTopic || "ALL", state.fillGapRecent);
    const fg = state.fillGapCurrent;
    const isAnswered = state.fillGapSelected !== null && state.fillGapSelected !== undefined;
    const isRight = isAnswered && state.fillGapSelected === fg?.answer;

    return `
      <div class="question-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div>
            <p class="kicker" style="margin:0;">INTERACTIVE REVISION GAMES</p>
            <h3 style="margin:2px 0 0 0;font-size:17.5px;">✏️ SQA Fill-the-Gaps</h3>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" data-game-mode="matchup">🧩 Match-Up</button>
            <button type="button" class="btn btn-primary btn-sm" data-game-mode="fillgaps">✏️ Fill-the-Gaps</button>
            <select id="game-topic-select" style="width:auto;padding:6px 9px;font-size:12.5px;">
              <option value="ALL" ${state.gameTopic === "ALL" ? "selected" : ""}>All 5 Course Areas</option>
              ${topics.map(t => `<option value="${esc(t)}" ${state.gameTopic === t ? "selected" : ""}>${esc(t)}</option>`).join("")}
            </select>
          </div>
        </div>

        ${fg ? `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-primary">${esc(fg.topic)}</span>
            <span class="badge badge-success">🔥 Fill-the-Gaps Streak: ${state.fillGapStreak || 0}</span>
          </div>
          <div class="fillgap-sentence">
            ${esc(fg.before)}<span class="fillgap-blank">${isAnswered ? esc(state.fillGapSelected) : "___________"}</span>${esc(fg.after)}
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;">
            ${(fg.shuffledChoices || fg.choices).map(ch => {
              let cls = "";
              if (isAnswered) {
                if (ch === fg.answer) cls = "opt-correct";
                else if (ch === state.fillGapSelected) cls = "opt-wrong";
                else cls = "opt-dim";
              }
              return `
                <button type="button" class="quizzer-opt-btn ${cls}" data-fillgap-choice="${esc(ch)}" style="justify-content:center;font-weight:700;" ${isAnswered ? "disabled" : ""}>
                  ${esc(ch)}
                </button>
              `;
            }).join("")}
          </div>
          ${isAnswered ? `
            <div class="feedback-box ${isRight ? "full-marks" : "zero-marks"}" style="margin-top:12px;">
              <strong style="display:block;margin-bottom:4px;">${isRight ? "✅ Spot on!" : `❌ The missing SQA term is "${fg.answer}"`}</strong>
              <p style="margin:0 0 10px 0;font-size:13.5px;">💡 ${esc(fg.explanation)}</p>
              <button type="button" class="btn btn-primary btn-sm" id="btn-fillgap-next">Next Sentence →</button>
            </div>
          ` : ""}
        ` : ""}
      </div>
    `;
  }

  function renderRevisionLabTab(state, DATA) {
    const LAB = window.REVISION_LAB_DATA;
    if (!LAB) return "";
    ensureLabState(state, LAB);
    const sub = state.revLabSubTab || "finance";
    const solvedCount = (state.gapBusterSolved || []).length;
    const totalGaps = (LAB.gapBuster || []).length;

    return `
      <section class="section-panel">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <p class="kicker" style="margin:0;">INTERACTIVE REVISION LAB · ${esc(LAB.level.toUpperCase())}</p>
            <h2 style="margin:2px 0 0 0;">🧮 Finance Sim, Gap Buster &amp; Quick Games</h2>
          </div>
        </div>

        <div class="revlab-subtabs no-print">
          <button type="button" class="revlab-subtab-btn ${sub === "finance" ? "active" : ""}" data-revlab-subtab="finance">📈 Break-Even Sim &amp; Calc Gym</button>
          <button type="button" class="revlab-subtab-btn ${sub === "gapbuster" ? "active" : ""}" data-revlab-subtab="gapbuster">🎯 SQA Gap Buster (${solvedCount}/${totalGaps})</button>
          <button type="button" class="revlab-subtab-btn ${sub === "games" ? "active" : ""}" data-revlab-subtab="games">🧩 Match-Up &amp; Fill-the-Gaps</button>
        </div>

        ${sub === "finance" ? renderFinanceSubTab(state, LAB) : ""}
        ${sub === "gapbuster" ? renderGapBusterSubTab(state, LAB) : ""}
        ${sub === "games" ? renderGamesSubTab(state, DATA, LAB) : ""}
      </section>
    `;
  }

  function renderLessonWorksheetModal(state, DATA) {
    const ws = state.worksheetModal;
    if (!ws || !ws.lessonTitle) return "";
    const lesson = (DATA.lessons || []).find(l => l.title === ws.lessonTitle) || (DATA.lessons || [])[0];
    if (!lesson) return "";
    const LAB = window.REVISION_LAB_DATA || { level: "SQA", scqf: "" };
    const guide = (window.SQA_LESSON_GUIDES && window.SQA_LESSON_GUIDES[lesson.title]) || null;
    const showKey = Boolean(ws.showAnswers);
    const defs = (lesson.definitions || []).slice(0, 5);
    const specOutcomes = (guide && Array.isArray(guide.specOutcomes) ? guide.specOutcomes : []).slice(0, 4);
    const matchedQs = (DATA.questions || []).filter(q =>
      String(q.topic || "").toLowerCase() === String(lesson.topic || "").toLowerCase()
    ).slice(0, 3);
    const tasks = (lesson.tasks && lesson.tasks.length ? lesson.tasks : (guide?.tasks || [])).slice(0, 3);
    const examQs = matchedQs.length ? matchedQs : tasks.map((t, i) => ({
      question: typeof t === "string" ? t : (t.q || t.prompt || ""),
      marks: (typeof t === "object" && t.marks) ? t.marks : 2,
      solution: (typeof t === "object" && (t.answer || t.model)) ? (t.answer || t.model) : (lesson.model || guide?.model || "")
    }));

    return `
      <div id="lesson-worksheet-modal" class="parents-report-backdrop" role="dialog" aria-modal="true" aria-label="Printable A4 Lesson Worksheet">
        <div class="parents-report-sheet">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;padding-bottom:10px;border-bottom:2px solid var(--primary);margin-bottom:12px;">
            <div>
              <p class="kicker" style="margin:0;">${esc(LAB.level.toUpperCase())} BUSINESS MANAGEMENT · PRINTABLE A4 WORKSHEET ${showKey ? "(TEACHER ANSWER KEY)" : "(PUPIL COPY)"}</p>
              <h2 style="margin:3px 0 0 0;font-size:20px;">${esc(lesson.title)}</h2>
              <p style="margin:3px 0 0 0;font-size:12.5px;color:#475569;">Course Area: <strong>${esc(lesson.topic)}</strong> · ${esc(LAB.scqf)}</p>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;" class="no-print">
              <button type="button" class="btn ${showKey ? "btn-outline" : "btn-soft"} btn-sm" id="btn-ws-toggle-answers">
                ${showKey ? "📝 Switch to Pupil Copy" : "🔑 Show Teacher Answers"}
              </button>
              <button type="button" class="btn btn-primary btn-sm" id="btn-ws-do-print">🖨️ Print A4 Sheet</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-ws-close">✕ Close</button>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:12px;margin-bottom:14px;font-size:13px;font-weight:700;">
            <div>Name: ___________________________</div>
            <div>Class: ____________</div>
            <div>Date: ____________</div>
          </div>

          ${specOutcomes.length ? `
            <div style="padding:9px 12px;border-radius:8px;background:#f8fafc;border:1px solid #cbd5e1;margin-bottom:12px;font-size:12.5px;">
              <strong>Learning Intentions (SQA Spec):</strong>
              <ul style="margin:4px 0 0 18px;padding:0;">
                ${specOutcomes.map(o => `<li>${esc(o)}</li>`).join("")}
              </ul>
            </div>
          ` : ""}

          ${defs.length ? `
            <div style="margin-bottom:14px;">
              <h3 style="font-size:14.5px;margin:0 0 6px 0;color:var(--primary);">Section A: Key Business Terminology (${defs.length} marks)</h3>
              <p style="font-size:12px;margin:0 0 8px 0;color:#475569;">Define each SQA key term clearly in your own words:</p>
              ${defs.map((d, i) => `
                <div style="margin-bottom:10px;">
                  <strong style="font-size:13px;">${i + 1}. ${esc(d.term)}</strong>
                  ${showKey
                    ? `<div class="worksheet-answer-key"><strong>Answer:</strong> ${esc(d.def || d.definition || "")}</div>`
                    : `<div class="worksheet-write-line"></div><div class="worksheet-write-line"></div>`
                  }
                </div>
              `).join("")}
            </div>
          ` : ""}

          ${examQs.length ? `
            <div>
              <h3 style="font-size:14.5px;margin:0 0 6px 0;color:var(--primary);">Section B: SQA Exam-Style Questions</h3>
              ${examQs.map((q, i) => {
                const qText = q.question || q.prompt || q.text || "";
                const qMarks = Number(q.marks) || 2;
                const lineCount = Math.min(6, Math.max(2, qMarks + 1));
                return `
                  <div style="margin-bottom:13px;">
                    <strong style="font-size:13px;">Q${i + 1}. ${esc(qText)} (${qMarks} ${qMarks === 1 ? "mark" : "marks"})</strong>
                    ${showKey
                      ? `<div class="worksheet-answer-key"><strong>SQA Marking Guidance:</strong> ${esc(q.solution || q.modelAnswer || "Award 1 mark per valid developed business point up to max marks.")}</div>`
                      : Array.from({ length: lineCount }).map(() => `<div class="worksheet-write-line"></div>`).join("")
                    }
                  </div>
                `;
              }).join("")}
            </div>
          ` : ""}
        </div>
      </div>
    `;
  }

  function bindRevisionLabEvents(ctx) {
    const { state, DATA, saveLocalState, render, touchDailyStreak } = ctx;
    const LAB = window.REVISION_LAB_DATA;
    if (!LAB) return;

    document.querySelectorAll("[data-revlab-subtab]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.revLabSubTab = btn.getAttribute("data-revlab-subtab") || "finance";
        render();
      });
    });

    // Live Break-Even Sliders (60fps DOM update without full re-render!)
    const updateSimDom = () => {
      const m = computeBreakEven(state.simState);
      const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      setTxt("sim-val-price", `£${m.price}`);
      setTxt("sim-val-varcost", `£${m.varCost}`);
      setTxt("sim-val-fixed", `£${m.fixedCost.toLocaleString()}`);
      setTxt("sim-val-output", `${m.planned} units`);
      setTxt("sim-kpi-be", m.beUnits !== null ? `${m.beUnits} units` : "Never");
      const cEl = document.getElementById("sim-kpi-contrib");
      if (cEl) { cEl.textContent = `£${m.contrib}`; cEl.style.color = m.contrib > 0 ? "#0284c7" : "#dc2626"; }
      const mosEl = document.getElementById("sim-kpi-mos");
      if (mosEl) {
        mosEl.textContent = m.mos !== null ? `${m.mos >= 0 ? "+" : ""}${m.mos} units` : "—";
        mosEl.style.color = (m.mos !== null && m.mos >= 0) ? "#16a34a" : "#dc2626";
      }
      const pEl = document.getElementById("sim-kpi-profit");
      if (pEl) {
        pEl.textContent = `${m.profit >= 0 ? "+" : "−"}£${Math.abs(m.profit).toLocaleString()}`;
        pEl.style.color = m.profit >= 0 ? "#16a34a" : "#dc2626";
      }
      const svgWrap = document.getElementById("sim-svg-container");
      if (svgWrap) svgWrap.innerHTML = buildBreakEvenSvg(state.simState);
    };

    const bindSlider = (id, key) => {
      document.getElementById(id)?.addEventListener("input", e => {
        state.simState[key] = Number(e.target.value);
        updateSimDom();
      });
    };
    bindSlider("sim-price", "price");
    bindSlider("sim-varcost", "varCost");
    bindSlider("sim-fixed", "fixedCost");
    bindSlider("sim-output", "plannedOutput");

    document.querySelectorAll("[data-sim-preset]").forEach(btn => {
      btn.addEventListener("click", () => {
        const p = btn.getAttribute("data-sim-preset");
        const def = LAB.defaultSim || { price: 25, varCost: 10, fixedCost: 6000, plannedOutput: 550 };
        if (p === "reset") state.simState = { ...def };
        else if (p === "cost_rise") state.simState.varCost = Math.min(70, Math.round(state.simState.varCost * 1.25));
        else if (p === "price_cut") state.simState.price = Math.max(5, state.simState.price - 4);
        else if (p === "expand") { state.simState.fixedCost = Math.min(30000, state.simState.fixedCost + 2500); state.simState.plannedOutput = Math.min(1500, state.simState.plannedOutput + 200); }
        render();
      });
    });

    // Finance Calculation Gym
    document.querySelectorAll("[data-calc-skill]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.calcSkillId = btn.getAttribute("data-calc-skill") || "MIXED";
        state.calcCurrentQ = pickCalcQuestion(state, LAB);
        state.calcInputVal = "";
        state.calcFeedback = null;
        render();
      });
    });

    const checkCalcAnswer = () => {
      const cq = state.calcCurrentQ;
      const inp = document.getElementById("calc-gym-input");
      if (!cq || !inp) return;
      const raw = String(inp.value || "").replace(/[£%,\s]|(:1)|units|times/gi, "").trim();
      if (!raw) return;
      const num = Number(raw);
      const ok = Number.isFinite(num) && Math.abs(num - Number(cq.answer)) <= 0.06;
      state.calcInputVal = inp.value;
      if (ok) {
        state.calcMastery[cq.skillId] = Math.min(5, (Number(state.calcMastery[cq.skillId]) || 0) + 1);
        touchDailyStreak();
        if (state.calcSprintRunning) {
          state.calcSprintScore = (Number(state.calcSprintScore) || 0) + 1;
          state.calcCurrentQ = pickCalcQuestion(state, LAB);
          state.calcInputVal = "";
          state.calcFeedback = null;
          saveLocalState();
          render();
          document.getElementById("calc-gym-input")?.focus();
          return;
        }
      }
      state.calcFeedback = { correct: ok };
      saveLocalState();
      render();
    };

    document.getElementById("btn-calc-check")?.addEventListener("click", checkCalcAnswer);
    document.getElementById("calc-gym-input")?.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        checkCalcAnswer();
      }
    });
    document.getElementById("btn-calc-next")?.addEventListener("click", () => {
      state.calcCurrentQ = pickCalcQuestion(state, LAB);
      state.calcInputVal = "";
      state.calcFeedback = null;
      render();
      document.getElementById("calc-gym-input")?.focus();
    });

    const stopSprint = (saveSummary = false) => {
      if (state.calcSprintTimerId) {
        clearInterval(state.calcSprintTimerId);
        state.calcSprintTimerId = null;
      }
      if (saveSummary) {
        const sc = Number(state.calcSprintScore) || 0;
        if (sc > (Number(state.calcSprintBest) || 0)) state.calcSprintBest = sc;
        state.calcSprintSummary = { score: sc };
        saveLocalState();
      }
      state.calcSprintRunning = false;
      render();
    };

    document.getElementById("btn-calc-sprint-start")?.addEventListener("click", () => {
      stopSprint(false);
      state.calcSprintRunning = true;
      state.calcSprintSeconds = 60;
      state.calcSprintScore = 0;
      state.calcSprintSummary = null;
      state.calcSkillId = "MIXED";
      state.calcCurrentQ = pickCalcQuestion(state, LAB);
      state.calcInputVal = "";
      state.calcFeedback = null;
      state.calcSprintTimerId = setInterval(() => {
        state.calcSprintSeconds = Math.max(0, (Number(state.calcSprintSeconds) || 0) - 1);
        const tEl = document.getElementById("calc-sprint-timer");
        if (tEl) tEl.textContent = `${state.calcSprintSeconds}s`;
        if (state.calcSprintSeconds <= 0) stopSprint(true);
      }, 1000);
      render();
      document.getElementById("calc-gym-input")?.focus();
    });
    document.getElementById("btn-calc-sprint-stop")?.addEventListener("click", () => stopSprint(true));

    // Gap Buster
    document.querySelectorAll("[data-gap-jump]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.gapIndex = Number(btn.getAttribute("data-gap-jump")) || 0;
        state.gapSelected = null;
        render();
      });
    });

    document.querySelectorAll("[data-gap-opt]").forEach(btn => {
      btn.addEventListener("click", () => {
        const items = LAB.gapBuster || [];
        const item = items[state.gapIndex || 0];
        if (!item) return;
        const picked = Number(btn.getAttribute("data-gap-opt"));
        state.gapSelected = picked;
        if (picked === item.correct) {
          state.gapBusterSolved = Array.from(new Set([...(state.gapBusterSolved || []), item.id]));
          touchDailyStreak();
          saveLocalState();
        }
        render();
      });
    });

    document.getElementById("btn-gap-next")?.addEventListener("click", () => {
      const len = (LAB.gapBuster || []).length || 1;
      state.gapIndex = ((state.gapIndex || 0) + 1) % len;
      state.gapSelected = null;
      render();
    });

    document.querySelectorAll("[data-gap-open-lesson]").forEach(btn => {
      btn.addEventListener("click", () => {
        const [topic, title] = (btn.getAttribute("data-gap-open-lesson") || "").split("||");
        if (topic) state.lessonTopic = topic;
        if (title) state.lessonTitle = title;
        state.activeTab = "lessons";
        render();
      });
    });

    // Match-Up & Fill-the-Gaps
    document.querySelectorAll("[data-game-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.gameMode = btn.getAttribute("data-game-mode") || "matchup";
        render();
      });
    });

    document.getElementById("game-topic-select")?.addEventListener("change", e => {
      state.gameTopic = e.target.value || "ALL";
      state.matchUpRound = buildMatchUpRound(DATA, state.gameTopic);
      state.fillGapCurrent = buildFillGapQuestion(LAB, state.gameTopic, []);
      state.fillGapSelected = null;
      render();
    });

    document.querySelectorAll("[data-matchup-pick]").forEach(sel => {
      sel.addEventListener("change", e => {
        const idx = Number(sel.getAttribute("data-matchup-pick"));
        if (state.matchUpRound) {
          state.matchUpRound.picks[idx] = e.target.value;
        }
      });
    });

    document.getElementById("btn-matchup-check")?.addEventListener("click", () => {
      if (!state.matchUpRound) return;
      state.matchUpRound.checked = true;
      touchDailyStreak();
      render();
    });

    document.getElementById("btn-matchup-new")?.addEventListener("click", () => {
      state.matchUpRound = buildMatchUpRound(DATA, state.gameTopic || "ALL");
      render();
    });

    document.querySelectorAll("[data-fillgap-choice]").forEach(btn => {
      btn.addEventListener("click", () => {
        const ch = btn.getAttribute("data-fillgap-choice");
        if (!state.fillGapCurrent) return;
        state.fillGapSelected = ch;
        if (ch === state.fillGapCurrent.answer) {
          state.fillGapStreak = (Number(state.fillGapStreak) || 0) + 1;
          touchDailyStreak();
        } else {
          state.fillGapStreak = 0;
        }
        state.fillGapRecent = [...(state.fillGapRecent || []), state.fillGapCurrent.id].slice(-12);
        render();
      });
    });

    document.getElementById("btn-fillgap-next")?.addEventListener("click", () => {
      state.fillGapCurrent = buildFillGapQuestion(LAB, state.gameTopic || "ALL", state.fillGapRecent);
      state.fillGapSelected = null;
      render();
    });

    // Printable A4 Lesson Worksheet Modal
    document.getElementById("btn-open-lesson-worksheet")?.addEventListener("click", e => {
      const title = e.currentTarget?.getAttribute?.("data-worksheet-lesson") || state.lessonTitle;
      state.worksheetModal = { lessonTitle: title, showAnswers: false };
      render();
    });

    document.getElementById("btn-ws-toggle-answers")?.addEventListener("click", () => {
      if (state.worksheetModal) {
        state.worksheetModal.showAnswers = !state.worksheetModal.showAnswers;
        render();
      }
    });

    document.getElementById("btn-ws-close")?.addEventListener("click", () => {
      state.worksheetModal = null;
      document.body.classList.remove("printing-worksheet");
      render();
    });

    document.getElementById("lesson-worksheet-modal")?.addEventListener("click", e => {
      if (e.target && e.target.id === "lesson-worksheet-modal") {
        state.worksheetModal = null;
        document.body.classList.remove("printing-worksheet");
        render();
      }
    });

    document.getElementById("btn-ws-do-print")?.addEventListener("click", () => {
      document.body.classList.add("printing-worksheet");
      const cleanup = () => {
        document.body.classList.remove("printing-worksheet");
        window.removeEventListener("afterprint", cleanup);
      };
      window.addEventListener("afterprint", cleanup);
      try { window.print(); } catch {}
      setTimeout(cleanup, 2500);
    });
  }

  window.RevisionLab = {
    renderRevisionLabTab,
    renderLessonWorksheetModal,
    bindRevisionLabEvents
  };
})();
