import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CreateEntreePayload,
  EntreeCriteriaParams,
  EntreeDto,
  EntreeSearchResponse,
} from '../models/entree.models';

@Injectable({ providedIn: 'root' })
export class EntreeService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/pui/entree';

  search(criteria: EntreeCriteriaParams = {}): Observable<EntreeSearchResponse> {
    let params = new HttpParams();

    for (const [key, value] of Object.entries(criteria)) {
      if (value === undefined || value === null || value === '') {
        continue;
      }
      params = params.set(key, String(value));
    }

    return this.http.get<EntreeSearchResponse>(this.baseUrl, { params });
  }

  getById(id: number): Observable<EntreeDto> {
    return this.http.get<EntreeDto>(`${this.baseUrl}/${id}`);
  }

  save(entree: CreateEntreePayload): Observable<EntreeDto> {
    return this.http.post<EntreeDto>(`${this.baseUrl}/nouveau`, entree);
  }

  update(id: number, entree: CreateEntreePayload): Observable<EntreeDto> {
    return this.http.put<EntreeDto>(`${this.baseUrl}/${id}`, entree);
  }
}
