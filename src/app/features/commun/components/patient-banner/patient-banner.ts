import { Component, computed, inject } from '@angular/core';
import { UiStateService } from '../../../../core/services/ui-state.service';
import { SideDrawer } from '../side-drawer/side-drawer';

@Component({
  selector: 'app-patient-banner',
  imports: [SideDrawer],
  templateUrl: './patient-banner.html',
  styleUrl: './patient-banner.scss',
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
