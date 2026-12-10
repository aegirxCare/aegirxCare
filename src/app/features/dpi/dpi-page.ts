import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiStateService } from '../../core/services/ui-state.service';
import { PrescriptionOrder } from '../../core/models/clinical.models';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';
import { CdsAlertBanner } from '../../shared/components/cds-alert-banner/cds-alert-banner';
import { SideDrawer } from '../../shared/components/side-drawer/side-drawer';
import { ConfirmModal } from '../../shared/components/confirm-modal/confirm-modal';

@Component({
  selector: 'app-dpi-page',
  imports: [RouterLink, StatusBadge, CdsAlertBanner, SideDrawer, ConfirmModal],
  template: `
    @let pt = state.activePatient();

    <div class="space-y-6">
      <!-- Clean Header -->
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-xl font-semibold tracking-tight">Prescriptions</h2>
          <p class="text-xs mt-1" style="color: var(--ac-text-muted);">
            {{ pt.unit }} · {{ pt.room }} · Draft autosaved <span class="ac-mono">20:18</span>
          </p>
        </div>

        <div class="flex items-center gap-2">
          <button type="button" class="ac-btn ac-btn-primary" (click)="openNewPrescription()">
            New prescription
          </button>
        </div>
      </div>

      <!-- Minimal Hairline Tabs -->
      <div
        class="flex items-center justify-between border-b"
        style="border-color: var(--ac-border-subtle);"
      >
        <div class="flex items-center overflow-x-auto" role="tablist">
          <button
            type="button"
            class="ac-tab"
            [class.ac-tab-active]="activeTab() === 'orders'"
            role="tab"
            [attr.aria-selected]="activeTab() === 'orders'"
            (click)="activeTab.set('orders')"
          >
            Active orders
            <span class="ac-mono text-xs" style="color: var(--ac-text-muted);">
              {{ filteredOrders().length }}
            </span>
          </button>

          <button
            type="button"
            class="ac-tab"
            [class.ac-tab-active]="activeTab() === 'vitals'"
            role="tab"
            [attr.aria-selected]="activeTab() === 'vitals'"
            (click)="activeTab.set('vitals')"
          >
            Vitals &amp; Labs
          </button>

          <a routerLink="/mar" class="ac-tab no-underline" role="tab">
            MAR timeline
            @if (state.overdueMarCount() > 0) {
              <span class="ac-mono text-xs" style="color: var(--ac-semantic-error);">
                {{ state.overdueMarCount() }}
              </span>
            }
          </a>
        </div>

        @if (activeTab() === 'orders') {
          <input
            type="search"
            class="ac-input w-44 text-xs mb-1.5 hidden sm:block"
            placeholder="Filter orders…"
            aria-label="Filter active prescriptions"
            [value]="filterQuery()"
            (input)="onFilterInput($event)"
          />
        }
      </div>

      <!-- TAB 1: ACTIVE PRESCRIPTIONS -->
      @if (activeTab() === 'orders') {
        <!-- Quiet Tier 2 Clinical Alert -->
        @if (showTier2Alert() && pt.egfrMlMin < 60) {
          <app-cds-alert-banner
            [tier]="2"
            title="Renal adjustment recommended (Vancomycin 1 g IV)"
            [description]="
              'eGFR is ' +
              pt.egfrMlMin +
              ' mL/min (' +
              pt.egfrDate +
              '). PUI suggests extending interval to every 24h.'
            "
            secondaryLabel="Acknowledge"
            primaryLabel="Adjust dose"
            (secondaryAction)="acknowledgeTier2()"
            (primaryAction)="openNewPrescription()"
          />
        }

        <!-- Full-Width Hairline Table -->
        <div class="ac-surface overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr
                  class="text-[11px] font-medium uppercase tracking-wider border-b"
                  style="
                    border-color: var(--ac-border-hairline);
                    color: var(--ac-text-muted);
                  "
                >
                  <th scope="col" class="px-5 py-3">Medication</th>
                  <th scope="col" class="px-5 py-3 text-right">Dose</th>
                  <th scope="col" class="px-5 py-3">Route &amp; Schedule</th>
                  <th scope="col" class="px-5 py-3 text-right">PUI Status</th>
                </tr>
              </thead>
              <tbody>
                @for (order of filteredOrders(); track order.id) {
                  <tr
                    class="ac-row cursor-pointer"
                    [class.ac-row-selected]="selectedOrder()?.id === order.id"
                    (click)="inspectOrder(order)"
                  >
                    <td class="px-5 py-3.5">
                      <div class="font-medium text-sm">{{ order.tallManLabel }}</div>
                      <div class="text-xs mt-0.5 flex flex-wrap items-center gap-x-2" style="color: var(--ac-text-muted);">
                        <span>{{ order.indication }}</span>
                        @if (order.isHighAlert || order.isLasa) {
                          <span>·</span>
                          <span style="color: var(--ac-semantic-allergy); font-weight: 500;">
                            {{ order.isLasa ? 'LASA · High-Alert' : 'High-Alert' }}
                          </span>
                        }
                        @if (order.hasRenalWarning) {
                          <span>·</span>
                          <span style="color: var(--ac-semantic-warning); font-weight: 500;">
                            Renal check
                          </span>
                        }
                      </div>
                    </td>

                    <td class="px-5 py-3.5 text-right ac-mono font-medium whitespace-nowrap">
                      {{ order.singleDose }}&nbsp;{{ order.unit }}
                    </td>

                    <td class="px-5 py-3.5 text-xs">
                      <div style="color: var(--ac-text-primary);">{{ order.route }}</div>
                      <div class="ac-mono mt-0.5" style="color: var(--ac-text-muted);">
                        {{ order.schedule }}
                      </div>
                    </td>

                    <td class="px-5 py-3.5 text-right whitespace-nowrap">
                      @switch (order.puiStatus) {
                        @case ('validated') {
                          <app-status-badge tone="success">Validated</app-status-badge>
                        }
                        @case ('intervention') {
                          <app-status-badge tone="warning">Intervention</app-status-badge>
                        }
                        @default {
                          <app-status-badge tone="neutral">Pending</app-status-badge>
                        }
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="4" class="px-5 py-10 text-center text-xs" style="color: var(--ac-text-muted);">
                      No active prescriptions match the current filter.
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="flex items-center justify-between text-xs px-1" style="color: var(--ac-text-muted);">
          <span>Select any order to view FHIR traceability or discontinue.</span>
          <span>DCI / INN · Updated 10 Dec 2026</span>
        </div>
      }

      <!-- TAB 2: VITALS & LABS (Clean, uncrowded Apple Health Pro layout) -->
      @if (activeTab() === 'vitals') {
        <div class="ac-surface divide-y" style="border-color: var(--ac-border-hairline);">
          <div class="grid grid-cols-2 md:grid-cols-4 divide-x" style="border-color: var(--ac-border-hairline);">
            <div class="p-5">
              <div class="text-xs" style="color: var(--ac-text-muted);">Blood pressure</div>
              <div class="ac-mono text-2xl font-semibold tracking-tight mt-1.5">
                {{ pt.bloodPressure }}
              </div>
              <div class="text-xs mt-1" style="color: var(--ac-text-muted);">mmHg · 19:30</div>
            </div>

            <div class="p-5">
              <div class="text-xs" style="color: var(--ac-text-muted);">Heart rate</div>
              <div class="ac-mono text-2xl font-semibold tracking-tight mt-1.5">
                {{ pt.heartRateBpm }}
              </div>
              <div class="text-xs mt-1" style="color: var(--ac-text-muted);">bpm · Sinus</div>
            </div>

            <div class="p-5">
              <div class="text-xs" style="color: var(--ac-text-muted);">eGFR (CKD-EPI)</div>
              <div
                class="ac-mono text-2xl font-semibold tracking-tight mt-1.5"
                [style.color]="
                  pt.egfrMlMin < 60 ? 'var(--ac-semantic-warning)' : 'var(--ac-text-primary)'
                "
              >
                {{ pt.egfrMlMin }}
              </div>
              <div class="text-xs mt-1" style="color: var(--ac-text-muted);">
                mL/min · {{ pt.egfrDate }}
              </div>
            </div>

            <div class="p-5">
              <div class="text-xs" style="color: var(--ac-text-muted);">Potassium (K⁺)</div>
              <div class="ac-mono text-2xl font-semibold tracking-tight mt-1.5">
                {{ pt.potassiumMmol }}
              </div>
              <div class="text-xs mt-1" style="color: var(--ac-text-muted);">mmol/L · Normal</div>
            </div>
          </div>

          <div class="px-5 py-3.5 text-xs flex items-center justify-between" style="color: var(--ac-text-muted);">
            <span>Weight: <strong class="ac-mono" style="color: var(--ac-text-primary);">{{ pt.weightKg }}&nbsp;kg</strong> ({{ pt.weightDate }})</span>
            <span>Attending: {{ pt.attendingPhysician }}</span>
          </div>
        </div>
      }
    </div>

    <!-- Contextual Order Inspector Side Drawer -->
    <app-side-drawer
      [open]="selectedOrder() !== null && !prescribeDrawerOpen()"
      [title]="selectedOrder()?.tallManLabel ?? 'Order detail'"
      [subtitle]="'FHIR #' + (selectedOrder()?.fhirId ?? '')"
      (closed)="selectedOrder.set(null)"
    >
      @if (selectedOrder(); as ord) {
        <div class="space-y-5 text-xs">
          <div>
            <div class="ac-mono text-lg font-semibold">
              {{ ord.singleDose }}&nbsp;{{ ord.unit }}
            </div>
            <div class="mt-1" style="color: var(--ac-text-secondary);">
              {{ ord.route }} · {{ ord.schedule }}
            </div>
          </div>

          <div class="divide-y border-t border-b" style="border-color: var(--ac-border-hairline);">
            <div class="flex justify-between py-2.5">
              <span style="color: var(--ac-text-muted);">Indication</span>
              <span class="font-medium">{{ ord.indication }}</span>
            </div>
            <div class="flex justify-between py-2.5">
              <span style="color: var(--ac-text-muted);">Daily calculation</span>
              <span class="ac-mono font-medium">{{ ord.dailySummary }}</span>
            </div>
            <div class="flex justify-between py-2.5">
              <span style="color: var(--ac-text-muted);">Prescriber</span>
              <span class="font-medium">{{ ord.prescriber }}</span>
            </div>
            <div class="flex justify-between py-2.5">
              <span style="color: var(--ac-text-muted);">Last administered</span>
              <span class="ac-mono">{{ ord.lastAdministered ?? 'Pending' }}</span>
            </div>
          </div>

          <div class="pt-2">
            <button
              type="button"
              class="ac-btn ac-btn-secondary w-full"
              style="color: var(--ac-semantic-error);"
              (click)="requestDiscontinue(ord)"
            >
              Discontinue order
            </button>
          </div>
        </div>
      }
    </app-side-drawer>

    <!-- Safe Prescription Entry Side Drawer -->
    <app-side-drawer
      [open]="prescribeDrawerOpen()"
      title="New prescription"
      [subtitle]="state.formatPatientName(pt) + ' · ' + pt.weightKg + ' kg · eGFR ' + pt.egfrMlMin"
      (closed)="closeNewPrescription()"
    >
      <div class="space-y-4 text-xs">
        <div>
          <label for="rx-drug" class="block font-medium mb-1.5" style="color: var(--ac-text-secondary);">
            Medication (DCI)
          </label>
          <select
            id="rx-drug"
            class="ac-input w-full"
            [value]="draftDrug()"
            (change)="onDrugChange($event)"
          >
            <option value="Paracetamol">Paracetamol — Oral tablet (In stock)</option>
            <option value="Amoxicillin">Amoxicillin — Oral capsule (Penicillin — triggers Tier 1)</option>
            <option value="Furosemide">Furosemide — IV injection (In stock)</option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label for="rx-dose" class="block font-medium mb-1.5" style="color: var(--ac-text-secondary);">
              Single dose
            </label>
            <input
              id="rx-dose"
              type="text"
              inputmode="decimal"
              class="ac-input w-full ac-mono"
              [value]="draftDose()"
              (input)="draftDose.set($any($event.target).value)"
            />
          </div>
          <div>
            <label for="rx-unit" class="block font-medium mb-1.5" style="color: var(--ac-text-secondary);">
              Unit
            </label>
            <select
              id="rx-unit"
              class="ac-input w-full ac-mono"
              [value]="draftUnit()"
              (change)="draftUnit.set($any($event.target).value)"
            >
              <option value="mg">mg</option>
              <option value="g">g</option>
            </select>
          </div>
        </div>

        <div>
          <label for="rx-freq" class="block font-medium mb-1.5" style="color: var(--ac-text-secondary);">
            Frequency
          </label>
          <select
            id="rx-freq"
            class="ac-input w-full"
            [value]="draftFreq()"
            (change)="draftFreq.set(+$any($event.target).value)"
          >
            <option [value]="2">Every 12 hours (2×/day)</option>
            <option [value]="3">Every 8 hours (3×/day)</option>
            <option [value]="4">Every 6 hours (4×/day)</option>
          </select>
        </div>

        <!-- Read-Back Summary -->
        <div
          class="p-3.5 rounded-lg border space-y-1"
          style="background-color: var(--ac-bg-subtle); border-color: var(--ac-border-subtle);"
        >
          <div class="text-[11px] uppercase tracking-wider font-medium" style="color: var(--ac-text-muted);">
            Read-back summary
          </div>
          <div class="ac-mono text-xs" style="color: var(--ac-text-primary);">
            {{ draftDrug().toUpperCase() }} {{ draftDose() || '0' }}&nbsp;{{ draftUnit() }} ·
            {{ dailyDoseReadback() }}
          </div>
        </div>

        <div class="flex items-center justify-between pt-3 border-t" style="border-color: var(--ac-border-hairline);">
          <span style="color: var(--ac-text-muted);">Autosaved</span>
          <button type="button" class="ac-btn ac-btn-primary" (click)="signDraftPrescription()">
            Sign &amp; send to PUI
          </button>
        </div>
      </div>
    </app-side-drawer>

    <!-- Tier 1 Critical Hard-Stop Modal (Blocking) -->
    <app-confirm-modal
      [open]="tier1ModalOpen()"
      title="Severe allergy contraindication"
      variant="hardstop"
      [blocking]="true"
    >
      <div
        class="p-3 rounded-lg border text-xs"
        style="
          background-color: var(--ac-semantic-allergy-soft);
          border-color: var(--ac-semantic-allergy-border);
          color: var(--ac-semantic-allergy);
        "
      >
        <strong>{{ tier1Drug() }}</strong> — {{ tier1Reason() }}
      </div>
      <p class="text-xs leading-relaxed" style="color: var(--ac-text-secondary);">
        Blocked for <strong>{{ state.formatPatientName(pt) }}</strong>
        (<span class="ac-mono">IPP {{ pt.ipp }}</span>). Choose a non-beta-lactam alternative, or
        record a mandatory clinical rationale (notified to PUI and Qualité).
      </p>
      <div>
        <label for="tier1-override" class="block text-xs font-medium mb-1.5" style="color: var(--ac-text-secondary);">
          Override justification (optional)
        </label>
        <select
          id="tier1-override"
          class="ac-input w-full text-xs"
          [value]="tier1OverrideReason()"
          (change)="tier1OverrideReason.set($any($event.target).value)"
        >
          <option value="">Select rationale…</option>
          <option value="Inpatient desensitization protocol active">
            Inpatient desensitization protocol active
          </option>
          <option value="Allergy record disputed after allergist consult">
            Allergy record disputed after allergist consult
          </option>
        </select>
      </div>

      <ng-container modal-footer>
        <button
          type="button"
          class="ac-btn ac-btn-ghost"
          style="color: var(--ac-semantic-error);"
          (click)="overrideTier1()"
        >
          Override
        </button>
        <button type="button" class="ac-btn ac-btn-primary" (click)="cancelTier1()">
          Cancel order
        </button>
      </ng-container>
    </app-confirm-modal>

    <!-- Verb-Specific Discontinue Modal -->
    <app-confirm-modal
      [open]="discontinueTarget() !== null"
      [title]="'Discontinue ' + (discontinueTarget()?.tallManLabel ?? '') + '?'"
      variant="destructive"
      (dismissed)="discontinueTarget.set(null)"
    >
      <p class="text-xs leading-relaxed" style="color: var(--ac-text-secondary);">
        Scheduled doses from 20:00 onward will be removed from the nursing MAR and PUI will be
        notified.
      </p>
      <div>
        <label for="disc-reason" class="block text-xs font-medium mb-1.5" style="color: var(--ac-text-secondary);">
          Clinical reason
        </label>
        <select
          id="disc-reason"
          class="ac-input w-full text-xs"
          [value]="discontinueReason()"
          (change)="discontinueReason.set($any($event.target).value)"
        >
          <option value="Renal function deterioration (eGFR < 50)">
            Renal function deterioration (eGFR &lt; 50)
          </option>
          <option value="Therapy completed / de-escalation">
            Therapy completed / de-escalation
          </option>
          <option value="Adverse drug reaction">Adverse drug reaction</option>
        </select>
      </div>

      <ng-container modal-footer>
        <button
          type="button"
          class="ac-btn ac-btn-secondary"
          (click)="discontinueTarget.set(null)"
        >
          Keep active
        </button>
        <button
          type="button"
          class="ac-btn ac-btn-destructive"
          (click)="confirmDiscontinue()"
        >
          Discontinue order
        </button>
      </ng-container>
    </app-confirm-modal>
  `,
})
export class DpiPage {
  protected readonly state = inject(UiStateService);

