/* dev/app.js — рендер и переключатель языков. Тексты — в data.js */
(function () {
  var LANGS = ["en", "uk", "pl", "es"];
  var KEY = "dev-lang";
  var $ = function (id) { return document.getElementById(id); };
  var T = window.T, WORKS = window.WORKS, LEVELS = window.LEVELS, CONTACT = window.CONTACT || {};

  document.documentElement.classList.add("js");

  function pickLang() {
    var s = null;
    try { s = localStorage.getItem(KEY); } catch (e) {}
    if (s === "ru") return "en";
    if (LANGS.indexOf(s) > -1) return s;
    var nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"]);
    for (var i = 0; i < nav.length; i++) {
      var c = String(nav[i]).toLowerCase().slice(0, 2);
      if (c === "ru") return "en";
      if (LANGS.indexOf(c) > -1) return c;
    }
    return "en";
  }

  function h(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.textContent = html;
    return e;
  }

  var observer = null;
  function reveal(root) {
    var els = root.querySelectorAll(".rv:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    if (!observer) {
      observer = new IntersectionObserver(function (en) {
        en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); observer.unobserve(x.target); } });
      }, { rootMargin: "0px 0px -8% 0px" });
    }
    els.forEach(function (e) { observer.observe(e); });
  }

  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt);
    return new Promise(function (ok, no) {
      var ta = document.createElement("textarea"); ta.value = txt; ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(ta);
      ta.select(); ta.setSelectionRange(0, txt.length);
      var r = false; try { r = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta); r ? ok() : no();
    });
  }
  function mailBox(box, mail, t) {
    box.textContent = ""; box.hidden = !mail;
    if (!mail) return;
    box.appendChild(h("span", "addr", mail));
    var b = h("button", null, t.mail.copy); b.type = "button";
    b.addEventListener("click", function () {
      copyText(mail).then(function () {
        b.textContent = t.mail.copied; setTimeout(function () { b.textContent = t.mail.copy; }, 2000);
      }, function () {});
    });
    box.appendChild(b);
    var g = h("a", "gm", t.mail.gmail + " ↗");
    g.href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(mail) + "&su=" + encodeURIComponent(t.mail.subj);
    g.target = "_blank"; g.rel = "noopener"; box.appendChild(g);
  }

  function card(title, text, ico) {
    var c = h("div", "card rv");
    if (ico) c.appendChild(h("div", "ico", ico));
    c.appendChild(h("h3", null, title));
    c.appendChild(h("p", null, text));
    return c;
  }

  function render(lang) {
    var t = T[lang];
    document.documentElement.lang = lang;
    document.title = t.htmlTitle;
    var d = document.querySelector('meta[name="description"]'); if (d) d.setAttribute("content", t.htmlDesc);
    var ot = document.querySelector('meta[property="og:title"]'); if (ot) ot.setAttribute("content", t.htmlTitle);
    var od = document.querySelector('meta[property="og:description"]'); if (od) od.setAttribute("content", t.htmlDesc);

    $("skip").textContent = t.skip;
    var menu = $("menu"); menu.textContent = "";
    [["services", t.nav.services], ["electronics", t.nav.elec], ["works", t.nav.works], ["process", t.nav.process], ["terms", t.nav.terms], ["langs-sec", t.nav.langs]].forEach(function (n) {
      var a = h("a", null, n[1]); a.href = "#" + n[0]; menu.appendChild(a);
    });
    var lg = $("langs"); lg.setAttribute("aria-label", t.uiLang); lg.textContent = "";
    LANGS.forEach(function (l) {
      var b = h("button", null, l.toUpperCase()); b.type = "button";
      b.setAttribute("aria-pressed", l === lang ? "true" : "false");
      b.setAttribute("lang", l);
      b.addEventListener("click", function () { setLang(l); });
      lg.appendChild(b);
    });

    $("status").textContent = t.status;
    var aka = $("aka"); aka.textContent = ""; var ab = h("b", null, "Carbonara");
    var parts = t.aka.split("Carbonara"); aka.appendChild(document.createTextNode(parts[0])); aka.appendChild(ab); aka.appendChild(document.createTextNode(parts[1] || ""));
    $("sub").textContent = t.sub;
    $("lead").textContent = t.lead;
    $("worksBtn").textContent = t.seeWorks;

    $("servicesH").textContent = t.servicesH;
    var sg = $("services-grid"); sg.textContent = "";
    t.services.forEach(function (s, i) { sg.appendChild(card(s[0], s[1], ["TG", "{ }", "</>", "[ ]"][i])); });

    $("elecH").textContent = t.elec.h; $("elecText").textContent = t.elec.text; $("elecPy").textContent = t.elec.py; $("elecTag").textContent = t.elec.tag;
    $("worksH").textContent = t.worksH;
    $("worksNote").textContent = t.worksNote;
    $("sitesH").textContent = t.sitesH;
    $("appsH").textContent = t.appsH;
    ["sites", "apps"].forEach(function (id) { $(id).textContent = ""; });
    WORKS.forEach(function (w) {
      var a = h("a", "work rv");
      a.href = window.BASE + w.dir + "/";
      a.target = "_blank"; a.rel = "noopener";
      var img = document.createElement("img");
      img.src = "img/" + w.id + ".webp"; img.width = 800; img.height = 500; img.loading = "lazy"; img.decoding = "async";
      img.alt = w.name + " — " + (w.kind === "app" ? t.kindApp : t.kindSite);
      a.appendChild(img);
      var box = h("div");
      box.appendChild(h("h4", null, w.name));
      box.appendChild(h("p", null, w.d[lang]));
      box.appendChild(h("span", null, t.open + " ↗"));
      a.appendChild(box);
      $(w.kind === "app" ? "apps" : "sites").appendChild(a);
    });

    $("botsH").textContent = t.botsH;
    var bu = $("butler"); bu.textContent = "";
    bu.appendChild(h("h4", null, t.butler.title)); bu.appendChild(h("p", "lead2", t.butler.lead));
    var ul = h("ul"); t.butler.items.forEach(function (x) { ul.appendChild(h("li", null, x)); }); bu.appendChild(ul);
    var ch = h("ul", "chips"); window.BUTLER_TAGS.forEach(function (x) { ch.appendChild(h("li", null, x)); }); bu.appendChild(ch);

    $("processH").textContent = t.processH;
    var st = $("steps"); st.textContent = "";
    t.process.forEach(function (s) { st.appendChild(card(s[0], s[1])); });

    $("termsH").textContent = t.termsH;
    var tg = $("termsGrid"); tg.textContent = "";
    t.terms.forEach(function (x, i) {
      var c = h("div", "card rv" + (i === 2 ? " hl" : ""));
      c.appendChild(h("small", null, x[0])); c.appendChild(h("strong", null, x[1]));
      tg.appendChild(c);
    });

    $("langsH").textContent = t.langsH;
    var lv = $("lv"); lv.textContent = "";
    LEVELS.forEach(function (l) {
      var lvl = l.lvl === "native" ? t.lvlNative : l.lvl;
      var r = h("div", "row rv");
      r.appendChild(h("span", null, t.langNames[l.id]));
      var b = h("div", "bar2"); b.setAttribute("role", "img"); b.setAttribute("aria-label", t.langNames[l.id] + ": " + lvl);
      var i = h("i"); i.style.width = l.pct + "%"; b.appendChild(i);
      r.appendChild(b); r.appendChild(h("span", "lvl", lvl));
      lv.appendChild(r);
    });

    var mail = (CONTACT.email || "").trim();
    var has = mail.length > 0;
    var w1 = $("writeBtn"), w2 = $("writeBtn2");
    [w1, w2].forEach(function (b) {
      b.textContent = t.write; b.hidden = !has;
      if (has) b.href = "mailto:" + mail; else b.removeAttribute("href");
    });
    mailBox($("heroMail"), has ? mail : "", t); mailBox($("mailBox"), has ? mail : "", t);
    $("contactH").textContent = t.contactH;
    $("contactText").textContent = has ? t.contactText : "";
    $("contactText").hidden = !has;
    $("contactNone").textContent = t.contactNone; $("contactNone").hidden = has;
    $("footer").textContent = "© Heorhii Nedosiekov (Carbonara) · " + t.footer;

    reveal(document);
  }

  function setLang(l) {
    try { localStorage.setItem(KEY, l); } catch (e) {}
    render(l);
  }
  render(pickLang());
})();
