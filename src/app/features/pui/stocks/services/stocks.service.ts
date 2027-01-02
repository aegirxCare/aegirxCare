import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { StockCriteriaParams, StockSearchResponse } from '../models/stock.models';

@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/pui/stocks';

  search(criteria: StockCriteriaParams = {}): Observable<StockSearchResponse> {
    let params = new HttpParams();

    for (const [key, value] of Object.entries(criteria)) {
      if (value === undefined || value === null || value === '') {
        continue;
      }
      params = params.set(key, String(value));
    }

    return this.http.get<StockSearchResponse>(this.baseUrl, { params });
  }

  searchProduitByMagasin(code: string): Observable<StockSearchResponse> {
    return this.http.get<StockSearchResponse>(`${this.baseUrl}/searchByMagasin`, { params: { code } });
  }

  searchProduitByMagasinAndCodeProduit(code: string, produit: string): Observable<StockSearchResponse> {
    return this.http.get<StockSearchResponse>(`${this.baseUrl}/searchByMagasinAndCodeProduit`, { params: { code, produit } });
  }

}
