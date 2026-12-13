export type ModuleKey =
  | 'pui'
  | 'logistique'
  | 'gmao'
  | 'qualite'
  | 'rh'
  | 'finance'
  | 'achats';

/**
 * Active ou désactive chaque microservice côté frontend en un seul endroit.
 * Passer un module à `false` retire automatiquement ses routes (aucun bundle chargé),
 * ses entrées de sidebar, ses cartes sur l'accueil et ses raccourcis dans la palette ⌘K.
 */
export const ENABLED_MODULES: Record<ModuleKey, boolean> = {
  pui: true,
  logistique: true,
  gmao: true,
  qualite: true,
  rh: true,
  finance: true,
  achats: true,
};

export function isModuleEnabled(module: ModuleKey): boolean {
  return ENABLED_MODULES[module];
}
