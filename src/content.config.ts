import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { frenchSpacing } from './utils/french-spacing.mjs';

// Textes affichés ou repris en métadonnées (titre, résumé, title, meta description, texte
// alternatif) : même règle typographique que le texte des articles, sans toucher aux fichiers .md.
const texte = () => z.string().transform(frenchSpacing);

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    titre: texte(),
    resume: texte(),
    // Champs optionnels propres au référencement : si présents, ils
    // surchargent le titre éditorial et le résumé dans <title>,
    // <meta name="description"> et les balises Open Graph / Twitter.
    titreSEO: texte().optional(),
    metaDescription: texte().optional(),
    categoriePrincipale: z.enum(['sante', 'recrutement', 'strategie-marque']),
    thematiques: z.array(z.string()).optional(),
    auteur: z.enum(['gauthier', 'kevin', 'emma']),
    datePublication: z.coerce.date(),
    imageEntete: z.string(),
    imageEnteteAlt: texte(),
    vignettePartage: z.string().optional(),
    brouillon: z.boolean().default(false),
  }),
});

// Portfolio : un dossier par projet (src/content/portfolio/<slug>/index.md, frontmatter seul).
// Les images sont dans public/images/portfolio/<slug>/ (scripts/portfolio-images.mjs) et les
// polices dans public/fonts/portfolio/<slug>/. Ajouter un projet ne demande aucune modification
// des pages : voir src/content/portfolio/README.md.
const couleur = () => z.string().regex(/^(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\))$/, 'couleur CSS (#hex ou rgb/rgba)');
// Vidéo d'ouverture : fichiers de public/videos/portfolio/<slug>/
const fichierVideo = () => z.string().regex(/^[\w.-]+\.(mp4|webm)$/, 'nom de fichier vidéo (mp4, webm)');
const fichierImage = () => z.string().regex(/^[\w.-]+\.(webp|avif|jpe?g|png)$/, "nom de fichier d'image (webp, avif, jpg, png)");
// Une police de la marque : famille affichée, fichier dans public/fonts/portfolio/<slug>/, graisse
// et largeur (font-stretch, en %) à utiliser. « <autre-slug>/<fichier> » réutilise le fichier déjà
// servi par un autre projet, sans le dupliquer (p. ex. « anthea/geist-latin-wght-normal.woff2 »).
const fichierPolice = () => z.string().regex(/^([a-z0-9-]+\/)?[\w.-]+\.(woff2?|ttf|otf)$/, 'nom de fichier de police (woff2, woff, ttf, otf), précédé au besoin du slug du projet qui le sert déjà');

