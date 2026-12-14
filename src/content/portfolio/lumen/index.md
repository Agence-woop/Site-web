---
# Identité
nom: Clinique Lumen
slug: lumen
ordre: 1
secteur: sante
concept: true

# Textes
accroche: Une clinique privée de soins infirmiers à Montréal.
lieu: Montréal (Rosemont)
defi: "Le défi : faire savoir que la plupart des soins n'ont pas besoin d'un médecin. Une marque classique aux bleus des uniformes, un site qui affiche ses prix et mène au rendez-vous en 48 h, et un fil Instagram qui répond aux questions avant qu'on les pose."
services:
  - Image de marque
  - Site web
  - Réseaux sociaux
domaine: cliniquelumen.ca

# Carrousel : turquoise pâle choisi pour le portfolio (plus léger que le marine de la marque),
# texte marine (5,1:1). Le logo est un lettrage Bodoni vectorisé, sans fichier de police : le nom
# est écrit en Plus Jakarta Sans 300, en capitales espacées.
carrousel:
  fond: "#5AA3B0"
  texte: "#13284A"
  pillFond: "rgba(255,255,255,.55)"
  logoStyle:
    texte: CLINIQUE LUMEN
    police: Plus Jakarta Sans
    fichier: plus-jakarta-sans-latin-wght-normal.woff2
    fichierExt: plus-jakarta-sans-latin-ext-wght-normal.woff2
    graisse: 300
    espacement: 0.3
    # « CLINIQUE » espacé de .3em ne tient pas dans la colonne à la taille normale : échelle 0,55,
    # le nom passe sur 2 lignes sans couper de mot (jusqu'à 360 px de large)
    taille: 0.55
  signature: SOINS INFIRMIERS · ROSEMONT
  phrase: "Une clinique privée de soins infirmiers à Montréal : des prix affichés, un rendez-vous en 48 h, à la clinique ou à domicile."

# Carte de la grille
descriptionCarte: "Une clinique de soins infirmiers à Rosemont : prises de sang, vaccins et dépistage, sans attendre un médecin."

# Titres des sections
siteTitre: Un site qui affiche ses prix
reseauxTitre: Un fil qui répond aux questions
reseauxTexte: "Six publications de lancement, deux stories et un profil complet : la prise de sang expliquée, une journée à la clinique, l'équipe."
universTitre: Marine, glacier et sauge

# Profil Instagram (profil.txt)
profilInstagram:
  compte: clinique.lumen
  nomAffiche: Clinique Lumen · Soins infirmiers
  categorie: Clinique médicale
  bio:
    - Clinique Lumen · Soins infirmiers
    - Prises de sang, dépistage, vaccins, santé-voyage
    - Sans médecin, sans attente · aussi à domicile
    - 📍 2480, rue Beaubien Est, Rosemont
    - Lun–ven 7 h–19 h · sam 8 h–13 h
    - cliniquelumen.ca/rdv
  publications: 6
  abonnes: 1 247
  suivis: "183"
  storiesUne: [Tarifs, Prélèvements, Voyage, Domicile, Équipe]
  couleurs: { fond: "#FFFFFF", texte: "#13284A", suivre: "#13284A", message: "#DCE8F5" }

# Cartes logo (section 03) : logos PNG de logo/, posés sur leur fond. La version inversée est
# fournie sur un fond marine plein (#13284A), identique à celui de sa carte.
logosCartes:
  - { source: lumen_logo_principal.png, fond: "#EEF4FA" }
  - { source: lumen_logo_inverse.png, fond: "#13284A" }
  - { source: lumen_symbole.png, fond: "#DCE8F5" }

# Palette
palette:
  - { nom: Marine, couleur: "#13284A", usage: "Logo, titres, fonds forts" }
  - { nom: Bleu roi, couleur: "#2B50A8", usage: "Boutons, liens" }
  - { nom: Bleu clair, couleur: "#DCE8F5", usage: "Cartes, blocs arrondis" }
  - { nom: Bleu glacier, couleur: "#EEF4FA", usage: "Fond principal" }
  - { nom: Sauge, couleur: "#7E9C88", usage: "Centre du symbole, repères" }
  - { nom: Sauge foncé, couleur: "#4E6B59", usage: "Sous-titres, mentions" }

# Polices : le logo n'a pas de police (lettrage Bodoni Moda vectorisé). La 1re carte montre donc le
# logo lui-même (logo/lumen_logo_principal.svg, rendu en WebP par le script) sur bleu glacier.
polices:
  titre:
    role: Logo
    logo: { source: lumen_logo_principal.svg, fond: "#EEF4FA" }
    mention: "Lettrage du logo : Bodoni Moda, vectorisé"
  texte:
    nom: Plus Jakarta Sans
    role: Titres et texte
    phrase: Des soins infirmiers, sans attendre un médecin.
    fichier: plus-jakarta-sans-latin-wght-normal.woff2
    fichierExt: plus-jakarta-sans-latin-ext-wght-normal.woff2
    graisse: 400
---
