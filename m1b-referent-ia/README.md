# M1B · Soutenir le pilotage de son école grâce à l'IA

Support interactif du module M1B (parcours Référent·e IA, Technofutur TIC / eduLAB), destiné aux directions du secondaire ordinaire et spécialisé. Session IFPC 62330, Gosselies, 7 et 14 décembre 2026.

Construit à partir de mon support M1A (même moteur, même charte, même trame en 8 parties) : 140 diapositives, contenu adapté au travail des directions.

## Ce qui change par rapport au M1A

- **Jour 1** (comprendre l'IA) : trame conservée, situations réécrites pour la direction (tour de table, « Feu vert, prudence ou stop ? », posture de direction, encadrer l'usage de l'IA dans l'équipe, charte d'école).
- **Jour 2** : exemples de prompts de direction (courrier aux parents, concertation, journée pédagogique, ROI, emploi du temps), bloc « usages » réécrit autour de cinq familles : communiquer, synthétiser, organiser, piloter, accompagner (plans individualisés, conseil de classe, plan de pilotage, circulaires, répartition d'élèves dans des ateliers), automatisation de Google Sheets avec Gemini (Apps Script), affiches, newsletters et signature mail en HTML, assistant de courriers et skill « courrier aux parents ».
- **Allègement (06/12/2026)** : pas de génération d'images. La partie 7 devient « Des contenus visuels pour l'école » (newsletter, affiche montée dans Canva, présentation, mail HTML).
- **Relecture critique (06/12/2026)** : théorie réduite à l'essentiel, ateliers recentrés sur des productions réutilisables (charte IA, méga prompt à partir d'un document, FAQ, assistant). 98 diapositives.
- Toutes les données sont fictives. Le fichier `assets/data/choix-ateliers.csv` (200 élèves fictifs) sert à l'atelier de répartition.

## Version en ligne

En ligne : https://esciences.github.io/formations/m1b-referent-ia/

Dans cette version publique, des ressources tierces dont la licence reste à confirmer sont retirées provisoirement : l'infographie « Les dates clés de l'IA » (Supertilt), et les photos des cartes de la frise. Elles restent présentes dans la version de travail.

## Lancer l'aperçu

- **Le plus simple** : double-clic sur `index.html`. Tout fonctionne hors ligne (polices et images incluses), y compris la vue présentateur.
- **Avec un petit serveur local** (facultatif, plus proche de GitHub Pages) : dans ce dossier, `python3 -m http.server 8000`, puis ouvrir http://localhost:8000.
- **Mode formateur** : ouvrir `index.html?formateur`, ou cocher « Mode formateur » dans le sommaire (touche S). Le réglage est mémorisé dans le navigateur.
- **Code FSE** : `index.html?fse=XXXX` l'affiche sur la diapositive du formulaire.

## Raccourcis

| Touche | Action |
| --- | --- |
| → / Espace / Page suivante | Suivant (ou étape suivante d'une révélation) |
| ← / Page précédente | Précédent |
| Début / Fin | Première / dernière diapositive |
| S | Sommaire |
| F | Plein écran |
| B | Écran noir (mode formateur) |
| N | Notes formateur sur le même écran (mode formateur) |
| P | Vue présentateur dans une fenêtre séparée, synchronisée (mode formateur) |
| Échap | Fermer les panneaux |

## Organisation des fichiers

```
index.html            toutes les diapositives, regroupées par partie (<section class="part">)
css/                  charte, moteur et mises en page (identiques au M1A)
js/deck.js            navigation, sommaire, notes, vue présentateur (canal propre au M1B)
js/components.js      onglets, révélations, copie, chronomètre, jeu de classement
assets/img/           images
assets/qr/            QR codes en SVG
assets/data/          fichier fictif pour l'atelier « Répartir 200 élèves »
assets/fonts/         Montserrat et Nunito (licence SIL OFL, fichiers inclus)
```

Aucune dépendance externe, aucun traceur, aucune collecte : les cases cochées et les réponses restent dans le navigateur de chaque participant.

## Impression / PDF

Ctrl+P depuis le navigateur : une diapositive par page, toutes les étapes révélées.

## Licence

Contenu : Tommy Berben, CC BY-NC-SA 4.0. Polices : SIL Open Font License (voir `assets/fonts/`).
