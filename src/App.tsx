import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Printer } from 'lucide-react';
import steelMillBackdrop from './assets/images/steel_mill_backdrop_1796155107784.jpg';
import { BonForm } from './components/BonForm';
import { BonPrintSheet } from './components/BonPrintSheet';
import { BonsHistory } from './components/BonsHistory';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PrintPreviewPane } from './components/PrintPreviewPane';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SuppliersManager } from './components/SuppliersManager';
import { BonData, BonRecord, PrintSettings, Supplier } from './types';
import {
  createEmptyBon,
  formatBonNumber,
  generateId,
  loadBonsHistory,
  loadPrintSettings,
  loadSuppliers,
  saveBonsHistory,
  savePrintSettings,
  saveSuppliers,
} from './utils/storage';

type ActiveTab = 'entry' | 'suppliers' | 'history';

export default function App() {
  const [settings, setSettings] = useState<PrintSettings>(() => loadPrintSettings());
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => loadSuppliers());
  const [history, setHistory] = useState<BonRecord[]>(() => loadBonsHistory());

  const [bonData, setBonData] = useState<BonData>(() =>
    createEmptyBon(formatBonNumber(settings.counterValue, settings.counterDigits))
  );

  // Separate snapshot used exclusively inside .print-only-container when printing
  const [printSnapshot, setPrintSnapshot] = useState<BonData | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('entry');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const updateSettings = useCallback((partial: Partial<PrintSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      savePrintSettings(next);
      return next;
    });
  }, []);

  const persistSuppliers = useCallback((next: Supplier[]) => {
    setSuppliers(next);
    saveSuppliers(next);
  }, []);

  const persistHistory = useCallback((next: BonRecord[]) => {
    setHistory(next);
    saveBonsHistory(next);
  }, []);

  // Upsert supplier into local database
  const upsertSupplierRecord = useCallback(
    (
      payload: {
        fournisseur: string;
        transporteur: string;
        chauffeur: string;
        matricule: string;
        destination: string;
      },
      incrementUsage: boolean,
      editingId?: string
    ) => {
      const now = new Date().toISOString();
      const fNorm = payload.fournisseur.trim().toLowerCase();
      const mNorm = payload.matricule.trim().toLowerCase();

      setSuppliers((prev) => {
        let idx = -1;
        if (editingId) {
          idx = prev.findIndex((s) => s.id === editingId);
        } else {
          idx = prev.findIndex(
            (s) =>
              s.fournisseur.trim().toLowerCase() === fNorm &&
              s.matricule.trim().toLowerCase() === mNorm
          );
        }

        let next: Supplier[];
        if (idx >= 0) {
          next = prev.map((item, i) =>
            i === idx
              ? {
                  ...item,
                  fournisseur: payload.fournisseur.trim(),
                  transporteur: payload.transporteur.trim(),
                  chauffeur: payload.chauffeur.trim(),
                  matricule: payload.matricule.trim(),
                  destination: payload.destination.trim(),
                  usageCount: incrementUsage ? item.usageCount + 1 : item.usageCount,
                  updatedAt: now,
                }
              : item
          );
        } else {
          const newSupplier: Supplier = {
            id: generateId(),
            fournisseur: payload.fournisseur.trim(),
            transporteur: payload.transporteur.trim(),
            chauffeur: payload.chauffeur.trim(),
            matricule: payload.matricule.trim(),
            destination: payload.destination.trim(),
            usageCount: incrementUsage ? 1 : 0,
            createdAt: now,
            updatedAt: now,
          };
          next = [newSupplier, ...prev];
        }

        saveSuppliers(next);
        return next;
      });
    },
    []
  );

  // Manual input of Bon Number
  const handleNumberManualChange = (value: string) => {
    setBonData((prev) => ({ ...prev, bonNumber: value }));
    const trimmed = value.trim();
    if (/^\d+$/.test(trimmed)) {
      const parsed = parseInt(trimmed, 10);
      updateSettings({
        counterValue: parsed,
        counterDigits: Math.max(3, trimmed.length),
      });
    }
  };

  // +/- step buttons
  const handleStepNumber = (delta: number) => {
    const currentNum = /^\d+$/.test(bonData.bonNumber.trim())
      ? parseInt(bonData.bonNumber.trim(), 10)
      : settings.counterValue;
    const nextVal = Math.max(0, currentNum + delta);
    updateSettings({ counterValue: nextVal });
    setBonData((prev) => ({
      ...prev,
      bonNumber: formatBonNumber(nextVal, settings.counterDigits),
    }));
  };

  // Reset counter to 000
  const handleResetCounter = () => {
    updateSettings({ counterValue: 0 });
    setBonData((prev) => ({
      ...prev,
      bonNumber: formatBonNumber(0, settings.counterDigits),
    }));
    showToast('تم تصفير عداد الوصولات إلى 000');
  };

  // Nouveau Bon: increments counter +1 and clears entry fields
  const handleNewBon = () => {
    const baseNum = /^\d+$/.test(bonData.bonNumber.trim())
      ? parseInt(bonData.bonNumber.trim(), 10)
      : settings.counterValue;
    const nextVal = baseNum + 1;
    const formatted = formatBonNumber(nextVal, settings.counterDigits);
    updateSettings({ counterValue: nextVal });
    setBonData(createEmptyBon(formatted));
    showToast(`تم تجهيز الوصل الجديد رقم ${formatted}`);
  };

  // Save current form supplier manually
  const handleSaveSupplierFromForm = () => {
    if (!bonData.fournisseur.trim()) {
      showToast('يرجى كتابة اسم المورد أولاً قبل الحفظ');
      return;
    }
    upsertSupplierRecord(
      {
        fournisseur: bonData.fournisseur,
        transporteur: bonData.transporteur,
        chauffeur: bonData.chauffeur,
        matricule: bonData.matricule,
        destination: bonData.destination,
      },
      false
    );
    showToast(`تم حفظ بيانات المورد "${bonData.fournisseur.trim()}" في القاعدة المحلية`);
  };

  // Load saved supplier onto main form
  const handleSelectSupplier = (supplier: Supplier) => {
    setBonData((prev) => ({
      ...prev,
      fournisseur: supplier.fournisseur,
      transporteur: supplier.transporteur,
      chauffeur: supplier.chauffeur,
      matricule: supplier.matricule,
      destination: supplier.destination,
    }));
    setActiveTab('entry');
    showToast(`تم استرداد بيانات المورد: ${supplier.fournisseur}`);
  };

  // Print current Bon onto 020202
  const handlePrintCurrentBon = () => {
    const snapshot: BonData = { ...bonData };
    setPrintSnapshot(snapshot);

    // Record in history
    const record: BonRecord = {
      ...snapshot,
      id: generateId(),
      printedAt: new Date().toISOString(),
    };
    persistHistory([record, ...history]);

    // Auto-save supplier if enabled and supplier name provided
    if (settings.autoSaveSupplierOnPrint && snapshot.fournisseur.trim()) {
      upsertSupplierRecord(
        {
          fournisseur: snapshot.fournisseur,
          transporteur: snapshot.transporteur,
          chauffeur: snapshot.chauffeur,
          matricule: snapshot.matricule,
          destination: snapshot.destination,
        },
        true
      );
    }

    const shouldAutoIncrement = settings.autoIncrementOnPrint;
    const currentNum = /^\d+$/.test(snapshot.bonNumber.trim())
      ? parseInt(snapshot.bonNumber.trim(), 10)
      : settings.counterValue;
    const nextDigits = settings.counterDigits;

    const handleAfterPrint = () => {
      window.removeEventListener('afterprint', handleAfterPrint);
      setPrintSnapshot(null);
      if (shouldAutoIncrement) {
        const nextVal = currentNum + 1;
        const formatted = formatBonNumber(nextVal, nextDigits);
        setSettings((prev) => {
          const updated = { ...prev, counterValue: nextVal };
          savePrintSettings(updated);
          return updated;
        });
        setBonData((prev) => ({ ...prev, bonNumber: formatted }));
      }
    };

    window.addEventListener('afterprint', handleAfterPrint);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
      });
    });
  };

  // Reprint an archived Bon without changing the active counter
  const handleReprintRecord = (record: BonRecord) => {
    setPrintSnapshot({ ...record });

    const handleAfterPrint = () => {
      window.removeEventListener('afterprint', handleAfterPrint);
      setPrintSnapshot(null);
    };
    window.addEventListener('afterprint', handleAfterPrint);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
      });
    });
  };

  const handleRestoreRecordToForm = (record: BonRecord) => {
    setBonData({
      bonNumber: record.bonNumber,
      date: record.date,
      fournisseur: record.fournisseur,
      transporteur: record.transporteur,
      chauffeur: record.chauffeur,
      matricule: record.matricule,
      destination: record.destination,
      dechargeA: record.dechargeA,
      heure: record.heure,
      grappin: record.grappin,
      aimant: record.aimant,
      retour: record.retour,
      qualite: record.qualite,
      remarque: record.remarque,
    });
    setActiveTab('entry');
    showToast(`تم استرداد الوصل رقم ${record.bonNumber} إلى الواجهة`);
  };

  const handleDeleteSupplier = (id: string) => {
    persistSuppliers(suppliers.filter((s) => s.id !== id));
    showToast('تم حذف المورد من القاعدة المحلية');
  };

  const handleImportSuppliers = (imported: Supplier[]) => {
    const existingMap = new Map(
      suppliers.map((s) => [
        `${s.fournisseur.trim().toLowerCase()}::${s.matricule.trim().toLowerCase()}`,
        s,
      ])
    );
    const now = new Date().toISOString();
    for (const item of imported) {
      const key = `${item.fournisseur.trim().toLowerCase()}::${(item.matricule || '').trim().toLowerCase()}`;
      if (!existingMap.has(key)) {
        existingMap.set(key, {
          id: item.id || generateId(),
          fournisseur: item.fournisseur.trim(),
          transporteur: (item.transporteur || '').trim(),
          chauffeur: (item.chauffeur || '').trim(),
          matricule: (item.matricule || '').trim(),
          destination: (item.destination || '').trim(),
          usageCount: typeof item.usageCount === 'number' ? item.usageCount : 0,
          createdAt: item.createdAt || now,
          updatedAt: now,
        });
      }
    }
    const merged = Array.from(existingMap.values());
    persistSuppliers(merged);
    showToast(`تم استيراد الموردين بنجاح (${merged.length} مورد)`);
  };

  const handleDeleteHistoryRecord = (id: string) => {
    persistHistory(history.filter((r) => r.id !== id));
    showToast('تم حذف السجل');
  };

  const handleClearHistory = () => {
    persistHistory([]);
    showToast('تم مسح سجل الوصولات');
  };

  return (
    <>
      {/* Main Screen UI (Hidden during print) */}
      <div className="no-print relative min-h-screen flex flex-col bg-slate-900">
        {/* Industrial Iron & Steel Mill Background Layer */}
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950"
        >
          <img
            src={steelMillBackdrop}
            alt="معمل الحديد والصلب"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/45 via-slate-900/30 to-slate-950/55" />
        </div>

        {/* Top Bar Contract: 3 zones separated by gap-8 */}
        <header className="relative z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 sticky top-0 shadow-sm">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
            {/* Zone 1: Single-line Brand Title */}
            <span className="text-base sm:text-lg font-bold text-slate-900 whitespace-nowrap shrink-0">
              وصل التنقل — Metal Steel
            </span>

            {/* Zone 2: Clean single-line navigation links */}
            <nav className="flex items-center gap-4 sm:gap-7 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab('entry')}
                className={`py-2 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'entry'
                    ? 'border-[#1E40AF] text-[#1E40AF]'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                إدخال وطباعة الوصل
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('suppliers')}
                className={`py-2 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'suppliers'
                    ? 'border-[#1E40AF] text-[#1E40AF]'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                قاعدة بيانات الموردين ({suppliers.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`py-2 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'history'
                    ? 'border-[#1E40AF] text-[#1E40AF]'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                سجل الوصولات ({history.length})
              </button>
            </nav>

            {/* Zone 3: Install PWA & Primary Action Button */}
            <div className="flex items-center gap-2.5 shrink-0">
              <PWAInstallButton />
              <button
                type="button"
                onClick={handlePrintCurrentBon}
                className="hidden sm:inline-flex h-10 px-4 rounded-lg bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-sm font-semibold items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة الوصل</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace Container */}
        <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-3 space-y-3">
          {/* Visible Industrial Steel Mill Header Banner */}
          <section className="relative rounded-xl overflow-hidden border border-white/20 shadow-lg min-h-[84px] sm:min-h-[94px] flex items-center bg-slate-900">
            <img
              src={steelMillBackdrop}
              alt="مصنع الحديد والصلب — SARL Metal Steel"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-l from-slate-950/92 via-slate-900/75 to-slate-900/20"
            />
            <div className="relative z-10 w-full px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="max-w-xl">
                <p className="text-[11px] font-semibold text-amber-300 tracking-wide font-latin" dir="ltr">
                  SARL METAL STEEL COMPANY LTD SETIF
                </p>
                <h1 className="text-base sm:text-xl font-bold text-white leading-snug">
                  منصة إصدار وطباعة وصولات التنقل — الحديد والصلب
                </h1>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-200 shrink-0">
                <span>ورقة النموذج</span>
                <span aria-hidden="true">·</span>
                <span>
                  صاحب البرنامج:{' '}
                  <strong dir="ltr" className="font-latin text-white font-semibold">
                    sebti ilyes
                  </strong>
                </span>
              </div>
            </div>
          </section>

          {activeTab === 'entry' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* Entry Form Column */}
              <div className="lg:col-span-5">
                <BonForm
                  data={bonData}
                  suppliers={suppliers}
                  settings={settings}
                  onChange={setBonData}
                  onNumberManualChange={handleNumberManualChange}
                  onStepNumber={handleStepNumber}
                  onResetCounter={handleResetCounter}
                  onNewBon={handleNewBon}
                  onPrint={handlePrintCurrentBon}
                  onSaveSupplier={handleSaveSupplierFromForm}
                  onSelectSupplier={handleSelectSupplier}
                  onOpenSuppliersTab={() => setActiveTab('suppliers')}
                  onToggleAutoIncrement={(checked) =>
                    updateSettings({ autoIncrementOnPrint: checked })
                  }
                  onToggleAutoSaveSupplier={(checked) =>
                    updateSettings({ autoSaveSupplierOnPrint: checked })
                  }
                />
              </div>

              {/* Live 020202 Print Preview Column */}
              <div className="lg:col-span-7">
                <PrintPreviewPane
                  data={bonData}
                  settings={settings}
                  onUpdateSettings={updateSettings}
                />
              </div>
            </div>
          )}

          {activeTab === 'suppliers' && (
            <SuppliersManager
              suppliers={suppliers}
              onLoadSupplier={handleSelectSupplier}
              onAddOrUpdateSupplier={(payload, editingId) => {
                upsertSupplierRecord(payload, false, editingId);
                showToast(
                  editingId
                    ? 'تم تحديث بيانات المورد'
                    : `تمت إضافة المورد "${payload.fournisseur}"`
                );
              }}
              onDeleteSupplier={handleDeleteSupplier}
              onImportSuppliers={handleImportSuppliers}
            />
          )}

          {activeTab === 'history' && (
            <BonsHistory
              records={history}
              onRestoreToForm={handleRestoreRecordToForm}
              onReprintRecord={handleReprintRecord}
              onDeleteRecord={handleDeleteHistoryRecord}
              onClearHistory={handleClearHistory}
            />
          )}
        </main>

        {/* Quiet Ownership Footer */}
        <footer className="relative z-10 bg-slate-950/80 backdrop-blur-md border-t border-white/10 text-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-300">
              نظام إدارة وطباعة وصولات التنقل — SARL Metal Steel
            </span>
            <span className="font-semibold text-white">
              صاحب البرنامج: <span dir="ltr" className="font-latin tracking-wide">sebti ilyes</span>
            </span>
          </div>
        </footer>

        {/* Non-blocking Toast Feedback */}
        {toastMessage && (
          <div className="fixed bottom-5 left-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2.5 text-sm font-medium max-w-md">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        <OfflineIndicator />
      </div>

      {/* Dedicated Print Surface (Only visible during @media print) */}
      <div className="hidden print-only-container" dir="ltr">
        <BonPrintSheet
          data={printSnapshot ?? bonData}
          settings={settings}
          isPrintOnly={true}
        />
      </div>
    </>
  );
}
