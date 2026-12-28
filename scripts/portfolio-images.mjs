#!/usr/bin/env node
// Portfolio : prépare les fichiers servis par le site à partir des sources d'un projet.
//
//   node scripts/portfolio-images.mjs            → tous les projets de portfolio-sources/
//   node scripts/portfolio-images.mjs <slug> …   → un ou plusieurs projets
//
// Lit portfolio-sources/<slug>/ (jamais servi par le site) et écrit :
//   public/images/portfolio/<slug>/   images WebP, sans métadonnées, aux noms fixes ci-dessous
//   public/fonts/portfolio/<slug>/    polices de la marque et leurs fichiers de licence
//   src/content/portfolio/<slug>/profil.txt   copie du profil Instagram (données de la fiche)
//   src/content/portfolio/<slug>/logo-carrousel.svg   seulement si la fiche a un champ
//                        « carrousel.logoSvg » : copie nettoyée du logo SVG de logo/, intégrée en
//                        ligne dans le carrousel de /portfolio/ (jamais servie comme fichier)
//   public/videos/portfolio/<slug>/   vidéo d'ouverture, seulement si les sources ont un dossier video/
//
// Images (WebP, métadonnées retirées : sharp n'en écrit aucune sans withMetadata()) :
//   hero.webp            haut de la capture ordinateur, 16:10, 1440 × 900, q80
//   hero-mobile.webp     haut de la capture téléphone, 9:19,5, 390 × 845, q80
//   site-desktop.webp    page complète ordinateur, 1800 px de large, q78
//   site-mobile.webp     page complète téléphone, 600 px de large, q78
//     (captures en variantes, p. ex. *_jour.png / *_soir.png : site-desktop-jour.webp, etc. ;
//      le hero est tiré de la 1re variante, par ordre alphabétique)
//     (pages complètes nommées <slug>_desktop_page-complete.png et <slug>_mobile_page-complete.png,
//      p. ex. Dénoue : le hero est tiré de l'écran <slug>_<kind>_01_*.png s'il existe)
//     Une page plus haute que 16 383 px (limite du format WebP) une fois à sa largeur Web est
//     découpée sans perte en tranches égales : site-mobile-1.webp, site-mobile-2.webp…
//   post-01…06.webp      publications, 400 px de large, q80
//   story-01, 02.webp    stories, 600 px de large, q80
//   avatar.webp          160 × 160, q80
//     (sans capture pleine page, p. ex. Anthéa 01 dont le site est montré en vidéo : le hero est
//      tiré de captures/<slug>_hero_desktop.png et <slug>_hero_mobile.png, sans site-*.webp)
//   logo-1, 2, 3.webp    les 3 cartes de la page « 01 · Le logo » de la charte (page 2 du PDF),
//                        rendue à 200 dpi avec pdftoppm, puis découpées ; 900 px de large max., q85
//                        (une carte presque de la couleur de la page est retrouvée avec un seuil
//                        plus fin, seulement si le seuil normal ne trouve pas ses bords)
//                        Si logo/ contient les 3 cartes déjà découpées, <slug>_logo_principal.png,
//                        <slug>_logo_inverse.png et <slug>_logo_accent.png, elles sont utilisées
//                        telles quelles (dans cet ordre) et la charte n'est pas lue.
//                        Si la fiche a un champ « logosCartes » (3 logos PNG transparents de logo/,
//                        chacun avec sa couleur de fond), chaque logo est posé au centre d'une carte
//                        16:10 de cette couleur ; ni la charte ni les cartes découpées ne sont lues.
//   police-logo.webp     seulement si la fiche a un champ « polices.titre.logo » (logo sans police) :
//                        le logo SVG ou PNG de logo/, fond transparent, 1200 px de large, q90
//
// Vidéo d'ouverture (facultative : dossier portfolio-sources/<slug>/video/, champ « video » de la
// fiche), copiée sans réencodage :
//   hero-desktop.mp4     <slug>_hero_1080p.mp4 (écran d'ordinateur)
//   hero-mobile.mp4      <slug>_hero_720p.mp4 (écran de téléphone)
//   hero-affiche.webp    <slug>_hero_poster.jpg (affiche), 1440 px de large, q80
// ou, pour un site montré en vidéo seulement (défilement complet du site, en boucle) :
//   site-desktop.mp4     <slug>_site_desktop.mp4 (écran d'ordinateur)
//   site-mobile.mp4      <slug>_site_mobile.mp4 (écran de téléphone)
//   site-desktop-affiche.webp, site-mobile-affiche.webp   <slug>_site_desktop_poster.jpg et
//                        <slug>_site_mobile_poster.jpg, 1440 et 600 px de large au plus, q80
// Sans dossier video/, public/videos/portfolio/<slug>/ est supprimé s'il existe.
//
// Polices : lues dans site/fonts/ (ou polices/ s'il n'y a pas de site/fonts/). Si src/content/portfolio/<slug>/index.md existe, seuls les fichiers qu'il cite
// (champs « fichier: » et « fichierExt: ») sont copiés ; sinon, toutes les polices de site/fonts/. Les fichiers de
// licence (*.txt) sont toujours copiés. Un fichier cité « <autre-slug>/<fichier> » est déjà servi par
// un autre projet : il est réutilisé, pas copié.
//
// Prérequis : sharp (devDependency) et pdftoppm (poppler-utils).

