<?php
declare(strict_types=1);
require __DIR__ . '/../app/bootstrap.php';

$u = exiger_connexion();
$admin = est_admin($u);

$formations = db()->query('SELECT * FROM formations WHERE publiee = 1 ORDER BY ordre, id')->fetchAll();
$mes = [];
$autres = [];
foreach ($formations as $f) {
    if (a_acces($u, (int) $f['id'])) {
        $f['progression'] = progression_formation((int) $u['id'], (int) $f['id']);
        $mes[] = $f;
    } else {
        $autres[] = $f;
    }
}
$st = db()->prepare("SELECT formation_id FROM demandes WHERE utilisateur_id = ? AND statut = 'en_attente'");
$st->execute([$u['id']]);
$demandees = array_flip($st->fetchAll(PDO::FETCH_COLUMN));

/** Dernière leçon ouverte, pour « Reprendre ». */
function lecon_a_reprendre(int $uid, int $formationId): ?int
{
    $st = db()->prepare('SELECT p.lecon_id FROM progression p JOIN lecons l ON l.id = p.lecon_id JOIN modules m ON m.id = l.module_id
        WHERE p.utilisateur_id = ? AND m.formation_id = ? ORDER BY p.modifie_le DESC LIMIT 1');
    $st->execute([$uid, $formationId]);
    $id = $st->fetchColumn();
    return $id ? (int) $id : null;
}

entete('Mes formations', ['zone' => 'espace']);
?>
<section class="tete-app">
  <p class="surtitre">Ton espace</p>
  <h1 class="titre-app">Bonjour <?= e(nom_affiche($u)) ?></h1>
  <p class="chapeau-app"><?= $mes ? 'Reprends là où tu t\'es arrêté.' : 'Ton compte est prêt. Débloque une formation pour commencer, ou regarde les leçons d\'aperçu gratuites.' ?></p>
</section>

<?php require __DIR__ . '/../app/vues/installer.php'; ?>

<?php foreach ($mes as $f):
    [$faites, $total, $pct] = $f['progression'];
    $modules = structure_formation((int) $f['id']);
    $progr = progressions((int) $u['id'], (int) $f['id']);
    $reprise = lecon_a_reprendre((int) $u['id'], (int) $f['id']);
    // Leçon proposée : la dernière ouverte si elle n'est pas finie, sinon la première à faire.
    $cible = null; $numero = '';
    foreach ($modules as $mi => $m) {
        foreach ($m['lecons'] as $li => $l) {
            $aFaire = empty($progr[$l['id']]['terminee_le']);
            if (($aFaire && $cible === null) || ($aFaire && (int) $l['id'] === $reprise)) {
                $cible = $l; $numero = ($mi + 1) . '.' . ($li + 1);
            }
        }
    }
    $lienF = '/espace/formation.php?f=' . e($f['slug']); ?>
<section class="reprise">
  <?php if ($f['image']): ?><img class="reprise__image" src="/<?= e(ltrim($f['image'], '/')) ?>" alt=""><?php endif; ?>
  <div class="reprise__corps">
    <div class="reprise__tete">
      <div class="anneau" style="--pct:<?= $pct ?>" role="progressbar" aria-valuenow="<?= $pct ?>" aria-valuemin="0" aria-valuemax="100" aria-label="Progression"><strong><?= $pct ?>&nbsp;%</strong></div>
      <div>
        <h2><?= e($f['titre']) ?></h2>
        <p><?= $faites ?> leçon<?= $faites > 1 ? 's' : '' ?> terminée<?= $faites > 1 ? 's' : '' ?> sur <?= $total ?></p>
      </div>
    </div>
    <?php if ($cible): ?>
    <a class="reprise__lire" href="/espace/lecon.php?id=<?= (int) $cible['id'] ?>">
      <span class="rond-lire"><?= icone('lire') ?></span>
      <span><small><?= $faites || $reprise ? 'Continuer' : 'Commencer' ?> · leçon <?= $numero ?></small><strong><?= e($cible['titre']) ?></strong></span>
    </a>
    <?php else: ?><p class="reprise__fin">Bravo, tu as terminé toutes les leçons !</p><?php endif; ?>
  </div>
</section>
<section class="bloc-app">
  <div class="tete-bloc"><h2 class="titre-bloc-app">Mes modules</h2><a class="lien-fleche" href="<?= $lienF ?>">Tout le programme <?= icone('suivant') ?></a></div>
  <ul class="rail">
    <?php foreach ($modules as $mi => $m):
      $n = count($m['lecons']);
      $ok = count(array_filter($m['lecons'], fn($l) => !empty($progr[$l['id']]['terminee_le']))); ?>
    <li><a class="tuile" href="<?= $lienF ?>#module-<?= $mi + 1 ?>">
      <span class="tuile__num">Module <?= $mi + 1 ?></span>
      <strong><?= e(trim(explode(':', $m['titre'])[0])) ?></strong>
      <span class="barre-progression"><span style="width:<?= $n ? round($ok / $n * 100) : 0 ?>%"></span></span>
      <span class="petit"><?= $ok ?> sur <?= $n ?> leçons</span>
    </a></li>
    <?php endforeach; ?>
  </ul>
</section>
<?php endforeach; ?>

<section class="bloc-app">
  <button type="button" class="presentation" data-presentation aria-haspopup="dialog">
    <img src="/assets/img/presentation-16x9.webp" alt="" width="1280" height="720" loading="lazy">
    <span class="presentation__texte"><span class="rond-lire"><?= icone('lire') ?></span><span><strong>Découvre la formation en vidéo</strong><small>Les 4 modules en 2 min 25</small></span></span>
  </button>
  <dialog class="projection" id="projection" aria-label="Vidéo de présentation">
    <video controls playsinline preload="none" data-portrait="/assets/video/presentation-9x16.mp4" data-paysage="/assets/video/presentation-16x9.mp4"></video>
    <button type="button" class="projection__fermer" aria-label="Fermer la vidéo"><svg class="icone" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  </dialog>
</section>

<?php
$apercus = [];
foreach ($autres as $f) {
    foreach (structure_formation((int) $f['id']) as $mi => $m) {
        foreach ($m['lecons'] as $li => $l) {
            if ($l['apercu_gratuit']) {
                $apercus[] = $l + ['numero' => ($mi + 1) . '.' . ($li + 1)];
            }
        }
    }
}
if ($apercus): ?>
<section class="bloc-app">
  <h2 class="titre-bloc-app">Essaie gratuitement</h2>
  <ul class="rail">
    <?php foreach ($apercus as $l): ?>
    <li><a class="tuile tuile--sombre" href="/espace/lecon.php?id=<?= (int) $l['id'] ?>">
      <span class="rond-lire"><?= icone('lire') ?></span>
      <span class="tuile__num">Leçon <?= $l['numero'] ?></span>
      <strong><?= e($l['titre']) ?></strong>
      <?php if ($l['duree_sec']): ?><span class="petit"><?= e(duree_texte((int) $l['duree_sec'])) ?></span><?php endif; ?>
    </a></li>
    <?php endforeach; ?>
  </ul>
</section>
<?php endif; ?>

<?php if ($autres): ?>
<section class="bloc-app">
  <h2 class="titre-bloc-app"><?= $mes ? 'Autres formations' : 'Formations disponibles' ?></h2>
  <ul class="grille-formations">
    <?php foreach ($autres as $f): ?>
    <li class="carte-formation carte-formation--verrou">
      <a class="carte-formation__image" href="/espace/formation.php?f=<?= e($f['slug']) ?>"><?php if ($f['image']): ?><img src="/<?= e(ltrim($f['image'], '/')) ?>" alt="" loading="lazy"><?php endif; ?><span class="cadenas" aria-hidden="true"><?= icone('cadenas') ?></span></a>
      <div class="carte-formation__corps">
        <h3><a href="/espace/formation.php?f=<?= e($f['slug']) ?>"><?= e($f['titre']) ?></a></h3>
        <?php if ($f['sous_titre']): ?><p class="petit"><?= e($f['sous_titre']) ?></p><?php endif; ?>
        <p class="prix-app">À partir de <?= e(prix((int) $f['prix_fcfa'])) ?></p>
        <?php if (isset($demandees[$f['id']])): ?>
          <p class="pastille-attente">Demande envoyée : accès activé dès réception du paiement</p>
        <?php endif; ?>
        <div class="actions-app">
          <a class="bouton" href="/espace/formation.php?f=<?= e($f['slug']) ?>#debloquer">Débloquer</a>
          <a class="bouton bouton--verre" href="/espace/formation.php?f=<?= e($f['slug']) ?>">Voir le programme</a>
        </div>
      </div>
    </li>
    <?php endforeach; ?>
  </ul>
</section>
<?php endif; ?>

<?php if (!$formations): ?>
  <section class="carte-app centre"><p>Aucune formation n'est encore publiée. Reviens bientôt !</p></section>
<?php endif; ?>
<?php pied();
