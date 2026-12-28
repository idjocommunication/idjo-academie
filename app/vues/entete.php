<?php
/** @var string $titre */
$u = utilisateur();
$opts = $GLOBALS['options_page'] ?? [];
$zone = $opts['zone'] ?? '';
?><!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title><?= e($titre) ?> · Idjô Académie</title>
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#FFFFFF">
  <link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/assets/img/favicon-32.png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
  <script>addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.idjoInvite=e});</script>
  <link rel="manifest" href="/app.webmanifest">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="Idjô Académie">
  <link rel="apple-touch-startup-image" href="/assets/img/app/ouverture-750x1334.png" media="(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
  <link rel="apple-touch-startup-image" href="/assets/img/app/ouverture-828x1792.png" media="(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
  <link rel="apple-touch-startup-image" href="/assets/img/app/ouverture-1125x2436.png" media="(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
  <link rel="apple-touch-startup-image" href="/assets/img/app/ouverture-1170x2532.png" media="(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
  <link rel="apple-touch-startup-image" href="/assets/img/app/ouverture-1179x2556.png" media="(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
  <link rel="apple-touch-startup-image" href="/assets/img/app/ouverture-1206x2622.png" media="(device-width: 402px) and (device-height: 874px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
  <link rel="apple-touch-startup-image" href="/assets/img/app/ouverture-1242x2688.png" media="(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
  <link rel="apple-touch-startup-image" href="/assets/img/app/ouverture-1284x2778.png" media="(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
  <link rel="apple-touch-startup-image" href="/assets/img/app/ouverture-1290x2796.png" media="(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
  <link rel="apple-touch-startup-image" href="/assets/img/app/ouverture-1320x2868.png" media="(device-width: 440px) and (device-height: 956px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
  <link rel="apple-touch-startup-image" href="/assets/img/app/ouverture-1620x2160.png" media="(device-width: 810px) and (device-height: 1080px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
  <link rel="apple-touch-startup-image" href="/assets/img/app/ouverture-1640x2360.png" media="(device-width: 820px) and (device-height: 1180px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
  <link rel="apple-touch-startup-image" href="/assets/img/app/ouverture-1668x2388.png" media="(device-width: 834px) and (device-height: 1194px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
  <link rel="apple-touch-startup-image" href="/assets/img/app/ouverture-2048x2732.png" media="(device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
  <link rel="preload" href="/assets/fonts/outfit.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="<?= e(actif('/assets/css/style.css')) ?>">
  <link rel="stylesheet" href="<?= e(actif('/assets/css/espace.css')) ?>">
</head>
<body class="app <?= e($opts['classe'] ?? '') ?><?= $u ? ' avec-onglets' : '' ?><?= $zone !== 'admin' ? ' eleve' : '' ?>">
<a class="lien-evitement" href="#contenu">Aller au contenu</a>
<header class="barre-app">
  <div class="barre-app__interieur">
    <a class="barre-app__logo" href="/vente.html" aria-label="Idjô Académie, page d'accueil">
      <img src="/assets/img/logo.svg" alt="Idjô Académie" width="135" height="34">
    </a>
    <?php if ($zone === 'admin'): ?><span class="etiquette-admin">Admin</span><?php endif; ?>
    <nav class="barre-app__liens" aria-label="Navigation du compte">
      <?php if ($u): ?>
        <a class="barre-app__accueil" href="/vente.html"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>Accueil</a>
        <a href="/espace/" <?= $zone === 'espace' ? 'aria-current="page"' : '' ?>>Mes formations</a>
        <?php if (est_admin($u)): ?><a href="/admin/" <?= $zone === 'admin' ? 'aria-current="page"' : '' ?>>Admin</a><?php endif; ?>
        <a href="/espace/compte.php" <?= $zone === 'compte' ? 'aria-current="page"' : '' ?>>Mon compte</a>
        <form method="post" action="/compte/deconnexion.php" class="barre-app__deconnexion">
          <?= champ_csrf() ?><button type="submit">Déconnexion</button>
        </form>
      <?php else: ?>
        <a class="barre-app__decouvrir" href="/vente.html">Découvrir la formation</a>
        <a href="/compte/connexion.php">Connexion</a>
        <a class="bouton bouton--petit" href="/compte/inscription.php">Créer un compte</a>
      <?php endif; ?>
    </nav>
  </div>
</header>
<main id="contenu" class="app-contenu<?= !empty($opts['large']) ? ' app-contenu--large' : '' ?>">
<?php foreach (flashes() as [$type, $message]): ?>
  <div class="message message--<?= e($type) ?>" role="<?= $type === 'erreur' ? 'alert' : 'status' ?>"><?= e($message) ?></div>
<?php endforeach; ?>
