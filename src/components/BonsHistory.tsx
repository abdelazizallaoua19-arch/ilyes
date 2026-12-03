import React, { useState } from 'react';
import {
  ArrowDownToLine,
  Download,
  FileText,
  Printer,
  Search,
  Trash2,
} from 'lucide-react';
import { BonRecord } from '../types';
import { exportBonsToCsv } from '../utils/storage';

interface BonsHistoryProps {
  records: BonRecord[];
  onRestoreToForm: (record: BonRecord) => void;
  onReprintRecord: (record: BonRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearHistory: () => void;
}

export const BonsHistory: React.FC<BonsHistoryProps> = ({
  records,
  onRestoreToForm,
  onReprintRecord,
  onDeleteRecord,
  onClearHistory,
}) => {
  const [query, setQuery] = useState('');

  const filtered = records.filter((r) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      r.bonNumber.toLowerCase().includes(q) ||
      r.date.toLowerCase().includes(q) ||
      r.fournisseur.toLowerCase().includes(q) ||
      r.transporteur.toLowerCase().includes(q) ||
      r.chauffeur.toLowerCase().includes(q) ||
      r.matricule.toLowerCase().includes(q) ||
      r.destination.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-white/92 backdrop-blur-md border border-white/70 rounded-xl shadow-xl shadow-slate-950/20 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">سجل الوصولات المطبوعة</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            أرشيف محلي لجميع وصولات التنقل المطبوعة مع إمكانية استرداد أي وصل أو إعادة طباعته
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-64 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="بحث برقم الوصل، المورد، التاريخ..."
              className="w-full h-10 pr-9 pl-3 rounded-lg border border-slate-300 text-sm focus:border-[#1E40AF] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => exportBonsToCsv(records)}
            disabled={records.length === 0}
            className="h-10 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تصدير Excel (CSV)</span>
          </button>

          {records.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="h-10 px-3 rounded-lg border border-red-200 bg-red-50/60 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>مسح السجل</span>
            </button>
          )}
        </div>
      </div>

      {records.length === 0 ? (
        <div className="py-16 px-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">السجل فارغ حالياً</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1">
            سيتم تسجيل كل وصل تنقل تلقائياً هنا بمجرد الضغط على زر الطباعة لتتمكن من مراجعته أو إعادة طباعته لاحقاً.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 px-6 text-center text-sm text-slate-500">
          لا توجد وصولات مطابقة للبحث "{query}"
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">الرقم</th>
                <th className="py-3 px-4 whitespace-nowrap">التاريخ</th>
                <th className="py-3 px-4 whitespace-nowrap">المورد</th>
                <th className="py-3 px-4 whitespace-nowrap">شركة النقل</th>
                <th className="py-3 px-4 whitespace-nowrap">السائق</th>
                <th className="py-3 px-4 whitespace-nowrap">لوحة الترقيم</th>
                <th className="py-3 px-4 whitespace-nowrap">مكان الشحن</th>
                <th className="py-3 px-4 whitespace-nowrap text-left">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-bold font-mono-tabular text-slate-900" dir="ltr">
                    {r.bonNumber || '—'}
                  </td>
                  <td className="py-3 px-4 font-mono-tabular text-slate-700" dir="ltr">
                    {r.date}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900">
                    {r.fournisseur || '—'}
                  </td>
                  <td className="py-3 px-4 text-slate-700">{r.transporteur || '—'}</td>
                  <td className="py-3 px-4 text-slate-700">{r.chauffeur || '—'}</td>
                  <td className="py-3 px-4 font-mono-tabular text-slate-800" dir="ltr">
                    {r.matricule || '—'}
                  </td>
                  <td className="py-3 px-4 text-slate-700">{r.destination || '—'}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onReprintRecord(r)}
                        className="h-8 px-2.5 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>إعادة طباعة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRestoreToForm(r)}
                        className="h-8 px-2.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <ArrowDownToLine className="w-3.5 h-3.5" />
                        <span>استرداد</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(r.id)}
                        aria-label="حذف السجل"
                        className="h-8 w-8 rounded-md border border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
