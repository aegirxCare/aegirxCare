import { CodeLibelleDTO } from "../../../commun/models/data.model";

export interface StockDto {
  id: number;
  quantite: number;
  magasin: CodeLibelleDTO;
  produit: CodeLibelleDTO;
}

export interface StockCriteriaParams {
  magasin?: string;
  produit?: string;
  offset?: number;
  limit?: number;
}

export interface StockSearchResponse {
  items: StockDto[];
  total: number;
  offset: number;
  limit: number;
}

export interface StockForm {
 numeroMagasin?: number;
  numeroProduit?: string;
}