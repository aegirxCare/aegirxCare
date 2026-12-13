import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { isModuleEnabled } from '../../../core/config/enabled-modules.config';
import { UiStateService } from '../../../core/services/ui-state.service';

interface CommandItem {
  label: string;
  category: string;
  action: () => void;
}

@Component({
  selector: 'app-command-palette',
  template: `
    @if (state.commandPaletteOpen()) {
      <div
        class="modal modal-open items-start pt-16"
        role="dialog"
        aria-modal="true"
        aria-label="Recherche globale"
        (click)="close()"
      >
        <div
          class="modal-box max-w-xl p-0 overflow-hidden bg-base-100 border border-base-300 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="px-3.5 py-2.5 bg-base-200 border-b border-base-300 flex items-center gap-2.5">
            <svg
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
              class="text-base-content/50 shrink-0"
              aria-hidden="true"
            >
              <circle cx="7" cy="7" r="4.8" />
              <path d="M10.8 10.8L14 14" stroke-linecap="round" />
            </svg>
            <input
              type="text"
              class="w-full bg-transparent outline-none text-sm text-base-content placeholder:text-base-content/50"
              placeholder="Rechercher un patient (IPP), un module ou une action…"
              [value]="query()"
              (input)="onSearch($event)"
              autofocus
            />
            <button type="button" class="kbd kbd-xs font-mono cursor-pointer" (click)="close()">
              Échap
            </button>
          </div>

          <ul class="menu menu-sm w-full p-1.5 max-h-80 overflow-y-auto gap-0.5">
            @for (item of filteredItems(); track item.label) {
              <li>
                <button
                  type="button"
                  class="flex items-center justify-between gap-3 py-2 text-[13px] rounded"
                  (click)="run(item)"
                >
                  <span class="font-medium truncate">{{ item.label }}</span>
                  <span class="badge badge-sm badge-ghost shrink-0">{{ item.category }}</span>
                </button>
              </li>
            } @empty {
              <li class="p-6 text-center text-xs text-base-content/60 pointer-events-none">
                Aucun patient, module ou commande correspondant.
              </li>
            }
          </ul>

          <div class="px-3.5 py-2 bg-base-200 border-t border-base-300 flex items-center justify-between text-[11px] text-base-content/60">
            <span>CHU Saint-Léon · Navigation globale</span>
            <span class="flex items-center gap-1.5">
              <kbd class="kbd kbd-xs font-mono">/</kbd>
              <span>ou</span>
              <kbd class="kbd kbd-xs font-mono">⌘K</kbd>
            </span>
          </div>
        </div>
      </div>
    }
  `,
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
