// Année du copyright (pied de page).

/**
 * Année en cours à Montréal, calculée au moment du build (aucun script dans le navigateur).
 * Le site est reconstruit chaque 1er janvier : voir schedule dans .github/workflows/deploy.yml.
 */
export const ANNEE = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric' }).format(new Date());
