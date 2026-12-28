</main>
<footer class="pied-app">
  <div class="pied-app__interieur">
    <span>© <?= date('Y') ?> Idjô Académie, une initiative d'Idjô Communication · <a href="/confidentialite.html">Confidentialité</a></span>
    <a href="<?= e(lien_whatsapp('Bonjour, j\'ai une question sur Idjô Académie.')) ?>" target="_blank" rel="noopener">Besoin d'aide ? WhatsApp</a>
  </div>
</footer>
<?php if ($connecte = utilisateur()): $zoneActive = $GLOBALS['options_page']['zone'] ?? ''; ?>
<nav class="onglets-app" aria-label="Menu de l'application">
  <a href="/espace/" <?= $zoneActive === 'espace' ? 'aria-current="page"' : '' ?>><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m10 9 5 3-5 3z"/></svg>Mes cours</a>
  <?php if (est_admin($connecte)): ?><a href="/admin/" <?= $zoneActive === 'admin' ? 'aria-current="page"' : '' ?>><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10m8 10V4m8 16v-7"/></svg>Admin</a><?php endif; ?>
  <a href="<?= e(lien_whatsapp('Bonjour, j\'ai une question sur Idjô Académie.')) ?>" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8.5 19z"/></svg>Aide</a>
  <a href="/espace/compte.php" <?= $zoneActive === 'compte' ? 'aria-current="page"' : '' ?>><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>Mon compte</a>
</nav>
<?php endif; ?>
<script src="<?= e(actif('/assets/js/app.js')) ?>" defer></script>
<?php foreach (($GLOBALS['options_page']['scripts'] ?? []) as $script): ?>
<script src="<?= e(actif($script)) ?>" defer></script>
<?php endforeach; ?>
</body>
</html>
