/* ═══════════════════════════════════════
   LawBuddy — app.js
   South African Legal Rights Application

   AI analysis runs through a serverless function (/api/analyse)
   which calls OpenRouter's free tier. The API key lives in
   Vercel environment variables, never in this file.
   ═══════════════════════════════════════ */

// ─── STATE ──────────────────────────────
let selectedCategory = "";
let currentLawyerName = "";

// ─── SA LAWS DATABASE (About page) ──────
const SA_LAWS = [
  "Constitution of SA, 1996",
  "Bill of Rights (Chapter 2)",
  "Labour Relations Act 66 of 1995",
  "Basic Conditions of Employment Act 75 of 1997",
  "Employment Equity Act 55 of 1998",
  "National Minimum Wage Act 9 of 2018",
  "Occupational Health & Safety Act 85 of 1993",
  "Compensation for Occupational Injuries Act",
  "Unemployment Insurance Act 63 of 2001",
  "Skills Development Act 97 of 1998",
  "Consumer Protection Act 68 of 2008",
  "National Credit Act 34 of 2005",
  "Electronic Communications & Transactions Act",
  "Consumer Affairs (Unfair Business Practices) Act",
  "Rental Housing Act 50 of 1999",
  "Prevention of Illegal Eviction Act 19 of 1998",
  "Housing Act 107 of 1997",
  "Sectional Titles Act 95 of 1986",
  "Sectional Titles Schemes Management Act",
  "Criminal Procedure Act 51 of 1977",
  "South African Police Service Act 68 of 1995",
  "Domestic Violence Act 116 of 1998",
  "Protection from Harassment Act 17 of 2011",
  "Firearms Control Act 60 of 2000",
  "Prevention and Combating of Corrupt Activities Act",
  "Promotion of Equality and Prevention of Unfair Discrimination Act 4 of 2000",
  "Hate Crimes and Hate Speech Bill",
  "Divorce Act 70 of 1979",
  "Maintenance Act 99 of 1998",
  "Children's Act 38 of 2005",
  "Recognition of Customary Marriages Act 120 of 1998",
  "Civil Union Act 17 of 2006",
  "Intestate Succession Act 81 of 1987",
  "Debt Collectors Act 114 of 1998",
  "Insolvency Act 24 of 1936",
  "Prescription Act 68 of 1969",
  "Magistrates Courts Act (debt judgment)",
  "Protection of Personal Information Act (POPIA) 4 of 2013",
  "Cybercrimes Act 19 of 2020",
  "National Health Act 61 of 2003",
  "Mental Health Care Act 17 of 2002",
  "Medical Schemes Act 131 of 1998",
  "Medicines and Related Substances Act",
  "South African Schools Act 84 of 1996",
  "Higher Education Act 101 of 1997",
  "Immigration Act 13 of 2002",
  "Refugees Act 130 of 1998",
  "Restitution of Land Rights Act 22 of 1994",
  "Extension of Security of Tenure Act 62 of 1997",
  "Administrative Justice Act 3 of 2000",
  "Promotion of Access to Information Act 2 of 2000",
];

// ─── LAWYERS DATA ────────────────────────
const LAWYERS = [
  { name:"Zanele Mokoena",       initials:"ZM", spec:"Labour & Employment Law",    rating:"4.9", cases:"340+", exp:"12 yrs", area:"Labour",   free:true  },
  { name:"Sipho Dlamini",        initials:"SD", spec:"Consumer Rights & Civil",    rating:"4.8", cases:"210+", exp:"9 yrs",  area:"Consumer", free:true  },
  { name:"Priya Naidoo",         initials:"PN", spec:"Family & Matrimonial Law",   rating:"5.0", cases:"180+", exp:"15 yrs", area:"Family",   free:true  },
  { name:"Kagiso Sithole",       initials:"KS", spec:"Criminal Defence Law",       rating:"4.7", cases:"290+", exp:"11 yrs", area:"Criminal", free:false },
  { name:"Melissa van der Berg", initials:"MV", spec:"Tenant & Property Law",      rating:"4.9", cases:"150+", exp:"8 yrs",  area:"Tenant",   free:true  },
  { name:"Thabo Khumalo",        initials:"TK", spec:"Labour Law & CCMA Disputes", rating:"4.8", cases:"410+", exp:"18 yrs", area:"Labour",   free:true  },
  { name:"Ayesha Jacobs",        initials:"AJ", spec:"Debt & Credit Law",          rating:"4.7", cases:"200+", exp:"7 yrs",  area:"Debt",     free:true  },
  { name:"Brendan Olivier",      initials:"BO", spec:"Criminal & Constitutional",  rating:"4.8", cases:"320+", exp:"14 yrs", area:"Criminal", free:true  },
];

