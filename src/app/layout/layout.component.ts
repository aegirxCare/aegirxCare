import { Component, computed, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
import { isModuleEnabled } from '../core/config/enabled-modules.config';
import { UiStateService } from '../core/services/ui-state.service';
import { PatientBanner } from '../features/commun/components/patient-banner/patient-banner';
import { CommandPalette } from '../features/commun/components/command-palette/command-palette';
import { PrivacyLock } from '../features/commun/components/privacy-lock/privacy-lock';
import { ToastContainer } from '../features/commun/components/toast-container/toast-container';
import { Header } from './header/header.component';
import { Sidebar } from './sidebar/sidebar.component';

@Component({
  selector: 'app-layout',
  imports: [PatientBanner, CommandPalette, PrivacyLock, ToastContainer, Header, Sidebar],
  styleUrl: './layout.component.scss',
  templateUrl: './layout.component.html',
  host: {
    '(window:keydown)': 'onGlobalKeydown($event)',
  },
})
export class Layout {
  protected readonly state = inject(UiStateService);
  protected readonly isModuleEnabled = isModuleEnabled;
  private readonly router = inject(Router);

  protected readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url || '/accueil'),
    ),
    { initialValue: '/accueil' },
  );

  protected readonly showPatientBanner = computed(() => false);

  protected readonly breadcrumb = computed(() => {
    const url = this.currentUrl();
    if (url.startsWith('/accueil') || url === '/') {
      return { section: 'Général', page: 'Accueil' };
    }
    if (url.startsWith('/pui/stocks/nouveau')) {
      return { section: 'PUI · Stocks & Lots', page: 'Nouveau produit' };
    }
    if (url.startsWith('/pui/stocks/')) {
      return { section: 'PUI · Stocks & Lots', page: 'Fiche produit' };
    }
    if (url.startsWith('/pui/stocks')) {
      return { section: 'Pharmacie · PUI', page: 'Stocks & Lots' };
    }
    if (url.startsWith('/pui/entrees/nouveau')) {
      return { section: 'PUI · Entrées', page: 'Nouvelle entrée' };
    }
    if (url.startsWith('/pui/entrees/')) {
      return { section: 'PUI · Entrées', page: 'Bon d’entrée' };
    }
    if (url.startsWith('/pui/entrees')) {
      return { section: 'Pharmacie · PUI', page: 'Entrées' };
    }
    if (url.startsWith('/pui/sorties/nouveau')) {
      return { section: 'PUI · Sorties', page: 'Nouvelle sortie' };
    }
    if (url.startsWith('/pui/sorties/')) {
      return { section: 'PUI · Sorties', page: 'Bon de sortie' };
    }
    if (url.startsWith('/pui/sorties')) {
      return { section: 'Pharmacie · PUI', page: 'Sorties' };
    }
    if (url.startsWith('/pui/validation/nouveau')) {
      return { section: 'PUI · Validation', page: 'Nouvelle demande' };
    }
    if (url.startsWith('/pui/validation/')) {
      return { section: 'PUI · Validation', page: 'Analyse pharmaceutique' };
    }
    if (url.startsWith('/pui/ruptures')) {
      return { section: 'Pharmacie · PUI', page: 'Ruptures & Péremptions' };
    }
    if (url.startsWith('/pui/risques')) {
      return { section: 'Pharmacie · PUI', page: 'Stupéfiants & LASA' };
    }
    if (url.startsWith('/pui')) {
      return { section: 'Pharmacie · PUI', page: 'File de validation' };
    }
    if (url.startsWith('/logistique')) {
      return { section: 'Opérations', page: 'Logistique' };
    }
    if (url.startsWith('/gmao')) {
      return { section: 'Opérations', page: 'Maintenance · GMAO' };
    }
    if (url.startsWith('/qualite')) {
      return { section: 'Opérations', page: 'Qualité & Audit' };
    }
    if (url.startsWith('/rh')) {
      return { section: 'Opérations', page: 'Ressources humaines' };
    }
    if (url.startsWith('/finance')) {
      return { section: 'Opérations', page: 'Finances' };
    }
    if (url.startsWith('/achats')) {
      return { section: 'Opérations', page: 'Achats' };
    }
    return { section: 'Général', page: 'Accueil' };
  });

  protected onMobileNav(event: Event): void {
    const target = (event.target as HTMLSelectElement).value;
    this.router.navigateByUrl(target);
  }

  protected onGlobalKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    const isTyping =
      target?.tagName === 'INPUT' ||
      target?.tagName === 'TEXTAREA' ||
      target?.tagName === 'SELECT' ||
      target?.isContentEditable;

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.state.commandPaletteOpen.update((v) => !v);
    } else if (!isTyping && event.key === '/' && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      this.state.commandPaletteOpen.set(true);
    } else if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'l') {
      event.preventDefault();
      this.state.lockWorkstation();
    } else if (event.key === 'Escape') {
      this.state.commandPaletteOpen.set(false);
      this.state.allergyDrawerOpen.set(false);
    }
  }
}
