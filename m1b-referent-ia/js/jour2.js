/* ==========================================================
   M1B · jour 2 (refonte du 13/12/2026)
   Démonstrations interactives : génération d'image par diffusion,
   signature HTML (code ↔ rendu), maquette Canva Code, trois prototypes
   d'applications, banque d'idées, téléchargements de textes.
   Aucune donnée n'est envoyée ni enregistrée.
   ========================================================== */
(function () {
  "use strict";
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad2(n) { return String(n).padStart(2, "0"); }
  function hm(min) { min = Math.round(min); return pad2(Math.floor(min / 60) % 24) + ":" + pad2(min % 60); }
  function parseHM(v) { var m = /^(\d{1,2}):(\d{2})$/.exec(v || ""); return m ? (+m[1]) * 60 + (+m[2]) : NaN; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  /* Les champs de saisie ne doivent pas faire changer de diapositive */
  function guardKeys(root) {
    $all("input, select, textarea", root).forEach(function (el) {
      el.addEventListener("keydown", function (e) { e.stopPropagation(); });
    });
  }

  /* ---------- Télécharger un texte : [data-download-from="id"][data-filename] ---------- */
  $all("[data-download-from]").forEach(function (b) {
    b.addEventListener("click", function () {
      var src = document.getElementById(b.getAttribute("data-download-from"));
      if (!src) return;
      var blob = new Blob([src.textContent.replace(/ /g, " ")], { type: "text/markdown;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = b.getAttribute("data-filename") || "texte.md";
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    });
  });

  /* ---------- Diffusion : du bruit à l'image ---------- */
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  function drawScene(ctx, w, h, variant, snow) {
    var v = [
      { sky: "#bfe3f2", wall: "#e9d7b9", roof: "#b3473b", trees: [[60, .70, 46], [128, .66, 38], [430, .68, 50], [500, .72, 40]], sun: [470, 70] },
      { sky: "#f6d6a8", wall: "#d9e4ef", roof: "#2c6566", trees: [[70, .64, 54], [420, .62, 44], [470, .70, 52], [520, .66, 34]], sun: [90, 80] },
      { sky: "#cfd9f7", wall: "#f1e6c9", roof: "#5b3f99", trees: [[50, .68, 40], [100, .72, 50], [150, .70, 36], [500, .66, 48]], sun: [300, 60] }
    ][variant % 3];
    var sx = w / 560, sy = h / 420;
    ctx.save(); ctx.scale(sx, sy);
    ctx.fillStyle = snow ? "#dfe8ef" : v.sky; ctx.fillRect(0, 0, 560, 420);
    if (!snow) { ctx.fillStyle = "#ffd641"; ctx.beginPath(); ctx.arc(v.sun[0], v.sun[1], 34, 0, 7); ctx.fill(); }
    ctx.fillStyle = snow ? "#f7fbff" : "#7cc06b"; ctx.fillRect(0, 300, 560, 120);
    /* école */
    ctx.fillStyle = v.wall; ctx.fillRect(180, 170, 200, 140);
    ctx.fillStyle = v.roof; ctx.beginPath(); ctx.moveTo(165, 175); ctx.lineTo(280, 105); ctx.lineTo(395, 175); ctx.closePath(); ctx.fill();
    if (snow) { ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(180, 168); ctx.lineTo(280, 108); ctx.lineTo(380, 168); ctx.lineTo(370, 160); ctx.lineTo(280, 118); ctx.lineTo(190, 160); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = "#1f3440"; ctx.fillRect(262, 245, 36, 65);
    ctx.fillStyle = "#7fb7d6"; [[200, 195], [240, 195], [320, 195], [360, 195], [200, 250], [340, 250]].forEach(function (p) { ctx.fillRect(p[0] - 10, p[1] - 12, 26, 26); });
    ctx.fillStyle = "#1f3440"; ctx.fillRect(278, 125, 4, 30); ctx.fillStyle = "#edbf43"; ctx.fillRect(282, 125, 22, 14);
    /* arbres */
    v.trees.forEach(function (t) {
      var x = t[0], y = 420 * t[1], r = t[2];
      ctx.fillStyle = "#6b4a2b"; ctx.fillRect(x - 6, y, 12, 300 - y + 18);
      ctx.fillStyle = snow ? "#ffffff" : "#2f8f4e"; ctx.beginPath(); ctx.arc(x, y - r * .3, r, 0, 7); ctx.fill();
      ctx.fillStyle = snow ? "#e3edf3" : "#3fae5f"; ctx.beginPath(); ctx.arc(x - r * .35, y - r * .55, r * .55, 0, 7); ctx.fill();
    });
    if (snow) { var R = rng(99); ctx.fillStyle = "#ffffff"; for (var i = 0; i < 90; i++) { ctx.beginPath(); ctx.arc(R() * 560, R() * 300, 2 + R() * 3, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  $all(".diff-demo").forEach(function (box) {
    var cv = box.querySelector("canvas"), ctx = cv.getContext("2d");
    var W = 280, H = 210; /* calcul en basse résolution, affichage agrandi */
    var work = document.createElement("canvas"); work.width = W; work.height = H;
    var wctx = work.getContext("2d");
    var tmp = document.createElement("canvas"); tmp.width = W; tmp.height = H;
    var tctx = tmp.getContext("2d");
    var range = box.querySelector("input[type=range]");
    var label = box.querySelector(".diff-step");
    var caption = box.querySelector(".diff-caption");
    var phases = $all("[data-phase]", box.closest(".slide") || box);
    var seed = 1, mode = "gen", timer = null, noise;
    function makeNoise() {
      var R = rng(seed * 7919), n = new Float32Array(W * H * 3);
      for (var i = 0; i < n.length; i++) n[i] = ((R() + R() + R()) / 3) * 255;
      noise = n;
    }
    function render(step) {
      var a, img, blur, base;
      if (mode === "gen") {
        a = step / 10; blur = (1 - a) * 14;
        tctx.clearRect(0, 0, W, H); drawScene(tctx, W, H, seed, false);
      } else {
        /* modification : on brouille à moitié l'image existante, puis on reconstruit avec l'instruction */
        if (step <= 4) { a = 1 - step / 8; blur = step * 1.6; tctx.clearRect(0, 0, W, H); drawScene(tctx, W, H, seed, false); }
        else { a = .5 + (step - 4) / 12; blur = (10 - step) * 1.1; tctx.clearRect(0, 0, W, H); drawScene(tctx, W, H, seed, true); }
      }
      wctx.filter = blur > .3 ? "blur(" + blur.toFixed(1) + "px)" : "none";
      wctx.clearRect(0, 0, W, H); wctx.drawImage(tmp, 0, 0); wctx.filter = "none";
      img = wctx.getImageData(0, 0, W, H); base = img.data;
      var k = Math.pow(a, 1.15);
      for (var p = 0, q = 0; p < base.length; p += 4, q += 3) {
        base[p] = base[p] * k + noise[q] * (1 - k);
        base[p + 1] = base[p + 1] * k + noise[q + 1] * (1 - k);
        base[p + 2] = base[p + 2] * k + noise[q + 2] * (1 - k);
      }
      wctx.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(work, 0, 0, cv.width, cv.height);
      if (label) label.textContent = mode === "gen" ? "Étape " + step + " / 10" : "Modification · étape " + step + " / 10";
      var ph = mode === "edit" ? 6 : (step === 0 ? 3 : step < 10 ? 4 : 5);
      phases.forEach(function (el) { el.classList.toggle("is-on", +el.getAttribute("data-phase") === ph); });
      if (caption) caption.textContent = mode === "edit"
        ? (step <= 4 ? "On part de l'image existante et on la brouille en partie…" : step < 10 ? "…puis on la reconstruit en suivant l'instruction « ajoute de la neige »." : "Même école, mêmes arbres : seule la demande a changé.")
        : step === 0 ? "Point de départ : du bruit aléatoire. Rien n'est encore dessiné."
        : step < 4 ? "Les grandes masses apparaissent : ciel, sol, une forme au centre."
        : step < 10 ? "Le modèle retire du bruit, étape après étape, en suivant la demande."
        : "Image finale. Un autre point de départ donnerait une autre image.";
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function play() {
      stop(); var s = 0; range.value = 0; render(0);
      timer = setInterval(function () { s++; range.value = s; render(s); if (s >= 10) stop(); }, 450);
    }
    range.addEventListener("input", function () { stop(); render(+range.value); });
    range.addEventListener("keydown", function (e) { e.stopPropagation(); });
    var bPlay = box.querySelector("[data-diff-play]"), bSeed = box.querySelector("[data-diff-seed]"), bEdit = box.querySelector("[data-diff-edit]");
    if (bPlay) bPlay.addEventListener("click", function () { mode = "gen"; play(); });
    if (bSeed) bSeed.addEventListener("click", function () { mode = "gen"; seed = seed % 3 + 1; makeNoise(); play(); });
    if (bEdit) bEdit.addEventListener("click", function () { mode = "edit"; play(); });
    makeNoise(); render(0);
  });

  /* ---------- Signature : relier le code et le rendu ---------- */
  $all(".sig-pair").forEach(function (pair) {
    var parts = $all("[data-part]", pair);
    function hl(name) { parts.forEach(function (el) { el.classList.toggle("is-hl", !!name && el.getAttribute("data-part") === name); }); }
    parts.forEach(function (el) {
      if (!el.hasAttribute("tabindex") && el.tagName !== "A") el.setAttribute("tabindex", "0");
      el.addEventListener("mouseenter", function () { hl(el.getAttribute("data-part")); });
      el.addEventListener("focus", function () { hl(el.getAttribute("data-part")); });
      el.addEventListener("click", function (e) { e.preventDefault(); hl(el.getAttribute("data-part")); });
    });
    pair.addEventListener("mouseleave", function () { hl(null); });
  });

  /* ---------- Maquette Canva Code : étapes ---------- */
  $all(".cc-mock-wrap").forEach(function (wrap) {
    var mock = wrap.querySelector(".cc-mock"), cap = wrap.querySelector(".cc-cap");
    var btns = $all("[data-cc-step]", wrap);
    function set(n) {
      mock.setAttribute("data-step", n);
      btns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-cc-step") === String(n) ? "true" : "false"); });
      var t = wrap.querySelector('[data-cc-text="' + n + '"]');
      if (cap && t) cap.innerHTML = t.innerHTML;
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { set(b.getAttribute("data-cc-step")); }); });
    set(1);
  });

  /* ---------- Prototype 1 : journée pédagogique ---------- */
  (function () {
    var root = document.getElementById("demo-jp"); if (!root) return;
    guardKeys(root);
    var f = function (n) { return root.querySelector('[name="' + n + '"]'); };
    var out = root.querySelector(".demo-out");
    var names = ["IA en classe", "Évaluation", "Bien-être", "Numérique", "Inclusion", "Langues", "Sciences", "Projet d'école"];
    function run() {
      var P = +f("p").value, A = +f("a").value, C = +f("c").value, D = +f("d").value, B = +f("b").value, S = parseHM(f("s").value);
      var errs = [];
      if (!P || P < 1) errs.push("Indique un nombre de participants (au moins 1).");
      if (!A || A < 2 || A > 8) errs.push("Choisis entre 2 et 8 ateliers.");
      if (!C || C < 1) errs.push("Indique la capacité d'un atelier.");
      if (!D || D < 10) errs.push("Une rotation dure au moins 10 minutes.");
      if (isNaN(S)) errs.push("Heure de début au format 08:30.");
      if (errs.length) { out.innerHTML = '<p class="demo-err">' + errs.join("<br>") + "</p>"; return; }
      var size = Math.ceil(P / A), html = "";
      if (A * C < P) {
        var needA = Math.ceil(P / C);
        html += '<p class="demo-err"><b>Contrainte incompatible.</b> ' + A + " ateliers × " + C + " places = " + (A * C) + " places pour " + P + " participants. Solution : passer à " + needA + " ateliers (si ≤ 8) ou à " + Math.ceil(P / A) + " places par atelier.</p>";
      }
      var mid = Math.ceil(A / 2), t = S, rows = "";
      for (var r = 0; r < A; r++) {
        rows += "<tr><th>" + hm(t) + "–" + hm(t + D) + "</th>";
        for (var g = 0; g < A; g++) rows += "<td>" + names[(g + r) % A] + "</td>";
        rows += "</tr>"; t += D;
        if (r + 1 === mid && B > 0 && A > 2) { rows += '<tr class="pause"><th>' + hm(t) + "–" + hm(t + B) + '</th><td colspan="' + A + '">Pause</td></tr>'; t += B; }
      }
      var head = "<tr><th>Horaire</th>"; for (var h = 0; h < A; h++) head += "<th>Groupe " + (h + 1) + "</th>"; head += "</tr>";
      var rest = P - size * (A - 1);
      html += '<div class="demo-kpis"><span><b>' + A + "</b> groupes</span><span><b>" + size + "</b> pers. max par groupe" + (rest !== size && rest > 0 ? " (dernier : " + rest + ")" : "") + "</span><span>Fin : <b>" + hm(t) + "</b></span></div>";
      if (t > 16 * 60) html += '<p class="demo-warn">Attention : la journée se termine après 16:00. Réduis la durée des rotations ou le nombre d\'ateliers.</p>';
      html += '<table class="demo-table"><thead>' + head + "</thead><tbody>" + rows + "</tbody></table>";
      out.innerHTML = html;
    }
    $all("input", root).forEach(function (i) { i.addEventListener("input", run); });
    run();
  })();

  /* ---------- Prototype 2 : accueil des nouveaux enseignants ---------- */
  (function () {
    var root = document.getElementById("demo-accueil"); if (!root) return;
    guardKeys(root);
    var faq = [
      ["Horaires", "À quelle heure dois-je être présent·e ?", "Dix minutes avant ta première période. L'horaire de la semaine est affiché en salle des profs et dans l'agenda partagé."],
      ["Horaires", "Comment signaler une absence ?", "Avant 7 h 45, par téléphone au secrétariat, puis le certificat dans les 48 heures (procédure fictive)."],
      ["Locaux", "Où trouver la clé de mon local ?", "À l'accueil, contre signature. Le plan des locaux est dans le livret d'accueil."],
      ["Locaux", "Comment réserver la salle informatique ?", "Dans l'agenda de réservation en ligne de l'école, au plus tard la veille."],
      ["Numérique", "Comment obtenir mon compte scolaire ?", "Le référent numérique le crée la première semaine. Change ton mot de passe dès la première connexion."],
      ["Numérique", "Puis-je utiliser une IA pour préparer mes cours ?", "Oui, sans aucune donnée d'élève, selon la charte IA de l'école (fictive)."],
      ["Élèves", "Un élève ne va pas bien : à qui en parler ?", "À l'éducateur ou l'éducatrice de l'année, puis au CPMS si besoin. On n'agit jamais seul·e."],
      ["Élèves", "Comment noter une sanction ?", "Dans le journal de classe et le logiciel de vie scolaire, selon le ROI."]
    ];
    var who = [["Éducateur·rice d'année", "Absences, retards, vie de classe"], ["Secrétariat", "Documents, horaires, contrats"], ["Coordination pédagogique", "Programmes, évaluations, projets"], ["Référent·e numérique", "Comptes, matériel, plateformes"], ["Personne de confiance", "Bien-être au travail, en toute confidentialité"], ["CPMS", "Difficultés d'un élève, orientation"]];
    var q = root.querySelector('[name="q"]'), list = root.querySelector(".acc-faq"), chips = $all("[data-theme]", root), theme = "Tout";
    function draw() {
      var s = (q.value || "").toLowerCase().trim();
      var items = faq.filter(function (x) { return (theme === "Tout" || x[0] === theme) && (!s || (x[1] + " " + x[2]).toLowerCase().indexOf(s) >= 0); });
      list.innerHTML = items.length ? items.map(function (x) { return "<details><summary>" + esc(x[1]) + "</summary><p>" + esc(x[2]) + "</p></details>"; }).join("") : '<p class="demo-warn">Aucune réponse. Essaie un autre mot ou demande au secrétariat.</p>';
    }
    chips.forEach(function (c) { c.addEventListener("click", function () { theme = c.getAttribute("data-theme"); chips.forEach(function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); }); draw(); }); });
    q.addEventListener("input", draw);
    root.querySelector(".acc-who").innerHTML = who.map(function (w) { return "<li><b>" + esc(w[0]) + "</b><span>" + esc(w[1]) + "</span></li>"; }).join("");
    var boxes = $all(".acc-check input", root), bar = root.querySelector(".acc-bar i"), pct = root.querySelector(".acc-pct");
    function prog() { var n = boxes.filter(function (b) { return b.checked; }).length; var p = Math.round(n / boxes.length * 100); bar.style.width = p + "%"; pct.textContent = n + " / " + boxes.length + (n === boxes.length ? " · prêt·e pour la rentrée !" : ""); }
    boxes.forEach(function (b) { b.addEventListener("change", prog); });
    draw(); prog();
  })();

  /* ---------- Prototype 3 : réunion de parents ---------- */
  (function () {
    var root = document.getElementById("demo-rdv"); if (!root) return;
    guardKeys(root);
    var f = function (n) { return root.querySelector('[name="' + n + '"]'); };
    var out = root.querySelector(".demo-out");
    function run() {
      var N = +f("n").value, D = +f("d").value, S = parseHM(f("s").value), E = +f("e").value, B = +f("b").value;
      var errs = [];
      if (!N || N < 1 || N > 60) errs.push("Entre 1 et 60 rendez-vous.");
      if (!D || D < 5 || D > 60) errs.push("Une durée entre 5 et 60 minutes.");
      if (isNaN(S)) errs.push("Heure de début au format 16:00.");
      if (E < 0 || B < 0) errs.push("Pas de valeur négative pour la pause.");
      if (errs.length) { out.innerHTML = '<p class="demo-err">' + errs.join("<br>") + "</p>"; return; }
      var t = S, rows = "";
      for (var i = 1; i <= N; i++) {
        rows += "<tr><th>" + hm(t) + "</th><td>" + i + '</td><td class="blank"></td><td class="blank"></td></tr>';
        t += D;
        if (E > 0 && B > 0 && i % E === 0 && i < N) { rows += '<tr class="pause"><th>' + hm(t) + '</th><td colspan="3">Pause ' + B + " min</td></tr>"; t += B; }
      }
      var html = '<div class="demo-kpis"><span>Début <b>' + hm(S) + "</b></span><span>Fin estimée <b>" + hm(t) + "</b></span><span><b>" + N + "</b> rendez-vous</span></div>";
      if (t > 20 * 60) html += '<p class="demo-warn">Fin après 20:00 : prévois une deuxième soirée ou des rendez-vous plus courts.</p>';
      html += '<table class="demo-table rdv"><thead><tr><th>Heure</th><th>N°</th><th>Famille (à remplir à la main)</th><th>Remarque</th></tr></thead><tbody>' + rows + "</tbody></table>";
      out.innerHTML = html;
    }
    $all("input", root).forEach(function (i) { i.addEventListener("input", run); });
    run();
  })();

  /* ---------- Banque d'idées ---------- */
  $all(".idea-bank").forEach(function (bank) {
    var data;
    try { data = JSON.parse(bank.querySelector("script[type='application/json']").textContent); } catch (e) { return; }
    var grid = bank.querySelector(".idea-grid"), det = bank.querySelector(".idea-detail"), filt = $all("[data-fam]", bank), fam = "Tout";
    function dots(n) { return '<span class="dots" aria-label="difficulté ' + n + ' sur 3">' + "●●●".slice(0, n) + '<i>' + "●●●".slice(0, 3 - n) + "</i></span>"; }
    function show(i) {
      var d = data[i];
      $all(".idea", grid).forEach(function (c) { c.setAttribute("aria-pressed", c.getAttribute("data-i") === String(i) ? "true" : "false"); });
      det.innerHTML = '<span class="fam">' + esc(d.f) + "</span><h3>" + esc(d.t) + "</h3>" +
        "<dl><dt>Le problème</dt><dd>" + esc(d.p) + "</dd><dt>Pour qui</dt><dd>" + esc(d.u) + "</dd><dt>Fonctionnalités</dt><dd>" + esc(d.fx) + "</dd><dt>Difficulté</dt><dd>" + dots(d.n) + "</dd><dt>Limites</dt><dd>" + esc(d.l) + "</dd></dl>";
    }
    function draw() {
      grid.innerHTML = data.map(function (d, i) { return fam === "Tout" || d.f === fam ? '<button type="button" class="idea" data-i="' + i + '"><b>' + esc(d.t) + "</b>" + dots(d.n) + "</button>" : ""; }).join("");
      $all(".idea", grid).forEach(function (c) { c.addEventListener("click", function () { show(+c.getAttribute("data-i")); }); });
      var first = grid.querySelector(".idea"); if (first) show(+first.getAttribute("data-i"));
    }
    filt.forEach(function (b) { b.addEventListener("click", function () { fam = b.getAttribute("data-fam"); filt.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); draw(); }); });
    draw();
  });
})();