  protected readonly activeTab = signal<'orders' | 'vitals'>('orders');
  protected readonly filterQuery = signal<string>('');
  protected readonly showTier2Alert = signal<boolean>(true);
  protected readonly selectedOrder = signal<PrescriptionOrder | null>(null);
  protected readonly prescribeDrawerOpen = signal<boolean>(false);

  protected readonly draftDrug = signal<string>('Paracetamol');
  protected readonly draftDose = signal<string>('500');
  protected readonly draftUnit = signal<'mg' | 'g'>('mg');
  protected readonly draftFreq = signal<number>(3);

  protected readonly tier1ModalOpen = signal<boolean>(false);
  protected readonly tier1Drug = signal<string>('');
  protected readonly tier1Reason = signal<string>('');
  protected readonly tier1OverrideReason = signal<string>('');

  protected readonly discontinueTarget = signal<PrescriptionOrder | null>(null);
  protected readonly discontinueReason = signal<string>('Renal function deterioration (eGFR < 50)');

  protected readonly filteredOrders = computed(() => {
    const pid = this.state.activePatient().id;
    const q = this.filterQuery().trim().toLowerCase();
    return this.state
      .prescriptions()
      .filter((o) => o.patientId === pid)
      .filter(
        (o) =>
          !q ||
          o.dciName.toLowerCase().includes(q) ||
          o.route.toLowerCase().includes(q) ||
          o.indication.toLowerCase().includes(q),
      );
  });