// ═══════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════
function showView(id) {
  document.querySelectorAll(".lb-view").forEach(v => v.classList.remove("active"));
  document.getElementById("view-" + id).classList.add("active");
  document.querySelectorAll(".lb-nav-btn").forEach(b => b.classList.remove("active"));
  const navMap = { home:"nav-home", results:"nav-home", loading:"nav-home", lawyers:"nav-lawyers", about:"nav-about" };
  const navEl = document.getElementById(navMap[id]);
  if (navEl) navEl.classList.add("active");
  if (id === "lawyers") renderLawyers("All");
  if (id === "about")   renderLaws();
  window.scrollTo(0, 0);
}

function toggleMobileMenu() {
  const nav = document.querySelector(".lb-nav");
  const isOpen = nav.style.display === "flex";
  nav.style.display = isOpen ? "none" : "flex";
  nav.style.flexDirection = "column";
  nav.style.position = "absolute";
  nav.style.top = "60px"; nav.style.left = "0"; nav.style.right = "0";
  nav.style.background = "var(--navy)";
  nav.style.padding = "10px";
  nav.style.borderBottom = "1px solid var(--gold-border)";
  nav.style.zIndex = "99";
}

// ═══════════════════════════════════════
// CATEGORY SELECTION
// ═══════════════════════════════════════
function selectCategory(el, cat) {
  document.querySelectorAll("#category-pills .lb-pill").forEach(p => p.classList.remove("selected"));
  el.classList.add("selected");
  selectedCategory = cat;
}

document.addEventListener("DOMContentLoaded", () => {
  const ta = document.getElementById("lb-grievance-input");
  if (ta) ta.addEventListener("input", () => {
    document.getElementById("char-count").textContent = ta.value.length;
  });
  renderLawyers("All");
});

