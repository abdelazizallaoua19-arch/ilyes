import React, { useRef, useState } from 'react';
import {
  ArrowDownToLine,
  Download,
  Edit3,
  Plus,
  Search,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { Supplier } from '../types';

interface SuppliersManagerProps {
  suppliers: Supplier[];
  onLoadSupplier: (supplier: Supplier) => void;
  onAddOrUpdateSupplier: (
    payload: Omit<Supplier, 'id' | 'usageCount' | 'createdAt' | 'updatedAt'>,
    editingId?: string
  ) => void;
  onDeleteSupplier: (id: string) => void;
  onImportSuppliers: (imported: Supplier[]) => void;
}

const emptyForm = {
  fournisseur: '',
  transporteur: '',
  chauffeur: '',
  matricule: '',
  destination: '',
};

export const SuppliersManager: React.FC<SuppliersManagerProps> = ({
  suppliers,
  onLoadSupplier,
  onAddOrUpdateSupplier,
  onDeleteSupplier,
  onImportSuppliers,
}) => {
  const [query, setQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [formState, setFormState] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = suppliers.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      s.fournisseur.toLowerCase().includes(q) ||
      s.transporteur.toLowerCase().includes(q) ||
      s.chauffeur.toLowerCase().includes(q) ||
      s.matricule.toLowerCase().includes(q) ||
      s.destination.toLowerCase().includes(q)
    );
  });

  const openCreateModal = () => {
    setEditingId(undefined);
    setFormState(emptyForm);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (supplier: Supplier) => {
    setEditingId(supplier.id);
    setFormState({
      fournisseur: supplier.fournisseur,
      transporteur: supplier.transporteur,
      chauffeur: supplier.chauffeur,
      matricule: supplier.matricule,
      destination: supplier.destination,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.fournisseur.trim()) {
      setFormError('يرجى إدخال اسم المورد على الأقل.');
      return;
    }
    onAddOrUpdateSupplier(
      {
        fournisseur: formState.fournisseur.trim(),
        transporteur: formState.transporteur.trim(),
        chauffeur: formState.chauffeur.trim(),
        matricule: formState.matricule.trim(),
        destination: formState.destination.trim(),
      },
      editingId
    );
    setIsModalOpen(false);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(suppliers, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'suppliers-database.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (item) => item && typeof item.fournisseur === 'string' && item.fournisseur.trim()
          );
          onImportSuppliers(valid);
        }
      } catch {
        setFormError('تعذر قراءة ملف النسخة الاحتياطية.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="bg-white/92 backdrop-blur-md border border-white/70 rounded-xl shadow-xl shadow-slate-950/20 overflow-hidden">
      {/* Toolbar */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">قاعدة بيانات الموردين</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            تخزين بيانات الموردين وشركات النقل والسائقين محلياً واستردادها بنقرة واحدة إلى الواجهة
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-64 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="بحث بالمورد، السائق، اللوحة..."
              className="w-full h-10 pr-9 pl-3 rounded-lg border border-slate-300 text-sm focus:border-[#1E40AF] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="h-10 px-4 rounded-lg bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة مورد</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            disabled={suppliers.length === 0}
            className="h-10 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تصدير</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-10 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>استيراد</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </div>

      {/* Table or Empty State */}
      {suppliers.length === 0 ? (
        <div className="py-16 px-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">لا يوجد موردون محفوظون بعد</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1">
            عند تعبئة بيانات أي مورد في واجهة الوصولات والضغط على "حفظ المورد" أو "طباعة"، سيتم تخزينه هنا تلقائياً لاسترداده في أي وقت.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-5 h-10 px-4 rounded-lg bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة أول مورد</span>
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 px-6 text-center text-sm text-slate-500">
          لا توجد نتائج مطابقة للبحث "{query}"
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">المورد (Fournisseur)</th>
                <th className="py-3 px-4 whitespace-nowrap">شركة النقل</th>
                <th className="py-3 px-4 whitespace-nowrap">السائق</th>
                <th className="py-3 px-4 whitespace-nowrap">لوحة الترقيم</th>
                <th className="py-3 px-4 whitespace-nowrap">مكان الشحن</th>
                <th className="py-3 px-4 whitespace-nowrap text-center">الاستخدام</th>
                <th className="py-3 px-4 whitespace-nowrap text-left">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900">{s.fournisseur}</td>
                  <td className="py-3 px-4 text-slate-700">{s.transporteur || '—'}</td>
                  <td className="py-3 px-4 text-slate-700">{s.chauffeur || '—'}</td>
                  <td className="py-3 px-4 font-mono-tabular text-slate-800" dir="ltr">
                    {s.matricule || '—'}
                  </td>
                  <td className="py-3 px-4 text-slate-700">{s.destination || '—'}</td>
                  <td className="py-3 px-4 text-center font-mono-tabular text-slate-600">
                    {s.usageCount}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onLoadSupplier(s)}
                        className="h-8 px-3 rounded-md bg-blue-50 hover:bg-blue-100 text-[#1E40AF] text-xs font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <ArrowDownToLine className="w-3.5 h-3.5" />
                        <span>استرداد للواجهة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(s)}
                        aria-label="تعديل"
                        className="h-8 w-8 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSupplier(s.id)}
                        aria-label="حذف"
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

      {/* Add / Edit Supplier Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg overflow-hidden shadow-xl">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? 'تعديل بيانات المورد' : 'إضافة مورد جديد'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
              {formError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  المورد (Fournisseur) *
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={formState.fournisseur}
                  onChange={(e) => setFormState({ ...formState, fournisseur: e.target.value })}
                  placeholder="SON ADEL CHARAA BIRELARCH"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1E40AF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  شركة النقل (Transporteur)
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={formState.transporteur}
                  onChange={(e) => setFormState({ ...formState, transporteur: e.target.value })}
                  placeholder="GASSA"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1E40AF] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    السائق (Chauffeur)
                  </label>
                  <input
                    type="text"
                    dir="auto"
                    value={formState.chauffeur}
                    onChange={(e) => setFormState({ ...formState, chauffeur: e.target.value })}
                    placeholder="AMIRA ABDELGHANI"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1E40AF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    لوحة الترقيم (Matricule)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={formState.matricule}
                    onChange={(e) => setFormState({ ...formState, matricule: e.target.value })}
                    placeholder="00263-509-43"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono-tabular focus:border-[#1E40AF] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  مكان الشحن (Destination)
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={formState.destination}
                  onChange={(e) => setFormState({ ...formState, destination: e.target.value })}
                  placeholder="BIR EL ARCH"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1E40AF] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="h-10 px-4 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-[#1E40AF] hover:bg-[#1E3A8A] text-sm font-semibold text-white cursor-pointer"
                >
                  {editingId ? 'حفظ التعديلات' : 'حفظ المورد'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
