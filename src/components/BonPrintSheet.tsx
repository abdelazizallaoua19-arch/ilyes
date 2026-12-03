import React from 'react';
import { BonData, PrintSettings } from '../types';

interface BonPrintSheetProps {
  data: BonData;
  settings: PrintSettings;
  isPrintOnly?: boolean;
}

/**
 * Renders the 297mm x 210mm A4 Landscape print sheet matching 020202.
 * Supports three modes:
 * - 'full-vector': Crisp 1:1 reproduction of 020202 with live data placed on the dotted lines.
 * - 'full-image': Uses the uploaded 020202_page-0001_f9d445a3.jpg image as background with calibrated overlay.
 * - 'data-only': Shows a faint guide on screen, prints ONLY the dynamic data for pre-printed 020202 sheets.
 */
export const BonPrintSheet: React.FC<BonPrintSheetProps> = ({
  data,
  settings,
  isPrintOnly = false,
}) => {
  const isDataOnly = settings.mode === 'data-only';
  const isFullImage = settings.mode === 'full-image';

  // When printing in data-only mode, hide static template elements cleanly while preserving exact box layout
  const staticVisibilityClass = isDataOnly
    ? isPrintOnly
      ? 'opacity-0'
      : 'opacity-25'
    : 'opacity-100';

  const borderVisibilityClass = isDataOnly
    ? isPrintOnly
      ? 'border-transparent'
      : 'border-black/25'
    : 'border-black';

  const dataOffsetStyle: React.CSSProperties = {
    transform: `translate(${settings.offsetXmm}mm, ${settings.offsetYmm}mm)`,
    fontSize: `${settings.fontSizePt}pt`,
  };

  if (isFullImage) {
    return (
      <div
        dir="ltr"
        className="relative bg-white text-black select-none overflow-hidden"
        style={{
          width: '297mm',
          height: '210mm',
        }}
      >
        <img
          src="/assets/aistudio/020202_page-0001_f9d445a3.jpg"
          alt="صورة النموذج"
          className="absolute inset-0 w-full h-full object-fill pointer-events-none"
        />

        {/* Overlay calibrated to 020202_page-0001_f9d445a3.jpg */}
        <div
          className="absolute inset-0 pointer-events-none font-latin"
          style={dataOffsetStyle}
        >
          {/* BON N° */}
          <div
            className="absolute font-bold font-mono-tabular text-black text-center leading-none"
            style={{ left: '64.3%', top: '16.5%', width: '6.2%' }}
          >
            {data.bonNumber}
          </div>

          {/* DATE */}
          <div
            className="absolute font-bold font-mono-tabular text-black text-center leading-none"
            style={{ left: '75.5%', top: '16.5%', width: '8.8%' }}
          >
            {data.date}
          </div>

          {/* Block 1 fields */}
          <div
            className="absolute font-bold italic text-black text-center leading-none whitespace-nowrap overflow-hidden text-ellipsis"
            style={{ left: '70.5%', top: '21.7%', width: '19%' }}
          >
            {data.fournisseur}
          </div>
          <div
            className="absolute font-bold italic text-black text-center leading-none whitespace-nowrap overflow-hidden text-ellipsis"
            style={{ left: '70.5%', top: '25.1%', width: '19%' }}
          >
            {data.transporteur}
          </div>
          <div
            className="absolute font-bold italic text-black text-center leading-none whitespace-nowrap overflow-hidden text-ellipsis"
            style={{ left: '70.5%', top: '28.5%', width: '19%' }}
          >
            {data.chauffeur}
          </div>
          <div
            className="absolute font-bold italic font-mono-tabular text-black text-center leading-none whitespace-nowrap overflow-hidden text-ellipsis"
            style={{ left: '70.5%', top: '31.9%', width: '19%' }}
          >
            {data.matricule}
          </div>
          <div
            className="absolute font-bold italic text-black text-center leading-none whitespace-nowrap overflow-hidden text-ellipsis"
            style={{ left: '70.5%', top: '35.3%', width: '19%' }}
          >
            {data.destination}
          </div>

          {/* Block 2 optional fields */}
          {data.dechargeA && (
            <div
              className="absolute font-semibold text-black text-center leading-none whitespace-nowrap"
              style={{ left: '70.5%', top: '41.8%', width: '19%' }}
            >
              {data.dechargeA}
            </div>
          )}
          {data.heure && (
            <div
              className="absolute font-semibold font-mono-tabular text-black text-center leading-none whitespace-nowrap"
              style={{ left: '70.5%', top: '45.2%', width: '19%' }}
            >
              {data.heure}
            </div>
          )}
          {data.grappin && (
            <div
              className="absolute font-semibold text-black text-center leading-none whitespace-nowrap"
              style={{ left: '70.5%', top: '48.6%', width: '19%' }}
            >
              {data.grappin}
            </div>
          )}
          {data.aimant === 'non' && (
            <div
              className="absolute font-bold text-black text-center leading-none"
              style={{ left: '73.2%', top: '53.0%', width: '2.2%' }}
            >
              ✕
            </div>
          )}
          {data.aimant === 'oui' && (
            <div
              className="absolute font-bold text-black text-center leading-none"
              style={{ left: '84.8%', top: '53.0%', width: '2.2%' }}
            >
              ✕
            </div>
          )}
          {data.retour && (
            <div
              className="absolute font-semibold text-black text-center leading-none whitespace-nowrap"
              style={{ left: '70.5%', top: '56.5%', width: '19%' }}
            >
              {data.retour}
            </div>
          )}
          {data.qualite && (
            <div
              className="absolute font-semibold text-black text-center leading-none whitespace-nowrap"
              style={{ left: '70.5%', top: '59.9%', width: '19%' }}
            >
              {data.qualite}
            </div>
          )}
          {data.remarque && (
            <div
              className="absolute font-semibold text-black text-center leading-none whitespace-nowrap"
              style={{ left: '70.5%', top: '63.3%', width: '19%' }}
            >
              {data.remarque}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Exact 1:1 Vector/HTML template matching 020202_page-0001_f9d445a3.jpg (and data-only mode)
  const block1Rows = [
    { fr: 'FOURNISSEUR :', ar: 'المورد :', value: data.fournisseur, mono: false },
    { fr: 'TRANSPORTEUR :', ar: 'شركة النقل :', value: data.transporteur, mono: false },
    { fr: 'CHAUFFEUR :', ar: 'السائق :', value: data.chauffeur, mono: false },
    { fr: 'MATRICULE :', ar: 'لوحة الترقيم :', value: data.matricule, mono: true },
    { fr: 'DESTINATION :', ar: 'مكان الشحن :', value: data.destination, mono: false },
  ];

  const block2Rows = [
    { fr: 'DECHARGE A :', ar: 'منطقة التفريغ :', value: data.dechargeA, mono: false },
    { fr: 'HEURE :', ar: 'وقت التفريغ :', value: data.heure, mono: true },
    { fr: 'GRAPPIN :', ar: 'سائق الألة :', value: data.grappin, mono: false },
  ];

  const block3Rows = [
    { fr: 'RETOUR :', ar: 'للإرجاع', value: data.retour, mono: false },
    { fr: 'QUALITE :', ar: 'النوعية :', value: data.qualite, mono: false },
    { fr: 'REMARQUE :', ar: 'ملاحظات :', value: data.remarque, mono: false },
  ];

  return (
    <div
      dir="ltr"
      className="relative bg-white text-black select-none overflow-hidden font-latin"
      style={{
        width: '297mm',
        height: '210mm',
      }}
    >
      {/* Right-half slip container matching 020202_page-0001_f9d445a3.jpg */}
      <div
        className="absolute flex flex-col"
        style={{
          left: '169mm',
          top: '6mm',
          width: '121mm',
          height: '198mm',
        }}
      >
        {/* Main outer bordered form */}
        <div className={`border-2 ${borderVisibilityClass} flex flex-col flex-1`}>
          {/* Header Section */}
          <div className={`pt-2 pb-2 px-3 text-center ${staticVisibilityClass}`}>
            <div className="text-[11.5pt] font-bold underline tracking-tight leading-snug">
              SARL METAL STEEL COMPANY LTD SETIF
            </div>
            <div className="text-[10.5pt] font-bold underline mt-1.5 leading-snug">
              BON DE CIRCULATION
            </div>
            <div className="text-[11pt] font-bold underline leading-snug" style={{ fontFamily: 'Cairo, sans-serif' }}>
              وصل التنقل
            </div>
          </div>

          {/* BON N° and DATE row */}
          <div className="px-3 pt-1.5 pb-2.5 flex items-end gap-3 text-[9.5pt]">
            <div className="flex items-end gap-1.5 w-[44%]">
              <span className={`font-bold whitespace-nowrap ${staticVisibilityClass}`}>
                BON N° :
              </span>
              <div className="relative flex-1 min-w-0 flex items-end justify-center pb-[1px]">
                <span
                  className={`absolute inset-x-0 bottom-0 border-b border-dotted ${borderVisibilityClass}`}
                />
                <span
                  className="relative z-10 font-bold font-mono-tabular text-black leading-none pb-[2px]"
                  style={dataOffsetStyle}
                >
                  {data.bonNumber}
                </span>
              </div>
            </div>

            <div className="flex items-end gap-1.5 flex-1">
              <span className={`font-bold whitespace-nowrap ${staticVisibilityClass}`}>
                DATE :
              </span>
              <div className="relative flex-1 min-w-0 flex items-end justify-center pb-[1px]">
                <span
                  className={`absolute inset-x-0 bottom-0 border-b border-dotted ${borderVisibilityClass}`}
                />
                <span
                  className="relative z-10 font-bold font-mono-tabular text-black leading-none pb-[2px]"
                  style={dataOffsetStyle}
                >
                  {data.date}
                </span>
              </div>
            </div>
          </div>

          {/* Block 1: Main Dispatch Fields */}
          <div className="px-3 space-y-[2.2mm]">
            {block1Rows.map((row) => (
              <div
                key={row.fr}
                className="grid items-end gap-1.5"
                style={{ gridTemplateColumns: '31mm 1fr 24mm' }}
              >
                <span className={`text-[8.8pt] font-bold leading-none whitespace-nowrap ${staticVisibilityClass}`}>
                  {row.fr}
                </span>
                <div className="relative min-w-0 h-[5.5mm] flex items-end justify-center">
                  <span
                    className={`absolute inset-x-0 bottom-0 border-b-[1.5px] border-dotted ${borderVisibilityClass}`}
                  />
                  <span
                    className={`relative z-10 font-bold italic text-black text-center leading-none pb-[2px] whitespace-nowrap overflow-hidden text-ellipsis max-w-full ${
                      row.mono ? 'font-mono-tabular' : ''
                    }`}
                    style={dataOffsetStyle}
                  >
                    {row.value}
                  </span>
                </div>
                <span
                  className={`text-[9pt] font-bold text-right leading-none whitespace-nowrap ${staticVisibilityClass}`}
                  dir="rtl"
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                >
                  {row.ar}
                </span>
              </div>
            ))}
          </div>

          {/* Horizontal Black Line under Block 1 middle column */}
          <div className="px-3 py-[3mm]">
            <div
              className="grid gap-1.5"
              style={{ gridTemplateColumns: '31mm 1fr 24mm' }}
            >
              <div />
              <div className={`border-b-2 ${borderVisibilityClass}`} />
              <div />
            </div>
          </div>

          {/* Block 2: Discharge & Crane Fields */}
          <div className="px-3 space-y-[2.2mm]">
            {block2Rows.map((row) => (
              <div
                key={row.fr}
                className="grid items-end gap-1.5"
                style={{ gridTemplateColumns: '31mm 1fr 24mm' }}
              >
                <span className={`text-[8.8pt] font-bold leading-none whitespace-nowrap ${staticVisibilityClass}`}>
                  {row.fr}
                </span>
                <div className="relative min-w-0 h-[5.2mm] flex items-end justify-center">
                  <span
                    className={`absolute inset-x-0 bottom-0 border-b-[1.5px] border-dotted ${borderVisibilityClass}`}
                  />
                  {row.value && (
                    <span
                      className={`relative z-10 font-semibold text-black text-center leading-none pb-[2px] whitespace-nowrap overflow-hidden text-ellipsis max-w-full ${
                        row.mono ? 'font-mono-tabular' : ''
                      }`}
                      style={dataOffsetStyle}
                    >
                      {row.value}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[9pt] font-bold text-right leading-none whitespace-nowrap ${staticVisibilityClass}`}
                  dir="rtl"
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                >
                  {row.ar}
                </span>
              </div>
            ))}

            {/* AIMANT Checkboxes Row */}
            <div
              className="grid items-center gap-1.5 py-[1mm]"
              style={{ gridTemplateColumns: '31mm 1fr 24mm' }}
            >
              <span className={`text-[8.8pt] font-bold leading-none whitespace-nowrap ${staticVisibilityClass}`}>
                AIMANT :
              </span>
              <div className="flex items-center justify-between px-1">
                <div className={`w-[9mm] h-[5mm] border ${borderVisibilityClass} flex items-center justify-center`}>
                  {data.aimant === 'non' && (
                    <span className="font-bold text-[10pt] leading-none" style={dataOffsetStyle}>
                      ✓
                    </span>
                  )}
                </div>
                <div className={`flex flex-col items-center leading-tight text-[7.5pt] font-bold ${staticVisibilityClass}`}>
                  <span style={{ fontFamily: 'Cairo, sans-serif' }}>لا</span>
                  <span>NON</span>
                </div>
                <div className={`flex flex-col items-center leading-tight text-[7.5pt] font-bold ${staticVisibilityClass}`}>
                  <span style={{ fontFamily: 'Cairo, sans-serif' }}>نعم</span>
                  <span>OUI</span>
                </div>
                <div className={`w-[9mm] h-[5mm] border ${borderVisibilityClass} flex items-center justify-center`}>
                  {data.aimant === 'oui' && (
                    <span className="font-bold text-[10pt] leading-none" style={dataOffsetStyle}>
                      ✓
                    </span>
                  )}
                </div>
              </div>
              <span
                className={`text-[9pt] font-bold text-right leading-none whitespace-nowrap ${staticVisibilityClass}`}
                dir="rtl"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                المغناطيس :
              </span>
            </div>

            {/* Block 3: Retour, Qualite, Remarque */}
            {block3Rows.map((row) => (
              <div
                key={row.fr}
                className="grid items-end gap-1.5"
                style={{ gridTemplateColumns: '31mm 1fr 24mm' }}
              >
                <span className={`text-[8.8pt] font-bold leading-none whitespace-nowrap ${staticVisibilityClass}`}>
                  {row.fr}
                </span>
                <div className="relative min-w-0 h-[5.2mm] flex items-end justify-center">
                  <span
                    className={`absolute inset-x-0 bottom-0 border-b-[1.5px] border-dotted ${borderVisibilityClass}`}
                  />
                  {row.value && (
                    <span
                      className="relative z-10 font-semibold text-black text-center leading-none pb-[2px] whitespace-nowrap overflow-hidden text-ellipsis max-w-full"
                      style={dataOffsetStyle}
                    >
                      {row.value}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[9pt] font-bold text-right leading-none whitespace-nowrap ${staticVisibilityClass}`}
                  dir="rtl"
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                >
                  {row.ar}
                </span>
              </div>
            ))}
          </div>

          {/* Signature Boxes */}
          <div className={`mt-auto grid grid-cols-2 border-t-2 ${borderVisibilityClass} ${staticVisibilityClass}`}>
            <div className={`border-r-2 ${borderVisibilityClass} h-[26mm] pt-1.5 text-center`}>
              <div className="text-[9pt] font-semibold">CONTROLEUR</div>
              <div className="text-[9pt] font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                ختم المراقب
              </div>
            </div>
            <div className="h-[26mm] pt-1.5 text-center">
              <div className="text-[9pt] font-semibold">CHAUFFEUR</div>
              <div className="text-[9pt] font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                إمضاء السائق
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Instructions Box */}
        <div
          dir="rtl"
          className={`mt-[2.5mm] border-2 ${borderVisibilityClass} px-2.5 py-1.5 text-[7.8pt] leading-[1.45] font-medium ${staticVisibilityClass}`}
          style={{ fontFamily: 'Cairo, sans-serif' }}
        >
          <div>- على المراقب مرافقة الشاحنة حتى خروجها من المصنع</div>
          <div>- ممنوع على السائق النزول من الشاحنة</div>
          <div>- لا يسلم وصل الميزان الى السائق في حالة نقصان اي المعلومة</div>
          <div className="pr-2">او عدم خضوع الشاحنة للمسح بالمغناطيس حتى حضور المراقب</div>
        </div>
      </div>
    </div>
  );
};
