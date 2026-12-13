export type PuiStockStatus = 'in_stock' | 'low_stock' | 'out_of_stock' | 'expiring_soon';
export type PuiMovementType = 'ENTREE' | 'SORTIE';

export interface PuiStockItem {
  id: string;
  codeUcd: string;
  dciName: string;
  tallManLabel: string;
  dosageForm: string;
  strength: string;
  unit: string;
  quantityAvailable: number;
  minThreshold: number;
  lotNumber: string;
  expirationDate: string; // YYYY-MM-DD
  location: string;
  supplier: string;
  isNarcotic: boolean;
  isLasa: boolean;
  isHighAlert: boolean;
  therapeuticAlternative?: string;
}

export interface PuiMovement {
  id: string;
  type: PuiMovementType;
  dateTime: string;
  productId: string;
  codeUcd: string;
  productLabel: string;
  lotNumber: string;
  expirationDate: string;
  quantity: number;
  unit: string;
  counterparty: string; // Fournisseur (ENTREE) ou Service / Unite (SORTIE)
  reason: string; // Livraison BL, Retour service, Dotation unite, Dispensation nominative, Retrait perime
  referenceDoc: string; // N° BL ou N° Bon de sortie
  operator: string;
  isNarcotic?: boolean;
}

export interface CreateMovementInput {
  type: PuiMovementType;
  productId: string;
  quantity: number;
  lotNumber: string;
  expirationDate: string;
  counterparty: string;
  reason: string;
  referenceDoc: string;
}