import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

sharp.cache(false);
// Les captures pleine page dépassent la limite de pixels par défaut de sharp.
const LIMIT = { limitInputPixels: false };

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCES = path.join(ROOT, 'portfolio-sources');

const LOGO_PAGE = 2; // « 01 · Le logo »
const LOGO_DPI = 200;
// Pixels rognés sur chaque bord de carte : le filet, l'anticrénelage et les coins arrondis
// (rogner d'au moins 0,3 × le rayon ne laisse plus voir le fond de la page dans les coins).
const LOGO_INSET = 20;

const list = (dir, re) => (existsSync(dir) ? readdirSync(dir).filter((f) => re.test(f)).sort() : []);

async function toWebp(input, output, { resize, extract, quality }) {
  let img = sharp(input, LIMIT);
  if (extract) img = img.extract(extract);
  if (resize) img = img.resize(resize);
  await img.webp({ quality, effort: 5 }).toFile(output);
  console.log('  ✓', path.relative(ROOT, output));
}

/** Variante d'une capture : sillage_site_desktop_jour.png → « jour » ; sans suffixe → '' */
const variantOf = (file, kind) => {
  const m = file.match(new RegExp(`_site_${kind}(?:_([a-z0-9-]+))?\\.png$`, 'i'));
  if (m) return m[1] ?? '';
  // Page complète nommée <slug>_<kind>_page-complete.png (p. ex. Dénoue) : sans variante
  return new RegExp(`_${kind}_page-complete\\.png$`, 'i').test(file) ? '' : null;
};

// Hauteur maximale d'une image WebP (limite du format). Une page complète plus haute, une fois à
// sa largeur Web, est découpée en tranches égales, sans perte : site-<kind>-1.webp, -2.webp…,
// affichées l'une sous l'autre par la page projet (même défilement qu'une image seule).
const WEBP_MAX = 16383;