const portfolio = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/portfolio' }),
  schema: z.object({
    // Identité du projet
    nom: z.string(),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    /** Ordre du carrousel et de la grille (croissant) */
    ordre: z.number(),
    /** sante, medico-esthetique, bien-etre, rh, ou autre (projets hors de nos domaines d'expertise) */
    secteur: z.enum(['sante', 'medico-esthetique', 'bien-etre', 'rh', 'autre']),
    /** Affiche le badge « Projet concept » */
    concept: z.boolean().default(false),

    /** Échelle du nom en titre de la page projet (1 = taille normale) : à baisser seulement si un mot
        ne tient pas dans la colonne et se coupe (p. ex. « AMPLITUDE ») */
    titreTaille: z.number().min(0.3).max(1).default(1),

    // Textes du projet
    accroche: texte(),
    lieu: z.string(),
    defi: texte(),
    services: z.array(z.string()).min(1),
    /** Nom de domaine fictif affiché dans la barre de l'ordinateur (section 01) ; sans ce champ, la
        barre n'en affiche aucun */
    domaine: z.string().optional(),
    /** Courte mention affichée sous le hero de la page projet (p. ex. « Résultats présentés à titre
        de simulation. ») */
    mention: texte().optional(),

    // Carrousel de /portfolio/
    carrousel: z.object({
      fond: couleur(),
      texte: couleur(),
      pillFond: couleur(),
      /** Texte de la pastille secteur, si « texte » n'atteint pas le contraste AA sur pillFond */
      pillTexte: couleur().optional(),
      /** Nom du projet stylé comme son logo (requis sans « logoSvg ») */
      logoStyle: z.object({
        /** Texte affiché, avec sa casse (« sillage », « GAIA ») */
        texte: z.string(),
        police: z.string(),
        fichier: fichierPolice(),
        /** Fichier des caractères latins étendus (facultatif), chargé seulement s'il sert */
        fichierExt: fichierPolice().optional(),
        graisse: z.number().int().min(1).max(1000).default(400),
        /** font-stretch, en % (100 = normal) */
        etirement: z.number().default(100),
        /** letter-spacing, en em */
        espacement: z.number().default(0),
        /** Échelle du nom (1 = taille normale du carrousel) : à baisser seulement si un mot, avec
            son espacement, ne tient pas dans la colonne de texte (p. ex. « CLINIQUE » espacé de .3em) */
        taille: z.number().min(0.3).max(1).default(1),
        /** Lettre d'une autre couleur (1re occurrence), p. ex. le O de ROUND */
        lettre: z.object({ caractere: z.string().length(1), couleur: couleur() }).optional(),
      }).optional(),
      /** Logo SVG de portfolio-sources/<slug>/logo/, affiché à la place du nom (facultatif) : copié
          par scripts/portfolio-images.mjs en src/content/portfolio/<slug>/logo-carrousel.svg et
          intégré en ligne dans la page (aucun fichier SVG n'est servi). Prendre une version lisible
          sur « fond ». */
      logoSvg: z.string().regex(/^[\w.-]+\.svg$/, 'nom de fichier SVG').optional(),
      /** Petite ligne sous le nom (« YOGA · MONTRÉAL ») */
      signature: z.string(),
      /** Police de la signature (sinon Inter) */
      signaturePolice: z.object({ police: z.string(), fichier: fichierPolice(), graisse: z.number().int().default(400) }).optional(),
      phrase: texte(),
    }).refine((c) => c.logoStyle || c.logoSvg, { message: 'logoStyle ou logoSvg est requis', path: ['logoStyle'] }),

    // Carte de la grille
    descriptionCarte: texte(),

    // Titres des sections de la page projet
    siteTitre: texte(),
    reseauxTitre: texte(),
    reseauxTexte: texte(),
    universTitre: texte(),

    /** Variantes des captures du site (bouton segmenté), p. ex. jour et soir :
        site-desktop-<cle>.webp et site-mobile-<cle>.webp */
    capturesVariantes: z.array(z.object({ cle: z.string().regex(/^[a-z0-9-]+$/), libelle: z.string() })).min(2).optional(),

    /** Vidéo d'ouverture (facultative), jouée dans les écrans de la section 01 avant le défilement
        des captures : noms des fichiers de public/videos/portfolio/<slug>/ (scripts/portfolio-images.mjs).
        Avec « boucle: true », la vidéo montre le défilement complet du site et remplace les captures :
        elle joue en boucle, « affiche » (ordinateur) et « afficheMobile » (téléphone) sont ses images
        d'attente, affichées seules avec prefers-reduced-motion. */
    video: z
      .object({
        desktop: fichierVideo(),
        mobile: fichierVideo(),
        affiche: fichierImage(),
        afficheMobile: fichierImage().optional(),
        boucle: z.boolean().default(false),
      })
      .refine((v) => !v.boucle || v.afficheMobile, { message: 'afficheMobile est requis avec boucle: true', path: ['afficheMobile'] })
      .optional(),
    /** Vitesse de lecture des vidéos de la section 01 (playbackRate) : 1 par défaut, p. ex. 0.8 pour
        ralentir un peu. Les fichiers vidéo ne changent pas. */
    vitesseVideo: z.number().min(0.25).max(2).default(1),

    // Profil Instagram reconstruit (données de profil.txt)
    profilInstagram: z.object({
      compte: z.string(),
      nomAffiche: z.string(),
      /** Catégorie du compte, en gris sous le nom (facultatif, p. ex. « Centre de santé ») */
      categorie: z.string().optional(),
      bio: z.array(z.string()).min(1),
      publications: z.number().int(),
      abonnes: z.string(),
      suivis: z.string(),
      storiesUne: z.array(z.string()).max(6),
      /** Couleurs de l'écran : fond, texte, bouton « Suivre » (foncée), bouton « Message » (claire) */
      couleurs: z.object({ fond: couleur(), texte: couleur(), suivre: couleur(), message: couleur() }),
    }),

    /** Écran « Univers de marque » : fond (couleur claire de la marque) et texte (couleur foncée).
        Par défaut, les couleurs fond et texte du profil Instagram. */
    universFond: couleur().optional(),
    universTexte: couleur().optional(),

    /** Cartes logo composées par scripts/portfolio-images.mjs (facultatif) : 3 logos PNG transparents
        de portfolio-sources/<slug>/logo/ (source), chacun posé sur la couleur de sa carte (fond).
        Sans ce champ, les cartes sont tirées de la charte ou des cartes déjà découpées. */
    logosCartes: z.array(z.object({ source: z.string().regex(/^[\w.-]+\.png$/, 'nom de fichier PNG'), fond: couleur() })).length(3).optional(),

    /** Palette : la couleur sert seulement à peindre la pastille, elle n'est jamais affichée en texte */
    palette: z.array(z.object({ nom: z.string(), couleur: couleur(), usage: z.string() })).min(1),

    // Polices (cartes typo)
    polices: z.object({
      /** 1re carte : une police, ou (logo sans police, p. ex. un lettrage vectorisé) le logo lui-même :
          « logo.source » est un fichier SVG ou PNG de portfolio-sources/<slug>/logo/, rendu en
          police-logo.webp par scripts/portfolio-images.mjs et posé sur « logo.fond », avec une
          courte « mention » dessous (p. ex. « Lettrage du logo : Bodoni Moda, vectorisé »). */
      titre: z.union([
        z.object({
          role: z.string(),
          logo: z.object({ source: z.string().regex(/^[\w.-]+\.(svg|png)$/, 'nom de fichier SVG ou PNG'), fond: couleur() }),
          mention: texte(),
        }),
        z.object({
          nom: z.string(),
          role: z.string(),
          phrase: texte(),
          fichier: fichierPolice(),
          fichierExt: fichierPolice().optional(),
          graisse: z.number().int().default(400),
          etirement: z.number().default(100),
        }),
      ]),
      texte: z.object({
        nom: z.string(),
        role: z.string(),
        phrase: texte(),
        fichier: fichierPolice(),
        fichierExt: fichierPolice().optional(),
        graisse: z.number().int().default(400),
        etirement: z.number().default(100),
      }),
    }),
  }),
});

export const collections = { blog, portfolio };
