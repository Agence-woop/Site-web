---
# Identité
nom: Amplitude
slug: amplitude
ordre: 1
secteur: sante
concept: true
# « AMPLITUDE » ne tient pas dans la colonne du titre à la taille normale (le E passait à la ligne)
titreTaille: 0.84

# Textes
accroche: Une clinique de physiothérapie et de réadaptation sportive à Québec.
lieu: Québec (Saint-Roch)
defi: "Le défi : montrer qu'on avance, séance après séance. Une marque qui parle en degrés, aux couleurs de la bande de kinésio, un site qui affiche ses prix et se réserve sans prescription, et un fil Instagram qui démêle les mythes."
services:
  - Image de marque
  - Site web
  - Réseaux sociaux

# Carrousel : rose kinésio, textes et logo encre (pas de blanc sur ce rose, contraste insuffisant).
# Le nom est le logo lui-même, sans sa mention (déjà écrite dans la signature), intégré en ligne.
carrousel:
  fond: "#FF5C8A"
  texte: "#101314"
  pillFond: "#101314"
  pillTexte: "#F2F3F3"
  logoSvg: amplitude_logo_sans-mention.svg
  signature: PHYSIOTHÉRAPIE | RÉADAPTATION SPORTIVE
  # Geist et Geist Mono : fichiers déjà servis pour Anthéa 01, réutilisés sans copie
  signaturePolice: { police: Geist Mono, fichier: anthea/geist-mono-latin-wght-normal.woff2, graisse: 500 }
  phrase: "Une clinique de physiothérapie à Québec : des prix affichés, des progrès mesurés en degrés, aux couleurs de la bande de kinésio."

# Carte de la grille
descriptionCarte: "Une clinique de physio à Québec : évaluation complète, plan chiffré et progrès mesurés en degrés."

# Titres des sections
siteTitre: Un site qui montre les progrès
reseauxTitre: Un fil qui démêle les mythes
reseauxTexte: "Six publications de lancement, deux stories et un profil complet : mythes démêlés, exercices du jour, une clinique de course."
universTitre: Encre, brume et bande de kinésio

# Profil Instagram (profil.txt)
profilInstagram:
  compte: amplitude.physio
  nomAffiche: Amplitude physiothérapie
  categorie: Physiothérapeute
  bio:
    - Amplitude · physiothérapie
    - Physio et réadaptation sportive à Québec.
    - Conseils, exercices et mythes démêlés.
    - Saint-Roch, Québec
    - Réserver en ligne ci-dessous
  publications: 6
  abonnes: 1 942
  suivis: "188"
  storiesUne: [Exercices, Tarifs, Équipe, Sport, Avis]
  couleurs: { fond: "#FFFFFF", texte: "#101314", suivre: "#101314", message: "#F2F3F3" }

# Cartes logo (section 03) : logos PNG transparents de logo/, posés sur leur fond (version
# principale seulement ; la proposition rose des sources n'est pas utilisée)
logosCartes:
  - { source: amplitude_logo_principal.png, fond: "#F2F3F3" }
  - { source: amplitude_logo_inverse.png, fond: "#101314" }
  - { source: amplitude_monogramme_a.png, fond: "#19A7E6" }

# Palette
palette:
  - { nom: Encre, couleur: "#101314", usage: "Textes, fonds forts" }
  - { nom: Bleu kinésio, couleur: "#19A7E6", usage: "Boutons, le « a », repères" }
  - { nom: Rose kinésio, couleur: "#FF5C8A", usage: "Accents, courbes de progrès" }
  - { nom: Brume, couleur: "#F2F3F3", usage: "Fond principal" }
  - { nom: Bleu pâle, couleur: "#DDF2FC", usage: "Cartes de suivi" }
  - { nom: Rose pâle, couleur: "#FFE3EB", usage: "Cartes secondaires, encadrés" }

# Polices (OFL) : Funnel Display, variable, en 2 sous-ensembles (latin, latin étendu) ; Geist
polices:
  titre:
    nom: Funnel Display
    role: Titres et chiffres
    phrase: "90° de plus, une séance à la fois."
    fichier: funnel-display-latin-wght-normal.woff2
    fichierExt: funnel-display-latin-ext-wght-normal.woff2
    graisse: 600
  texte:
    nom: Geist
    role: Texte
    phrase: Évaluation complète, plan chiffré, prix affichés, sans prescription.
    fichier: anthea/geist-latin-wght-normal.woff2
    graisse: 400
---
