/* Page /installer : un seul bouton, qui fait ce qu'il faut selon l'appareil. */
(function () {
  "use strict";
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(function () {});

  var $ = function (id) { return document.getElementById(id); };
  var bouton = $("installer"), titre = $("titre"), texte = $("texte");
  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var integre = /FBAN|FBAV|Instagram|TikTok|musical_ly|BytedanceWebview|; wv\)/.test(ua);
  var marques = (navigator.userAgentData && navigator.userAgentData.brands) || [];
  var dansChrome = /[?&]chrome=1/.test(location.search) || (!integre && marques.some(function (m) { return m.brand === "Google Chrome"; }));
  var attente = null;

  function dire(t, p) { titre.textContent = t; texte.textContent = p; }
  function fini() {
    clearTimeout(attente);
    bouton.hidden = true;
    dire("C'est installé !", "Ferme cette page et ouvre l'icône Idjô Académie sur ton écran d'accueil.");
  }
  function repos(mot) { clearTimeout(attente); attente = null; bouton.classList.remove("attend"); bouton.textContent = mot; }

  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) { location.replace("/espace/"); return; }
  if (!ios && !android) $("qr").hidden = false;
  addEventListener("appinstalled", fini);
  if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(function (a) {
    if (a.length) { bouton.hidden = true; dire("Elle est déjà installée", "Ouvre l'icône Idjô Académie sur ton écran d'accueil."); }
  }).catch(function () {});

  function lancer() {
    var i = window.idjoInvite;
    window.idjoInvite = null;
    i.prompt();
    i.userChoice.then(function (c) {
      if (c.outcome === "accepted") { bouton.hidden = true; dire("Installation en cours…", "L'icône Idjô Académie arrive sur ton écran d'accueil."); }
      else { repos("Installer"); texte.textContent = "Pas de souci. Appuie encore sur le bouton quand tu veux."; }
    });
  }

  /* Le navigateur vient d'autoriser l'installation pendant l'attente */
  addEventListener("idjo-invite", function () {
    if (!attente) return;
    repos("Installer maintenant");
    texte.textContent = "C'est prêt ! Appuie encore une fois.";
  });

  function versChrome() {
    location.href = "intent://" + location.host + "/installer?chrome=1#Intent;scheme=https;package=com.android.chrome;end";
  }

  function secours() {
    if (android && !dansChrome) {
      repos("Ouvrir dans Chrome");
      texte.textContent = "Ton navigateur bloque l'installation. Ouvre la page dans Chrome, puis appuie sur Installer.";
      bouton.onclick = versChrome;
    } else if (android) {
      repos("Réessayer");
      texte.textContent = "L'application est peut-être déjà sur ton écran d'accueil. Sinon, touche les trois points ⋮ en haut à droite, puis « Ajouter à l'écran d'accueil ».";
    } else {
      repos("Réessayer");
      texte.textContent = /Chrome\//.test(ua)
        ? "L'application est peut-être déjà installée : cherche « Idjô Académie » dans le menu Démarrer. Sinon, clique sur l'icône d'installation à droite de la barre d'adresse."
        : "Ce navigateur ne permet pas l'installation. Ouvre cette page dans Chrome ou Edge.";
    }
  }

  bouton.onclick = function () {
    if (window.idjoInvite) return lancer();
    if (ios) {
      bouton.hidden = true;
      $("etapes-ios").hidden = false;
      dire("Plus que 3 touches", integre ? "Ouvre d'abord cette page dans Safari, puis :" : "Apple demande de le faire à la main :");
      return;
    }
    if (android && integre) return versChrome();
    if (attente) return;
    bouton.classList.add("attend");
    bouton.textContent = "Préparation…";
    texte.textContent = "Encore quelques secondes, reste sur cette page.";
    // Chrome sur téléphone peut attendre une trentaine de secondes avant d'autoriser l'installation.
    attente = setTimeout(secours, android ? 33000 : 4000);
  };
})();