  protected readonly dailyDoseReadback = computed(() => {
    const dose = parseFloat(this.draftDose()) || 0;
    const dailyMg = (this.draftUnit() === 'g' ? dose * 1000 : dose) * this.draftFreq();
    const weight = this.state.activePatient().weightKg;
    const perKg = (dailyMg / weight).toFixed(1);
    return `${dailyMg} mg/24h (${perKg} mg/kg/day)`;
  });

  protected onFilterInput(event: Event): void {
    this.filterQuery.set((event.target as HTMLInputElement).value);
  }

  protected inspectOrder(order: PrescriptionOrder): void {
    this.prescribeDrawerOpen.set(false);
    this.state.hasUnsavedDraft.set(false);
    this.selectedOrder.set(order);
  }

  protected openNewPrescription(): void {
    this.selectedOrder.set(null);
    this.prescribeDrawerOpen.set(true);
    this.state.hasUnsavedDraft.set(true);
  }

  protected closeNewPrescription(): void {
    this.prescribeDrawerOpen.set(false);
    this.state.hasUnsavedDraft.set(false);
  }

  protected onDrugChange(event: Event): void {
    const drug = (event.target as HTMLSelectElement).value;
    this.draftDrug.set(drug);
    if (drug === 'Amoxicillin' && this.hasPenicillinAllergy()) {
      this.triggerHardStop(
        'Amoxicillin 500 mg (Oral)',
        'Documented severe anaphylaxis to Penicillin class.',
      );
    }
  }