// ═══════════════════════════════════════
// ANALYSE — calls our own /api/analyse endpoint
// (the serverless function holds the OpenRouter key)
// ═══════════════════════════════════════
async function analyzeGrievance() {
  const text = document.getElementById("lb-grievance-input").value.trim();
  if (text.length < 20) {
    showToast("⚠ Please describe your situation in more detail.");
    return;
  }

  const btn = document.getElementById("lb-analyze-btn");
  btn.disabled = true;
  showView("loading");

  const loadingMessages = [
    "Reviewing applicable legislation...",
    "Cross-referencing South African Acts...",
    "Checking constitutional rights...",
    "Identifying relevant case law...",
    "Compiling your legal summary...",
  ];
  let mi = 0;
  const lt = document.getElementById("lb-loading-text");
  const interval = setInterval(() => {
    mi = (mi + 1) % loadingMessages.length;
    lt.textContent = loadingMessages[mi];
  }, 1800);

  const cat = selectedCategory || "General";

  const systemPrompt = `You are LawBuddy, an expert South African legal information assistant.
You identify specific South African laws, Acts, constitutional rights, and legal protections that apply to a user's grievance.
You have deep knowledge of the Constitution, Bill of Rights, and all major South African legislation.
Always respond ONLY with a valid JSON object. No markdown fences, no explanation outside the JSON.`;

  const userPrompt = `A South African user has described this grievance.
Category: ${cat}
Grievance: "${text}"

Respond ONLY with this exact JSON (no markdown, no preamble):
{
  "summary": "2-3 sentence plain-English summary of their legal situation",
  "severity": <integer 1-10>,
  "category": "exact legal category",
  "rights": [
    {
      "right": "Name of the right or protection",
      "detail": "1-2 sentences on how it protects them specifically",
      "statute": "Exact South African Act and section number"
    }
  ],
  "immediate_steps": ["Step 1", "Step 2", "Step 3", "Step 4"],
  "relevant_bodies": [
    { "name": "Institution name e.g. CCMA", "role": "How they specifically help" }
  ],
  "time_limits": "Any prescription periods or deadlines, or null",
  "needs_lawyer": true or false,
  "lawyer_reason": "Clear reason why or why not"
}
Include 3 or 4 rights. Keep every field short. Start your reply with { and end it with }. Cite exact Act names and section numbers. South African law only.`;

  try {
    const resp = await fetch("/api/analyse", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user",   content: userPrompt   }
        ]
      })
    });

    clearInterval(interval);
    btn.disabled = false;

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      if (resp.status === 401 || resp.status === 500) throw new Error("The AI service isn't configured correctly right now. Please try again later.");
      if (resp.status === 504) throw new Error("The AI took too long. Please try again.");
      if (resp.status === 429) throw new Error("Daily free limit reached (200/day). Try again tomorrow.");
      throw new Error(err.error?.message || `API error ${resp.status}`);
    }

    const data  = await resp.json();
    const raw   = data.choices?.[0]?.message?.content || "";

    // Some models wrap their thinking in <think> tags — strip them
    const stripped = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
    const clean    = stripped.replace(/```json|```/g, "").trim();

    // Find the JSON object in the response
    const jsonMatch = clean.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Could not parse legal analysis. Please try again.");

    const result = JSON.parse(jsonMatch[0]);
    renderResults(result);

  } catch (e) {
    clearInterval(interval);
    btn.disabled = false;
    showView("home");
    showToast("❌ " + (e.message || "Something went wrong. Please try again."));
    console.error("LawBuddy error:", e);
  }
}

