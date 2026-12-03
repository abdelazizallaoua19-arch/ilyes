export type AimantValue = '' | 'oui' | 'non';

export interface BonData {
  bonNumber: string;
  date: string;
  fournisseur: string;
  transporteur: string;
  chauffeur: string;
  matricule: string;
  destination: string;
  // Optional lower-section controller fields on 020202
  dechargeA: string;
  heure: string;
  grappin: string;
  aimant: AimantValue;
  retour: string;
  qualite: string;
  remarque: string;
}

export interface Supplier {
  id: string;
  fournisseur: string;
  transporteur: string;
  chauffeur: string;
  matricule: string;
  destination: string;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface BonRecord extends BonData {
  id: string;
  printedAt: string;
}

export type PrintMode = 'full-vector' | 'full-image' | 'data-only';

export interface PrintSettings {
  mode: PrintMode;
  offsetXmm: number;
  offsetYmm: number;
  fontSizePt: number;
  autoIncrementOnPrint: boolean;
  autoSaveSupplierOnPrint: boolean;
  counterValue: number;
  counterDigits: number;
}
