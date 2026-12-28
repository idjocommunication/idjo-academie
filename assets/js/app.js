/* Application installable : service worker et bouton « Installer l'application ». */
(function () {
  "use strict";
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(function () {});

  /* Retour au toucher : vibration légère et bouton « en cours » pendant le chargement */
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".bouton, .onglets-app a, .tuile, .reprise__lire, .commandes button, .puces button");
    if (!b) return;
    if (navigator.vibrate) navigator.vibrate(8);
    if (b.matches("a.bouton, a.reprise__lire") && b.target !== "_blank" && !(b.getAttribute("href") || "").startsWith("#") && !e.ctrlKey && !e.metaKey && !e.defaultPrevented) b.classList.add("charge");
  });
  addEventListener("pageshow", function () { document.querySelectorAll(".charge").forEach(function (b) { b.classList.remove("charge"); }); });

  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) {
    var logo = document.querySelector(".barre-app__logo");
    if (logo) logo.href = "/espace/";
  }

  /* Vidéo de présentation : verticale sur téléphone, horizontale sur grand écran */
  var ouvrir = document.querySelector("[data-presentation]"), projection = document.getElementById("projection");
  if (ouvrir && projection) {
    var film = projection.querySelector("video");
    ouvrir.addEventListener("click", function () {
      var portrait = matchMedia("(orientation: portrait) and (max-width: 720px)").matches;
      var source = portrait ? film.dataset.portrait : film.dataset.paysage;
      if (film.getAttribute("src") !== source) film.src = source;
      projection.classList.toggle("projection--portrait", portrait);
      if (projection.showModal) projection.showModal(); else projection.setAttribute("open", "");
      var l = film.play();
      if (l && l.catch) l.catch(function () {});
    });
    projection.querySelector(".projection__fermer").addEventListener("click", function () { if (projection.close) projection.close(); else { projection.removeAttribute("open"); film.pause(); } });
    projection.addEventListener("click", function (e) { if (e.target === projection) projection.close(); });
    projection.addEventListener("close", function () { film.pause(); });
    film.addEventListener("ended", function () { if (document.fullscreenElement) document.exitFullscreen(); if (projection.close) projection.close(); });
  }

  /* Un clic : installation directe, ou page /installer si le navigateur n'est pas prêt */
  var bloc = document.getElementById("installer-app");
  if (!bloc) return;
  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) { bloc.hidden = true; return; }
  bloc.addEventListener("click", function (e) {
    var i = window.idjoInvite;
    if (!i) return;
    e.preventDefault();
    window.idjoInvite = null;
    i.prompt();
  });
  addEventListener("appinstalled", function () { bloc.hidden = true; });
})();
