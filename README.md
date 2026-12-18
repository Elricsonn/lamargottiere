# La Margottière — site des chambres d'hôtes d'Isa et Titi (Rians, Var)

Site statique de douze pages, sans étape de fabrication : ce qui est dans le dépôt est ce qui est publié.

## Où il est publié

- **Ce dépôt** est publié par GitHub Pages à l'adresse `https://elricsonn.github.io/lamargottiere/` (flux `.github/workflows/deploy.yml`, à chaque envoi sur `main`).
- **`lamargottiererians.com`** n'est pas servi par ce dépôt : au 18 décembre 2026, le domaine répond par un site WordPress.com. Ce dépôt est donc la refonte, pas le site que voient les clients tant que le domaine n'est pas basculé.

## Ce qu'il faut savoir pour le modifier

- **En-tête et pied de page** sont recopiés dans les douze pages : un changement de menu ou de coordonnées se fait dans chacune.
- **Tarifs** : `les-tarifs.html`, tableau HTML.
- **Galeries en damier** (`un-site-unique.html`, `la-piscine.html`, `animaux.html`) : chaque case porte ses deux places dans son attribut `style`, `--bureau` et `--telephone`, sous la forme ligne de début / colonne de début / ligne de fin / colonne de fin. Les grilles elles-mêmes (largeurs, hauteurs) sont dans `style.css`, section « mondrian ». Une case décorative marquée `bloc--bureau-seul` disparaît sur téléphone.
- **Diaporamas des chambres** (`chambre-1.html` à `chambre-4.html`) : les grandes photos sont dans `images/chambres/chN/`, leurs vignettes (144 × 104) dans `images/chambres/chN/vignettes/`, sous le même nom. Une photo ajoutée sans vignette s'affiche quand même (le script se rabat sur la grande).
- **Images** : chaque balise `img` porte `width` et `height` (les dimensions réelles du fichier), pour que la page ne saute pas pendant le chargement.
- **`script.js`** : menu, apparition au défilement, visionneuse, diaporama, compteurs de l'accueil. Les blocs `fade-in` ne sont masqués que si JavaScript fonctionne (classe `js` posée dans l'en-tête de chaque page).

## Points laissés ouverts (18 décembre 2026)

- Chambre 4 en simple : 110 € en basse saison contre 108 € en haute — à confirmer auprès d'Isa et Titi.
- « Réserver » n'est qu'un lien téléphonique.
- `images/site/reinventee.jpg` et `images/site/unique-9.jpg` sont le même fichier.
