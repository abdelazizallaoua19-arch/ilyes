import React, { useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Calendar,
  ChevronDown,
  ChevronUp,
  Eraser,
  FilePlus2,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Users,
} from 'lucide-react';
import { AimantValue, BonData, PrintSettings, Supplier } from '../types';
import { formatTodayDate } from '../utils/storage';

interface BonFormProps {
  data: BonData;
  suppliers: Supplier[];
  settings: PrintSettings;
  onChange: (updated: BonData) => void;
  onNumberManualChange: (value: string) => void;
  onStepNumber: (delta: number) => void;
  onResetCounter: () => void;
  onNewBon: () => void;
  onPrint: () => void;
  onSaveSupplier: () => void;
  onSelectSupplier: (supplier: Supplier) => void;
  onOpenSuppliersTab: () => void;
  onToggleAutoIncrement: (checked: boolean) => void;
  onToggleAutoSaveSupplier: (checked: boolean) => void;
}

export const BonForm: React.FC<BonFormProps> = ({
  data,
  suppliers,
  settings,
  onChange,
  onNumberManualChange,
  onStepNumber,
  onResetCounter,
  onNewBon,
  onPrint,
  onSaveSupplier,
  onSelectSupplier,
  onOpenSuppliersTab,
  onToggleAutoIncrement,
  onToggleAutoSaveSupplier,
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showExtraFields, setShowExtraFields] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const updateField = <K extends keyof BonData>(field: K, value: BonData[K]) => {
    onChange({ ...data, [field]: value });
  };

  const filteredSuppliers = suppliers.filter((s) => {
    const q = data.fournisseur.trim().toLowerCase();
    if (!q) return true;
    return (
      s.fournisseur.toLowerCase().includes(q) ||
      s.transporteur.toLowerCase().includes(q) ||
      s.chauffeur.toLowerCase().includes(q) ||
      s.matricule.toLowerCase().includes(q) ||
      s.destination.toLowerCase().includes(q)
    );
  });

  const handleClearFieldsOnly = () => {
    onChange({
      ...data,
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
    });
  };

  return (
    <div className="bg-white/92 backdrop-blur-md border border-white/70 rounded-xl shadow-xl shadow-slate-950/20 overflow-hidden">
      {/* Form Header inspired by 0001 */}
      <div className="bg-[#1E3A8A]/95 text-white px-4 py-2.5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold leading-tight">وصل التنقل — Bon de Circulation</h2>
          <p className="text-[11px] text-blue-100 mt-0.5">
            أدخل بيانات الشاحنة والمورد لنقلها مباشرة إلى ورقة النموذج
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSuppliersTab}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Users className="w-4 h-4" />
          <span>الموردون ({suppliers.length})</span>
        </button>
      </div>

      <div className="p-4 space-y-3">
        {/* Top Row: Bon Number & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-slate-100">
          {/* Bon Number Control */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="bon-number-input"
                className="text-xs font-semibold text-slate-800"
              >
                الرقم (Bon N°)
              </label>
              <button
                type="button"
                onClick={onResetCounter}
                title="تصفير العداد إلى 000"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-red-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>تصفير العداد</span>
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onStepNumber(-1)}
                aria-label="إنقاص الرقم"
                className="h-[38px] w-[38px] shrink-0 flex items-center justify-center rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                id="bon-number-input"
                type="text"
                dir="ltr"
                value={data.bonNumber}
                onChange={(e) => onNumberManualChange(e.target.value)}
                placeholder="001"
                className="w-full h-[38px] px-3 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15 text-center text-base font-bold font-mono-tabular text-slate-900"
              />
              <button
                type="button"
                onClick={() => onStepNumber(1)}
                aria-label="زيادة الرقم"
                className="h-[38px] w-[38px] shrink-0 flex items-center justify-center rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Date Control */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="bon-date-input"
                className="text-xs font-semibold text-slate-800"
              >
                التاريخ (Date)
              </label>
              <button
                type="button"
                onClick={() => updateField('date', formatTodayDate())}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1E40AF] hover:underline cursor-pointer"
              >
                <Calendar className="w-3 h-3" />
                <span>تاريخ اليوم</span>
              </button>
            </div>
            <input
              id="bon-date-input"
              type="text"
              dir="ltr"
              value={data.date}
              onChange={(e) => updateField('date', e.target.value)}
              placeholder="DD-MM-YYYY"
              className="w-full h-[38px] px-3 rounded-lg border border-slate-300 bg-white focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15 text-center text-sm font-semibold font-mono-tabular text-slate-900"
            />
          </div>
        </div>

        {/* Main 5 Fields matching 0001 */}
        <div className="space-y-2.5">
          {/* Fournisseur with instant autocomplete from local DB */}
          <div ref={dropdownRef} className="relative">
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="fournisseur-input"
                className="text-xs font-semibold text-slate-800"
              >
                المورد (Fournisseur)
              </label>
              {suppliers.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowDropdown((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1E40AF] hover:underline cursor-pointer"
                >
                  <Search className="w-3 h-3" />
                  <span>استرداد من المحفوظات ({suppliers.length})</span>
                </button>
              )}
            </div>
            <input
              id="fournisseur-input"
              type="text"
              dir="auto"
              value={data.fournisseur}
              onFocus={() => {
                if (suppliers.length > 0) setShowDropdown(true);
              }}
              onChange={(e) => {
                updateField('fournisseur', e.target.value);
                if (suppliers.length > 0) setShowDropdown(true);
              }}
              placeholder="مثال: SON ADEL CHARAA BIRELARCH"
              className="w-full h-[38px] px-3 rounded-lg border border-slate-300 bg-white focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15 text-sm font-semibold text-slate-900"
            />

            {showDropdown && filteredSuppliers.length > 0 && (
              <div className="absolute z-30 left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border border-slate-200 rounded-lg shadow-lg divide-y divide-slate-100">
                {filteredSuppliers.slice(0, 12).map((supplier) => (
                  <button
                    key={supplier.id}
                    type="button"
                    onClick={() => {
                      onSelectSupplier(supplier);
                      setShowDropdown(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-right hover:bg-blue-50/70 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {supplier.fournisseur}
                      </div>
                      <div className="text-xs text-slate-500 truncate mt-0.5">
                        {supplier.transporteur || '—'} · {supplier.chauffeur || '—'} ·{' '}
                        <span className="font-mono-tabular">{supplier.matricule || '—'}</span>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[#1E40AF] whitespace-nowrap shrink-0">
                      استرداد
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Chauffeur & Matricule */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="chauffeur-input"
                className="block text-xs font-semibold text-slate-800 mb-1"
              >
                السائق (Chauffeur)
              </label>
              <input
                id="chauffeur-input"
                type="text"
                dir="auto"
                value={data.chauffeur}
                onChange={(e) => updateField('chauffeur', e.target.value)}
                placeholder="مثال: AMIRA ABDELGHANI"
                className="w-full h-[38px] px-3 rounded-lg border border-slate-300 bg-white focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15 text-sm font-semibold text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="matricule-input"
                className="block text-xs font-semibold text-slate-800 mb-1"
              >
                لوحة الترقيم (Matricule)
              </label>
              <input
                id="matricule-input"
                type="text"
                dir="ltr"
                value={data.matricule}
                onChange={(e) => updateField('matricule', e.target.value)}
                placeholder="00263-509-43"
                className="w-full h-[38px] px-3 rounded-lg border border-slate-300 bg-white focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15 text-sm font-semibold font-mono-tabular text-slate-900"
              />
            </div>
          </div>

          {/* Transporteur & Destination */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="transporteur-input"
                className="block text-xs font-semibold text-slate-800 mb-1"
              >
                شركة النقل (Transporteur)
              </label>
              <input
                id="transporteur-input"
                type="text"
                dir="auto"
                value={data.transporteur}
                onChange={(e) => updateField('transporteur', e.target.value)}
                placeholder="مثال: GASSA"
                className="w-full h-[38px] px-3 rounded-lg border border-slate-300 bg-white focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15 text-sm font-semibold text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="destination-input"
                className="block text-xs font-semibold text-slate-800 mb-1"
              >
                مكان الشحن (Destination)
              </label>
              <input
                id="destination-input"
                type="text"
                dir="auto"
                value={data.destination}
                onChange={(e) => updateField('destination', e.target.value)}
                placeholder="مثال: BIR EL ARCH"
                className="w-full h-[38px] px-3 rounded-lg border border-slate-300 bg-white focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15 text-sm font-semibold text-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Optional Yard Controller Fields Accordion */}
        <div className="border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => setShowExtraFields((v) => !v)}
            className="w-full flex items-center justify-between py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <span>بيانات التفريغ والمراقب (اختياري — تترك فارغة للملء يدوياً عند الحاجة)</span>
            {showExtraFields ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {showExtraFields && (
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  منطقة التفريغ (Décharge à)
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={data.dechargeA}
                  onChange={(e) => updateField('dechargeA', e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  وقت التفريغ (Heure)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={data.heure}
                  onChange={(e) => updateField('heure', e.target.value)}
                  placeholder="14:30"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  سائق الآلة (Grappin)
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={data.grappin}
                  onChange={(e) => updateField('grappin', e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  المغناطيس (Aimant)
                </label>
                <div className="flex items-center gap-1.5 h-10 p-1 bg-slate-100 rounded-lg">
                  {(
                    [
                      { value: '', label: 'فارغ' },
                      { value: 'oui', label: 'نعم OUI' },
                      { value: 'non', label: 'لا NON' },
                    ] as { value: AimantValue; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => updateField('aimant', opt.value)}
                      className={`flex-1 h-full rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        data.aimant === opt.value
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  للإرجاع (Retour)
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={data.retour}
                  onChange={(e) => updateField('retour', e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  النوعية (Qualité)
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={data.qualite}
                  onChange={(e) => updateField('qualite', e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ملاحظات (Remarque)
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={data.remarque}
                  onChange={(e) => updateField('remarque', e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
          )}
        </div>

        {/* Automation Preferences */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 border-t border-slate-100 text-xs text-slate-700">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={settings.autoIncrementOnPrint}
              onChange={(e) => onToggleAutoIncrement(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[#1E40AF] focus:ring-[#1E40AF]"
            />
            <span>صعود الرقم آلياً بعد الطباعة</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={settings.autoSaveSupplierOnPrint}
              onChange={(e) => onToggleAutoSaveSupplier(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[#1E40AF] focus:ring-[#1E40AF]"
            />
            <span>حفظ بيانات المورد تلقائياً عند الطباعة</span>
          </label>
        </div>

        {/* Primary Action Buttons (modeled after 0001: Imprimer, Nouveau Bon + Save Supplier) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          <button
            type="button"
            onClick={onPrint}
            className="col-span-2 sm:col-span-2 h-[40px] px-4 rounded-lg bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة (Imprimer)</span>
          </button>

          <button
            type="button"
            onClick={onNewBon}
            className="h-[40px] px-3 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>وصل جديد</span>
          </button>

          <button
            type="button"
            onClick={onSaveSupplier}
            className="h-[40px] px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            <BookmarkPlus className="w-4 h-4 text-[#1E40AF]" />
            <span>حفظ المورد</span>
          </button>
        </div>

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={handleClearFieldsOnly}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>تفريغ الحقول دون تغيير الرقم</span>
          </button>
          <span className="text-xs text-slate-400">
            يتم الحفظ محلياً على هذا الجهاز
          </span>
        </div>
      </div>
    </div>
  );
};
