/* Application installable : service worker et bloc « Installer l'application ». */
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

  var bloc = document.getElementById("installer-app");
  if (!bloc) return;
  var installee = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (installee) return;

  var CLE = "idjo-app-masquee";
  var permanent = bloc.hasAttribute("data-permanent");
  try { if (!permanent && localStorage.getItem(CLE)) return; } catch (e) {}

  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var bouton = bloc.querySelector("[data-installer]");
  var invite = null;

  function montrer(mode) {
    bloc.querySelectorAll("[data-mode]").forEach(function (x) { x.hidden = x.dataset.mode !== mode; });
    bloc.hidden = false;
  }

  addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    invite = e;
    montrer("bouton");
  });
  addEventListener("appinstalled", function () { bloc.hidden = true; });

  bouton.addEventListener("click", function () {
    if (!invite) return;
    var i = invite;
    invite = null;
    i.prompt();
    i.userChoice.then(function (c) {
      if (c.outcome === "accepted") bloc.hidden = true;
      else montrer(android ? "android" : "ordinateur");
    });
  });

  var fermer = bloc.querySelector("[data-fermer]");
  if (fermer) fermer.addEventListener("click", function () {
    bloc.hidden = true;
    try { localStorage.setItem(CLE, "1"); } catch (e) {}
  });

  if (ios) montrer("ios");
  else setTimeout(function () {
    if (bloc.hidden && !invite && android) montrer("android");
  }, 2500);
})();
