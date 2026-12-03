import React, { useState } from 'react';
import { Download, ExternalLink, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="h-9 sm:h-10 px-3 sm:px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        title="تثبيت التطبيق على جهازك للعمل دون اتصال"
      >
        <Download className="w-4 h-4 text-[#1E40AF]" />
        <span>تثبيت التطبيق</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl border border-slate-200 text-right"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-[#1E40AF]" />
                <h3 className="text-base font-bold text-slate-900">
                  تثبيت تطبيق وصل التنقل
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-slate-700 leading-relaxed">
              {isInIframe && (
                <div className="rounded-lg bg-blue-50 border border-blue-200 p-3.5 text-slate-800 space-y-2.5">
                  <p className="font-semibold text-[#1E40AF]">
                    المتصفح يمنع تثبيت التطبيقات من داخل نافذة المعاينة المدمجة.
                  </p>
                  <p className="text-xs text-slate-600">
                    افتح التطبيق أولاً في نافذة متصفح مستقلة، ثم اضغط على زر التثبيت أو أيقونة التثبيت في شريط العناوين.
                  </p>
                  <a
                    href={typeof window !== 'undefined' ? window.location.href : '/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1E40AF] hover:bg-[#1E3A8A] px-3.5 py-2 text-xs font-semibold text-white transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>فتح التطبيق في نافذة مستقلة</span>
                  </a>
                </div>
              )}

              {isIOS ? (
                <div className="space-y-2">
                  <p className="font-semibold text-slate-900">
                    التثبيت على iPhone / iPad (متصفح Safari):
                  </p>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-600">
                    <li>
                      افتح التطبيق في متصفح <strong>Safari</strong> ثم اضغط على زر{' '}
                      <strong>المشاركة (Share)</strong> في شريط الأدوات.
                    </li>
                    <li>
                      مرّر للأسفل واختر{' '}
                      <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
                    </li>
                    <li>
                      اضغط على <strong>إضافة (Add)</strong> ليظهر التطبيق على شاشتك ويعمل دون إنترنت.
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="font-semibold text-slate-900">
                    التثبيت على كروم الكمبيوتر (Chrome):
                  </p>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-600">
                    <li>
                      اضغط على أيقونة التثبيت (شاشة مع سهم) في يمين أو يسار شريط العناوين بالأعلى.
                    </li>
                    <li>
                      أو من قائمة كروم (<strong>⋮</strong>) اختر{' '}
                      <strong>البث والحفظ والمشاركة (Cast, save, and share)</strong> ثم{' '}
                      <strong>تثبيت الصفحة كتطبيق (Install page as app)</strong>.
                    </li>
                  </ol>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-5 w-full rounded-lg bg-slate-100 hover:bg-slate-200 py-2.5 text-sm font-semibold text-slate-800 transition-colors cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </>
  );
};
