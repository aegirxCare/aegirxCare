export interface LigneSortieDto {
  id: number;
  numeroLigne: number;
  produitId: number;
  produitCodeUcd: string | null;
  produitDci: string | null;
  produitLibelleTallman: string | null;
  produitUnite: string | null;
  quantite: number;
  stockage: string | null;
  codeUf: string | null;
  deleted: boolean;
}

export interface SortieDto {
  id: number;
  numeroSortie: number;
  dateSortie: string;
  fournisseur: string;
  motif: string;
  magasin: string | null;
  uf: string | null;
  commentaire: string | null;
  statut?: string;
  createdAt: string;
  createdBy: string | null;
  deleted: boolean;
  lignesSortie?: LigneSortieDto[];
}

export interface SortieCriteriaParams {
  numeroSortie?: number;
  fournisseur?: string;
  produit?: string;
  magasin?: string;
  uf?: string;
  motif?: string;
  statut?: string;
  estStupefiant?: boolean;
  dateDebut?: string;
  dateFin?: string;
  utilisateur?: string;
  offset?: number;
  limit?: number;
}

export interface SortieSearchResponse {
  items: SortieDto[];
  total: number;
  offset: number;
  limit: number;
}

export interface CreateLigneSortiePayload {
  id?: number | null;
  numeroLigne: number;
  produitId?: number | null;
  produitCodeUcd?: string | null;
  produitDci?: string | null;
  quantite: number;
  stockage: string | null;
  codeUf: string | null;
}

export interface CreateSortiePayload {
  dateSortie: string | null;
  fournisseur: string;
  motif: string;
  magasin: string | null;
  uf: string | null;
  commentaire: string | null;
  statut?: string;
  createdBy?: string | null;
  lignesSortie: CreateLigneSortiePayload[];
}

export interface SortieForm {
  classification: string;
  fournisseur: string;
  magasin: string;
  commentaire: string;
  motif: string;
  uniteFonctionnel: string;
  date: Date | string | null;
  ligneSortie: LigneSortie[];
}

export interface LigneSortie {
  numeroLigne: number;
  produit: string;
  quantite: number | null;
  quantiteStock: number | null;
  stockage: string;
  codeUf: string;
}
