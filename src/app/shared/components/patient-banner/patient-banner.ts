import { Component, computed, inject } from '@angular/core';
import { UiStateService } from '../../../core/services/ui-state.service';
import { SideDrawer } from '../side-drawer/side-drawer';

@Component({
  selector: 'app-patient-banner',
  imports: [SideDrawer],
  template: `
    @let pt = state.activePatient();

    <!-- Single-Layer Quiet Sticky Patient Identity Banner -->
    <section
      aria-label="Patient Identity Banner"
      class="sticky top-[48px] z-20 ac-glass border-b px-6 py-3"
      style="border-color: var(--ac-border-subtle);"
    >
      <div class="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <!-- Left: Unambiguous Patient Identity -->
        <div class="min-w-0">
          <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h1 class="text-[15px] font-semibold tracking-tight" style="color: var(--ac-text-primary);">
              {{ state.formatPatientName(pt) }}
            </h1>
            <span class="text-xs ac-mono" style="color: var(--ac-text-muted);">
              {{ pt.dob }} ({{ pt.ageLabel }}) · {{ pt.sex }} · IPP {{ pt.ipp }}
            </span>
          </div>

          <div
            class="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs mt-0.5"
            style="color: var(--ac-text-muted);"
          >
            <span>{{ pt.unit }}, {{ pt.room }}</span>
            <span>·</span>
            <span class="ac-mono">{{ pt.weightKg }}&nbsp;kg</span>
            <span>·</span>
            <span
              class="ac-mono"
              [style.color]="pt.egfrMlMin < 60 ? 'var(--ac-semantic-warning)' : 'var(--ac-text-muted)'"
            >
              eGFR {{ pt.egfrMlMin }}&nbsp;mL/min
            </span>
            <span>·</span>
            <span
              [style.color]="
                pt.insStatus === 'qualified'
                  ? 'var(--ac-semantic-success)'
                  : 'var(--ac-semantic-warning)'
              "
            >
              {{ pt.insStatus === 'qualified' ? 'INS verified' : 'Identity unverified' }}
            </span>
            @if (pt.hasWardHomonym) {
              <span>·</span>
              <span style="color: var(--ac-semantic-warning); font-weight: 500;">
                Homonym in ward
              </span>
            }
          </div>
        </div>

        <!-- Right: Quiet High-Contrast Allergy Pill (Always Visible) -->
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium cursor-pointer transition-colors"
          [style.background-color]="allergyPillStyle().bg"
          [style.color]="allergyPillStyle().fg"
          [style.border]="'1px solid ' + allergyPillStyle().border"
          (click)="state.allergyDrawerOpen.set(true)"
        >
          <span
            class="w-1.5 h-1.5 rounded-full shrink-0"
            [style.background-color]="allergyPillStyle().fg"
            aria-hidden="true"
          ></span>
          <span>{{ allergySummaryLabel() }}</span>
        </button>
      </div>
    </section>

    <!-- Allergy Inspector Drawer -->
    <app-side-drawer
      [open]="state.allergyDrawerOpen()"
      title="Allergies &amp; Contraindications"
      [subtitle]="state.formatPatientName(pt) + ' · IPP ' + pt.ipp"
      (closed)="state.allergyDrawerOpen.set(false)"
    >
      @if (pt.allergies.length > 0) {
        <div class="divide-y" style="border-color: var(--ac-border-hairline);">
          @for (alg of pt.allergies; track alg.id) {
            <div class="py-3.5 first:pt-0 space-y-1 text-xs">
              <div class="flex items-center justify-between gap-2">
                <span
                  class="font-semibold text-sm"
                  [style.color]="
                    alg.severity === 'severe'
                      ? 'var(--ac-semantic-allergy)'
                      : 'var(--ac-semantic-warning)'
                  "
                >
                  {{ alg.substance }}
                </span>
                <span class="uppercase tracking-wider text-[11px] font-medium" style="color: var(--ac-text-muted);">
                  {{ alg.severity }}
                </span>
              </div>
              <p style="color: var(--ac-text-primary);">{{ alg.reaction }}</p>
              @if (alg.blockedClasses) {
                <p style="color: var(--ac-text-muted);">Blocks: {{ alg.blockedClasses }}</p>
              }
              <p class="pt-1" style="color: var(--ac-text-muted);">
                Verified {{ alg.verifiedDate }} · {{ alg.verifiedBy }}
              </p>
            </div>
          }
        </div>
      } @else {
        <div class="text-xs space-y-1">
          <div class="font-medium" style="color: var(--ac-semantic-success);">
            No known drug allergies (NKDA)
          </div>
          <p style="color: var(--ac-text-muted);">Verified on {{ pt.weightDate }}.</p>
        </div>
      }
    </app-side-drawer>
  `,
})
export class PatientBanner {
  protected readonly state = inject(UiStateService);

  protected readonly allergySummaryLabel = computed(() => {
    const pt = this.state.activePatient();
    if (pt.allergiesStatus === 'unassessed') {
      return 'Allergies not assessed';
    }
    if (pt.allergies.length === 0) {
      return 'No known allergies';
    }
    const top = pt.allergies
      .map((a) => `${a.substance.split(' ')[0]}${a.severity === 'severe' ? ' (Severe)' : ''}`)
      .join(', ');
    return `Allergies: ${top}`;
  });

  protected readonly allergyPillStyle = computed(() => {
    const pt = this.state.activePatient();
    if (pt.allergies.length > 0) {
      return {
        bg: 'var(--ac-semantic-allergy-soft)',
        fg: 'var(--ac-semantic-allergy)',
        border: 'var(--ac-semantic-allergy-border)',
      };
    }
    if (pt.allergiesStatus === 'unassessed') {
      return {
        bg: 'var(--ac-semantic-warning-soft)',
        fg: 'var(--ac-semantic-warning)',
        border: 'var(--ac-semantic-warning-border)',
      };
    }
    return {
      bg: 'var(--ac-bg-surface)',
      fg: 'var(--ac-text-secondary)',
      border: 'var(--ac-border-subtle)',
    };
  });
}
