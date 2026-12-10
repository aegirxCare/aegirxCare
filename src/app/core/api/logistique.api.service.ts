/* eslint-disable */
// AUTO-GENERATED FROM OpenAPI (../aegirxCare-logistique/openapi.json) — DO NOT EDIT MANUALLY.
// Run "npm run generate:api" to regenerate after updating any microservice openapi.json.

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface LogistiqueHealthResponse {
  status?: string;
  service?: string;
}

export interface LogistiqueStatusResponse {
  service?: string;
  status?: string;
}

@Injectable({ providedIn: 'root' })
export class LogistiqueApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = "";

  getHealth(): Observable<void> {
    return this.http.get<void>(`${this.baseUrl}/api/logistique/health`);
  }

  getStatus(): Observable<void> {
    return this.http.get<void>(`${this.baseUrl}/api/logistique`);
  }

  getStatus1(): Observable<void> {
    return this.http.get<void>(`${this.baseUrl}/api/logistique`);
  }
}
