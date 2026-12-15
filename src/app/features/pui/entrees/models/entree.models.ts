export interface EntreeDto {
  id: number;
  numeroEntree: number;
  dateEntree: string;
  numeroBl: string | null;
  motif: string;
  commandeId: number | null;
  numeroCommande: string | null;
  fournisseur: string;
  magasin: string | null;
  uf: string | null;
  transporteur: string | null;
  commentaire: string | null;
  statut: string;
  ejCreation: string;
  createdAt: string;
  createdBy: string | null;
  updatedAt: string | null;
  updatedBy: string | null;
  verrouUti: string | null;
  verrouDate: string | null;
  deleted: boolean;
}

export interface EntreeCriteriaParams {
  numeroEntree?: number;
  numeroCommande?: string;
  numeroBl?: string;
  fournisseur?: string;
  produit?: string;
  numeroLot?: string;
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
