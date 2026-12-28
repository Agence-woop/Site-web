# Portfolio : ajouter un projet

Les pages `/portfolio/` et `/portfolio/<slug>/` sont générées à partir des fiches de ce dossier.
Ajouter un projet ne demande **aucune modification du code des pages** : le carrousel, les filtres
(et leurs compteurs), la grille, la page projet, le lien « Projet suivant », le sitemap et les
données structurées se mettent à jour seuls.

## 1. Déposer les sources

Sur GitHub, glisser le dossier décompressé du projet dans `portfolio-sources/`, sous le nom du
slug (minuscules, chiffres et tirets, p. ex. `portfolio-sources/atelier-nord/`). Structure attendue :

```
portfolio-sources/<slug>/
  site/fonts/     polices du site (woff2, woff, ttf ou otf) et leurs licences (*.txt)
  captures/       <slug>_site_desktop.png (1440 px rendu ×2) et <slug>_site_mobile.png (390 px rendu ×3)
                  En variantes : <slug>_site_desktop_jour.png, <slug>_site_desktop_soir.png, etc.
  reseaux/        <slug>_post_01.png à _06.png (1080 × 1350), <slug>_story_01.png et _02.png
                  (1080 × 1920), <slug>_avatar.png, <slug>_profil.txt
  charte/         la charte en PDF ; la page 2 est « 01 · Le logo », avec les 3 cartes logo
  video/          facultatif : vidéo d'ouverture du site, <slug>_hero_1080p.mp4 (ordinateur),
                  <slug>_hero_720p.mp4 (téléphone), H.264 sans son, et <slug>_hero_poster.jpg (affiche)
```

Site montré en vidéo seulement (défilement complet du site en boucle, p. ex. `anthea/`) : à la place
des captures pleine page et des polices de `site/fonts/`, le script accepte aussi :

```
  captures/       <slug>_hero_desktop.png (16:10) et <slug>_hero_mobile.png : hero seulement
  logo/           <slug>_logo_principal.png, <slug>_logo_inverse.png, <slug>_logo_accent.png :
                  les 3 cartes déjà découpées (la charte n'est alors pas lue ; les 3 noms sont exigés)
  polices/        polices (si site/fonts/ n'existe pas)
  video/          <slug>_site_desktop.mp4, <slug>_site_mobile.mp4, H.264 sans son,
                  et <slug>_site_desktop_poster.jpg, <slug>_site_mobile_poster.jpg (affiches)
```

Pages complètes nommées autrement (p. ex. `denoue/`) : le script accepte aussi
`captures/<slug>_desktop_page-complete.png` et `<slug>_mobile_page-complete.png` ; le hero est alors
tiré de l'écran `captures/<slug>_desktop_01_*.png` (16:10) et `<slug>_mobile_01_*.png` s'ils existent.
Logos fournis en PNG transparents (sans carte) : les poser sur leur fond avec le champ `logosCartes`
de la fiche (étape 3).

`portfolio-sources/` n'est jamais servi par le site : il n'est ni dans `public/` ni importé par une
page. Seuls les fichiers générés à l'étape 2 sont publiés.

## 2. Générer les images

```bash
node scripts/portfolio-images.mjs <slug>
```

(Sans argument, tous les projets sont régénérés.) Le script a besoin de `sharp` (installé par
`npm install`) et de `pdftoppm` (paquet poppler-utils). Il écrit :

