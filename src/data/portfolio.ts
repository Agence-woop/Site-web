// Portfolio : secteurs, lecture de la collection et polices des marques.
import { getCollection, type CollectionEntry } from 'astro:content';

export type Projet = CollectionEntry<'portfolio'>['data'];
export type SecteurKey = Projet['secteur'];

/** Secteurs, dans l'ordre des filtres de /portfolio/ */
export const SECTEURS: { key: SecteurKey; label: string }[] = [
  { key: 'sante', label: 'Santé & médical' },
  { key: 'medico-esthetique', label: 'Médico-esthétique' },
  { key: 'bien-etre', label: 'Sport & bien-être' },
  { key: 'rh', label: 'Recrutement & RH' },
  // Projets hors de nos domaines d'expertise
  { key: 'autre', label: 'Autre' },
];

export const secteurLabel = (key: SecteurKey): string => SECTEURS.find((s) => s.key === key)?.label ?? key;

/** Tous les projets, triés par « ordre » (carrousel, grille, projet suivant) */
export async function getProjets(): Promise<Projet[]> {
  const entries = await getCollection('portfolio');
  return entries.map((e) => e.data).sort((a, b) => a.ordre - b.ordre || a.nom.localeCompare(b.nom, 'fr'));
}

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Chemin d'une image du projet (public/images/portfolio/<slug>/) */
export const img = (slug: string, file: string): string => `${base}/images/portfolio/${slug}/${file}`;

/** Chemin d'un fichier de la vidéo d'ouverture du projet (public/videos/portfolio/<slug>/) */
export const vid = (slug: string, file: string): string => `${base}/videos/portfolio/${slug}/${file}`;

/** Lien de la page projet */
export const projetHref = (slug: string): string => `${base}/portfolio/${slug}/`;

// Dimensions des images générées (scripts/portfolio-images.mjs), pour width et height
export const SIZES = {
  hero: { width: 1440, height: 900 },
  heroMobile: { width: 390, height: 845 },
  post: { width: 400, height: 500 },
  story: { width: 600, height: 1067 },
  avatar: { width: 160, height: 160 },
} as const;

/**
 * Polices des marques : chaque fichier reçoit sa propre famille CSS (pf-<slug>-<fichier>), pour
 * ne jamais entrer en conflit avec Inter ou Ganky du site, ni d'un projet à l'autre. La plage de
 * graisses et de largeurs couvre tout : une police statique est utilisée telle quelle (pas de gras
 * simulé), une police variable prend la graisse et la largeur demandées.
 */
