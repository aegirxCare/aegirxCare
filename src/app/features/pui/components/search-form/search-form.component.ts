import { Component, computed, input, output, signal } from '@angular/core';

export interface SearchFieldOption {
  value: string;
  label: string;
}

export interface SearchFieldConfig {
  key: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'number';
  placeholder?: string;
  mono?: boolean;
  options?: SearchFieldOption[];
}

export type SearchCriteria = Record<string, string>;

@Component({
  selector: 'app-search-form',
  templateUrl: './search-form.component.html',
  styleUrl: './search-form.component.css',
})
export class SearchForm {
  readonly title = input<string>('Recherche multicritères');
  readonly fields = input.required<SearchFieldConfig[]>();
  readonly criteria = input<SearchCriteria>({});
  readonly resultCount = input<number | null>(null);
  readonly primaryActionLabel = input<string>('');

  readonly criteriaChange = output<SearchCriteria>();
  readonly submitted = output<SearchCriteria>();
  readonly primaryAction = output<void>();

  protected readonly collapsed = signal(false);

  protected readonly activeCount = computed(() => {
    const c = this.criteria();
    return Object.values(c).filter((v) => v !== undefined && v !== '' && v !== 'all').length;
  });

  protected valueOf(key: string): string {
    return this.criteria()[key] ?? '';
  }

  protected updateField(key: string, value: string): void {
    this.criteriaChange.emit({
      ...this.criteria(),
      [key]: value,
    });
  }

  protected resetAll(): void {
    const empty: SearchCriteria = {};
    for (const f of this.fields()) {
      empty[f.key] = f.type === 'select' ? 'all' : '';
    }
    this.criteriaChange.emit(empty);
    this.submitted.emit(empty);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitted.emit(this.criteria());
  }
}