// ═══════════════════════════════════════
// RENDER RESULTS
// ═══════════════════════════════════════
function renderResults(r) {
  const sevPct   = (r.severity / 10) * 100;
  const sevColor = r.severity >= 7 ? "var(--red)" : r.severity >= 4 ? "var(--amber)" : "var(--green)";
  const sevLabel = r.severity >= 7 ? "High" : r.severity >= 4 ? "Moderate" : "Low";

  const rightsHTML = (r.rights || []).map(ri => `
    <li>
      <span class="lb-badge">${escHtml(ri.statute)}</span>
      <div>
        <strong style="display:block; margin-bottom:3px; color:var(--text);">${escHtml(ri.right)}</strong>
        <span style="font-size:12px; color:var(--muted); line-height:1.6;">${escHtml(ri.detail)}</span>
      </div>
    </li>`).join("");

  const stepsHTML = (r.immediate_steps || []).map((s, i) => `
    <div class="lb-step">
      <span class="lb-step-num">${i + 1}</span>
      <span>${escHtml(s)}</span>
    </div>`).join("");

  const bodiesHTML = r.relevant_bodies?.length ? `
    <div class="lb-analysis-card">
      <h3>🏛 Relevant institutions &amp; bodies</h3>
      ${r.relevant_bodies.map(b => `
        <div class="lb-step">
          <span class="lb-badge amber">${escHtml(b.name)}</span>
          <span style="font-size:13px;">${escHtml(b.role)}</span>
        </div>`).join("")}
    </div>` : "";

  const timeLimitsHTML = r.time_limits ? `
    <div class="lb-analysis-card" style="border-color:rgba(231,76,60,0.3);">
      <h3>⏰ Important deadlines &amp; time limits</h3>
      <p style="font-size:13px; color:var(--muted); line-height:1.6;">${escHtml(r.time_limits)}</p>
    </div>` : "";

  const lawyerHTML = r.needs_lawyer ? `
    <div class="lb-analysis-card" style="border-color:rgba(201,168,76,0.5); background:rgba(201,168,76,0.05);">
      <h3>⚖ Professional representation recommended</h3>
      <p style="font-size:13px; color:var(--muted); margin-bottom:14px; line-height:1.6;">${escHtml(r.lawyer_reason)}</p>
      <button class="lb-btn-primary" onclick="showView('lawyers')">Connect with a Lawyer →</button>
    </div>` : `
    <div class="lb-analysis-card" style="border-color:rgba(46,204,113,0.3);">
      <h3>✅ You may be able to handle this yourself</h3>
      <p style="font-size:13px; color:var(--muted); line-height:1.6;">${escHtml(r.lawyer_reason)}</p>
    </div>`;

  document.getElementById("lb-results-content").innerHTML = `
    <div class="lb-analysis-card">
      <h3>📋 Situation summary</h3>
      <p style="font-size:13px; line-height:1.7; color:var(--muted);">${escHtml(r.summary)}</p>
      <div style="margin-top:14px;">
        <div style="display:flex; justify-content:space-between; font-size:11px; color:var(--muted); margin-bottom:6px;">
          <span>Legal severity</span>
          <span style="color:${sevColor}; font-weight:500;">${sevLabel} — ${r.severity}/10</span>
        </div>
        <div class="lb-severity-bar">
          <div class="lb-severity-fill" id="sev-fill" style="width:0; background:${sevColor};"></div>
        </div>
      </div>
    </div>

    <div class="lb-analysis-card">
      <h3>🛡 Laws &amp; rights that protect you</h3>
      <ul class="lb-rights-list">${rightsHTML}</ul>
    </div>

    <div class="lb-analysis-card">
      <h3>✅ What you should do right now</h3>
      ${stepsHTML}
    </div>

    ${bodiesHTML}
    ${timeLimitsHTML}
    ${lawyerHTML}

    <div class="lb-action-row">
      <button class="lb-btn-outline" onclick="draftLetter('${escAttr(r.category)}', '${escAttr((r.summary || "").substring(0,100))}')">
        📄 Draft a Rights Letter ↗
      </button>
      <button class="lb-btn-outline gold" onclick="showView('lawyers')">
        Find a Lawyer →
      </button>
    </div>
    <p class="disclaimer" style="margin-top:20px;">
      ⚠ This is legal information only, not legal advice. Always consult a qualified South African attorney for your specific situation.
    </p>`;

  showView("results");
  setTimeout(() => {
    const fill = document.getElementById("sev-fill");
    if (fill) fill.style.width = sevPct + "%";
  }, 300);
}

// ═══════════════════════════════════════
// LAWYERS
// ═══════════════════════════════════════
function renderLawyers(filter) {
  const grid = document.getElementById("lb-lawyers-grid");
  const filtered = filter === "All" ? LAWYERS : LAWYERS.filter(l => l.area === filter);
  grid.innerHTML = filtered.map(l => `
    <div class="lb-lawyer-card">
      <div class="lb-lawyer-top">
        <div class="lb-avatar">${l.initials}</div>
        <div>
          <div class="lb-lawyer-name">${l.name}</div>
          <div class="lb-lawyer-spec">${l.spec}</div>
        </div>
      </div>
      <div class="lb-stars">★★★★★ <span style="color:var(--muted); font-size:11px;">${l.rating} rating</span></div>
      <div class="lb-lawyer-stats">
        <span>📁 ${l.cases} cases</span>
        <span>⏱ ${l.exp} exp</span>
        ${l.free ? '<span style="color:var(--green);">✓ Free consult</span>' : '<span style="color:var(--muted);">Paid consult</span>'}
      </div>
      <button class="lb-connect-btn" onclick="openModal('${escAttr(l.name)}','${escAttr(l.spec)}')">
        Request Consultation →
      </button>
    </div>`).join("");
}

function filterLawyers(el, filter) {
  document.querySelectorAll("#lawyer-filters .lb-pill").forEach(p => p.classList.remove("selected"));
  el.classList.add("selected");
  renderLawyers(filter);
}

// ═══════════════════════════════════════
// ABOUT — LAWS LIST
// ═══════════════════════════════════════
function renderLaws() {
  const container = document.getElementById("laws-list");
  if (!container) return;
  container.innerHTML = SA_LAWS.map(law =>
    `<span class="lb-badge" style="font-size:11px; padding:5px 10px;">${escHtml(law)}</span>`
  ).join("");
}