export const fontFamily = (slug: string, fichier: string): string =>
  `pf-${slug}-${fichier.replace(/\.[a-z0-9]+$/i, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;

const FORMATS: Record<string, string> = { woff2: 'woff2', woff: 'woff', ttf: 'truetype', otf: 'opentype' };

// Police découpée en 2 fichiers (champ « fichierExt ») : plages Unicode des sous-ensembles latin et
// latin étendu, pour que le navigateur ne télécharge le 2e fichier que si la page en a besoin
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';

/** @font-face des polices citées par les projets (font-display: swap), à poser dans le <head> */
export function fontFaces(projets: Projet[], { carrouselOnly = false } = {}): string {
  const seen = new Set<string>();
  const rules: string[] = [];
  for (const p of projets) {
    // Nom dessiné par le logo SVG (champ « logoSvg ») : pas de police à charger pour le nom
    const l = p.carrousel.logoStyle ?? {};
    const files: { fichier?: string; fichierExt?: string }[] = [l, { fichier: p.carrousel.signaturePolice?.fichier }];
    // 1re carte typo : le logo lui-même (champ « logo ») n'a pas de police à charger
    if (!carrouselOnly) files.push('fichier' in p.polices.titre ? p.polices.titre : {}, p.polices.texte);
    for (const { fichier: f, fichierExt } of files) {
      if (!f) continue;
      const family = fontFamily(p.slug, f);
      if (seen.has(family)) continue;
      seen.add(family);
      // « <autre-slug>/<fichier> » : fichier déjà servi par un autre projet, réutilisé tel quel
      const face = (file: string, range?: string) =>
        `@font-face{font-family:'${family}';src:url('${base}/fonts/portfolio/${file.includes('/') ? file : `${p.slug}/${file}`}') format('${FORMATS[file.split('.').pop()!.toLowerCase()]}');font-weight:1 1000;font-stretch:50% 200%;font-style:normal;font-display:swap${range ? `;unicode-range:${range}` : ''}}`;
      if (fichierExt) rules.push(face(fichierExt, LATIN_EXT), face(f, LATIN));
      else rules.push(face(f));
    }
  }
  return rules.join('\n');
}

/** Styles en ligne du nom du projet, dessiné comme son logo (aucun si le nom est le logo SVG) */
export function logoCss(p: Projet): string | undefined {
  const l = p.carrousel.logoStyle;
  if (!l) return undefined;
  return [
    `font-family:'${fontFamily(p.slug, l.fichier)}',var(--font-body)`,
    `font-weight:${l.graisse}`,
    `font-stretch:${l.etirement}%`,
    `letter-spacing:${l.espacement}em`,
    // Échelle du nom (champ « taille ») : posée seulement si elle n'est pas de 1
    ...(l.taille !== 1 ? [`--pf-name-scale:${l.taille}`] : []),
  ].join(';');
}

/** Nom du logo découpé : la lettre en couleur (1re occurrence) isolée */
export function logoParts(p: Projet): { before: string; letter?: string; after: string; color?: string } {
  const l = p.carrousel.logoStyle;
  if (!l) return { before: p.nom, after: '' };
  if (!l.lettre) return { before: l.texte, after: '' };
  const i = l.texte.indexOf(l.lettre.caractere);
  if (i < 0) return { before: l.texte, after: '' };
  return { before: l.texte.slice(0, i), letter: l.texte[i], after: l.texte.slice(i + 1), color: l.lettre.couleur };
}

/**
 * Logo SVG du carrousel (champ « carrousel.logoSvg »), à intégrer en ligne : la copie nettoyée
 * écrite par scripts/portfolio-images.mjs dans src/content/portfolio/<slug>/logo-carrousel.svg
 * (jamais servie comme fichier). Lue au build ; le build échoue si le script n'a pas été lancé.
 */
export async function logoSvg(slug: string): Promise<string> {
  const { readFile } = await import('node:fs/promises');
  const { join } = await import('node:path');
  const file = join(process.cwd(), 'src', 'content', 'portfolio', slug, 'logo-carrousel.svg');
  try {
    return (await readFile(file, 'utf8')).trim();
  } catch {
    throw new Error(`${slug} : logo-carrousel.svg introuvable, lancer node scripts/portfolio-images.mjs ${slug}`);
  }
}

/** Largeur et hauteur réelles d'une image du projet (lues au build, pour width et height) */
export async function imageSize(slug: string, file: string): Promise<{ width: number; height: number }> {
  const { default: sharp } = await import('sharp');
  const { join } = await import('node:path');
  // Chemin depuis la racine du projet (le build est lancé depuis la racine du dépôt)
  const { width = 0, height = 0 } = await sharp(join(process.cwd(), 'public', 'images', 'portfolio', slug, file)).metadata();
  return { width, height };
}

/** Largeur et hauteur réelles d'une image de public/videos/portfolio/<slug>/ (affiche d'une vidéo) */
export async function videoImageSize(slug: string, file: string): Promise<{ width: number; height: number }> {
  const { default: sharp } = await import('sharp');
  const { join } = await import('node:path');
  const { width = 0, height = 0 } = await sharp(join(process.cwd(), 'public', 'videos', 'portfolio', slug, file)).metadata();
  return { width, height };
}

/**
 * Couleur du fond d'une carte logo, lue au build au milieu de ses bords gauche et droit (les coins
 * peuvent garder une trace de l'arrondi de la charte) : la case de l'écran « Univers de marque »
 * prend cette couleur autour du logo, qui garde ses proportions.
 */
export async function imageEdgeColor(slug: string, file: string): Promise<string> {
  const { default: sharp } = await import('sharp');
  const { join } = await import('node:path');
  const { data, info } = await sharp(join(process.cwd(), 'public', 'images', 'portfolio', slug, file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const at = (x: number, y: number) => {
    const i = (y * info.width + x) * info.channels;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const m = 3;
  const mid = Math.round(info.height / 2);
  const corners = [at(m, mid - 20), at(m, mid + 20), at(info.width - 1 - m, mid - 20), at(info.width - 1 - m, mid + 20)];
  const avg = [0, 1, 2].map((k) => Math.round(corners.reduce((sum, c) => sum + c[k], 0) / corners.length));
  return `rgb(${avg.join(' ')})`;
}

/**
 * Fond de la case d'une carte logo (écran « Univers de marque ») autour du logo, qui garde ses
 * proportions. Carte de couleur unie : sa couleur (imageEdgeColor). Carte en dégradé (bords qui
 * changent de couleur, p. ex. le symbole d'Odéa) : chaque bord est prolongé vers l'extérieur avec
 * ses propres couleurs, de haut en bas, pour que le raccord avec l'image ne se voie pas.
 */
export async function imageEdgeFill(slug: string, file: string): Promise<string> {
  const { default: sharp } = await import('sharp');
  const { join } = await import('node:path');
  const { data, info } = await sharp(join(process.cwd(), 'public', 'images', 'portfolio', slug, file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const m = 3;
  const at = (x: number, f: number) => {
    const i = (Math.round((info.height - 1) * f) * info.width + x) * info.channels;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const STOPS = [0.02, 0.25, 0.5, 0.75, 0.98];
  const left = STOPS.map((f) => at(m, f));
  const right = STOPS.map((f) => at(info.width - 1 - m, f));
  const all = [...left, ...right];
  const spread = Math.max(...[0, 1, 2].map((k) => Math.max(...all.map((c) => c[k])) - Math.min(...all.map((c) => c[k]))));
  // Bords unis (écart de 12 au plus sur un canal) : couleur unie, comme avant
  if (spread <= 12) return imageEdgeColor(slug, file);
  const band = (cs: number[][]) => `linear-gradient(to bottom, ${cs.map((c, i) => `rgb(${c.join(' ')}) ${Math.round(STOPS[i] * 100)}%`).join(', ')})`;
  return `${band(left)} left top / 50% 100% no-repeat, ${band(right)} right top / 50% 100% no-repeat`;
}
