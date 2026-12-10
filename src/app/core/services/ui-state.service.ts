import { Injectable, computed, effect, signal } from '@angular/core';
import {
  MOCK_AUDIT_LOGS,
  MOCK_GMAO_ASSETS,
  MOCK_MAR_ROWS,
  MOCK_PATIENTS,
  MOCK_PRESCRIPTIONS,
  MOCK_PUI_QUEUE,
} from '../data/mock-hospital.data';
import {
  AuditLogEntry,
  DensityMode,
  GmaoAsset,
  MarRow,
  PatientRecord,
  PrescriptionOrder,
  PuiQueueItem,
  SemanticTone,
  ThemeMode,
  ToastMessage,
} from '../models/clinical.models';

@Injectable({ providedIn: 'root' })
export class UiStateService {
  readonly theme = signal<ThemeMode>('aegirx-light');
  readonly density = signal<DensityMode>('standard');
  readonly sidebarCollapsed = signal<boolean>(false);
  readonly isLocked = signal<boolean>(false);
  readonly commandPaletteOpen = signal<boolean>(false);
  readonly allergyDrawerOpen = signal<boolean>(false);
  readonly hasUnsavedDraft = signal<boolean>(false);

  readonly openPatients = signal<PatientRecord[]>(MOCK_PATIENTS);
  readonly activePatientIndex = signal<number>(0);

  readonly activePatient = computed(
    () => this.openPatients()[this.activePatientIndex()] ?? this.openPatients()[0],
  );

  readonly prescriptions = signal<PrescriptionOrder[]>(MOCK_PRESCRIPTIONS);
  readonly marRows = signal<MarRow[]>(MOCK_MAR_ROWS);
  readonly puiQueue = signal<PuiQueueItem[]>(MOCK_PUI_QUEUE);
  readonly gmaoAssets = signal<GmaoAsset[]>(MOCK_GMAO_ASSETS);
  readonly auditLogs = signal<AuditLogEntry[]>(MOCK_AUDIT_LOGS);
  readonly toasts = signal<ToastMessage[]>([]);

  readonly pendingPuiCount = computed(
    () => this.puiQueue().filter((item) => item.status === 'pending').length,
  );

  readonly overdueMarCount = computed(() => {
    const pid = this.activePatient().id;
    return this.marRows()
      .filter((row) => row.patientId === pid)
      .flatMap((row) => row.slots)
      .filter((slot) => slot.status === 'overdue' || slot.status === 'due').length;
  });

  readonly gmaoFaultCount = computed(
    () => this.gmaoAssets().filter((a) => a.status !== 'operational').length,
  );

  constructor() {
    effect(() => {
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', this.theme());
      }
    });

    effect(() => {
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-density', this.density());
      }
    });
  }

  toggleTheme(): void {
    const next: ThemeMode = this.theme() === 'aegirx-light' ? 'aegirx-dark' : 'aegirx-light';
    this.theme.set(next);
    this.showToast(
      next === 'aegirx-dark'
        ? 'Night-Shift Dark Mode active (low glare).'
        : 'Daylight Clinical Mode active.',
      'info',
    );
  }

  setDensity(mode: DensityMode): void {
    this.density.set(mode);
    const label = mode === 'touch' ? 'Touch (Tablet ≥ 48px)' : mode.charAt(0).toUpperCase() + mode.slice(1);
    this.showToast(`Information density set to ${label}.`, 'info');
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update((v) => !v);
  }

  switchPatient(index: number): boolean {
    if (index === this.activePatientIndex()) {
      return true;
    }
    if (this.hasUnsavedDraft()) {
      this.showToast(
        'Guardrail: Save or close the open prescription draft before switching patient records.',
        'warning',
      );
      return false;
    }
    this.activePatientIndex.set(index);
    const p = this.activePatient();
    this.showToast(`Active record switched to ${this.formatPatientName(p)}.`, 'info');
    return true;
  }

  formatPatientName(p: PatientRecord): string {
    return p.usedName
      ? `${p.usedName} (born ${p.birthName}), ${p.firstName}`
      : `${p.birthName}, ${p.firstName}`;
  }

  lockWorkstation(): void {
    this.isLocked.set(true);
    this.logAudit('SESSION_LOCKED', 'neutral', 'Workstation CARDIO-04', 'Manual HDS privacy lock');
  }

  unlockWorkstation(): void {
    this.isLocked.set(false);
    this.showToast('Session unlocked via e-CPS — Active drafts preserved.', 'success');
  }

  showToast(message: string, tone: ToastMessage['tone'] = 'info'): void {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    this.toasts.update((list) => [...list.slice(-2), { id, message, tone }]);
    setTimeout(() => this.dismissToast(id), 5000);
  }

  dismissToast(id: string): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  logAudit(action: string, tone: SemanticTone, target: string, justification: string): void {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const ts = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const entry: AuditLogEntry = {
      id: `aud-${Date.now()}`,
      timestamp: ts,
      user: 'Dr. Claire Moreau',
      rpps: '10104829',
      action,
      tone,
      target,
      justification,
    };
    this.auditLogs.update((logs) => [entry, ...logs]);
  }
}
