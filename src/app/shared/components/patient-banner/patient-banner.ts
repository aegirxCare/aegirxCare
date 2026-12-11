import { Component, computed, inject } from '@angular/core';
import { UiStateService } from '../../../core/services/ui-state.service';
import { SideDrawer } from '../side-drawer/side-drawer';

@Component({
  selector: 'app-patient-banner',
  imports: [SideDrawer],
  template: `
    @let pt = state.activePatient();

    <section
      aria-label="Bandeau d’identité patient"
      class="sticky top-12 z-20 bg-base-100 border-b border-base-300 px-4 md:px-6 py-2.5"
    >
      <div class="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div class="flex items-center gap-3 min-w-0">
          <div class="avatar avatar-placeholder shrink-0" aria-hidden="true">
            <div class="w-9 rounded-full bg-base-100 text-base-content border border-base-300 text-xs font-semibold">
              <span>{{ patientInitials() }}</span>
            </div>
          </div>

          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h1 class="text-[15px] font-bold tracking-tight text-base-content">
                {{ state.formatPatientName(pt) }}
              </h1>
              <span class="badge badge-sm rounded bg-base-100 border border-base-300 font-mono text-base-content/80">
                IPP {{ pt.ipp }}
              </span>
              <span class="badge badge-sm badge-outline border-base-300 rounded-full text-base-content/75">
                {{ pt.insStatus === 'qualified' ? 'INS qualifié' : 'Identité non vérifiée' }}
              </span>
              @if (pt.hasWardHomonym) {
                <span class="badge badge-sm badge-outline border-base-300 rounded-full text-base-content/75">
                  Homonyme dans le service
                </span>
              }
            </div>

            <div class="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs mt-0.5 text-base-content/60">
              <span class="font-mono">{{ pt.dob }} ({{ pt.ageLabel }}) · {{ pt.sex }}</span>
              <span>·</span>
              <span>{{ pt.unit }}, {{ pt.room }}</span>
              <span>·</span>
              <span class="font-mono">{{ pt.weightKg }}&nbsp;kg</span>
              <span>·</span>
              <span class="font-mono font-semibold text-base-content/80">
                DFG {{ pt.egfrMlMin }}&nbsp;mL/min
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          class="cursor-pointer transition-opacity hover:opacity-80 p-0 border-0 bg-transparent"
          (click)="state.allergyDrawerOpen.set(true)"
        >
          @if (pt.allergies.length > 0) {
            <span class="badge badge-sm badge-outline border-base-300 rounded-full gap-1.5 py-2.5 px-3 font-medium text-base-content">
              Allergies : {{ allergyValueLabel() }}
            </span>
          } @else if (pt.allergiesStatus === 'unassessed') {
            <span class="badge badge-sm badge-outline border-base-300 rounded-full gap-1.5 py-2.5 px-3 font-medium text-base-content/80">
              Allergies non évaluées
            </span>
          } @else {
            <span class="badge badge-sm badge-outline border-base-300 rounded-full gap-1.5 py-2.5 px-3 font-medium text-base-content/75">
              Aucune allergie connue
            </span>
          }
        </button>
      </div>
    </section>

    <app-side-drawer
      [open]="state.allergyDrawerOpen()"
      title="Allergies &amp; Contre-indications"
      [subtitle]="state.formatPatientName(pt) + ' · IPP ' + pt.ipp"
      (closed)="state.allergyDrawerOpen.set(false)"
    >
      @if (pt.allergies.length > 0) {
        <div class="divide-y divide-base-300">
          @for (alg of pt.allergies; track alg.id) {
            <div class="py-3.5 first:pt-0 space-y-1.5 text-xs">
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold text-sm text-base-content">{{ alg.substance }}</span>
                <span class="badge badge-sm badge-outline border-base-300 rounded-full text-base-content/75">
                  {{ severityLabel(alg.severity) }}
                </span>
              </div>
              <p class="text-base-content">{{ alg.reaction }}</p>
              @if (alg.blockedClasses) {
                <p class="text-base-content/60">Bloque : {{ alg.blockedClasses }}</p>
              }
              <p class="pt-1 font-mono text-[11px] text-base-content/60">
                Vérifié le {{ alg.verifiedDate }} · {{ alg.verifiedBy }}
              </p>
            </div>
          }
        </div>
      } @else {
        <div class="alert bg-base-100 border border-base-300 rounded text-xs block space-y-1">
          <div class="font-semibold text-base-content">Aucune allergie médicamenteuse connue (NKDA)</div>
          <p class="text-base-content/75">Vérifié le {{ pt.weightDate }}.</p>
        </div>
      }
    </app-side-drawer>
  `,
})
export class PatientBanner {
  protected readonly state = inject(UiStateService);

  protected readonly patientInitials = computed(() => {
    const pt = this.state.activePatient();
    const last = (pt.usedName ?? pt.birthName).charAt(0).toUpperCase();
    const first = pt.firstName.charAt(0).toUpperCase();
    return `${first}${last}`;
  });

  protected readonly allergyValueLabel = computed(() => {
    const pt = this.state.activePatient();
    return pt.allergies
      .map((a) => `${a.substance.split(' ')[0]}${a.severity === 'severe' ? ' (Sévère)' : ''}`)
      .join(', ');
  });

  protected severityLabel(severity: 'severe' | 'moderate' | 'intolerance'): string {
    switch (severity) {
      case 'severe':
        return 'Sévère';
      case 'moderate':
        return 'Modérée';
      default:
        return 'Intolérance';
    }
  }
}