async function pageComplete(input, out, name, width) {
  const base = name.replace(/\.webp$/, '');
  for (const f of list(out, new RegExp(`^${base}(-\\d+)?\\.webp$`))) rmSync(path.join(out, f));
  const meta = await sharp(input, LIMIT).metadata();
  const height = Math.round((meta.height * width) / meta.width);
  if (height <= WEBP_MAX) {
    await toWebp(input, path.join(out, name), { resize: { width }, quality: 78 });
    return;
  }
  // Redimensionnée une seule fois (sans perte), puis coupée en tranches de même hauteur
  const { data, info } = await sharp(input, LIMIT).resize({ width }).raw().toBuffer({ resolveWithObject: true });
  const n = Math.ceil(info.height / WEBP_MAX);
  const h = Math.ceil(info.height / n);
  for (let i = 0; i < n; i++) {
    const top = i * h;
    await sharp(data, { raw: info, ...LIMIT })
      .extract({ left: 0, top, width: info.width, height: Math.min(h, info.height - top) })
      .webp({ quality: 78, effort: 5 })
      .toFile(path.join(out, `${base}-${i + 1}.webp`));
    console.log('  ✓', path.relative(ROOT, path.join(out, `${base}-${i + 1}.webp`)), `(tranche ${i + 1}/${n})`);
  }
}

async function captures(src, out) {
  const dir = path.join(src, 'captures');
  for (const kind of ['desktop', 'mobile']) {
    const files = list(dir, new RegExp(`_site_${kind}(_[a-z0-9-]+)?\\.png$`, 'i'));
    // Page complète nommée <slug>_<kind>_page-complete.png : le hero est tiré de l'écran
    // <slug>_<kind>_01_*.png (1er écran du site, au bon ratio) s'il existe
    let heroSrc;
    if (!files.length) {
      const complete = list(dir, new RegExp(`_${kind}_page-complete\\.png$`, 'i'))[0];
      if (complete) {
        files.push(complete);
        heroSrc = list(dir, new RegExp(`_${kind}_01_[a-z0-9-]+\\.png$`, 'i'))[0];
      }
    }
    if (!files.length) {
      // Site montré en vidéo seulement : la 1re image du site sert au hero (carte, carrousel)
      const hero = list(dir, new RegExp(`_hero_${kind}\\.png$`, 'i'))[0];
      if (!hero) {
        console.warn(`  ! aucune capture ${kind}`);
        continue;
      }
      files.push(hero);
    }
    // Pages complètes, pour le défilement
    for (const f of files) {
      const v = variantOf(f, kind);
      if (v === null) continue; // capture <slug>_hero_<kind>.png : hero seulement
      const name = `site-${kind}${v ? `-${v}` : ''}.webp`;
      await pageComplete(path.join(dir, f), out, name, kind === 'desktop' ? 1800 : 600);
    }
    // Hero : haut de la 1re capture (ou de l'écran 01), au bon ratio
    const first = path.join(dir, heroSrc ?? files[0]);
    const { width, height } = await sharp(first, LIMIT).metadata();
    const ratio = kind === 'desktop' ? 10 / 16 : 19.5 / 9;
    const h = Math.min(height, Math.round(width * ratio));
    const size = kind === 'desktop' ? { width: 1440, height: 900 } : { width: 390, height: 845 };
    await toWebp(first, path.join(out, kind === 'desktop' ? 'hero.webp' : 'hero-mobile.webp'), {
      extract: { left: 0, top: 0, width, height: h },
      resize: { ...size, fit: 'cover', position: 'top' },
      quality: 80,
    });
  }
}

async function reseaux(src, out) {
  const dir = path.join(src, 'reseaux');
  for (const f of list(dir, /_post_\d+\.png$/i)) {
    const n = f.match(/_post_(\d+)\.png$/i)[1].padStart(2, '0');
    await toWebp(path.join(dir, f), path.join(out, `post-${n}.webp`), { resize: { width: 400 }, quality: 80 });
  }
  for (const f of list(dir, /_story_\d+\.png$/i)) {
    const n = f.match(/_story_(\d+)\.png$/i)[1].padStart(2, '0');
    await toWebp(path.join(dir, f), path.join(out, `story-${n}.webp`), { resize: { width: 600 }, quality: 80 });
  }
  const avatar = list(dir, /_avatar\.png$/i)[0];
  if (avatar) {
    await toWebp(path.join(dir, avatar), path.join(out, 'avatar.webp'), { resize: { width: 160, height: 160, fit: 'cover' }, quality: 80 });
  }
}

