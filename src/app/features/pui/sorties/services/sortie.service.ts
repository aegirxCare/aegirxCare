import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CreateSortiePayload,
  SortieCriteriaParams,
  SortieDto,
  SortieSearchResponse,
} from '../models/sortie.models';

@Injectable({ providedIn: 'root' })
export class SortieService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/pui/sortie';

  search(criteria: SortieCriteriaParams = {}): Observable<SortieSearchResponse> {
    let params = new HttpParams();

    for (const [key, value] of Object.entries(criteria)) {
      if (value === undefined || value === null || value === '') {
        continue;
      }
      params = params.set(key, String(value));
    }

    return this.http.get<SortieSearchResponse>(this.baseUrl, { params });
  }

  getById(id: number): Observable<SortieDto> {
    return this.http.get<SortieDto>(`${this.baseUrl}/${id}`);
  }

  save(sortie: CreateSortiePayload): Observable<SortieDto> {
    return this.http.post<SortieDto>(`${this.baseUrl}/nouveau`, sortie);
  }

  update(id: number, sortie: CreateSortiePayload): Observable<SortieDto> {
    return this.http.put<SortieDto>(`${this.baseUrl}/${id}`, sortie);
  }
}