  protected signDraftPrescription(): void {
    if (this.draftDrug() === 'Amoxicillin' && this.hasPenicillinAllergy()) {
      this.triggerHardStop(
        'Amoxicillin 500 mg (Oral)',
        'Cannot sign: active severe Penicillin allergy.',
      );
      return;
    }

    const pt = this.state.activePatient();
    const newOrder: PrescriptionOrder = {
      id: `rx-${Date.now()}`,
      patientId: pt.id,
      dciName: this.draftDrug(),
      tallManLabel: this.draftDrug(),
      singleDose: this.draftDose() || '500',
      unit: this.draftUnit(),
      route: this.draftDrug() === 'Furosemide' ? 'IV Injection' : 'Oral',
      schedule: `Every ${24 / this.draftFreq()} hours`,
      dailySummary: this.dailyDoseReadback(),
      indication: 'Acute clinical order',
      prescriber: 'Dr. Claire Moreau',
      puiStatus: 'pending',
      isHighAlert: false,
      isLasa: false,
      hasRenalWarning: false,
      fhirId: `MR-${Math.floor(91000 + Math.random() * 8999)}`,
    };

    this.state.prescriptions.update((list) => [newOrder, ...list]);
    this.state.logAudit(
      'RX_SIGNED',
      'info',
      `IPP ${pt.ipp} · ${newOrder.dciName} ${newOrder.singleDose} ${newOrder.unit}`,
      'Signed via e-CPS and sent to PUI queue',
    );
    this.closeNewPrescription();
    this.state.showToast('Prescription signed and sent to PUI.', 'success');
  }