// ═══════════════════════════════════════
// MODALS
// ═══════════════════════════════════════
function openModal(name, spec) {
  currentLawyerName = name;
  document.getElementById("modal-lawyer-name").textContent = `Consult ${name}`;
  document.getElementById("modal-lawyer-sub").textContent =
    `${spec} — Free initial consultation. Expect a response within 24 hours.`;
  document.getElementById("lb-modal").classList.add("open");
}
function closeModal() { document.getElementById("lb-modal").classList.remove("open"); }
function handleOverlayClick(e) { if (e.target.id === "lb-modal") closeModal(); }

function openPartnerModal() { document.getElementById("lb-partner-modal").classList.add("open"); }
function closePartnerModal() { document.getElementById("lb-partner-modal").classList.remove("open"); }
function handleOverlayClickPartner(e) { if (e.target.id === "lb-partner-modal") closePartnerModal(); }

// Leads and partner applications are delivered to the LawBuddy team via Formspree
const FORMSPREE_URL = "https://formspree.io/f/xpprqwoj";
let isSubmitting = false;

async function sendToFormspree(payload) {
  const resp = await fetch(FORMSPREE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!resp.ok) throw new Error("Submission failed");
}

async function submitLead() {
  if (isSubmitting) return;
  const name  = document.getElementById("modal-name").value.trim();
  const phone = document.getElementById("modal-phone").value.trim();
  const email = document.getElementById("modal-email").value.trim();
  if (!name || !phone || !email) { showToast("⚠ Please fill in your name, phone, and email."); return; }

  isSubmitting = true;
  try {
    await sendToFormspree({
      _subject: `LawBuddy consultation request: ${currentLawyerName}`,
      type: "consultation_request",
      lawyer: currentLawyerName,
      name,
      phone,
      email,
      urgency: document.getElementById("modal-urgency").value,
      description: document.getElementById("modal-desc").value.trim()
    });
    closeModal();
    ["modal-name","modal-phone","modal-email","modal-desc"].forEach(id => document.getElementById(id).value = "");
    document.getElementById("modal-urgency").value = "";
    showToast("✓ Request received. The LawBuddy team will be in touch.");
  } catch (e) {
    console.error("Lead submit error:", e);
    showToast("❌ Could not send your request. Please check your connection and try again.");
  } finally {
    isSubmitting = false;
  }
}

async function submitPartner() {
  if (isSubmitting) return;
  const name  = document.getElementById("partner-name").value.trim();
  const email = document.getElementById("partner-email").value.trim();
  if (!name || !email) { showToast("⚠ Please enter your name and email."); return; }

  isSubmitting = true;
  try {
    await sendToFormspree({
      _subject: "LawBuddy partner application",
      type: "partner_application",
      name,
      email
    });
    closePartnerModal();
    showToast("✓ Application received! We will be in touch within 2 business days.");
  } catch (e) {
    console.error("Partner submit error:", e);
    showToast("❌ Could not send your application. Please try again.");
  } finally {
    isSubmitting = false;
  }
}

// ═══════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════
function shareResults() {
  if (navigator.share) {
    navigator.share({ title:"LawBuddy — Know Your Rights", url: window.location.href }).catch(() => {});
  } else {
    navigator.clipboard.writeText(window.location.href)
      .then(() => showToast("✓ Link copied to clipboard."))
      .catch(() => showToast("Copy the URL from your browser to share."));
  }
}

function draftLetter(category, summary) {
  const prompt = encodeURIComponent(
    `I used LawBuddy and got this legal analysis. Category: ${category}. Summary: ${summary}. Please draft a formal letter asserting my legal rights under South African law that I can send to the relevant party.`
  );
  window.open(`https://claude.ai/new?q=${prompt}`, "_blank");
}

function showToast(msg) {
  const t = document.getElementById("lb-toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), 4500);
}

function escHtml(str) {
  if (!str) return "";
  return String(str).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}
function escAttr(str) {
  if (!str) return "";
  return String(str).replace(/'/g,"\\'").replace(/"/g,'\\"');
}
