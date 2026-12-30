# Bois & Lumière

Catalogue interactif en français de 20 meubles et d’un dressing d’angle. La série MDF mélaminé réunit dix modèles à angles droits.

## Utilisation

Depuis la racine du dépôt, lancer `python3 -m http.server 8080 --bind 127.0.0.1`. Ouvrir ensuite [le catalogue](http://127.0.0.1:8080/), [la sélection MDF](http://127.0.0.1:8080/#mdf) ou [le dressing](http://127.0.0.1:8080/dressing.html).

Le site est statique. Il fonctionne sans compilation. Les favoris sont conservés dans le navigateur. Les visuels HD sont des illustrations générées par IA et les modèles 3D sont des maquettes simplifiées. Vérifier toutes les mesures et les assemblages avant fabrication.

## Structure

- `index.html`, `salon.css` et `salon.js` gèrent la galerie, les filtres et les fiches.
- `collection.js` contient les descriptions et les dimensions.
- `volumes.js` et `studio.js` dessinent les meubles en 3D.
- `photos/` contient les rendus et les textures.
- `dressing.html` ouvre le configurateur du dressing.
- `Collection_MDF.pdf`, `Plan_dressing.pdf` et `Debit_dressing.csv` sont téléchargeables.
- `THREE-LICENSE.txt` contient la licence de Three.js.

## Hébergement

Les liens sont relatifs pour permettre un hébergement dans un sous-dossier. Si la publication des ressources est autorisée, sélectionner la branche `main` et le dossier `/ (root)` dans les paramètres de GitHub Pages. Un site statique ne contrôle pas les accès aux fichiers. Vérifier la visibilité configurée chez l’hébergeur avant publication.
