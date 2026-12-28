<?php /** Bloc « Installer l'application », affiché par assets/js/app.js. @var bool $permanent */ ?>
<section id="installer-app" class="installer-app" hidden <?= !empty($permanent) ? 'data-permanent' : '' ?> aria-labelledby="titre-installer">
  <img src="/assets/img/app/icone-192.png" alt="" width="60" height="60">
  <div class="installer-app__texte">
    <h2 id="titre-installer">Installe l'application Idjô Académie</h2>
    <p data-mode="bouton" hidden>Retrouve tes cours en un clic, directement depuis ton écran d'accueil.</p>
    <p data-mode="ios" hidden>Dans Safari, touche <strong>Partager</strong> <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4 4 4M7 11H5v10h14V11h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>, puis <strong>Sur l'écran d'accueil</strong>, puis <strong>Ajouter</strong>.</p>
    <p data-mode="android" hidden>Dans Chrome, ouvre le menu <strong>⋮</strong>, puis touche <strong>Ajouter à l'écran d'accueil</strong> ou <strong>Installer l'application</strong>.</p>
    <p data-mode="ordinateur" hidden>Tu pourras l'installer plus tard depuis le menu de ton navigateur.</p>
  </div>
  <div class="installer-app__actions">
    <button type="button" class="bouton" data-installer data-mode="bouton" hidden>Installer l'application</button>
    <?php if (empty($permanent)): ?><button type="button" class="installer-app__fermer" data-fermer>Plus tard</button><?php endif; ?>
  </div>
</section>
