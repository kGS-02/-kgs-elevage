# Recette KGS ÉLEVAGE — à exécuter sur le site déployé

Cocher chaque ligne après essai (téléphone ET ordinateur pour le test 20). Noter toute erreur exacte.

| # | Test | Résultat attendu | OK |
|---|------|------------------|----|
| 1 | Inscription acheteur (`/inscription`) | Compte créé, connecté, ligne dans `profiles` | ☐ |
| 2 | Inscription vendeur | Idem, `account_type = seller` | ☐ |
| 3 | Déconnexion puis connexion (téléphone) | Retour connecté / déconnecté dans l’en-tête | ☐ |
| 4 | Créer la boutique (`/vendre/boutique`) | Page `/boutique/nom` accessible | ☐ |
| 5 | Publier une annonce | Statut « En attente » (ou « En ligne » si validation désactivée) | ☐ |
| 6 | Envoi de 3 photos | Photos visibles, fichiers de moins de 5 Mo dans Storage | ☐ |
| 7 | Validation par l’admin (`/admin`) | L’annonce passe « En ligne » | ☐ |
| 8 | Filtre catégorie (`/annonces`) | Seules les annonces de la catégorie | ☐ |
| 9 | Filtre région | Seules les annonces de la région | ☐ |
| 10 | Filtre prix min / max | Résultats dans la fourchette | ☐ |
| 11 | Ouvrir une annonce | Fiche complète, photos, vendeur, autres annonces | ☐ |
| 12 | Bouton WhatsApp | WhatsApp s’ouvre avec le message citant le produit | ☐ |
| 13 | Bouton Appeler | Le numéro du vendeur est composé | ☐ |
| 14 | Favori (cœur) puis `/compte` | L’annonce apparaît dans les favoris | ☐ |
| 15 | Modifier l’annonce | Changements visibles (revalidation si titre/description) | ☐ |
| 16 | Marquer « Vendu » | Badge Vendu, boutons de contact masqués | ☐ |
| 17 | Signaler une annonce | Signalement visible dans `/admin` > Signalements | ☐ |
| 18 | Suspendre un utilisateur | Sa boutique et ses annonces disparaissent du public | ☐ |
| 19 | Autorisations : un vendeur ne peut pas ouvrir `/admin`, ni modifier l’annonce d’un autre ; un acheteur ne voit pas les favoris d’un autre | Refus / redirection | ☐ |
| 20 | Affichage iPhone, Android, ordinateur | Pages lisibles, boutons accessibles | ☐ |

Rapport : date, testeur, appareil, résultat de chaque ligne, erreurs rencontrées.
