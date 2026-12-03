import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { BonData, PrintMode, PrintSettings } from '../types';
import { BonPrintSheet } from './BonPrintSheet';

interface PrintPreviewPaneProps {
  data: BonData;
  settings: PrintSettings;
  onUpdateSettings: (partial: Partial<PrintSettings>) => void;
}

// A4 Landscape in px at 96dpi: 297mm = 1122.52px, 210mm = 793.7px
const PAGE_WIDTH_PX = 1122.52;
const PAGE_HEIGHT_PX = 793.7;

export const PrintPreviewPane: React.FC<PrintPreviewPaneProps> = ({
  data,
  settings,
  onUpdateSettings,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(640);
  const [viewportHeight, setViewportHeight] = useState(
    typeof window !== 'undefined' ? window.innerHeight : 900
  );
  const [zoomToSlip, setZoomToSlip] = useState(false);
  const [showCalibration, setShowCalibration] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      setContainerWidth(el.clientWidth);
      setViewportHeight(window.innerHeight);
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    window.addEventListener('resize', updateSize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  // Fit inside both available column width and viewport height on desktop
  const effectiveTargetWidth = zoomToSlip ? PAGE_WIDTH_PX * 0.46 : PAGE_WIDTH_PX;
  const maxPreviewHeight = Math.max(360, viewportHeight - 290);
  const scaleByWidth = (containerWidth - 24) / effectiveTargetWidth;
  const scaleByHeight = maxPreviewHeight / PAGE_HEIGHT_PX;
  const scale = Math.min(1, Math.max(0.25, Math.min(scaleByWidth, scaleByHeight)));
  const scaledHeight = PAGE_HEIGHT_PX * scale;

  const modes: { id: PrintMode; label: string }[] = [
    { id: 'full-vector', label: 'قالب النموذج دقيق' },
    { id: 'full-image', label: 'صورة النموذج' },
    { id: 'data-only', label: 'البيانات فقط' },
  ];

  return (
    <div className="bg-white/92 backdrop-blur-md border border-white/70 rounded-xl shadow-xl shadow-slate-950/20 overflow-hidden flex flex-col">
      {/* Preview Toolbar */}
      <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5 bg-slate-50/70">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onUpdateSettings({ mode: m.id })}
              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                settings.mode === m.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomToSlip((v) => !v)}
            className="h-8 px-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            {zoomToSlip ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>عرض الورقة كاملة</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>تكبير الوصل</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowCalibration((v) => !v)}
            className={`h-8 px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              showCalibration
                ? 'border-[#1E40AF] bg-blue-50 text-[#1E40AF]'
                : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-700'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>ضبط الموقع</span>
          </button>
        </div>
      </div>

      {/* Calibration Controls */}
      {showCalibration && (
        <div className="px-4 py-3 border-b border-slate-200 bg-blue-50/40 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 font-semibold text-slate-700">
              <span>إزاحة أفقية (X):</span>
              <input
                type="number"
                step="0.5"
                min="-30"
                max="30"
                dir="ltr"
                value={settings.offsetXmm}
                onChange={(e) =>
                  onUpdateSettings({ offsetXmm: parseFloat(e.target.value) || 0 })
                }
                className="w-16 h-8 px-2 rounded border border-slate-300 bg-white text-center font-mono-tabular"
              />
              <span className="text-slate-500">mm</span>
            </label>

            <label className="flex items-center gap-2 font-semibold text-slate-700">
              <span>إزاحة عمودية (Y):</span>
              <input
                type="number"
                step="0.5"
                min="-30"
                max="30"
                dir="ltr"
                value={settings.offsetYmm}
                onChange={(e) =>
                  onUpdateSettings({ offsetYmm: parseFloat(e.target.value) || 0 })
                }
                className="w-16 h-8 px-2 rounded border border-slate-300 bg-white text-center font-mono-tabular"
              />
              <span className="text-slate-500">mm</span>
            </label>

            <label className="flex items-center gap-2 font-semibold text-slate-700">
              <span>حجم الخط:</span>
              <input
                type="number"
                step="0.5"
                min="8"
                max="16"
                dir="ltr"
                value={settings.fontSizePt}
                onChange={(e) =>
                  onUpdateSettings({ fontSizePt: parseFloat(e.target.value) || 11 })
                }
                className="w-16 h-8 px-2 rounded border border-slate-300 bg-white text-center font-mono-tabular"
              />
              <span className="text-slate-500">pt</span>
            </label>
          </div>

          <button
            type="button"
            onClick={() => onUpdateSettings({ offsetXmm: 0, offsetYmm: 0, fontSizePt: 11 })}
            className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة ضبط</span>
          </button>
        </div>
      )}

      {/* Scaled A4 Landscape Preview Viewport */}
      <div
        ref={containerRef}
        className="p-3 bg-slate-200/60 flex justify-center overflow-hidden"
      >
        <div
          dir="ltr"
          className="relative bg-white shadow-md border border-slate-300 overflow-hidden"
          style={{
            width: `${effectiveTargetWidth * scale}px`,
            height: `${scaledHeight}px`,
          }}
        >
          <div
            className="absolute top-0 left-0"
            style={{
              width: `${PAGE_WIDTH_PX}px`,
              height: `${PAGE_HEIGHT_PX}px`,
              transform: zoomToSlip
                ? `scale(${scale}) translateX(-${PAGE_WIDTH_PX * 0.54}px)`
                : `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            <BonPrintSheet data={data} settings={settings} isPrintOnly={false} />
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <div className="px-4 py-2 border-t border-slate-200 bg-white text-xs text-slate-500 flex items-center justify-between gap-2">
        <span>
          {settings.mode === 'data-only'
            ? 'وضع الطباعة على ورق النموذج مطبوع مسبقاً — لن تطبع الحدود والعناوين عند الطباعة.'
            : 'معاينة حية لورقة الطباعة A4 أفقية مطابقة لتنسيق النموذج.'}
        </span>
        <span className="font-mono-tabular text-slate-400 shrink-0" dir="ltr">
          297 × 210 mm
        </span>
      </div>
    </div>
  );
};
