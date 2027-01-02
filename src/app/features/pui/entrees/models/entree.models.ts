export interface LigneEntreeDto {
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

export interface EntreeDto {
  id: number;
  numeroEntree: number;
  dateEntree: string;
  fournisseur: string;
  motif: string;
  magasin: string | null;
  uf: string | null;
  commentaire: string | null;
  statut: string;
  createdAt: string;
  createdBy: string | null;
  deleted: boolean;
  lignesEntree?: LigneEntreeDto[];
}

export interface EntreeCriteriaParams {
  numeroEntree?: number;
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

export interface EntreeSearchResponse {
  items: EntreeDto[];
  total: number;
  offset: number;
  limit: number;
}

export interface CreateLigneEntreePayload {
  id?: number | null;
  numeroLigne: number;
  produitId?: number | null;
  produitCodeUcd?: string | null;
  produitDci?: string | null;
  quantite: number;
  stockage: string | null;
  codeUf: string | null;
}

export interface CreateEntreePayload {
  dateEntree: string | null;
  fournisseur: string;
  motif: string;
  magasin: string | null;
  uf: string | null;
  commentaire: string | null;
  statut: string;
  createdBy?: string | null;
  lignesEntree: CreateLigneEntreePayload[];
}

export interface EntreeForm {
  classification: string;
  fournisseur: string;
  magasin: string;
  commentaire: string;
  motif: string;
  uniteFonctionnel: string;
  date: Date | string | null;
  ligneEntree: LigneEntree[];
}

export interface LigneEntree {
  numeroLigne: number;
  produit: string;
  quantite: number | null;
  quantiteStock: number | null;
  stockage: string;
  codeUf: string;
}