  protected acknowledgeTier2(): void {
    this.showTier2Alert.set(false);
    const pt = this.state.activePatient();
    this.state.logAudit(
      'TIER2_ACKNOWLEDGED',
      'warning',
      `IPP ${pt.ipp} · Vancomycin 1 g IV`,
      `Acknowledged renal alert (eGFR ${pt.egfrMlMin} mL/min)`,
    );
    this.state.showToast('Renal alert acknowledged.', 'info');
  }

  protected triggerHardStop(drug: string, reason: string): void {
    this.tier1Drug.set(drug);
    this.tier1Reason.set(reason);
    this.tier1OverrideReason.set('');
    this.tier1ModalOpen.set(true);
  }

  protected cancelTier1(): void {
    this.tier1ModalOpen.set(false);
    if (this.draftDrug() === 'Amoxicillin') {
      this.draftDrug.set('Paracetamol');
    }
  }

  protected overrideTier1(): void {
    const reason = this.tier1OverrideReason();
    if (!reason) {
      this.state.showToast('Select a clinical rationale before overriding.', 'error');
      return;
    }
    const pt = this.state.activePatient();
    this.state.logAudit(
      'TIER1_OVERRIDE',
      'allergy',
      `IPP ${pt.ipp} · ${this.tier1Drug()}`,
      `Override rationale: ${reason}`,
    );
    this.tier1ModalOpen.set(false);
    this.state.showToast('Override logged and sent to PUI & Qualité.', 'warning');
  }

  protected requestDiscontinue(order: PrescriptionOrder): void {
    this.discontinueTarget.set(order);
  }

  protected confirmDiscontinue(): void {
    const target = this.discontinueTarget();
    if (!target) return;
    const pt = this.state.activePatient();
    this.state.prescriptions.update((list) => list.filter((o) => o.id !== target.id));
    if (this.selectedOrder()?.id === target.id) {
      this.selectedOrder.set(null);
    }
    this.state.logAudit(
      'RX_DISCONTINUED',
      'error',
      `IPP ${pt.ipp} · ${target.dciName} ${target.singleDose} ${target.unit}`,
      this.discontinueReason(),
    );
    this.discontinueTarget.set(null);
    this.state.showToast(`Discontinued ${target.tallManLabel}.`, 'success');
  }

  private hasPenicillinAllergy(): boolean {
    return this.state
      .activePatient()
      .allergies.some((a) => a.substance.toLowerCase().includes('penicillin'));
  }
}
