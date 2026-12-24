/* A.U.T.M.S student app — certificate verification, admissions, courses.
   No build step. Hash routing so it works on any static host. */
(function () {
  "use strict";

  var SITE = "https://autms.surge.sh";

  // The only certificate record the university holds in this app.
  var CERT = {
    name: "Hisham Mahmoud Hamed El-Khayat",
    title: "Doctorate Degree",
    prog: "PROFESSIONAL DOCTORATE IN BUSINESS MANAGEMENT",
    dept: "DEPARTMENT OF BUSINESS MANAGEMENT",
    grade: "Excellent",
    date: "2026",
    number: "myupst.usa-249541"
  };

  var COURSES = [
    {
      id: "javascript",
      no: "01",
      name: "JavaScript Development",
      desc: "Build modern, production-ready web applications from the fundamentals up: syntax, the DOM, asynchronous patterns and real project work.",
      refs: [
        { label: "MDN Web Docs — JavaScript", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" },
        { label: "Eloquent JavaScript (free online book)", url: "https://eloquentjavascript.net/" }
      ]
    },
    {
      id: "wordpress",
      no: "02",
      name: "WordPress Basic Tutorial",
      desc: "Take a site from blank install to published. Themes, plugins, pages, menus and the day-to-day maintenance a working site needs.",
      refs: [
        { label: "WordPress Documentation", url: "https://wordpress.org/documentation/" },
        { label: "Learn WordPress — courses and lessons", url: "https://learn.wordpress.org/" }
      ]
    },
    {
      id: "personal-training",
      no: "03",
      name: "Personal Training",
      desc: "A structured, professionally supervised programme built around assessment, progressive programming and measurable results.",
      refs: [
        { label: "CDC — Physical activity basics", url: "https://www.cdc.gov/physical-activity-basics/" },
        { label: "NHS — Exercise guidelines", url: "https://www.nhs.uk/live-well/exercise/" }
      ]
    }
  ];

  var view = document.getElementById("view");
  var installPrompt = null;

  /* ---------- storage ---------- */
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function digits(s) { return String(s || "").replace(/\D/g, ""); }
  function courseById(id) {
    for (var i = 0; i < COURSES.length; i++) if (COURSES[i].id === id) return COURSES[i];
    return null;
  }
  function certUrl() {
    return SITE + "/cert.html?name=" + encodeURIComponent(CERT.name) +
      "&title=" + encodeURIComponent(CERT.title) +
      "&prog=" + encodeURIComponent(CERT.prog) +
      "&dept=" + encodeURIComponent(CERT.dept) +
      "&grade=" + encodeURIComponent("Grade: " + CERT.grade) +
      "&date=" + encodeURIComponent("Date of issue " + CERT.date) +
      "&number=" + encodeURIComponent(CERT.number);
  }

  /* ---------- views ---------- */
  function homeView() {
    var cards = COURSES.map(function (c) {
      return '<a class="card" href="#/course/' + c.id + '">' +
        '<span class="num">' + c.no + '</span>' +
        '<h3>' + esc(c.name) + '</h3>' +
        '<p>' + esc(c.desc) + '</p>' +
        '<span class="more">Open course</span></a>';
    }).join("");

    return '' +
      '<section class="hero"><div class="wrap"><div class="hero-grid">' +
        '<div>' +
          '<p class="eyebrow">Student app</p>' +
          '<h1 class="page">Verify a certificate.<br>Apply. Study.</h1>' +
          '<p class="lead">The A.U.T.M.S app keeps the three things students ask for in one place: certificate verification by number, admission applications, and course material.</p>' +
          '<div class="hero-actions">' +
            '<a class="btn btn-primary" href="#/verify">Verify a certificate</a>' +
            '<a class="btn btn-ghost" href="#/admissions">Apply for admission</a>' +
          '</div>' +
        '</div>' +
        '<img class="hero-seal" src="images/seal-384.webp" alt="A.U.T.M.S seal" width="210" height="210">' +
      '</div></div></section>' +

      '<section class="section"><div class="wrap">' +
        '<p class="eyebrow">What you can do</p>' +
        '<h2 class="block">Three modules, one app</h2>' +
        '<div class="cards" style="margin-top:20px">' +
          '<a class="card" href="#/verify"><span class="num">01</span><h3>Certificate verification</h3>' +
            '<p>Enter a certificate number and the record opens: name, degree, programme, grade and number.</p><span class="more">Verify</span></a>' +
          '<a class="card" href="#/admissions"><span class="num">02</span><h3>Admissions</h3>' +
            '<p>Send an application for one of the university\'s programmes from the phone, with your details and background.</p><span class="more">Apply</span></a>' +
          '<a class="card" href="#/courses"><span class="num">03</span><h3>Courses &amp; materials</h3>' +
            '<p>The university\'s three programmes, reference reading for each, and a place to keep your own notes.</p><span class="more">Courses</span></a>' +
        '</div>' +
        '<div class="panel soft" style="margin-top:22px;display:flex;gap:16px;align-items:center;flex-wrap:wrap">' +
          '<div style="flex:1;min-width:220px"><strong style="display:block;font-size:15px;color:var(--navy);margin-bottom:4px">Keep it on your phone</strong>' +
          '<span class="small">Add the app to your home screen and it opens full screen. The shell of the app works offline once it has been opened.</span></div>' +
          '<button class="btn btn-gold" id="installBtn" type="button" hidden>Install app</button>' +
        '</div>' +
      '</div></section>';
  }

  function verifyView() {
    return '' +
      '<section class="section"><div class="wrap narrow">' +
        '<p class="breadcrumb"><a href="#/">Home</a> / Certificates</p>' +
        '<p class="eyebrow">Verify &amp; download</p>' +
        '<h1 class="page">Get your certificate</h1>' +
        '<p class="lead">Enter your certificate number. Your record appears below with your name, degree and number.</p>' +
        '<form class="panel" id="verifyForm" novalidate>' +
          '<div class="field">' +
            '<label for="certnum">Certificate number</label>' +
            '<input id="certnum" name="certnum" type="text" inputmode="text" autocomplete="off" placeholder="myupst.usa-249541">' +
            '<div class="hint">Type the number exactly as it appears on the certificate.</div>' +
          '</div>' +
          '<button class="btn btn-primary" type="submit">Verify</button>' +
        '</form>' +
        '<div id="certResult" aria-live="polite"></div>' +
      '</div></section>';
  }

  function certResultHTML(record) {
    return '<div class="cert-card">' +
      '<span class="cert-badge">Verified record</span>' +
      '<h2 class="cert-name">' + esc(record.name) + '</h2>' +
      '<p class="cert-sub">' + esc(record.title) + '</p>' +
      '<dl class="facts">' +
        '<dt>Programme</dt><dd>' + esc(record.prog) + '</dd>' +
        '<dt>Department</dt><dd>' + esc(record.dept) + '</dd>' +
        '<dt>Grade</dt><dd>' + esc(record.grade) + '</dd>' +
        '<dt>Date of issue</dt><dd>' + esc(record.date) + '</dd>' +
        '<dt>Certificate No.</dt><dd>' + esc(record.number) + '</dd>' +
      '</dl>' +
      '<div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap">' +
        '<a class="btn btn-primary" href="' + certUrl() + '" target="_blank" rel="noopener">Open the certificate</a>' +
        '<a class="btn btn-ghost" href="mailto:info@autms.com?subject=' + encodeURIComponent("Certificate enquiry — " + record.number) + '">Contact the Dean\'s Office</a>' +
      '</div>' +
    '</div>';
  }

  function admissionsView() {
    var options = COURSES.map(function (c) {
      return '<option value="' + esc(c.name) + '">' + esc(c.name) + '</option>';
    }).join("");

    var saved = read("autms.applications", []);

    return '' +
      '<section class="section"><div class="wrap narrow">' +
        '<p class="breadcrumb"><a href="#/">Home</a> / Admissions</p>' +
        '<p class="eyebrow">Admissions</p>' +
        '<h1 class="page">Apply for admission</h1>' +
        '<p class="lead">Fill the form and send it to the admissions office at info@autms.com. The application is saved on this device first, so nothing is lost if the connection drops.</p>' +
        '<form class="panel" id="applyForm" novalidate>' +
          '<div class="field"><label for="ap-name">Full name *</label><input id="ap-name" type="text" autocomplete="name" required></div>' +
          '<div class="form-row">' +
            '<div class="field"><label for="ap-email">Email *</label><input id="ap-email" type="email" autocomplete="email" inputmode="email" required></div>' +
            '<div class="field"><label for="ap-phone">Phone</label><input id="ap-phone" type="tel" autocomplete="tel" inputmode="tel"></div>' +
          '</div>' +
          '<div class="field"><label for="ap-programme">Programme *</label>' +
            '<select id="ap-programme" required><option value="">Choose a programme</option>' + options + '</select></div>' +
          '<div class="field"><label for="ap-message">Your background</label>' +
            '<textarea id="ap-message" placeholder="Study, work and anything the admissions office should know."></textarea></div>' +
          '<div id="applyError" aria-live="polite"></div>' +
          '<button class="btn btn-primary" type="submit">Send application</button>' +
        '</form>' +
        '<div id="applyResult" aria-live="polite"></div>' +
        (saved.length ? '<div class="panel soft" style="margin-top:22px">' +
          '<strong style="display:block;font-size:14px;color:var(--navy);margin-bottom:10px">Applications saved on this device</strong>' +
          '<ul class="list">' + saved.slice().reverse().map(function (a) {
            return '<li><strong>' + esc(a.ref) + '</strong> · ' + esc(a.name) + '<br><span class="small">' + esc(a.programme) + ' — saved ' + esc(a.at) + '</span></li>';
          }).join("") + '</ul></div>' : '') +
      '</div></section>';
  }

  function coursesView() {
    var cards = COURSES.map(function (c) {
      return '<a class="card" href="#/course/' + c.id + '">' +
        '<span class="num">' + c.no + '</span><h3>' + esc(c.name) + '</h3>' +
        '<p>' + esc(c.desc) + '</p><span class="more">Materials</span></a>';
    }).join("");
    return '' +
      '<section class="section"><div class="wrap">' +
        '<p class="breadcrumb"><a href="#/">Home</a> / Courses</p>' +
        '<p class="eyebrow">Courses &amp; programs</p>' +
        '<h1 class="page">What we offer</h1>' +
        '<p class="lead">The three programmes the university runs. Each course page carries its outline, reference reading and the notes you keep on your own device.</p>' +
        '<div class="cards">' + cards + '</div>' +
      '</div></section>';
  }

  function courseView(id) {
    var c = courseById(id);
    if (!c) return notFoundView();

    var refs = c.refs.map(function (r) {
      return '<li><a href="' + r.url + '" target="_blank" rel="noopener">' + esc(r.label) + '</a></li>';
    }).join("");

    return '' +
      '<section class="section"><div class="wrap narrow">' +
        '<p class="breadcrumb"><a href="#/">Home</a> / <a href="#/courses">Courses</a> / ' + esc(c.name) + '</p>' +
        '<div class="course-head">' +
          '<div><p class="eyebrow">Course ' + c.no + '</p><h1 class="page" style="margin-bottom:8px">' + esc(c.name) + '</h1></div>' +
          '<span class="chip">Programme</span>' +
        '</div>' +
        '<p class="lead">' + esc(c.desc) + '</p>' +

        '<h2 class="block">Student materials</h2>' +
        '<div class="panel soft" style="margin-bottom:18px">' +
          '<p class="small" style="margin:0">Course materials are issued by your instructor when you enrol. Nothing from the course file has been published in this app yet, so the app carries the outline, reference reading and your own notes.</p>' +
        '</div>' +

        '<h2 class="block" style="font-size:19px">Reference reading</h2>' +
        '<ul class="list panel" style="padding:6px 20px;margin-bottom:22px">' + refs + '</ul>' +

        '<h2 class="block" style="font-size:19px">My notes for this course</h2>' +
        '<div class="field">' +
          '<label for="notes">Saved on this device only</label>' +
          '<textarea id="notes" data-course="' + c.id + '" placeholder="Write what you want to keep with this course."></textarea>' +
          '<div class="hint" id="notesState">Your notes stay on this phone or computer.</div>' +
        '</div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
          '<a class="btn btn-ghost" href="#/courses">All courses</a>' +
          '<a class="btn btn-primary" href="#/admissions">Apply for this programme</a>' +
        '</div>' +
      '</div></section>';
  }

  function contactView() {
    return '' +
      '<section class="section"><div class="wrap narrow">' +
        '<p class="breadcrumb"><a href="#/">Home</a> / Contact</p>' +
        '<p class="eyebrow">Contact</p>' +
        '<h1 class="page">Talk to the university</h1>' +
        '<p class="lead">Admissions, certificates and course questions all go through the same office.</p>' +
        '<div class="panel stack">' +
          '<div><div class="small" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700;color:var(--gold-ink);margin-bottom:5px">Address</div>' +
            '<div class="kv">37 Boardman St, McMinnville, OR 97128, United States</div></div>' +
          '<div><div class="small" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700;color:var(--gold-ink);margin-bottom:5px">Phone</div>' +
            '<div class="kv"><a href="tel:0013104381621" style="color:var(--navy);font-weight:600;text-decoration:none">+1 310 438 1621</a></div></div>' +
          '<div><div class="small" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700;color:var(--gold-ink);margin-bottom:5px">Email</div>' +
            '<div class="kv"><a href="mailto:info@autms.com" style="color:var(--navy);font-weight:600;text-decoration:none">info@autms.com</a></div></div>' +
          '<div><div class="small" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700;color:var(--gold-ink);margin-bottom:5px">Registration</div>' +
            '<div class="kv">Registered in Oregon State, U.S.A — License No. 0451621991</div></div>' +
        '</div>' +
        '<div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap">' +
          '<a class="btn btn-primary" href="mailto:info@autms.com">Email the office</a>' +
          '<a class="btn btn-ghost" href="tel:0013104381621">Call</a>' +
        '</div>' +
      '</div></section>';
  }

  function notFoundView() {
    return '<section class="section"><div class="wrap narrow">' +
      '<h1 class="page">Page not found</h1>' +
      '<p class="lead">That page is not part of the app.</p>' +
      '<a class="btn btn-primary" href="#/">Back to the start</a>' +
    '</div></section>';
  }

  /* ---------- routing ---------- */
  function route() {
    var hash = location.hash.replace(/^#/, "");
    if (!hash || hash === "/") return { name: "home", html: homeView() };
    var parts = hash.split("/").filter(Boolean);
    switch (parts[0]) {
      case "verify": return { name: "verify", html: verifyView() };
      case "admissions": return { name: "admissions", html: admissionsView() };
      case "courses": return { name: "courses", html: coursesView() };
      case "course": return { name: "courses", html: courseView(parts[1]) };
      case "contact": return { name: "contact", html: contactView() };
      default: return { name: "", html: notFoundView() };
    }
  }

  function render() {
    var r = route();
    view.innerHTML = r.html;
    var links = document.querySelectorAll("[data-nav]");
    for (var i = 0; i < links.length; i++) {
      links[i].classList.toggle("is-active", links[i].getAttribute("data-nav") === r.name);
    }
    window.scrollTo(0, 0);
    bind(r.name);
  }

  /* ---------- per-view behaviour ---------- */
  function bind(name) {
    if (name === "verify") {
      var form = document.getElementById("verifyForm");
      var input = document.getElementById("certnum");
      var out = document.getElementById("certResult");

      function search() {
        var d = digits(input.value);
        if (d.length < 3) {
          out.innerHTML = '<div class="msg warn">Enter at least 3 digits of the certificate number.</div>';
          return;
        }
        if (digits(CERT.number).indexOf(d) !== -1) {
          out.innerHTML = certResultHTML(CERT);
        } else {
          out.innerHTML = '<div class="msg warn">No certificate found for number &ldquo;' + esc(input.value) +
            '&rdquo;. Check the number, or contact the Dean&rsquo;s Office at info@autms.com.</div>';
        }
      }
      form.addEventListener("submit", function (e) { e.preventDefault(); search(); });
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); search(); } });
      var pre = new URLSearchParams(location.search).get("q");
      if (pre) { input.value = pre; search(); }
    }

    if (name === "admissions") {
      var applyForm = document.getElementById("applyForm");
      var err = document.getElementById("applyError");
      var result = document.getElementById("applyResult");
      applyForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var nameV = document.getElementById("ap-name").value.trim();
        var emailV = document.getElementById("ap-email").value.trim();
        var phoneV = document.getElementById("ap-phone").value.trim();
        var progV = document.getElementById("ap-programme").value;
        var msgV = document.getElementById("ap-message").value.trim();

        if (!nameV) { err.innerHTML = '<div class="msg warn">Add your full name.</div>'; return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailV)) { err.innerHTML = '<div class="msg warn">Add a valid email address.</div>'; return; }
        if (!progV) { err.innerHTML = '<div class="msg warn">Choose a programme.</div>'; return; }
        err.innerHTML = "";

        var ref = "AUTMS-" + Date.now().toString(36).toUpperCase().slice(-6);
        var when = new Date().toLocaleString();
        var record = { ref: ref, name: nameV, email: emailV, phone: phoneV, programme: progV, message: msgV, at: when };
        var list = read("autms.applications", []);
        list.push(record);
        var stored = write("autms.applications", list);

        var body = "Application " + ref + "\r\n\r\n" +
          "Full name: " + nameV + "\r\n" +
          "Email: " + emailV + "\r\n" +
          "Phone: " + (phoneV || "—") + "\r\n" +
          "Programme: " + progV + "\r\n\r\n" +
          "Background:\r\n" + (msgV || "—") + "\r\n";

        var mail = "mailto:info@autms.com?subject=" + encodeURIComponent("Admission application " + ref) +
          "&body=" + encodeURIComponent(body);

        result.innerHTML = '<div class="panel" style="margin-top:18px">' +
          '<div class="msg ok" style="margin-bottom:14px">Application ' + esc(ref) + ' is ready.</div>' +
          '<p class="small" style="margin:0 0 14px">' +
            (stored ? 'It is saved on this device.' : 'This browser would not let the app save locally.') +
            ' To reach the admissions office, send it by email — the app has no server, so nothing is transmitted on its own.</p>' +
          '<a class="btn btn-primary" href="' + mail + '">Send by email</a>' +
          '<p class="small" style="margin:16px 0 0">Email it to <a href="mailto:info@autms.com" style="color:var(--navy);font-weight:600">info@autms.com</a> or call +1 310 438 1621.</p>' +
        '</div>';
        applyForm.reset();
      });
    }

    if (name === "courses") {
      var notes = document.getElementById("notes");
      if (notes) {
        var key = "autms.notes." + notes.getAttribute("data-course");
        var saved = read(key, "");
        notes.value = saved || "";
        var state = document.getElementById("notesState");
        var timer = null;
        notes.addEventListener("input", function () {
          clearTimeout(timer);
          timer = setTimeout(function () {
            var ok = write(key, notes.value);
            state.textContent = ok ? "Saved on this device." : "This browser would not let the app save.";
            state.className = ok ? "hint saved" : "hint";
          }, 400);
        });
      }
    }

    var installBtn = document.getElementById("installBtn");
    if (installBtn) {
      if (installPrompt) {
        installBtn.hidden = false;
        installBtn.addEventListener("click", function () {
          installPrompt.prompt();
          installPrompt.userChoice.then(function () { installPrompt = null; installBtn.hidden = true; });
        });
      } else if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        installBtn.hidden = false;
        installBtn.textContent = "How to install";
        installBtn.addEventListener("click", function () {
          alert("Tap the Share button in Safari, then choose \u201cAdd to Home Screen\u201d.");
        });
      }
    }
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    installPrompt = e;
    var btn = document.getElementById("installBtn");
    if (btn) btn.hidden = false;
  });

  window.addEventListener("hashchange", render);
  render();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
