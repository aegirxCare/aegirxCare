/* eslint-disable */
// AUTO-GENERATED FROM OpenAPI (../aegirxCare-finances/openapi.json) — DO NOT EDIT MANUALLY.
// Run "npm run generate:api" to regenerate after updating any microservice openapi.json.

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface FinancesHealthResponse {
  status?: string;
  service?: string;
}

export interface FinancesStatusResponse {
  service?: string;
  status?: string;
}

@Injectable({ providedIn: 'root' })
export class FinancesApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = "";

  getHealth(): Observable<void> {
    return this.http.get<void>(`${this.baseUrl}/api/finances/health`);
  }

  getStatus(): Observable<void> {
    return this.http.get<void>(`${this.baseUrl}/api/finances`);
  }

  getStatus1(): Observable<void> {
    return this.http.get<void>(`${this.baseUrl}/api/finances`);
  }
}
