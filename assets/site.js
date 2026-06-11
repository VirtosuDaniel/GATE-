/* GATE Education — shared site chrome: header, footer, WhatsApp float, i18n switcher.
   Each page calls: EBR.init({ active: "home" })  */
(function () {
  "use strict";

  var LOGO_SVG = '<img class="brand-mark" src="assets/gate-icon.png" alt="" width="34" height="34">';

  var NAV = [
    { key: "home", href: "index.html", i18n: "nav.home", label: "Home" },
    { key: "why", href: "Why Romania.html", i18n: "nav.why", label: "Why Romania" },
    { key: "universities", href: "Universities.html", i18n: "nav.universities", label: "Universities" },
    { key: "programs", href: "Programs.html", i18n: "nav.programs", label: "Programs" },
    { key: "how", href: "How It Works.html", i18n: "nav.how", label: "How It\u00A0Works" },
    { key: "pricing", href: "Services and Pricing.html", i18n: "nav.pricing", label: "Services\u00A0& Pricing" },
    { key: "visa", href: "Visa and Documents.html", i18n: "nav.visa", label: "Visa\u00A0& Documents" },
    { key: "about", href: "About.html", i18n: "nav.about", label: "About" }
  ];

  var CHECK_ICON =
    '<svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="9" stroke="currentColor" stroke-width="1.6"/><path d="M6.5 10.5l2.2 2.2L13.5 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var WA_ICON =
    '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23zm4.52-6.16c-.25-.13-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.17.25-.64.8-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.11-.22-.17-.47-.3z"/></svg>';

  function t(lang, key) {
    var dict = window.EBR_I18N || {};
    if (lang === "en") return null;
    return (dict[lang] && dict[lang][key]) || null;
  }

  function getLang() {
    try { return localStorage.getItem("ebr-lang") || "en"; } catch (e) { return "en"; }
  }

  function setLang(lang) {
    try { localStorage.setItem("ebr-lang", lang); } catch (e) {}
    applyLang(lang);
  }

  function applyLang(lang) {
    var langs = (window.EBR_I18N && window.EBR_I18N.langs) || [];
    var meta = null;
    for (var i = 0; i < langs.length; i++) if (langs[i].code === lang) meta = langs[i];
    if (!meta) { lang = "en"; meta = langs[0]; }

    document.documentElement.lang = lang;
    document.documentElement.dir = meta && meta.dir === "rtl" ? "rtl" : "ltr";

    var nodes = document.querySelectorAll("[data-i18n]");
    for (var j = 0; j < nodes.length; j++) {
      var el = nodes[j];
      var key = el.getAttribute("data-i18n");
      if (!el.hasAttribute("data-i18n-en")) el.setAttribute("data-i18n-en", el.textContent);
      var txt = lang === "en" ? el.getAttribute("data-i18n-en") : t(lang, key);
      if (txt) el.textContent = txt;
      else if (lang === "en") el.textContent = el.getAttribute("data-i18n-en");
    }
    var selects = document.querySelectorAll(".lang-select");
    for (var k = 0; k < selects.length; k++) selects[k].value = lang;

    translateAll(lang);
  }

  /* ---------- full-text translation engine ----------
     Dictionaries live in assets/tr-ar.js / tr-fr.js / tr-ro.js as
     window.EBR_TR.<lang> = { "<english text>": "<translated>", ... }   */

  function norm(s) { return s.replace(/\s+/g, " ").trim(); }

  function loadDict(lang, cb) {
    if (lang === "en") return cb();
    window.EBR_TR = window.EBR_TR || {};
    if (window.EBR_TR[lang]) return cb();
    var existing = document.getElementById("ebr-tr-" + lang);
    if (existing) { existing.addEventListener("load", cb); existing.addEventListener("error", cb); return; }
    var s = document.createElement("script");
    s.id = "ebr-tr-" + lang;
    s.src = "assets/tr-" + lang + ".js";
    s.onload = cb;
    s.onerror = cb;
    document.head.appendChild(s);
  }

  function lookup(lang, text) {
    if (lang === "en") return null;
    var d = window.EBR_TR && window.EBR_TR[lang];
    return (d && d[norm(text)]) || null;
  }

  function translateTextNodes(lang) {
    var dict = lang === "en" ? null : (window.EBR_TR && window.EBR_TR[lang]);
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (p.closest("script,style,[data-i18n],[data-react-root],.twk-panel")) return NodeFilter.FILTER_REJECT;
        if (!norm(node.textContent) && node.__en === undefined) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = walker.nextNode())) {
      if (n.__en === undefined) n.__en = n.textContent;
      if (lang === "en") { if (n.textContent !== n.__en) n.textContent = n.__en; continue; }
      var tr = dict && dict[norm(n.__en)];
      if (tr) n.textContent = tr;
      else if (n.textContent !== n.__en) n.textContent = n.__en;
    }
    // placeholder attributes
    var phs = document.querySelectorAll("[placeholder]");
    for (var i = 0; i < phs.length; i++) {
      var el = phs[i];
      if (el.__enPH === undefined) el.__enPH = el.getAttribute("placeholder");
      var trp = lang === "en" ? el.__enPH : (lookup(lang, el.__enPH) || el.__enPH);
      if (el.getAttribute("placeholder") !== trp) el.setAttribute("placeholder", trp);
    }
    // document title
    if (document.__enTitle === undefined) document.__enTitle = document.title;
    var trt = lang === "en" ? document.__enTitle : (lookup(lang, document.__enTitle) || document.__enTitle);
    if (document.title !== trt) document.title = trt;
  }

  function translateAll(lang) {
    loadDict(lang, function () {
      translateTextNodes(lang);
      try {
        window.dispatchEvent(new CustomEvent("ebr:lang", { detail: { lang: lang } }));
      } catch (e) {}
    });
  }

  function brandHTML(sub) {
    return (
      '<a class="brand" href="index.html" aria-label="GATE Education — Home">' +
      LOGO_SVG +
      '<span class="brand-word">GATE <span class="lite">Education</span>' +
      (sub ? '<span class="brand-sub">Study in Romania</span>' : "") +
      "</span></a>"
    );
  }

  function navLinks(active, mobile) {
    var html = "";
    for (var i = 0; i < NAV.length; i++) {
      var n = NAV[i];
      html +=
        '<a href="' + n.href + '"' +
        (n.key === active ? ' class="active" aria-current="page"' : "") +
        ' data-i18n="' + n.i18n + '">' + n.label + "</a>";
    }
    return html;
  }

  function headerHTML(active) {
    var langs = (window.EBR_I18N && window.EBR_I18N.langs) || [];
    var opts = "";
    for (var i = 0; i < langs.length; i++) {
      opts += '<option value="' + langs[i].code + '">' + langs[i].label + " · " + langs[i].name + "</option>";
    }
    return (
      '<header class="site-header"><div class="container header-inner">' +
      brandHTML(false) +
      '<nav class="main-nav" aria-label="Main">' + navLinks(active) + "</nav>" +
      '<div class="header-actions">' +
      '<select class="lang-select" aria-label="Language">' + opts + "</select>" +
      '<a class="btn btn-amber btn-sm" href="Apply.html" data-i18n="cta.apply">Apply Now</a>' +
      '<button class="nav-toggle" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>' +
      "</div></div>" +
      '<nav class="mobile-nav" aria-label="Mobile"><ul>' +
      NAV.map(function (n) {
        return '<li><a href="' + n.href + '"' + (n.key === active ? ' class="active"' : "") + ' data-i18n="' + n.i18n + '">' + n.label + "</a></li>";
      }).join("") +
      '<li><a href="Scholarships.html" data-i18n="nav.scholarships">Scholarships</a></li>' +
      '<li><a href="Contact.html" data-i18n="nav.contact">Contact</a></li>' +
      "</ul>" +
      '<div class="mobile-cta">' +
      '<a class="btn btn-amber" href="Apply.html" data-i18n="cta.apply">Apply Now</a>' +
      '<a class="btn btn-outline" href="Contact.html" data-i18n="cta.consult">Free Consultation</a>' +
      "</div></nav></header>"
    );
  }

  function footerHTML() {
    return (
      '<footer class="site-footer"><div class="container">' +
      '<div class="footer-grid">' +
      "<div>" +
      '<a class="footer-logo" href="index.html" aria-label="GATE Education — Home"><img src="assets/gate-logo.svg" alt="GATE Education"></a>' +
      '<p class="footer-blurb" data-i18n="footer.blurb">Your trusted on-the-ground partner for admission to Romanian universities — from application to arrival.</p>' +
      "</div>" +
      "<div><h4 data-i18n=\"footer.quicklinks\">Quick links</h4><ul>" +
      '<li><a href="Why Romania.html" data-i18n="nav.why">Why Romania</a></li>' +
      '<li><a href="Universities.html" data-i18n="nav.universities">Universities</a></li>' +
      '<li><a href="Programs.html" data-i18n="nav.programs">Programs</a></li>' +
      '<li><a href="Scholarships.html" data-i18n="nav.scholarships">Scholarships</a></li>' +
      "</ul></div>" +
      "<div><h4 data-i18n=\"footer.services\">Services</h4><ul>" +
      '<li><a href="How It Works.html" data-i18n="nav.how">How It Works</a></li>' +
      '<li><a href="Services and Pricing.html" data-i18n="nav.pricing">Services & Pricing</a></li>' +
      '<li><a href="Visa and Documents.html" data-i18n="nav.visa">Visa & Documents</a></li>' +
      '<li><a href="Apply.html" data-i18n="cta.apply">Apply Now</a></li>' +
      "</ul></div>" +
      "<div><h4 data-i18n=\"footer.contactus\">Contact</h4><ul class=\"footer-contact\">" +
      "<li>" + CHECK_ICON + '<span>Craiova, Romania — <span class="todo">[OFFICE ADDRESS]</span></span></li>' +
      "<li>" + CHECK_ICON + '<span class="todo">[WHATSAPP NUMBER]</span></li>' +
      "<li>" + CHECK_ICON + '<span class="todo">[EMAIL ADDRESS]</span></li>' +
      "</ul></div>" +
      "</div>" +
      '<div class="footer-bottom">' +
      '<p data-i18n="footer.disclaimer">GATE Education provides administrative and educational-support services (application handling, document preparation and translation coordination, and guidance). We do not provide legal advice or legal representation.</p>' +
      '<p data-i18n="footer.fees">Tuition fees and timelines are indicative and confirmed with each university at the time of application.</p>' +
      '<div class="footer-legal">' +
      '<a href="Politica de Confidentialitate.html">Privacy Policy (GDPR)</a>' +
      '<a href="Politica de Cookie-uri.html">Cookie Policy</a>' +
      '<a href="Termeni si Conditii.html">Terms & Conditions</a>' +
      "</div>" +
      "<p>© 2026 GATE Education. All rights reserved.</p>" +
      "</div></div></footer>" +
      '<a class="wa-float" href="#" aria-label="Chat on WhatsApp" title="Chat on WhatsApp — [WHATSAPP NUMBER]">' + WA_ICON + "</a>"
    );
  }

  function cookieBanner() {
    try { if (localStorage.getItem("ebr-cookies")) return; } catch (e) {}
    var b = document.createElement("div");
    b.className = "cookie-banner";
    b.setAttribute("role", "dialog");
    b.setAttribute("aria-label", "Cookies");
    b.innerHTML =
      "<p>This website uses cookies to give you the best experience. " +
      '<a href="Politica de Cookie-uri.html">Cookie Policy</a></p>' +
      '<div class="cb-actions">' +
      '<button type="button" class="btn btn-amber btn-sm" data-cb="accepted">Accept</button>' +
      '<button type="button" class="btn btn-sm cb-refuse" data-cb="refused">Refuse</button>' +
      "</div>";
    document.body.appendChild(b);
    document.body.classList.add("cookie-open");
    b.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-cb]");
      if (!btn) return;
      try { localStorage.setItem("ebr-cookies", btn.getAttribute("data-cb")); } catch (err) {}
      b.remove();
      document.body.classList.remove("cookie-open");
    });
  }

  window.EBR = {
    logo: LOGO_SVG,
    check: CHECK_ICON,
    init: function (opts) {
      opts = opts || {};
      var headerSlot = document.getElementById("site-header");
      var footerSlot = document.getElementById("site-footer");
      if (headerSlot) headerSlot.outerHTML = headerHTML(opts.active || "");
      if (footerSlot) footerSlot.outerHTML = footerHTML();
      cookieBanner();

      // language switcher
      var selects = document.querySelectorAll(".lang-select");
      for (var i = 0; i < selects.length; i++) {
        selects[i].addEventListener("change", function (e) { setLang(e.target.value); });
      }
      applyLang(getLang());

      // mobile nav
      var toggle = document.querySelector(".nav-toggle");
      var mnav = document.querySelector(".mobile-nav");
      if (toggle && mnav) {
        var closeMenu = function () {
          if (!mnav.classList.contains("open")) return;
          mnav.classList.remove("open");
          toggle.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        };
        toggle.addEventListener("click", function (e) {
          e.stopPropagation();
          var open = mnav.classList.toggle("open");
          toggle.classList.toggle("open", open);
          toggle.setAttribute("aria-expanded", open ? "true" : "false");
        });
        // close when choosing a link
        mnav.addEventListener("click", function (e) {
          e.stopPropagation();
          if (e.target.closest("a")) closeMenu();
        });
        // close automatically when the user scrolls on, taps or interacts with the page
        window.addEventListener("scroll", closeMenu, { passive: true });
        window.addEventListener("wheel", function (e) {
          if (!e.target.closest(".mobile-nav")) closeMenu();
        }, { passive: true });
        window.addEventListener("touchmove", function (e) {
          if (!e.target.closest(".mobile-nav")) closeMenu();
        }, { passive: true });
        document.addEventListener("click", function (e) {
          if (!e.target.closest(".mobile-nav") && !e.target.closest(".nav-toggle")) closeMenu();
        });
        document.addEventListener("keydown", function (e) {
          if (e.key === "Escape") closeMenu();
        });
        window.addEventListener("resize", function () {
          if (window.innerWidth > 1080) closeMenu();
        });
      }

      // check icons into .check-list / .price-card lists
      var lis = document.querySelectorAll(".check-list li, .price-card li");
      for (var j = 0; j < lis.length; j++) {
        if (!lis[j].querySelector("svg")) lis[j].insertAdjacentHTML("afterbegin", CHECK_ICON);
      }
    },
    setLang: setLang,
    getLang: getLang,
    refreshTranslations: function () { translateAll(getLang()); },
    t: function (str) { return lookup(getLang(), str) || str; }
  };
})();
