import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CodeLibelleDTO } from '../models/data.model';

@Injectable({ providedIn: 'root' })
export class CommunService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/pui/commun';

  getMagasin(params?: string): Observable<CodeLibelleDTO[]> {
    let httpParams = new HttpParams();
    if (params?.trim()) {
      httpParams = httpParams.set('params', params.trim());
    }
    return this.http.get<CodeLibelleDTO[]>(`${this.baseUrl}/magasin`, {
      params: httpParams,
    });
  }
}
