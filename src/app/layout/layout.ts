import { Component, computed, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
import { UiStateService } from '../core/services/ui-state.service';
import { DensityMode } from '../core/models/clinical.models';
import { PatientBanner } from '../shared/components/patient-banner/patient-banner';
import { CommandPalette } from '../shared/components/command-palette/command-palette';
import { PrivacyLock } from '../shared/components/privacy-lock/privacy-lock';
import { ToastContainer } from '../shared/components/toast-container/toast-container';

@Component({
  selector: 'app-layout',
  imports: [
    RouterLink,
    RouterLinkActive,
    PatientBanner,
    CommandPalette,
    PrivacyLock,
    ToastContainer,
  ],
  styleUrl: './layout.css',
  templateUrl: './layout.html',
  host: {
    '(window:keydown)': 'onGlobalKeydown($event)',
  },
})
export class Layout {
  protected readonly state = inject(UiStateService);
  private readonly router = inject(Router);

  protected readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url || '/dpi'),
    ),
    { initialValue: '/dpi' },
  );

  protected readonly showPatientBanner = computed(() => {
    const url = this.currentUrl();
    return url.startsWith('/dpi') || url.startsWith('/mar') || url === '/';
  });

  protected readonly densityOptions: { id: DensityMode; label: string }[] = [
    { id: 'compact', label: 'S' },
    { id: 'standard', label: 'M' },
    { id: 'touch', label: 'L' },
  ];

  protected onMobileNav(event: Event): void {
    const target = (event.target as HTMLSelectElement).value;
    this.router.navigateByUrl(target);
  }

  protected onGlobalKeydown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.state.commandPaletteOpen.update((v) => !v);
    } else if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'l') {
      event.preventDefault();
      this.state.lockWorkstation();
    } else if (event.key === 'Escape') {
      this.state.commandPaletteOpen.set(false);
      this.state.allergyDrawerOpen.set(false);
    }
  }
}
