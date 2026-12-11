/* ═══════════════════════════════════════
   LawBuddy — bugreport.js
   Floating "Report a bug" button + form.
   Self-contained: injects its own styles and markup.
   Submissions go to the same Formspree form as the other forms.
   ═══════════════════════════════════════ */
(function () {
  const FORMSPREE_URL = "https://formspree.io/f/xpprqwoj";

  // ─── Styles ───────────────────────────
  const css = `
  .bugr-fab {
    position: fixed; left: 16px; bottom: 16px; z-index: 900;
    background: var(--navy, #14142b); color: var(--gold, #c9a84c);
    border: 1px solid var(--gold-border, rgba(201,168,76,0.35));
    border-radius: 999px; padding: 10px 16px; font-size: 13px; cursor: pointer;
    font-family: inherit; box-shadow: 0 4px 14px rgba(0,0,0,0.35);
  }
  .bugr-fab:hover { filter: brightness(1.15); }
  .bugr-overlay {
    position: fixed; inset: 0; z-index: 1000; display: none;
    background: rgba(0,0,0,0.6); align-items: center; justify-content: center; padding: 16px;
  }
  .bugr-overlay.open { display: flex; }
  .bugr-box {
    width: 100%; max-width: 420px; background: var(--navy, #14142b);
    color: var(--text, #e8e8f0); border: 1px solid var(--gold-border, rgba(201,168,76,0.35));
    border-radius: 14px; padding: 20px; font-family: inherit;
    max-height: 90vh; overflow-y: auto;
  }
  .bugr-box h3 { margin: 0 0 6px; font-size: 18px; color: var(--gold, #c9a84c); }
  .bugr-box p  { margin: 0 0 14px; font-size: 12px; color: var(--muted, #9aa0b5); line-height: 1.5; }
  .bugr-box label { display: block; font-size: 12px; margin: 10px 0 4px; color: var(--muted, #9aa0b5); }
  .bugr-box textarea, .bugr-box input[type="email"] {
    width: 100%; box-sizing: border-box; background: rgba(255,255,255,0.05);
    color: inherit; border: 1px solid rgba(255,255,255,0.15); border-radius: 8px;
    padding: 10px; font-size: 14px; font-family: inherit;
  }
  .bugr-box textarea { min-height: 110px; resize: vertical; }
  .bugr-row { display: flex; gap: 10px; margin-top: 16px; }
  .bugr-row button {
    flex: 1; padding: 10px; border-radius: 8px; font-size: 14px; cursor: pointer; font-family: inherit;
  }
  .bugr-send   { background: var(--gold, #c9a84c); color: #14142b; border: none; font-weight: 600; }
  .bugr-cancel { background: transparent; color: inherit; border: 1px solid rgba(255,255,255,0.2); }
  .bugr-send:disabled { opacity: 0.6; cursor: not-allowed; }
  .bugr-msg { font-size: 12px; margin-top: 10px; min-height: 16px; }
  .bugr-msg.ok  { color: var(--green, #2ecc71); }
  .bugr-msg.err { color: var(--red, #e74c3c); }
  .bugr-hp { position: absolute; left: -9999px; opacity: 0; height: 0; width: 0; }
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  // ─── Markup ───────────────────────────
  const fab = document.createElement("button");
  fab.className = "bugr-fab";
  fab.type = "button";
  fab.textContent = "🐞 Report a bug";
  fab.setAttribute("aria-label", "Report a bug");

  const overlay = document.createElement("div");
  overlay.className = "bugr-overlay";
  overlay.innerHTML = `
    <div class="bugr-box" role="dialog" aria-modal="true" aria-labelledby="bugr-title">
      <h3 id="bugr-title">Report a bug</h3>
      <p>Something not working? Tell us what happened and we'll look into it. Please don't include sensitive personal details.</p>
      <label for="bugr-text">What went wrong? *</label>
      <textarea id="bugr-text" maxlength="1500" placeholder="e.g. I clicked Analyse My Situation and got an error message..."></textarea>
      <label for="bugr-email">Your email (optional, only if you want a reply)</label>
      <input type="email" id="bugr-email" placeholder="you@example.com" autocomplete="email">
      <input type="text" id="bugr-gotcha" class="bugr-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="bugr-msg" id="bugr-msg"></div>
      <div class="bugr-row">
        <button type="button" class="bugr-cancel" id="bugr-cancel">Cancel</button>
        <button type="button" class="bugr-send" id="bugr-send">Send report</button>
      </div>
    </div>`;

  document.body.appendChild(fab);
  document.body.appendChild(overlay);

  const textEl  = overlay.querySelector("#bugr-text");
  const emailEl = overlay.querySelector("#bugr-email");
  const gotcha  = overlay.querySelector("#bugr-gotcha");
  const msgEl   = overlay.querySelector("#bugr-msg");
  const sendBtn = overlay.querySelector("#bugr-send");

  function setMsg(text, kind) {
    msgEl.textContent = text;
    msgEl.className = "bugr-msg" + (kind ? " " + kind : "");
  }
  function open()  { setMsg(""); overlay.classList.add("open"); textEl.focus(); }
  function close() { overlay.classList.remove("open"); }

  fab.addEventListener("click", open);
  overlay.querySelector("#bugr-cancel").addEventListener("click", close);
  overlay.addEventListener("click", e => { if (e.target === overlay) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });

  // ─── Submit ───────────────────────────
  sendBtn.addEventListener("click", async () => {
    const description = textEl.value.trim();
    if (description.length < 10) {
      setMsg("Please describe the problem in a bit more detail.", "err");
      return;
    }
    if (gotcha.value) { close(); return; } // spam bots fill the hidden field

    sendBtn.disabled = true;
    setMsg("Sending...");
    try {
      const resp = await fetch(FORMSPREE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          _subject: "LawBuddy bug report",
          type: "bug_report",
          description,
          email: emailEl.value.trim(),
          page: window.location.href,
          browser: navigator.userAgent,
          screen: window.innerWidth + "x" + window.innerHeight
        })
      });
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      setMsg("Thanks! Your report was sent.", "ok");
      textEl.value = "";
      emailEl.value = "";
      setTimeout(close, 1800);
    } catch (e) {
      console.error("Bug report error:", e);
      setMsg("Could not send. Please check your connection and try again.", "err");
    } finally {
      sendBtn.disabled = false;
    }
  });
})();
