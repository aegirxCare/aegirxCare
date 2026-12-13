import { Component, input } from '@angular/core';

export interface ResultColumn {
  key: string;
  label: string;
  align?: 'left' | 'right';
}

@Component({
  selector: 'app-result-table',
  templateUrl: './result-table.component.html',
  styleUrl: './result-table.component.css',
})
export class ResultTable {
  readonly columns = input.required<ResultColumn[]>();
  readonly empty = input<boolean>(false);
  readonly emptyTitle = input<string>('Aucun résultat');
  readonly emptyHint = input<string>('Essayez d’élargir votre recherche ou de modifier les critères.');
  readonly count = input<number>(0);
  readonly totalCount = input<number | null>(null);
  readonly footerNote = input<string>('');
}
