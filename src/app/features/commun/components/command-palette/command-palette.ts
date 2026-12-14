import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { isModuleEnabled } from '../../../../core/config/enabled-modules.config';
import { UiStateService } from '../../../../core/services/ui-state.service';

interface CommandItem {
  label: string;
  category: string;
  action: () => void;
}

@Component({
  selector: 'app-command-palette',
  templateUrl: './command-palette.html',
  styleUrl: './command-palette.scss',
})
export class CommandPalette {
  protected readonly state = inject(UiStateService);
  private readonly router = inject(Router);
  protected readonly query = signal<string>('');

  private readonly allItems = computed<CommandItem[]>(() => [
    {
      label: 'Accueil — Tableau de bord',
      category: 'Général',
      action: () => this.router.navigateByUrl('/accueil'),
    },
    ...(isModuleEnabled('pui')
      ? [
          {
            label: 'PUI · File de validation pharmaceutique',
            category: 'Pharmacie',
            action: () => this.router.navigateByUrl('/pui/validation'),
          },
          {
            label: 'PUI · Stocks & Lots',
            category: 'Pharmacie',
            action: () => this.router.navigateByUrl('/pui/stocks'),
          },
          {
            label: 'PUI · Entrées (Réceptions)',
            category: 'Pharmacie',
            action: () => this.router.navigateByUrl('/pui/entrees'),
          },
          {
            label: 'PUI · Sorties (Dispensations)',
            category: 'Pharmacie',
            action: () => this.router.navigateByUrl('/pui/sorties'),
          },
          {
            label: 'PUI · Ruptures & Péremptions',
            category: 'Pharmacie',
            action: () => this.router.navigateByUrl('/pui/ruptures'),
          },
          {
            label: 'PUI · Stupéfiants & LASA',
            category: 'Pharmacie',
            action: () => this.router.navigateByUrl('/pui/risques'),
          },
        ]
      : []),
    ...(isModuleEnabled('logistique')
      ? [
          {
            label: 'Logistique hospitalière',
            category: 'Opérations',
            action: () => this.router.navigateByUrl('/logistique'),
          },
        ]
      : []),
    ...(isModuleEnabled('gmao')
      ? [
          {
            label: 'Maintenance biomédicale & Équipements (GMAO)',
            category: 'Opérations',
            action: () => this.router.navigateByUrl('/gmao'),
          },
        ]
      : []),
    ...(isModuleEnabled('qualite')
      ? [
          {
            label: 'Journal d’audit immuable HDS / RGPD (Qualité)',
            category: 'Opérations',
            action: () => this.router.navigateByUrl('/qualite'),
          },
        ]
      : []),
    ...(isModuleEnabled('rh')
      ? [
          {
            label: 'Ressources humaines (RH)',
            category: 'Opérations',
            action: () => this.router.navigateByUrl('/rh'),
          },
        ]
      : []),
    ...(isModuleEnabled('finance')
      ? [
          {
            label: 'Finances & Facturation',
            category: 'Opérations',
            action: () => this.router.navigateByUrl('/finance'),
          },
        ]
      : []),
    ...(isModuleEnabled('achats')
      ? [
          {
            label: 'Achats & Commandes fournisseurs',
            category: 'Opérations',
            action: () => this.router.navigateByUrl('/achats'),
          },
        ]
      : []),
    {
      label: 'Basculer entre mode clair et mode sombre de garde',
      category: 'Ergonomie',
      action: () => this.state.toggleTheme(),
    },
    {
      label: 'Verrouillage instantané de confidentialité HDS',
      category: 'Sécurité',
      action: () => this.state.lockWorkstation(),
    },
  ]);

  protected readonly filteredItems = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.allItems();
    return this.allItems().filter(
      (i) => i.label.toLowerCase().includes(q) || i.category.toLowerCase().includes(q),
    );
  });

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected run(item: CommandItem): void {
    item.action();
    this.close();
  }

  protected close(): void {
    this.query.set('');
    this.state.commandPaletteOpen.set(false);
  }
}
