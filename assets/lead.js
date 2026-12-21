/* MySalesHelp.com forms -> Lead Net. Adapted from the network reference (v4, 2026-12-13).
   Spam defense: two honeypots (_honey, website_url), js_check token, real-interaction check,
   3 s minimum, link and spam-word filter, field validation, required consent box.
   The endpoint is assembled at submit time and never appears in markup. No email address in this file.
   Page scripts call MSHLead.check(form) for a message (or "") and MSHLead.send(form) for a Promise. */
(function () {
  "use strict";
  var TERMS_VERSION = "2026-12-20";
  var CALL = "1-800-481-8638";
  function endpoint() { return ["https://clients", ".eyetoad.com", "/lead/", "send.php"].join(""); }
  var SPAM = ["viagra", "casino", "payday", "backlink", "link building", "guest post", "seo service", "crypto", "bitcoin", "free money", "telegram", "whatsapp group", "click here"];
  var MAP = { Name: "name", Phone: "phone", Email: "email", Company: "company", Website: "website", Message: "notes" };
  var state = typeof WeakMap === "function" ? new WeakMap() : null;
  var fallback = {};

  function st(form) {
    if (state) { if (!state.has(form)) { state.set(form, { started: Date.now(), human: false }); } return state.get(form); }
    var k = form.id || "f"; if (!fallback[k]) { fallback[k] = { started: Date.now(), human: false }; } return fallback[k];
  }
  function spammy(t) {
    t = String(t || "").toLowerCase();
    for (var i = 0; i < SPAM.length; i++) { if (t.indexOf(SPAM[i]) > -1) { return true; } }
    if (/[\u0400-\u04FF\u4E00-\u9FFF\u0600-\u06FF]/.test(t)) { return true; }
    return /https?:\/\/|www\./.test(t);
  }
  function field(form, n) { return form.querySelector('[name="' + n + '"]'); }
  function val(form, n) { var f = field(form, n); return f && typeof f.value === "string" ? f.value.trim() : ""; }
  function digitsOf(v) { var d = String(v || "").replace(/\D+/g, ""); if (d.length === 11 && d.charAt(0) === "1") { d = d.slice(1); } return d; }
  function mark(el) { if (el) { el.setAttribute("aria-invalid", "true"); el.style.borderColor = "#E85C16"; if (el.focus) { el.focus(); } } }

  function init(form) {
    var s = st(form);
    var jc = field(form, "js_check"); if (jc) { jc.value = "human-js-ok"; }
    ["pointerdown", "keydown", "touchstart", "input", "change", "click"].forEach(function (ev) {
      form.addEventListener(ev, function () { s.human = true; }, { passive: true });
    });
    form.addEventListener("input", function (e) { if (e.target && e.target.removeAttribute) { e.target.removeAttribute("aria-invalid"); } });
  }

  /* returns "" when the form is good to send, otherwise a plain-text message (and focuses the field at fault) */
  function check(form) {
    var s = st(form);
    if (val(form, "_honey") || val(form, "website_url")) { return "Thanks. We got your request."; }
    if (!s.human || Date.now() - s.started < 3000) { return "Please take a moment to check your details, then send again."; }
    var nm = field(form, "Name");
    if (nm && val(form, "Name").length < 2) { mark(nm); return "Please add your name."; }
    var ph = field(form, "Phone");
    if (ph && (ph.required || val(form, "Phone"))) {
      var d = digitsOf(val(form, "Phone"));
      if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(d) || /^(\d)\1{9}$/.test(d)) { mark(ph); return "Please enter a 10-digit phone number, area code first."; }
    }
    var em = field(form, "Email");
    if (em && val(form, "Email") && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val(form, "Email"))) { mark(em); return "That email doesn't look right. Please fix it."; }
    if (spammy(val(form, "Name"))) { mark(nm); return "Please keep your name in plain text, then send again."; }
    if (spammy(val(form, "Message"))) { mark(field(form, "Message")); return "Please take web links and promotional wording out of your message, then send again."; }
    var c = field(form, "consent");
    if (!c || !c.checked) { mark(c); return "Please tick the consent box so we can contact you."; }
    return "";
  }

  function send(form) {
    var s = st(form);
    var host = location.hostname.replace(/^www\./, "") || "mysaleshelp.com";
    var label = form.getAttribute("data-form-name") || form.id || "lead";
    var fd = new FormData();
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.disabled || el.type === "submit" || el.type === "button") { return; }
      if (el.name.charAt(0) === "_" || el.name === "website_url" || el.name === "js_check" || el.name === "consent") { return; }
      if ((el.type === "checkbox" || el.type === "radio") && !el.checked) { return; }
      var v = String(el.value || "").trim(); if (!v) { return; }
      var key = MAP[el.name] || el.name;
      if (key === "phone") { v = digitsOf(v); }
      fd.append(key, v.slice(0, key === "notes" ? 1500 : 600));
    });
    var ctext = form.querySelector(".consent-text");
    fd.append("consent", "yes");
    fd.append("consent_text", ctext ? ctext.textContent.replace(/\s+/g, " ").trim() : "");
    fd.append("consent_at", new Date().toISOString());
    fd.append("terms_agreed", "checkbox v" + TERMS_VERSION);
    fd.append("service", form.getAttribute("data-service") || "Sales training");
    fd.append("site", host);
    fd.append("page", location.pathname.slice(0, 200));
    fd.append("form", label);
    fd.append("source", host + " " + label + " form");
    fd.append("_subject", "New sales training lead - " + host + " - " + val(form, "Name").slice(0, 40));
    fd.append("Referrer", (document.referrer || "Direct / none").slice(0, 300));
    fd.append("Submitted At", new Date().toLocaleString("en-US", { timeZone: "America/Denver" }) + " MT");
    fd.append("lead_device", window.innerWidth < 760 ? "phone" : "desktop");
    fd.append("js_check", "human-js-ok");
    fd.append("_t", String(s.started));
    fd.append("_honey", "");
    return fetch(endpoint(), { method: "POST", body: fd, headers: { "Accept": "application/json" }, credentials: "omit", referrerPolicy: "strict-origin-when-cross-origin" })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok || !j || !j.ok) { throw new Error("send failed"); }
          return j;
        });
      });
  }

  window.MSHLead = { init: init, check: check, send: send, phone: CALL };
  Array.prototype.forEach.call(document.querySelectorAll("form[data-lead]"), init);
})();