/**
 * Repère les 3 cartes logo sur la page rendue, par leurs bords (une carte peut avoir la couleur du
 * fond et seulement un filet, comme chez Sillage) :
 * 1. les lignes où un bord horizontal court sur plus de 45 % de la largeur sont le haut et le bas
 *    de la rangée de cartes (le texte ne fait jamais de si longs bords) ;
 * 2. juste sous le haut de la rangée (au-dessus des logos), les bords verticaux, regroupés quand ils
 *    sont proches, donnent 6 groupes : gauche et droite de chacune des 3 cartes.
 */
function findCards(data, width, height, channels) {
  const TOL = 8;
  const diff = (a, b) => {
    const i = a * channels;
    const j = b * channels;
    return Math.max(Math.abs(data[i] - data[j]), Math.abs(data[i + 1] - data[j + 1]), Math.abs(data[i + 2] - data[j + 2])) > TOL;
  };

  // 1. Lignes de bord horizontal (pixel différent de celui du dessus)
  const edgeRows = [];
  for (let y = 1; y < height; y++) {
    let n = 0;
    for (let x = 0; x < width; x++) if (diff(y * width + x, (y - 1) * width + x)) n++;
    if (n > width * 0.45) edgeRows.push(y);
  }
  // Groupes de lignes consécutives : le 1er est le haut des cartes, le suivant le bas
  const groups = [];
  for (const y of edgeRows) {
    const g = groups.at(-1);
    if (g && y - g.end <= 6) g.end = y;
    else groups.push({ start: y, end: y });
  }
  if (groups.length < 2) throw new Error('rangée de cartes logo introuvable');
  const top = groups[0].start;
  const bottom = groups[1].end;
  if (bottom - top < height * 0.15) throw new Error('rangée de cartes logo trop basse');

  // 2. Bords verticaux sur une ligne proche du haut des cartes. Une carte presque de la couleur de
  //    la page (p. ex. le symbole de Mandat sur un vert très pâle) peut avoir un bord trop doux pour
  //    le seuil TOL : seulement dans ce cas, la même ligne est relue avec des seuils plus fins, et
  //    le premier qui donne exactement 6 bords est retenu (les autres chartes ne changent pas).
  const y = top + Math.round((bottom - top) * 0.06);
  const columns = (tol) => {
    const xs = [];
    for (let x = 1; x < width; x++) {
      const i = (y * width + x) * channels;
      const j = i - channels;
      if (Math.max(Math.abs(data[i] - data[j]), Math.abs(data[i + 1] - data[j + 1]), Math.abs(data[i + 2] - data[j + 2])) > tol) xs.push(x);
    }
    const cols = [];
    for (const x of xs) {
      const c = cols.at(-1);
      if (c && x - c.end <= 8) c.end = x;
      else cols.push({ start: x, end: x });
    }
    return cols;
  };
  let cols = columns(TOL);
  const first = cols.length;
  for (const tol of [6, 4, 3, 2]) {
    if (cols.length === 6) break;
    cols = columns(tol);
    if (cols.length === 6) console.log(`  · bords des cartes logo retrouvés avec un seuil de ${tol} (au lieu de ${TOL})`);
  }
  if (cols.length !== 6) throw new Error(`${first} bords verticaux trouvés au lieu de 6`);

  return [0, 2, 4].map((k) => ({
    left: cols[k].start,
    top,
    width: cols[k + 1].end - cols[k].start + 1,
    height: bottom - top,
  }));
}

// Cartes logo composées (champ « logosCartes » de la fiche) : chaque logo PNG transparent de logo/
// est posé au centre d'une carte 16:10 de la couleur indiquée, dans une zone de 62 % × 50 % de la
// carte (le logo garde ses proportions), puis écrit en logo-1, 2, 3.webp comme les autres cartes.
const CARTE = { width: 1600, height: 1000, zone: { width: 0.62, height: 0.5 } };

