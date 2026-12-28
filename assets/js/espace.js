/* Idjô Académie : lecteur de leçon (reprise, progression, leçon terminée). */
(function () {
  "use strict";

  var video = document.getElementById("video-lecon");
  var formulaire = document.querySelector(".js-terminer");
  var dejaTerminee = false;

  var ICONE = function (d) { return '<svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>"; };
  var calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Programme : recherche et filtres */
  var outils = document.querySelector(".outils-programme");
  if (outils) {
    outils.hidden = false;
    var champ = outils.querySelector("input");
    var filtre = "toutes";
    var simple = function (s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
    var modules = [].slice.call(document.querySelectorAll(".module-app"));
    var ouverts = modules.map(function (m) { return m.open; });
    var trier = function () {
      var mot = simple(champ.value.trim());
      var actif = mot !== "" || filtre !== "toutes";
      var trouve = 0;
      modules.forEach(function (m, i) {
        var n = 0;
        m.querySelectorAll(".lecon-app").forEach(function (l) {
          var e = l.dataset.etat;
          var ok = (filtre === "toutes" || e === filtre || (filtre === "afaire" && e !== "finie")) && simple(l.textContent).indexOf(mot) !== -1;
          l.hidden = !ok;
          if (ok) n++;
        });
        m.hidden = n === 0;
        m.open = actif ? true : ouverts[i];
        trouve += n;
      });
      document.querySelector(".aucun-resultat").hidden = trouve > 0;
    };
    champ.addEventListener("input", trier);
    outils.querySelectorAll("[data-filtre]").forEach(function (b) {
      b.addEventListener("click", function () {
        filtre = b.dataset.filtre;
        outils.querySelectorAll("[data-filtre]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        trier();
      });
    });
    var vise = /^#module-\d+$/.test(location.hash) && document.querySelector(location.hash);
    if (vise) { modules.forEach(function (m) { m.open = m === vise; }); ouverts = modules.map(function (m) { return m.open; }); vise.scrollIntoView(); }
  }

  /* Leçon terminée : confettis et leçon suivante */
  function confettis() {
    if (calme) return;
    var c = document.createElement("canvas"), x = c.getContext("2d");
    c.className = "confettis"; c.width = innerWidth; c.height = innerHeight;
    (document.getElementById("feuille-bravo") || document.body).appendChild(c);
    var teintes = ["#B606AE", "#FB7AF5", "#E4B860", "#FFFFFF"], p = [], t0 = performance.now();
    for (var i = 0; i < 90; i++) p.push({ x: c.width / 2, y: c.height * 0.55, vx: (Math.random() - 0.5) * 900, vy: -350 - Math.random() * 650, r: 4 + Math.random() * 5, a: Math.random() * 6, c: teintes[i % 4] });
    (function dessine(t) {
      var s = Math.max(0, (t - t0) / 1000);
      x.clearRect(0, 0, c.width, c.height);
      if (s > 2) return c.remove();
      p.forEach(function (k) {
        x.save(); x.globalAlpha = Math.min(1, 2 - s); x.fillStyle = k.c;
        x.translate(k.x + k.vx * s, k.y + k.vy * s + 700 * s * s); x.rotate(k.a + s * 6);
        x.fillRect(-k.r, -k.r / 2, k.r * 2, k.r); x.restore();
      });
      requestAnimationFrame(dessine);
    })(t0);
  }
  var feuille = document.getElementById("feuille-bravo");
  if (feuille && feuille.showModal) {
    feuille.querySelector(".feuille__fermer").addEventListener("click", function () { feuille.close(); });
    feuille.addEventListener("click", function (e) { if (e.target === feuille) feuille.close(); });
  }
  function feliciter(r) {
    if (!feuille || !feuille.showModal || feuille.open) return;
    if (document.fullscreenElement) document.exitFullscreen();
    feuille.querySelector("[data-pct]").textContent = r && r.pourcentage != null ? "Tu as fait " + r.pourcentage + " % de la formation." : "";
    feuille.showModal();
    if (navigator.vibrate) navigator.vibrate([15, 40, 25]);
    confettis();
  }

  function envoyer(donnees) {
    var corps = new FormData();
    Object.keys(donnees).forEach(function (cle) { corps.append(cle, donnees[cle]); });
    var csrf = formulaire ? formulaire.querySelector('[name="csrf"]').value : "";
    return fetch("/api/progression.php", {
      method: "POST",
      body: corps,
      credentials: "same-origin",
      headers: { "Accept": "application/json", "X-CSRF": csrf },
      keepalive: true
    }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  function afficherTerminee(oui) {
    if (!formulaire) return;
    var bouton = formulaire.querySelector("button");
    formulaire.querySelector('[name="terminee"]').value = oui ? "0" : "1";
    bouton.dataset.fait = oui ? "1" : "0";
    bouton.querySelector("span").textContent = oui ? "Terminée" : "J'ai terminé";
    bouton.classList.toggle("bouton--verre", oui);
    var actuel = document.querySelector(".lecture__sommaire li.en-cours");
    if (actuel) {
      actuel.classList.toggle("finie", oui);
      var icone = actuel.querySelector("span[aria-hidden]");
      if (icone) icone.innerHTML = oui ? ICONE('<path d="m5 12.5 4.5 4.5L19 7.5"/>') : ICONE('<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>');
    }
  }

  if (formulaire) {
    formulaire.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var marquer = formulaire.querySelector('[name="terminee"]').value;
      envoyer({ lecon: formulaire.querySelector('[name="lecon"]').value, terminee: marquer }).then(function (r) {
        if (r && r.ok) { afficherTerminee(r.terminee); dejaTerminee = r.terminee; if (r.terminee) feliciter(r); }
        else formulaire.submit();
      });
    });
  }

  if (!video) return;
  var lecon = video.dataset.lecon;
  dejaTerminee = video.dataset.terminee === "1";
  var derniereSauvegarde = 0;

  video.addEventListener("loadedmetadata", function () {
    var position = parseInt(video.dataset.position || "0", 10);
    if (position > 5 && position < video.duration - 10) {
      video.currentTime = position;
    }
  }, { once: true });

  function sauvegarder(forcer) {
    var maintenant = Date.now();
    if (!forcer && maintenant - derniereSauvegarde < 15000) return;
    derniereSauvegarde = maintenant;
    var donnees = { lecon: lecon, position: Math.floor(video.currentTime) };
    if (!dejaTerminee && video.duration && video.currentTime / video.duration >= 0.9) {
      donnees.terminee = "1";
      dejaTerminee = true;
      afficherTerminee(true);
    }
    envoyer(donnees);
  }

  video.addEventListener("timeupdate", function () { sauvegarder(false); });
  video.addEventListener("pause", function () { sauvegarder(true); });
  video.addEventListener("ended", function () {
    envoyer({ lecon: lecon, position: 0, terminee: "1" }).then(function (r) { if (r && r.ok) { dejaTerminee = true; afficherTerminee(true); feliciter(r); } });
  });

  /* Commandes : reculer, lire, avancer, vitesse */
  var commandes = document.querySelector(".commandes");
  if (commandes) {
    var lire = commandes.querySelector('[data-cmd="lire"]'), vit = commandes.querySelector('[data-cmd="vitesse"]');
    var vitesses = [1, 1.25, 1.5, 2, 0.75];
    var etat = function () {
      lire.querySelector('[data-ic="lire"]').hidden = !video.paused;
      lire.querySelector('[data-ic="pause"]').hidden = video.paused;
      lire.setAttribute("aria-label", video.paused ? "Lire" : "Mettre en pause");
    };
    var regler = function (v) {
      video.defaultPlaybackRate = video.playbackRate = v;
      vit.textContent = String(v).replace(".", ",") + "×";
      vit.setAttribute("aria-label", "Vitesse de lecture : " + String(v).replace(".", ","));
    };
    video.addEventListener("play", etat);
    video.addEventListener("pause", etat);
    try { var v0 = parseFloat(localStorage.getItem("idjo-vitesse")); if (vitesses.indexOf(v0) !== -1) regler(v0); } catch (e) {}
    commandes.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var c = b.dataset.cmd;
      if (c === "lire") { if (video.paused) video.play().catch(function () {}); else video.pause(); }
      if (c === "recul") video.currentTime = Math.max(0, video.currentTime - 10);
      if (c === "avance") video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
      if (c === "vitesse") {
        var v = vitesses[(vitesses.indexOf(video.playbackRate) + 1) % vitesses.length];
        regler(v);
        try { localStorage.setItem("idjo-vitesse", v); } catch (x) {}
      }
    });
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden" && !video.paused) sauvegarder(true);
  });
})();
