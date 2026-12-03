import { BonData, BonRecord, PrintSettings, Supplier } from '../types';

const KEYS = {
  SUPPLIERS: 'metal_steel_suppliers_v1',
  BONS_HISTORY: 'metal_steel_bons_history_v1',
  SETTINGS: 'metal_steel_print_settings_v1',
};

export const DEFAULT_SETTINGS: PrintSettings = {
  mode: 'full-vector',
  offsetXmm: 0,
  offsetYmm: 0,
  fontSizePt: 11,
  autoIncrementOnPrint: true,
  autoSaveSupplierOnPrint: true,
  counterValue: 1,
  counterDigits: 3,
};

export function formatTodayDate(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export function formatBonNumber(num: number, digits = 3): string {
  const safeNum = Math.max(0, Math.floor(num));
  return String(safeNum).padStart(digits, '0');
}

export function createEmptyBon(bonNumber: string): BonData {
  return {
    bonNumber,
    date: formatTodayDate(),
    fournisseur: '',
    transporteur: '',
    chauffeur: '',
    matricule: '',
    destination: '',
    dechargeA: '',
    heure: '',
    grappin: '',
    aimant: '',
    retour: '',
    qualite: '',
    remarque: '',
  };
}

export function loadSuppliers(): Supplier[] {
  try {
    const raw = localStorage.getItem(KEYS.SUPPLIERS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSuppliers(suppliers: Supplier[]): void {
  localStorage.setItem(KEYS.SUPPLIERS, JSON.stringify(suppliers));
}

export function loadBonsHistory(): BonRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.BONS_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBonsHistory(records: BonRecord[]): void {
  localStorage.setItem(KEYS.BONS_HISTORY, JSON.stringify(records));
}

export function loadPrintSettings(): PrintSettings {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function savePrintSettings(settings: PrintSettings): void {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function exportBonsToCsv(records: BonRecord[]): void {
  const headers = [
    'BON N°',
    'DATE',
    'FOURNISSEUR',
    'TRANSPORTEUR',
    'CHAUFFEUR',
    'MATRICULE',
    'DESTINATION',
    'DECHARGE A',
    'HEURE',
    'GRAPPIN',
    'AIMANT',
    'RETOUR',
    'QUALITE',
    'REMARQUE',
    'PRINTED AT',
  ];

  const escapeCell = (val: string) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = records.map((r) =>
    [
      r.bonNumber,
      r.date,
      r.fournisseur,
      r.transporteur,
      r.chauffeur,
      r.matricule,
      r.destination,
      r.dechargeA,
      r.heure,
      r.grappin,
      r.aimant,
      r.retour,
      r.qualite,
      r.remarque,
      r.printedAt,
    ]
      .map(escapeCell)
      .join(',')
  );

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `bons-circulation-${formatTodayDate()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