- `public/images/portfolio/<slug>/` : `hero.webp`, `hero-mobile.webp`, `site-desktop.webp`,
  `site-mobile.webp` (ou `site-desktop-<variante>.webp`…), `post-01` à `post-06.webp`,
  (une page complète plus haute que 16 383 px, limite du format WebP, une fois à sa largeur Web,
  est découpée sans perte en tranches `site-mobile-1.webp`, `site-mobile-2.webp`… : la page projet
  les pose l'une sous l'autre et les fait défiler comme une seule image, à la même vitesse),
  `story-01.webp`, `story-02.webp`, `avatar.webp`, `logo-1` à `logo-3.webp` (et `police-logo.webp`
  si la fiche a un champ `polices.titre.logo`, voir l'étape 3) ;
- `public/fonts/portfolio/<slug>/` : les polices citées par la fiche (champs `fichier:`) et les
  licences. Sans fiche, toutes les polices de `site/fonts/` sont copiées : relancer le script après
  l'étape 3 pour ne garder que celles qui servent ;
- `src/content/portfolio/<slug>/profil.txt` : la copie du profil Instagram ;
- `src/content/portfolio/<slug>/logo-carrousel.svg` (seulement si la fiche a un champ
  `carrousel.logoSvg`, voir l'étape 3) : copie nettoyée du logo SVG, intégrée en ligne dans le
  carrousel ; elle n'est jamais servie comme fichier ;
- `public/videos/portfolio/<slug>/` (seulement s'il y a un dossier `video/`) : `hero-desktop.mp4`,
  `hero-mobile.mp4` (copiés sans réencodage) et `hero-affiche.webp` (1440 px de large).

**Contrôler visuellement** `hero.webp` et `hero-mobile.webp` (le titre et l'élément principal,
p. ex. la barre ou le bouton de réservation, doivent être dans le cadre) et les 3 `logo-*.webp` (cartes entières, sans bord de page). Si la page des
logos n'a pas 3 cartes en rangée, le script s'arrête avec un message. Une carte presque de la
couleur de la page (p. ex. le symbole de Mandat sur un vert très pâle) est retrouvée avec un seuil
plus fin ; le script l'indique par une ligne « bords des cartes logo retrouvés avec un seuil de … ».
Dans l'écran « Univers de marque », chaque carte garde ses proportions dans sa case : le reste de
la case prend la couleur de la carte, ou prolonge ses bords si elle est en dégradé (le symbole
d'Odéa, par exemple). Seuls les fichiers servis par le portfolio sont traités : les autres dossiers
ou captures des sources (logos isolés, présentation, écrans séparés) sont des archives.

## 3. Écrire la fiche

Créer `src/content/portfolio/<slug>/index.md` (frontmatter seul), en partant d'une fiche existante
(`sillage/index.md` a des variantes de captures, `round/index.md` une lettre de couleur dans son
logo). Le schéma est dans `src/content.config.ts` : le build échoue avec un message clair si un
champ manque ou a un mauvais format.

Points d'attention :

- `ordre` : un nombre ; il règle l'ordre du carrousel, de la grille et du « Projet suivant ».
- `secteur` : une des clés suivantes (filtres de `/portfolio/`, dans cet ordre) :

  | Clé | Libellé |
  |---|---|
  | `sante` | Santé & médical |
  | `medico-esthetique` | Médico-esthétique |
  | `bien-etre` | Sport & bien-être |
  | `rh` | Recrutement & RH |
  | `autre` | Autre (projets hors de nos domaines d'expertise) |

  Un secteur sans projet garde son filtre, avec le message « Les premiers projets de ce secteur
  arrivent bientôt. »
- `concept: true` affiche le badge « Projet concept ».
- `carrousel.logoStyle.fichier`, `polices.titre.fichier`, `polices.texte.fichier` : noms exacts des
  fichiers de `site/fonts/` (une police variable sert pour plusieurs graisses et largeurs).
- `fichierExt` (facultatif, à côté de `fichier`) : 2e fichier d'une police découpée en sous-ensembles
  (p. ex. `gloock-latin-ext-400-normal.woff2`) ; il est déclaré avec `unicode-range` et n'est
  téléchargé que si la page affiche un caractère latin étendu. Exemple : `denoue/index.md`.
- Police déjà servie par un autre projet : écrire `<autre-slug>/<fichier>` au lieu du nom seul (p. ex.
  `anthea/geist-latin-wght-normal.woff2`) dans n'importe quel champ `fichier` ou `fichierExt`. Le
  fichier de `public/fonts/portfolio/<autre-slug>/` est réutilisé, pas copié ; ne pas le retirer de
  la fiche de l'autre projet. Exemple : `amplitude/index.md`.
- `logosCartes` (facultatif) : 3 logos PNG transparents de `logo/` (`source`), chacun posé par le
  script au centre d'une carte 16:10 de sa couleur (`fond`), dans l'ordre principal, inversé,
  monogramme. Vérifier que chaque logo est lisible sur son fond (principal sur clair, inversé sur
  foncé). Exemple : `denoue/index.md`.
- `carrousel.logoSvg` (facultatif, à la place de `logoStyle`) : nom d'un logo SVG de `logo/`,
  affiché dans le carrousel à la place du nom écrit en texte (même hauteur de lettres). Prendre la
  version lisible sur `carrousel.fond` (p. ex. le logo inversé sur un fond foncé). Le script en
  écrit une copie nettoyée (sans prologue, dimensions ni script) et refuse un SVG avec script ou
  lien externe ; relancer le script après avoir écrit la fiche. Exemple : `atout-rh/index.md`.
- `carrousel.logoStyle.taille` (facultatif, 1 par défaut) : échelle du nom dans le carrousel, à
  baisser seulement si un mot, avec son espacement, ne tient pas dans la colonne de texte (le nom
  serait coupé au milieu d'un mot). Vérifier jusqu'à 360 px de large. Exemple : `lumen/index.md`.
- `titreTaille` (facultatif, 1 par défaut) : échelle du nom en titre de la page projet, à baisser
  seulement si un mot ne tient pas dans la colonne (il serait coupé). Vérifier à 320, 960 et 1280 px
  de large, où la colonne est la plus étroite pour la taille du titre. Exemple : `amplitude/index.md`.
- `polices.titre.logo` (à la place de `nom`, `phrase` et `fichier`) : pour un logo sans police (lettrage
  vectorisé), la 1re carte typo montre le logo lui-même. `logo: { source: <fichier SVG ou PNG de
  logo/>, fond: <couleur de la carte> }`, avec `role` (p. ex. « Logo ») et `mention` (p. ex.
  « Lettrage du logo : Bodoni Moda, vectorisé »). Le script le rend en `police-logo.webp` (le SVG
  n'est jamais servi). Exemple : `lumen/index.md`.
- `carrousel.pillTexte` : seulement si la couleur `texte` n'atteint pas le contraste AA (4,5:1) sur
  `pillFond`.
- `capturesVariantes` : seulement si les captures existent en plusieurs versions ; affiche le
  bouton segmenté (p. ex. Jour / Soir).
- `profilInstagram` : reprendre `profil.txt` (compte, nom affiché, catégorie facultative, bio ligne
  par ligne, chiffres, stories à la une) ; `couleurs.suivre` = couleur foncée de la marque, `couleurs.message` = couleur
  claire.
- `palette` : `couleur` ne sert qu'à peindre la pastille, elle n'est jamais affichée en texte.
- `video` (facultatif) : vidéo d'ouverture jouée dans les écrans de la section « 01 · Site web »,
  `video: { desktop: hero-desktop.mp4, mobile: hero-mobile.mp4, affiche: hero-affiche.webp }` (noms
  des fichiers de `public/videos/portfolio/<slug>/`). Quand la section devient visible pour la
  1re fois, les 2 vidéos jouent ensemble pendant que le défilement attend ; elles s'effacent ensuite
  en fondu (0,8 s) et chaque capture fait un aller-retour, puis la vidéo rejoue. Rien n'est
  téléchargé avant que la section entre dans l'écran. Sans vidéo avec prefers-reduced-motion ; si
  la vidéo ne peut pas jouer, elle est retirée et le défilement démarre normalement. Sans ce champ,
  rien ne change. Exemple : `borea/index.md`.
- `video` en boucle (site montré en vidéo seulement) : `video: { desktop: site-desktop.mp4,
  mobile: site-mobile.mp4, affiche: site-desktop-affiche.webp, afficheMobile: site-mobile-affiche.webp,
  boucle: true }`. Les 2 vidéos (`muted`, `playsinline`, `loop`, `autoplay`, `preload="metadata"`)
  jouent en boucle sur leur affiche, sans capture qui défile ; leur `src` est posé à l'approche de la
  section. Avec prefers-reduced-motion, seules les affiches sont visibles, jusqu'à Lecture. Sous
  960 px, l'écran d'ordinateur prend le format 16:10 de la vidéo. Exemple : `anthea/index.md`.
- `vitesseVideo` (facultatif, 1 par défaut) : vitesse de lecture des vidéos de la section 01
  (`playbackRate`), p. ex. `0.8` pour les ralentir un peu ; les fichiers vidéo ne changent pas.
  Exemple : `anthea/index.md`.
- `domaine` (facultatif) : nom de domaine fictif de la barre de l'ordinateur ; sans ce champ, aucun.
- `mention` (facultatif) : courte ligne sous le hero de la page projet (p. ex. « Résultats présentés
  à titre de simulation. »).
- `universFond` / `universTexte` (facultatifs) : fond clair et texte foncé de l'écran « Univers de
  marque » (section 03). Par défaut, les couleurs `fond` et `texte` du profil Instagram.

Puis `npm run build` et vérifier `/portfolio/` et `/portfolio/<slug>/`.
