import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { UiStateService } from '../../../../core/services/ui-state.service';
import { PuiQueueItem } from '../../../../core/models/clinical.models';
import {
  SearchCriteria,
  SearchFieldConfig,
  SearchForm,
} from '../../components/search-form/search-form.component';
import {
  ResultColumn,
  ResultTable,
} from '../../components/result/result-table.component';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-pui-validation',
  imports: [RouterLink, SearchForm, ResultTable, StatusBadge],
  templateUrl: './pui-validation.component.html',
  styleUrl: './pui-validation.component.css',
})
export class PuiValidation {
  protected readonly state = inject(UiStateService);
  private readonly router = inject(Router);

  protected readonly criteria = signal<SearchCriteria>({
    patient: '',
    unit: '',
    medication: '',
    status: 'all',
    alertType: 'all',
  });

  protected readonly searchFields: SearchFieldConfig[] = [
    { key: 'patient', label: 'Patient', type: 'text', placeholder: 'Nom, prénom…' },
    { key: 'unit', label: 'Service / Unité', type: 'text', placeholder: 'Cardiologie, ICU…' },
    { key: 'medication', label: 'Médicament (DCI)', type: 'text', placeholder: 'Vancomycine, DOPamine…' },
    {
      key: 'status',
      label: 'Statut de validation',
      type: 'select',
      options: [
        { value: 'all', label: 'Tous les statuts' },
        { value: 'pending', label: 'En attente' },
        { value: 'validated', label: 'Validée' },
        { value: 'intervened', label: 'Intervention envoyée' },
      ],
    },
    {
      key: 'alertType',
      label: 'Niveau d’alerte',
      type: 'select',
      options: [
        { value: 'all', label: 'Tous niveaux' },
        { value: 'error', label: 'Critique / Rupture' },
        { value: 'warning', label: 'Attention / Rénal' },
        { value: 'success', label: 'OK / En stock' },
      ],
    },
  ];

  protected readonly columns: ResultColumn[] = [
    { key: 'patient', label: 'Patient / Unité' },
    { key: 'medication', label: 'Médicament (DCI)' },
    { key: 'dose', label: 'Dose / 24h', align: 'right' },
    { key: 'alert', label: 'Vigilance & Stock' },
    { key: 'action', label: 'Décision', align: 'right' },
  ];

  protected readonly filteredItems = computed(() => {
    const c = this.criteria();
    const patient = (c['patient'] ?? '').trim().toLowerCase();
    const unit = (c['unit'] ?? '').trim().toLowerCase();
    const med = (c['medication'] ?? '').trim().toLowerCase();
    const status = c['status'] ?? 'all';
    const alertType = c['alertType'] ?? 'all';

    return this.state.puiQueue().filter((i) => {
      if (patient && !i.patientName.toLowerCase().includes(patient)) return false;
      if (unit && !i.unitMeta.toLowerCase().includes(unit)) return false;
      if (med && !i.medication.toLowerCase().includes(med)) return false;
      if (status !== 'all' && i.status !== status) return false;
      if (alertType !== 'all' && i.alertType !== alertType) return false;
      return true;
    });
  });

  protected goToNew(): void {
    this.router.navigate(['/pui/validation/nouveau']);
  }

  protected openDetail(id: string): void {
    this.router.navigate(['/pui/validation', id]);
  }

  protected validate(item: PuiQueueItem): void {
    this.state.puiQueue.update((list) =>
      list.map((i) => (i.id === item.id ? { ...i, status: 'validated' as const } : i)),
    );
    this.state.logAudit('PUI_VALIDATED', 'success', `${item.patientName} · ${item.medication}`, 'Validation pharmaceutique');
    this.state.showToast(`Ordonnance validée : ${item.medication}.`, 'success');
  }
}
