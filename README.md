# La Malle à costumes

Web app de location de déguisements et d'accessoires pour l'APEL [NOM DE L'APEL].

- **Les familles** parcourent le catalogue, voient si un article est disponible et envoient une demande de réservation. Elles n'ont pas besoin de compte.
- **Les bénévoles** valident les demandes, enregistrent les retraits et les retours, louent au comptoir, ajoutent des articles, font l'inventaire et consultent le journal (qui a fait quoi, et quand).

Site en ligne : https://teiki5320.github.io/ecole-alexia/

## Utilisation

- **Côté familles** : choisir un article, toucher « Réserver », remplir le formulaire. La demande apparaît chez les bénévoles.
- **Côté bénévoles** : il n'y a pas de code, on saisit seulement son prénom, qui s'inscrit dans le journal. Le prénom reste mémorisé sur l'appareil, et toucher son initiale en haut à droite permet de se déconnecter.
- **↺ en haut de l'écran** : réinitialise la démo, c'est-à-dire qu'il efface tout et remet les données d'exemple.

Avant la mise en service, il faut remplacer les mentions entre crochets dans `index.html`, `js/app-v2.js` et `js/data-v1.js` : `[NOM DE L'APEL]`, `[PRIX]`, `[MONTANT]` et `[LIEU ET HORAIRES]`.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Page servie par GitHub Pages : une copie de la dernière version numérotée |
| `index-v2.html` | Version 2 de la page (en ligne) : chaque catégorie a sa couleur, son icône et sa section |
| `css/style-v2.css` | Le style de la maquette, avec les couleurs des catégories |
| `js/data-v1.js` | **Tout** l'accès aux données, et rien d'autre (inchangé en v2) |
| `js/app-v2.js` | Les écrans et la navigation |
| `index-v1.html`, `css/style-v1.css`, `js/app-v1.js` | Version 1, gardée telle quelle |
| `maquette/malle-a-costumes-v9.html` | La maquette validée, gardée comme référence |

Pour faire une nouvelle version, on copie les fichiers en `-v3`, on modifie, puis on recopie `index-v3.html` en `index.html`.

Il n'y a ni framework ni étape de build. Pour tester en local :

```bash
python3 -m http.server 8765
```

puis ouvrir http://localhost:8765.

## Stockage des données

**Pour l'instant, tout est enregistré dans le navigateur de chaque appareil** (localStorage). Une demande faite sur le téléphone d'un parent n'est donc pas visible sur celui d'un bénévole. C'est une démo, en attendant un stockage partagé.

### Brancher plus tard un stockage partagé

Seul le fichier `js/data-v1.js` est à modifier. Le reste de l'app ne lit et n'écrit jamais les données directement : elle passe toujours par l'objet `Data` et ses fonctions.

| Fonction | Ce qu'elle fait |
|---|---|
| `toutCharger()` | Renvoie articles, locations, journal et inventaire |
| `listerArticles()`, `lireArticle(id)`, `ajouterArticle(article, bénévole)` | Catalogue |
| `creerDemande(demande)` | Demande d'une famille |
| `accepterDemande(id, bénévole)`, `refuserDemande(id, bénévole)` | Traitement d'une demande |
| `louerAuComptoir(location, bénévole)` | Location directe |
| `marquerRetire(id, bénévole)`, `marquerRendu(id, bénévole)` | Retrait et retour |
| `lireInventaire()`, `marquerInventaire(id, état)`, `recommencerInventaire()`, `terminerInventaire(bénévole)` | Inventaire |
| `listerJournal()` | Journal |
| `reinitialiserDemo()` | Remise à zéro |
| `lireBenevole()`, `definirBenevole(prénom)` | Prénom du bénévole : reste propre à chaque appareil |

Toutes ces fonctions (sauf les deux dernières) renvoient une promesse. Pour passer à un service partagé (par exemple Supabase, Firebase ou une feuille Google), on garde les mêmes noms, les mêmes paramètres et la même forme de données, décrite en tête du fichier, et on remplace leur contenu par des appels à ce service. Les écritures dans le journal se font dans ces mêmes fonctions.

Deux points à prévoir à ce moment-là :
- **Photos** : aujourd'hui, elles sont réduites à 800 px et enregistrées dans les données (`photo`). Avec un serveur, il vaudra mieux les envoyer dans un espace de fichiers et ne garder que leur adresse.
- **Accès bénévoles** : il n'y a pas de code aujourd'hui. Avec des données partagées, il faudra protéger les fonctions bénévoles côté serveur.
