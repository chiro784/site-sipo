// Sipo : calcul du panier, en local. Aucune donnée n'est envoyée.
(function () {
  'use strict';

  var PRIX = 29, LIVRAISON = 4.9, LIVRAISON_OFFERTE_DES = 40;
  var CODE = 'SIPO20', REMISE = 0.2;

  var qty = 1, remise = false;
  var $ = function (id) { return document.getElementById(id); };

  function eur(n) {
    return n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  }

  function rendu() {
    var sous = qty * PRIX;
    var reduction = remise ? sous * REMISE : 0;
    var apres = sous - reduction;
    var livraison = apres >= LIVRAISON_OFFERTE_DES ? 0 : LIVRAISON;

    $('qty').textContent = qty;
    $('moins').disabled = qty <= 1;
    $('sous-total').textContent = eur(sous);
    $('ligne-remise').hidden = !remise;
    $('remise').textContent = '−' + eur(reduction);
    $('livraison').textContent = livraison === 0 ? 'Offerte' : eur(livraison);
    $('total').textContent = eur(apres + livraison);
  }

  $('moins').addEventListener('click', function () { qty = Math.max(1, qty - 1); rendu(); });
  $('plus').addEventListener('click', function () { qty += 1; rendu(); });

  $('appliquer').addEventListener('click', function () {
    var code = $('promo').value.trim().toUpperCase();
    if (code === '') {
      remise = false;
      $('promo-msg').textContent = 'Entre un code promo.';
    } else if (code === CODE) {
      remise = true;
      $('promo-msg').textContent = 'Code appliqué : −20 %.';
    } else {
      remise = false;
      $('promo-msg').textContent = 'Code non valide.';
    }
    rendu();
  });

  $('acheter').addEventListener('click', function () {
    $('confirmation').textContent =
      'Cette commande n’est pas envoyée et aucun paiement n’est demandé.';
  });

  rendu();
})();
