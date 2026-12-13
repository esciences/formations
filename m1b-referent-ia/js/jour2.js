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
    /* scène « photo » : ciel en dégradé, nuages, lisière, école en briques à deux étages, arbres feuillus ombrés */
    var v = [
      { skyT: "#4f8fca", skyB: "#cfe6f5", brick: [168, 84, 60], trees: [[55, 300, 62], [135, 318, 46], [440, 305, 58], [515, 296, 66]], light: -1 },
      { skyT: "#e58b5b", skyB: "#f7dfb4", brick: [150, 96, 72], trees: [[70, 304, 70], [410, 318, 44], [478, 300, 60], [540, 312, 48]], light: 1 },
      { skyT: "#6c86b8", skyB: "#dfe6f2", brick: [120, 110, 104], trees: [[40, 298, 56], [104, 312, 52], [168, 322, 38], [512, 300, 64]], light: -1 }
    ][variant % 3];
    var R = rng(31 + variant * 17), g, i, x, y;
    var sx = w / 560, sy = h / 420;
    ctx.save(); ctx.scale(sx, sy);
    function rgb(c, k) { return "rgb(" + Math.round(c[0] * k) + "," + Math.round(c[1] * k) + "," + Math.round(c[2] * k) + ")"; }
    /* ciel */
    g = ctx.createLinearGradient(0, 0, 0, 260);
    g.addColorStop(0, snow ? "#8d99a6" : v.skyT); g.addColorStop(1, snow ? "#d9dee3" : v.skyB);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 560, 300);
    for (i = 0; i < 5; i++) {
      x = 40 + R() * 480; y = 30 + R() * 80;
      g = ctx.createRadialGradient(x, y, 4, x, y, 60 + R() * 30);
      g.addColorStop(0, snow ? "rgba(235,238,242,.75)" : "rgba(255,255,255,.8)"); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 90, 0, 7); ctx.fill();
    }
    /* lisière lointaine */
    ctx.fillStyle = snow ? "#9aa7a4" : "#3d6b47";
    ctx.beginPath(); ctx.moveTo(0, 262);
    for (x = 0; x <= 560; x += 14) ctx.lineTo(x, 236 + Math.sin(x * .05 + variant) * 8 + R() * 10);
    ctx.lineTo(560, 290); ctx.lineTo(0, 290); ctx.closePath(); ctx.fill();
    /* pelouse */
    g = ctx.createLinearGradient(0, 270, 0, 420);
    g.addColorStop(0, snow ? "#eef3f7" : "#6da55a"); g.addColorStop(1, snow ? "#ffffff" : "#4b8a3f");
    ctx.fillStyle = g; ctx.fillRect(0, 270, 560, 150);
    if (!snow) { for (i = 0; i < 700; i++) { ctx.fillStyle = R() < .5 ? "rgba(40,90,30,.25)" : "rgba(160,210,120,.25)"; ctx.fillRect(R() * 560, 280 + R() * 140, 1.2, 2.5); } }
    /* allée */
    ctx.fillStyle = snow ? "#dfe5ea" : "#b9ad98";
    ctx.beginPath(); ctx.moveTo(268, 312); ctx.lineTo(292, 312); ctx.lineTo(340, 420); ctx.lineTo(220, 420); ctx.closePath(); ctx.fill();
    /* ombre portée */
    ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(280 + v.light * -18, 314, 140, 12, 0, 0, 7); ctx.fill();
    /* école : façade en briques */
    ctx.fillStyle = rgb(v.brick, 1); ctx.fillRect(160, 168, 240, 144);
    for (y = 170; y < 312; y += 6) { ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.fillRect(160, y, 240, 1); for (x = 160 + ((y / 6) % 2) * 6; x < 400; x += 12) { ctx.fillStyle = "rgba(0,0,0,.08)"; ctx.fillRect(x, y, 1, 6); } }
    g = ctx.createLinearGradient(160, 0, 400, 0);
    g.addColorStop(0, v.light < 0 ? "rgba(255,255,255,.10)" : "rgba(0,0,0,.18)"); g.addColorStop(1, v.light < 0 ? "rgba(0,0,0,.18)" : "rgba(255,255,255,.10)");
    ctx.fillStyle = g; ctx.fillRect(160, 168, 240, 144);
    /* toit plat et acrotère */
    ctx.fillStyle = snow ? "#f4f7fa" : "#3b3f44"; ctx.fillRect(154, 158, 252, 12);
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(154, 170, 252, 3);
    /* fenêtres : deux étages */
    for (var row = 0; row < 2; row++) for (var col = 0; col < 6; col++) {
      x = 172 + col * 38; y = 182 + row * 52; if (row === 1 && (col === 2 || col === 3)) continue;
      ctx.fillStyle = "#e9e6e0"; ctx.fillRect(x - 2, y - 2, 28, 34);
      g = ctx.createLinearGradient(x, y, x + 24, y + 30);
      g.addColorStop(0, snow ? "#c9d3dc" : "#a9cfe8"); g.addColorStop(.55, snow ? "#7d8b97" : "#4d7894"); g.addColorStop(1, "#2a3e4d");
      ctx.fillStyle = g; ctx.fillRect(x, y, 24, 30);
      ctx.fillStyle = "#e9e6e0"; ctx.fillRect(x + 11, y, 2, 30); ctx.fillRect(x, y + 14, 24, 2);
      ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.moveTo(x + 2, y + 2); ctx.lineTo(x + 9, y + 2); ctx.lineTo(x + 2, y + 12); ctx.closePath(); ctx.fill();
    }
    /* entrée, auvent, enseigne */
    ctx.fillStyle = "#2b3a44"; ctx.fillRect(258, 250, 44, 62);
    g = ctx.createLinearGradient(258, 250, 302, 312); g.addColorStop(0, "#6f8ea3"); g.addColorStop(1, "#24323b");
    ctx.fillStyle = g; ctx.fillRect(262, 254, 17, 58); ctx.fillRect(281, 254, 17, 58);
    ctx.fillStyle = snow ? "#f4f7fa" : "#d7d2c8"; ctx.fillRect(248, 242, 64, 7);
    ctx.fillStyle = "#f2efe8"; ctx.fillRect(238, 226, 84, 13);
    ctx.fillStyle = "#2c6566"; ctx.font = "bold 10px Arial, sans-serif"; ctx.textAlign = "center"; ctx.fillText("ÉCOLE", 280, 236);
    /* arbres feuillus */
    v.trees.forEach(function (t, ti) {
      var tx = t[0], ty = t[1], r = t[2], TR = rng(500 + ti * 13 + variant * 7);
      ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(tx + v.light * -14, ty + 16, r * .7, 7, 0, 0, 7); ctx.fill();
      g = ctx.createLinearGradient(tx - 7, 0, tx + 7, 0); g.addColorStop(0, "#5a3f28"); g.addColorStop(1, "#2f2116");
      ctx.fillStyle = g; ctx.fillRect(tx - 6, ty - r * .9, 12, r * .9 + 18);
      for (var k = 0; k < 26; k++) {
        var a = TR() * Math.PI * 2, d = TR() * r * .75, bx = tx + Math.cos(a) * d, by = ty - r * 1.05 + Math.sin(a) * d * .85, br = r * (.28 + TR() * .22);
        var rg = ctx.createRadialGradient(bx + v.light * br * .35, by - br * .4, br * .1, bx, by, br);
        if (snow && by < ty - r * 1.05) { rg.addColorStop(0, "#ffffff"); rg.addColorStop(1, "#c9d4d9"); }
        else { rg.addColorStop(0, snow ? "#7f9b86" : "#79b85a"); rg.addColorStop(.6, snow ? "#4f6e5a" : "#3b7f3a"); rg.addColorStop(1, snow ? "#33493c" : "#1f4f26"); }
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill();
      }
    });
    if (snow) { var S = rng(99); ctx.fillStyle = "rgba(255,255,255,.95)"; for (i = 0; i < 160; i++) { ctx.beginPath(); ctx.arc(S() * 560, S() * 400, .8 + S() * 2.2, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  $all(".diff-demo").forEach(function (box) {
    var cv = box.querySelector("canvas"), ctx = cv.getContext("2d");
    var W = 420, H = 315; /* calcul en résolution moyenne, affichage agrandi */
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
        a = step / 10; blur = (1 - a) * 18;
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