function logosCartes(slug) {
  const md = path.join(ROOT, 'src', 'content', 'portfolio', slug, 'index.md');
  if (!existsSync(md)) return [];
  const text = readFileSync(md, 'utf8');
  const block = text.match(/^logosCartes:\s*\n((?:[ \t]+.*\n?)+)/m)?.[1] ?? '';
  return [...block.matchAll(/source:\s*['"]?([^'"\s,}]+)['"]?\s*,\s*fond:\s*['"]?(#[0-9a-fA-F]{3,8})/g)].map((m) => ({ source: m[1], fond: m[2] }));
}

async function logos(src, out, slug) {
  const composees = logosCartes(slug);
  if (composees.length) {
    if (composees.length !== 3) throw new Error(`logosCartes : ${composees.length} cartes au lieu de 3`);
    for (const [i, c] of composees.entries()) {
      const file = path.join(src, 'logo', c.source);
      if (!existsSync(file)) throw new Error(`logosCartes : logo/${c.source} introuvable`);
      const logo = await sharp(file)
        .resize({ width: Math.round(CARTE.width * CARTE.zone.width), height: Math.round(CARTE.height * CARTE.zone.height), fit: 'inside' })
        .png()
        .toBuffer();
      const carte = await sharp({ create: { width: CARTE.width, height: CARTE.height, channels: 3, background: c.fond } })
        .composite([{ input: logo, gravity: 'center' }])
        .png()
        .toBuffer();
      await toWebp(carte, path.join(out, `logo-${i + 1}.webp`), { resize: { width: 900, withoutEnlargement: true }, quality: 85 });
    }
    return;
  }
  // Cartes déjà découpées (les 3 noms sont exigés : les autres dossiers logo/ sont des archives)
  const cards = ['principal', 'inverse', 'accent'].map((k) => list(path.join(src, 'logo'), new RegExp(`_logo_${k}\\.png$`, 'i'))[0]);
  if (cards.every(Boolean)) {
    for (const [i, f] of cards.entries()) {
      await toWebp(path.join(src, 'logo', f), path.join(out, `logo-${i + 1}.webp`), { resize: { width: 900, withoutEnlargement: true }, quality: 85 });
    }
    return;
  }
  const pdf = list(path.join(src, 'charte'), /\.pdf$/i)[0];
  if (!pdf) {
    console.warn('  ! aucune charte PDF');
    return;
  }
  const tmp = mkdtempSync(path.join(tmpdir(), 'portfolio-'));
  try {
    const base = path.join(tmp, 'page');
    execFileSync('pdftoppm', ['-r', String(LOGO_DPI), '-f', String(LOGO_PAGE), '-l', String(LOGO_PAGE), '-singlefile', '-png', path.join(src, 'charte', pdf), base], {
      stdio: ['ignore', 'ignore', 'ignore'],
    });
    const page = `${base}.png`;
    const { data, info } = await sharp(page).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const cards = findCards(data, info.width, info.height, info.channels);
    for (const [i, c] of cards.entries()) {
      const extract = {
        left: c.left + LOGO_INSET,
        top: c.top + LOGO_INSET,
        width: c.width - 2 * LOGO_INSET,
        height: c.height - 2 * LOGO_INSET,
      };
      await toWebp(page, path.join(out, `logo-${i + 1}.webp`), {
        extract,
        resize: { width: 900, withoutEnlargement: true },
        quality: 85,
      });
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

// 1re carte typo montrant le logo lui-même (logo sans police, champ « polices.titre.logo » de la
// fiche) : le fichier SVG ou PNG de logo/ (« source ») est rendu tel quel, fond transparent, en
// police-logo.webp, 1200 px de large au plus, q90.
async function policeLogo(src, out, slug) {
  const md = path.join(ROOT, 'src', 'content', 'portfolio', slug, 'index.md');
  if (!existsSync(md)) return;
  const source = readFileSync(md, 'utf8').match(/^[ \t]+logo:\s*\{\s*source:\s*['"]?([^'"\s,}]+\.(?:svg|png))/m)?.[1];
  if (!source) return;
  const file = path.join(src, 'logo', source);
  if (!existsSync(file)) throw new Error(`polices.titre.logo : logo/${source} introuvable`);
  // Un SVG est rendu à 3 fois sa densité par défaut avant réduction, pour des bords nets
  const input = /\.svg$/i.test(source) ? sharp(file, { density: 216 }) : sharp(file);
  const png = await input.resize({ width: 1200, withoutEnlargement: !/\.svg$/i.test(source) }).png().toBuffer();
  await toWebp(png, path.join(out, 'police-logo.webp'), { quality: 90 });
}

function fonts(src, slug) {
  const siteFonts = path.join(src, 'site', 'fonts');
  const dir = existsSync(siteFonts) ? siteFonts : path.join(src, 'polices');
  const all = list(dir, /\.(woff2?|ttf|otf)$/i);
  if (!all.length) return;
  const out = path.join(ROOT, 'public', 'fonts', 'portfolio', slug);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });

  const md = path.join(ROOT, 'src', 'content', 'portfolio', slug, 'index.md');
  let wanted = all;
  if (existsSync(md)) {
    const cited = new Set([...readFileSync(md, 'utf8').matchAll(/fichier(?:Ext)?:\s*['"]?([^'"\s,}]+)/g)].map((m) => m[1]));
    wanted = all.filter((f) => cited.has(f));
    // « <autre-slug>/<fichier> » : police déjà servie par un autre projet, réutilisée sans copie
    const shared = [...cited].filter((f) => f.includes('/'));
    for (const f of shared) {
      if (!existsSync(path.join(ROOT, 'public', 'fonts', 'portfolio', f))) throw new Error(`police réutilisée introuvable : public/fonts/portfolio/${f}`);
      console.log('  · police réutilisée, non copiée :', f);
    }
    const missing = [...cited].filter((f) => !f.includes('/') && !all.includes(f));
    if (missing.length) console.warn(`  ! polices citées mais absentes de ${path.relative(src, dir)}/ : ${missing.join(', ')}`);
  }
  for (const f of [...wanted, ...list(dir, /\.txt$/i)]) {
    copyFileSync(path.join(dir, f), path.join(out, f));
    console.log('  ✓', path.relative(ROOT, path.join(out, f)));
  }
}

async function video(src, slug) {
  const dir = path.join(src, 'video');
  const out = path.join(ROOT, 'public', 'videos', 'portfolio', slug);
  // Dossier vidé d'abord : il ne contient que ce que les sources produisent
  rmSync(out, { recursive: true, force: true });
  if (!existsSync(dir)) return;
  mkdirSync(out, { recursive: true });
  // Site montré en vidéo seulement (défilement complet, en boucle) : 2 vidéos et 2 affiches
  if (list(dir, /_site_desktop\.mp4$/i).length) {
    for (const kind of ['desktop', 'mobile']) {
      const f = list(dir, new RegExp(`_site_${kind}\\.mp4$`, 'i'))[0];
      if (f) {
        copyFileSync(path.join(dir, f), path.join(out, `site-${kind}.mp4`));
        console.log('  ✓', path.relative(ROOT, path.join(out, `site-${kind}.mp4`)));
      } else console.warn(`  ! aucune vidéo <slug>_site_${kind}.mp4 dans video/`);
      const poster = list(dir, new RegExp(`_site_${kind}_poster\\.(jpe?g|png|webp)$`, 'i'))[0];
      if (poster) {
        await toWebp(path.join(dir, poster), path.join(out, `site-${kind}-affiche.webp`), {
          resize: { width: kind === 'desktop' ? 1440 : 600, withoutEnlargement: true },
          quality: 80,
        });
      } else console.warn(`  ! aucune affiche <slug>_site_${kind}_poster.jpg dans video/`);
    }
    return;
  }
  const copies = [
    [/_hero_1080p\.mp4$/i, 'hero-desktop.mp4'],
    [/_hero_720p\.mp4$/i, 'hero-mobile.mp4'],
  ];
  for (const [re, name] of copies) {
    const f = list(dir, re)[0];
    if (!f) {
      console.warn(`  ! vidéo ${name} : aucun fichier ${re.source} dans video/`);
      continue;
    }
    copyFileSync(path.join(dir, f), path.join(out, name));
    console.log('  ✓', path.relative(ROOT, path.join(out, name)));
  }
  const poster = list(dir, /_hero_poster\.(jpe?g|png|webp)$/i)[0];
  if (poster) await toWebp(path.join(dir, poster), path.join(out, 'hero-affiche.webp'), { resize: { width: 1440 }, quality: 80 });
  else console.warn('  ! aucune affiche <slug>_hero_poster.jpg dans video/');
}

// Logo SVG du carrousel (champ « carrousel.logoSvg » de la fiche) : copie nettoyée, intégrée en
// ligne par /portfolio/ à la place du nom. Prologue XML, width/height, role et aria-label retirés
// (le titre de la diapositive porte déjà le nom) ; un SVG avec script, gestionnaire d'événement,
// lien externe ou <foreignObject> est refusé.
function logoCarrousel(src, slug) {
  const dir = path.join(ROOT, 'src', 'content', 'portfolio', slug);
  const out = path.join(dir, 'logo-carrousel.svg');
  const md = path.join(dir, 'index.md');
  const source = existsSync(md) ? readFileSync(md, 'utf8').match(/^[ \t]+logoSvg:\s*['"]?([^'"\s]+\.svg)/m)?.[1] : undefined;
  if (!source) {
    rmSync(out, { force: true });
    return;
  }
  const file = path.join(src, 'logo', source);
  if (!existsSync(file)) throw new Error(`carrousel.logoSvg : logo/${source} introuvable`);
  let svg = readFileSync(file, 'utf8');
  if (/<script|\son[a-z]+\s*=|<foreignObject|(?:xlink:)?href\s*=\s*["'](?!#)/i.test(svg)) throw new Error(`carrousel.logoSvg : logo/${source} contient du script ou un lien externe`);
  svg = svg
    .replace(/<\?xml[^>]*\?>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<svg\b[^>]*>/, (tag) =>
      tag
        .replace(/\s(?:width|height|role|aria-label)="[^"]*"/g, '')
        .replace(/>$/, ' aria-hidden="true" focusable="false">'),
    )
    .trim();
  writeFileSync(out, `${svg}\n`);
  console.log('  ✓', path.relative(ROOT, out));
}

function profil(src, slug) {
  const f = list(path.join(src, 'reseaux'), /_profil\.txt$/i)[0];
  if (!f) return;
  const out = path.join(ROOT, 'src', 'content', 'portfolio', slug);
  mkdirSync(out, { recursive: true });
  copyFileSync(path.join(src, 'reseaux', f), path.join(out, 'profil.txt'));
  console.log('  ✓', path.relative(ROOT, path.join(out, 'profil.txt')));
}

async function run(slug) {
  const src = path.join(SOURCES, slug);
  if (!existsSync(src)) throw new Error(`portfolio-sources/${slug}/ introuvable`);
  console.log(`\n${slug}`);
  // Dossier vidé d'abord : il ne contient que ce que les sources produisent
  const out = path.join(ROOT, 'public', 'images', 'portfolio', slug);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  await captures(src, out);
  await reseaux(src, out);
  await logos(src, out, slug);
  await policeLogo(src, out, slug);
  fonts(src, slug);
  await video(src, slug);
  profil(src, slug);
  logoCarrousel(src, slug);
}

const slugs = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(SOURCES, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();

for (const slug of slugs) await run(slug);
