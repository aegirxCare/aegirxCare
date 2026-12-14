import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { isModuleEnabled, ModuleKey } from '../../core/config/enabled-modules.config';
import { UiStateService } from '../../core/services/ui-state.service';

interface ModuleCard {
  moduleKey: ModuleKey;
  title: string;
  description: string;
  route: string;
  section: 'Clinique' | 'Opérations';
  meta?: string;
}

@Component({
  selector: 'app-accueil',
  imports: [RouterLink],
  styleUrl: './accueil.component.scss',
  templateUrl: './accueil.component.html',
})
export class Accueil {
  protected readonly state = inject(UiStateService);

  protected readonly todayLabel = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  protected readonly clinicalModules = computed<ModuleCard[]>(() =>
    (
      [
        {
          moduleKey: 'pui' as const,
          title: 'Pharmacie · PUI',
          description: 'Validation pharmaceutique, dispensation et suivi des stocks et lots.',
          route: '/pui',
          section: 'Clinique' as const,
          meta: `${this.state.pendingPuiCount()} en attente`,
        },
      ] satisfies ModuleCard[]
    ).filter((m) => isModuleEnabled(m.moduleKey)),
  );

  protected readonly operationModules = computed<ModuleCard[]>(() =>
    (
      [
        {
          moduleKey: 'gmao' as const,
          title: 'Maintenance · GMAO',
          description: 'Parc biomédical, maintenances préventives et déclaration de pannes.',
          route: '/gmao',
          section: 'Opérations' as const,
          meta: `${this.state.gmaoFaultCount()} à suivre`,
        },
        {
          moduleKey: 'qualite' as const,
          title: 'Qualité & Audit',
          description: 'Traçabilité HDS/RGPD, journal d’audit immuable et gouvernance.',
          route: '/qualite',
          section: 'Opérations' as const,
          meta: `${this.state.auditLogs().length} événements`,
        },
        {
          moduleKey: 'logistique' as const,
          title: 'Logistique',
          description: 'Flux internes, approvisionnements et distribution aux unités.',
          route: '/logistique',
          section: 'Opérations' as const,
        },
        {
          moduleKey: 'rh' as const,
          title: 'Ressources humaines',
          description: 'Plannings d’équipes, gardes et gestion des effectifs.',
          route: '/rh',
          section: 'Opérations' as const,
        },
        {
          moduleKey: 'finance' as const,
          title: 'Finances',
          description: 'Facturation des séjours, suivi budgétaire et comptabilité hospitalière.',
          route: '/finance',
          section: 'Opérations' as const,
        },
        {
          moduleKey: 'achats' as const,
          title: 'Achats',
          description: 'Commandes fournisseurs, marchés publics et réapprovisionnements.',
          route: '/achats',
          section: 'Opérations' as const,
        },
      ] satisfies ModuleCard[]
    ).filter((m) => isModuleEnabled(m.moduleKey)),
  );
}
