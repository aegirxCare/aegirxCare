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
  readonly theme = signal<ThemeMode>('light');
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
    const next: ThemeMode = this.theme() === 'light' ? 'dark' : 'light';
    this.theme.set(next);
    this.showToast(
      next === 'dark'
        ? 'Mode sombre de garde actif (faible éblouissement).'
        : 'Mode clair clinique actif.',
      'info',
    );
  }

  setDensity(mode: DensityMode): void {
    this.density.set(mode);
    const label =
      mode === 'touch' ? 'Tactile (Tablette ≥ 48px)' : mode === 'compact' ? 'Compacte' : 'Standard';
    this.showToast(`Densité d’affichage définie sur ${label}.`, 'info');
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
        'Sécurité : enregistrez ou fermez le brouillon de prescription avant de changer de dossier patient.',
        'warning',
      );
      return false;
    }
    this.activePatientIndex.set(index);
    const p = this.activePatient();
    this.showToast(`Dossier actif basculé sur ${this.formatPatientName(p)}.`, 'info');
    return true;
  }

  formatPatientName(p: PatientRecord): string {
    return p.usedName
      ? `${p.usedName} (né(e) ${p.birthName}), ${p.firstName}`
      : `${p.birthName}, ${p.firstName}`;
  }

  lockWorkstation(): void {
    this.isLocked.set(true);
    this.logAudit(
      'SESSION_VERROUILLÉE',
      'neutral',
      'Poste CARDIO-04',
      'Verrouillage de confidentialité HDS manuel',
    );
  }

  unlockWorkstation(): void {
    this.isLocked.set(false);
    this.showToast('Session déverrouillée par e-CPS — Brouillons en cours conservés.', 'success');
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
