import React, { useState, useEffect } from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  AlertTriangle,
  Clock,
  Sparkles,
  Camera,
  CheckCircle2,
  BookmarkCheck,
  Calendar,
  AlertOctagon,
  ShieldCheck,
  HelpCircle,
  Pill,
  ShoppingBag,
  BookOpen,
  FileText,
  Volume2,
  Home,
  RefreshCw,
} from 'lucide-react';
import { AppLanguage, MedicineAnalysisResult, SeniorSettings } from '../types';
import { speechService } from '../services/speechService';
import { TRANSLATIONS } from '../i18n/translations';

interface MedicineResultViewProps {
  result: MedicineAnalysisResult;
  imagePreview?: string;
  settings: SeniorSettings;
  onScanAnother: (options?: { isFlipSecondSide?: boolean }) => void;
}

export const MedicineResultView: React.FC<MedicineResultViewProps> = ({
  result,
  imagePreview,
  settings,
  onScanAnother,
}) => {
  const lang: AppLanguage = settings.language === 'en' ? 'en' : 'vi';
  const t = TRANSLATIONS[lang].result;
  const isEn = lang === 'en';

  const [speechState, setSpeechState] = useState<{ isSpeaking: boolean; isPaused: boolean }>({
    isSpeaking: false,
    isPaused: false,
  });
  const [showFullScript, setShowFullScript] = useState(false);

  const rawType = (result.item_type || result.item_category || '').toUpperCase();
  const isMedicine = rawType.includes('MEDICINE') || rawType.includes('THUỐC');
  const isPersonalItem =
    rawType.includes('PERSONAL') ||
    rawType.includes('HOUSEHOLD') ||
    rawType.includes('GIA DỤNG') ||
    rawType.includes('VÍ') ||
    rawType.includes('ĐIỆN THOẠI') ||
    rawType.includes('CHÌA KHÓA') ||
    rawType.includes('KÍNH') ||
    rawType.includes('ĐIỀU KHIỂN') ||
    rawType.includes('QUẠT') ||
    rawType.includes('NỒI');
  const isConsumerGoods = !isMedicine && !isPersonalItem;

  const isNeedSecondSide = result.status === 'need_second_side' && !isPersonalItem && (isMedicine || isConsumerGoods);
  const packagingCheckText = `${result.expiry_date || ''} ${result.safety_alert || ''} ${result.speech_text || ''} ${result.expiration_info?.expiry_date_text || ''}`.toLowerCase();
  const isXemBaoBi = Boolean(
    isNeedSecondSide && (
      packagingCheckText.includes('bao bì') ||
      packagingCheckText.includes('see packaging') ||
      packagingCheckText.includes('printed on')
    )
  );
  const isSuccess = (!result.status || result.status === 'success' || (result.status === 'need_second_side' && isPersonalItem));
  const isIndividualPack = result.status === 'individual_pack';
  const isCrossMismatch = result.status === 'cross_product_mismatch' || result.is_cross_mismatch;
  const isUnclear = result.status === 'unclear';
  const isNotFound = result.status === 'not_found';
  const isUnclearOrNotFound = isUnclear || isNotFound;

  const isExpired = Boolean(result.is_expired || result.expiration_info?.status === 'EXPIRED');
  const isValid = !isExpired && result.expiration_info?.status === 'VALID';
  const isHsdUnclear = !isExpired && result.expiration_info?.status === 'UNCLEAR';
  const shouldShowExpiration = isSuccess && !isPersonalItem && result.expiration_info?.status !== 'NOT_APPLICABLE';

  const stripExpPrefix = (val: string) =>
    val.replace(/^(HSD|EXP|Expiry|Best Before)\s*:\s*/i, '').trim();
  const stripMfgPrefix = (val: string) =>
    val.replace(/^(NSX|MFG|MFD|PROD)\s*:\s*/i, '').trim();

  const getFullSpeechText = () => {
    let script = (result.speech_text || result.speech_script || '').trim();
    if (result.status === 'unclear' || result.status === 'not_found') {
      return script || t.fallbackUnclearSpeech;
    }

    const expiryDateText = result.expiration_info?.expiry_date_text || result.expiry_date || '';
    const hasDetectedDate = Boolean(
      expiryDateText &&
      /\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}|\d{1,2}[\/\-\.]\d{2,4}|\b(January|February|March|April|May|June|July|August|September|October|November|December|tháng)\b/i.test(expiryDateText)
    );
    const mentionsExp = /hạn\s*sử\s*dụng|hết\s*hạn|còn\s*hạn|expiry|expired|best\s*before|use\s*by/i.test(script);
    const mentionsDate = /\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}|\d{1,2}\s*tháng\s*\d{1,2}|\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/i.test(script);

    if (isExpired) {
      if (!/hết\s*hạn|expired/i.test(script)) {
        const cleanDate = stripExpPrefix(expiryDateText);
        script = `${t.speechExpiredPrefix(cleanDate)} ${script}`;
      }
    } else if (isValid && hasDetectedDate) {
      if (!mentionsExp || !mentionsDate) {
        const cleanDate = stripExpPrefix(expiryDateText);
        script = `${script} ${t.speechValidSuffix(cleanDate)}`;
      }
    } else if (isHsdUnclear && !isPersonalItem && (isMedicine || isConsumerGoods)) {
      if (!mentionsExp && !/chưa rõ|chưa thấy|unclear|not clear|cannot tell/i.test(script)) {
        script = `${script} ${t.speechUnclearSuffix}`;
      }
    }

    if (isEn) {
      return script
        .replace(/\bHSD\b/gi, 'expiry date')
        .replace(/\bEXP\b/gi, 'expiry date')
        .replace(/\bNSX\b/gi, 'manufacture date')
        .replace(/\bMFG\b/gi, 'manufacture date')
        .trim();
    }

    return script
      .replace(/\bHSD\b/g, 'hạn sử dụng')
      .replace(/\bNSX\b/g, 'ngày sản xuất')
      .replace(/\bEXP\b/g, 'hạn sử dụng')
      .replace(/\bMFG\b/g, 'ngày sản xuất')
      .replace(/nhé\s+ạ/gi, 'ạ')
      .replace(/nhé\s+bác/gi, 'Bác ạ')
      .trim();
  };

  // Auto-play spoken result immediately when displayed
  useEffect(() => {
    const unsubscribe = speechService.subscribe((state) => {
      setSpeechState(state);
    });

    const fullText = getFullSpeechText();
    let timer: any = null;
    if (fullText) {
      speechService.stop();
      timer = setTimeout(() => {
        speechService.speak(fullText, settings.speechRate || 0.85, lang);
      }, 50);
    }

    return () => {
      if (timer) clearTimeout(timer);
      speechService.stop();
      unsubscribe();
    };
  }, [result, lang]);

  const handleMainSpeechControl = () => {
    if (speechState.isSpeaking) {
      speechService.stop();
    } else {
      speechService.speak(getFullSpeechText(), settings.speechRate || 0.85, lang);
    }
  };

  const handleSpeakOnlyHSD = (e: React.MouseEvent) => {
    e.stopPropagation();
    let text = '';
    const mfgText = stripMfgPrefix(result.detected_mfg_date || result.mfg_date || result.expiration_info?.mfg_date_text || '');
    const shelfLifeText = result.detected_shelf_life || result.shelf_life_text || result.expiration_info?.shelf_life_text;
    const cleanExpiry = stripExpPrefix(result.expiration_info?.expiry_date_text || result.expiry_date || '');

    if (isExpired || result.expiration_info?.status === 'EXPIRED') {
      text = t.onlyHsdExpired(result.product_name, cleanExpiry);
    } else if (isValid || result.expiration_info?.status === 'VALID') {
      if (mfgText && shelfLifeText) {
        text = t.onlyHsdValidCalc(mfgText, shelfLifeText, cleanExpiry);
      } else {
        text = t.onlyHsdValid(cleanExpiry);
      }
    } else {
      text = t.onlyHsdUnclear;
    }
    speechService.speak(text, settings.speechRate || 0.85, lang);
  };

  const usageSummaryText = result.usage_summary || result.primary_purpose || result.primary_function || '';

  const defaultUsageFallback = isIndividualPack
    ? (isMedicine ? t.fallbackSingleMedUsage : t.fallbackSingleFoodUsage)
    : isCrossMismatch
    ? t.fallbackMismatchUsage
    : isMedicine
    ? t.fallbackMedUsage
    : isPersonalItem
    ? t.fallbackPersonalUsage
    : t.fallbackOtherUsage;

  const usageInstructionsText =
    result.usage_instructions ||
    result.usage_instruction ||
    result.how_to_use ||
    defaultUsageFallback;

  const cleanedUsageInstructions = isEn
    ? usageInstructionsText
    : usageInstructionsText.replace(/nhé\s+ạ/gi, 'ạ').replace(/nhé\s+bác/gi, 'Bác ạ');

  const hasSpecificSafetyAlert =
    (isSuccess || isIndividualPack || isCrossMismatch) &&
    !isExpired &&
    Boolean(
      result.safety_alert &&
        result.safety_alert.trim().length > 0 &&
        !result.safety_alert.toLowerCase().includes('bình thường') &&
        !result.safety_alert.toLowerCase().includes('không có cảnh báo') &&
        !result.safety_alert.toLowerCase().includes('không có lưu ý') &&
        !result.safety_alert.toLowerCase().includes('no alert')
    );

  const speechScriptText = isEn
    ? (result.speech_text || result.speech_script || '')
    : (result.speech_text || result.speech_script || '').replace(/nhé\s+ạ/gi, 'ạ').replace(/nhé\s+bác/gi, 'Bác ạ');

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-5 pb-6 pt-3 px-3 sm:px-4">
      {/* Visual Header Confirmation & Category */}
      {isSuccess ? (
        <div className="flex items-center justify-between gap-2 bg-[#E6F4EA] border-2 border-[#34A853] rounded-[22px] px-4 sm:px-5 py-3 shadow-sm">
          <div className="flex items-center gap-2.5 text-[#137333]">
            <CheckCircle2 className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" strokeWidth={2.75} />
            <span className="text-base sm:text-xl font-black">
              {isPersonalItem ? t.statusPersonal : t.statusPackaging}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-black bg-[#137333] text-white px-3 py-1 rounded-full shrink-0">
            <BookmarkCheck className="w-4 h-4" />
            <span>{t.savedBadge}</span>
          </div>
        </div>
      ) : isCrossMismatch ? (
        <div className="flex items-center justify-between gap-2 bg-red-50 border-2 border-red-500 rounded-[22px] px-4 sm:px-5 py-3 shadow-sm">
          <div className="flex items-center gap-2.5 text-red-900">
            <AlertOctagon className="w-6 h-6 sm:w-7 sm:h-7 text-red-700 shrink-0" strokeWidth={2.75} />
            <span className="text-base sm:text-xl font-black">
              {t.statusMismatch}
            </span>
          </div>
          <span className="text-xs sm:text-sm font-black bg-red-200 text-red-950 px-3 py-1 rounded-full shrink-0">
            {t.statusMismatchBadge}
          </span>
        </div>
      ) : isIndividualPack ? (
        <div className={`flex items-center justify-between gap-2 ${isMedicine ? 'bg-red-50 border-2 border-red-400' : 'bg-amber-50 border-2 border-amber-400'} rounded-[22px] px-4 sm:px-5 py-3 shadow-sm`}>
          <div className={`flex items-center gap-2.5 ${isMedicine ? 'text-red-950' : 'text-amber-950'}`}>
            <AlertTriangle className={`w-6 h-6 sm:w-7 sm:h-7 ${isMedicine ? 'text-red-700' : 'text-amber-700'} shrink-0`} strokeWidth={2.75} />
            <span className="text-base sm:text-xl font-black">
              {isMedicine ? t.statusSingleMed : t.statusSingleFood}
            </span>
          </div>
          <span className={`text-xs sm:text-sm font-black ${isMedicine ? 'bg-red-200 text-red-950' : 'bg-amber-200 text-amber-950'} px-3 py-1 rounded-full shrink-0`}>
            {t.statusSingleBadge}
          </span>
        </div>
      ) : !isNeedSecondSide ? (
        <div className="flex items-center justify-between gap-2 bg-amber-50 border-2 border-amber-400 rounded-[22px] px-4 sm:px-5 py-3 shadow-sm">
          <div className="flex items-center gap-2.5 text-amber-950">
            <AlertTriangle className="w-6 h-6 sm:w-7 sm:h-7 text-amber-700 shrink-0" strokeWidth={2.75} />
            <span className="text-base sm:text-xl font-black">
              {isUnclear ? t.statusUnclear : t.statusNotFound}
            </span>
          </div>
          <span className="text-xs sm:text-sm font-black bg-amber-200 text-amber-950 px-3 py-1 rounded-full shrink-0">
            {t.statusRetakeBadge}
          </span>
        </div>
      ) : null}

      {/* Optional Captured Image Thumbnail */}
      {imagePreview && (
        <div className="bg-white border-4 border-[#C2410C]/20 rounded-[26px] p-4 flex items-center gap-4 shadow-sm">
          <img
            src={imagePreview}
            alt={t.capturedAlt}
            className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-[18px] border-2 border-gray-300 shrink-0"
          />
          <div className="flex-1">
            <span className="bg-[#C2410C] text-white px-3.5 py-1 rounded-full text-sm font-black">
              {t.justCapturedBadge}
            </span>
            <p className="text-lg text-[#1A1A1A] font-bold mt-1.5">
              {isSuccess
                ? (isPersonalItem ? t.thumbSuccessPersonal : t.thumbSuccessItem)
                : isCrossMismatch
                ? t.thumbMismatch
                : isNeedSecondSide
                ? t.thumbSecondSide
                : isIndividualPack
                ? (isMedicine ? t.thumbSingleMed : t.thumbSingleFood)
                : isUnclear
                ? t.thumbUnclear
                : t.thumbNotFound}
            </p>
          </div>
        </div>
      )}

      {/* SPECIAL PROMPT BANNER FOR CROSS PRODUCT MISMATCH */}
      {isCrossMismatch && (
        <div className="bg-red-50 border-4 border-red-600 p-5 sm:p-7 rounded-[28px] flex flex-col gap-2 shadow-md">
          <div className="flex items-center gap-3 text-red-900">
            <AlertOctagon className="w-8 h-8 shrink-0 text-red-700" strokeWidth={3} />
            <h3 className="text-xl sm:text-3xl font-black tracking-tight">
              {t.mismatchTitle}
            </h3>
          </div>
          <p className="text-lg sm:text-2xl font-black text-red-950 leading-snug">
            {t.mismatchDesc}
          </p>
        </div>
      )}

      {/* SPECIAL PROMPT BANNER FOR NEED_SECOND_SIDE */}
      {isNeedSecondSide && (
        <div className="bg-blue-50 border-4 border-blue-500 p-5 sm:p-7 rounded-[28px] flex flex-col gap-2 shadow-md">
          <div className="flex items-center gap-3 text-blue-900">
            <RotateCcw className="w-8 h-8 shrink-0 text-blue-700" strokeWidth={3} />
            <h3 className="text-xl sm:text-3xl font-black tracking-tight">
              {isXemBaoBi ? t.seePackagingTitle : t.secondSideTitle}
            </h3>
          </div>
          <p className="text-lg sm:text-2xl font-black text-blue-950 leading-snug">
            {isXemBaoBi ? t.seePackagingDesc : t.secondSideDesc}
          </p>
        </div>
      )}

      {/* SPECIAL SAFETY CARD FOR INDIVIDUAL_PACK */}
      {isIndividualPack && (
        isMedicine ? (
          <div className="bg-red-50 border-4 border-red-600 p-5 sm:p-7 rounded-[28px] flex flex-col gap-2 shadow-md">
            <div className="flex items-center gap-3 text-red-900">
              <AlertOctagon className="w-8 h-8 shrink-0 text-red-700" strokeWidth={3} />
              <h3 className="text-xl sm:text-3xl font-black tracking-tight">
                {t.singleMedTitle}
              </h3>
            </div>
            <p className="text-lg sm:text-2xl font-black text-red-950 leading-snug">
              {t.singleMedDescBefore}
              <span className="underline decoration-red-700">{t.singleMedDescStrong}</span>
              {t.singleMedDescAfter}
            </p>
          </div>
        ) : (
          <div className="bg-amber-50 border-4 border-amber-500 p-5 sm:p-7 rounded-[28px] flex flex-col gap-2 shadow-md">
            <div className="flex items-center gap-3 text-amber-950">
              <AlertTriangle className="w-8 h-8 shrink-0 text-amber-700" strokeWidth={3} />
              <h3 className="text-xl sm:text-3xl font-black tracking-tight">
                {t.singleFoodTitle}
              </h3>
            </div>
            <p className="text-lg sm:text-2xl font-black text-amber-950 leading-snug">
              {t.singleFoodDesc}
            </p>
          </div>
        )
      )}

      {/* 1. EXPIRATION DATE BANNER */}
      {shouldShowExpiration && (
        <div
          id="card-expiration-date"
          className={`p-6 sm:p-7 rounded-[32px] border-4 flex flex-col gap-4 shadow-md ${
            isExpired
              ? 'bg-red-600 text-white border-red-700 animate-pulse'
              : isValid
              ? 'bg-[#E6F4EA] text-[#137333] border-[#34A853]'
              : 'bg-amber-50 text-amber-900 border-amber-400'
          }`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4">
              <div
                className={`w-14 h-14 rounded-[20px] flex items-center justify-center shrink-0 shadow-md ${
                  isExpired
                    ? 'bg-white text-red-600'
                    : isValid
                    ? 'bg-[#137333] text-white'
                    : 'bg-amber-400 text-amber-950'
                }`}
              >
                {isExpired ? (
                  <AlertOctagon className="w-9 h-9" strokeWidth={3} />
                ) : isValid ? (
                  <ShieldCheck className="w-9 h-9" strokeWidth={3} />
                ) : (
                  <HelpCircle className="w-9 h-9" strokeWidth={3} />
                )}
              </div>
              <div>
                {/* Status Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-3.5 py-1 rounded-full text-sm sm:text-base font-black ${
                      isExpired
                        ? 'bg-white text-red-700'
                        : isValid
                        ? 'bg-[#137333] text-white'
                        : 'bg-amber-300 text-amber-950'
                    }`}
                  >
                    {isExpired ? t.expBadgeExpired : isValid ? t.expBadgeValid : t.expBadgeUnclear}
                  </span>
                  {result.expiration_info?.days_remaining_text && (
                    <span
                      className={`px-3 py-1 rounded-full text-sm sm:text-base font-black ${
                        isExpired ? 'bg-red-900 text-white' : isValid ? 'bg-[#137333]/15 text-[#137333]' : 'bg-amber-200 text-amber-950'
                      }`}
                    >
                      ⏳ {result.expiration_info.days_remaining_text}
                    </span>
                  )}
                </div>

                {/* Main Heading */}
                <h3
                  className={`text-2xl sm:text-4xl font-black mt-2 tracking-tight leading-tight ${
                    isExpired ? 'text-white' : isHsdUnclear ? 'text-amber-950' : 'text-[#137333]'
                  }`}
                >
                  {isHsdUnclear
                    ? t.expHeadingUnclear
                    : isExpired
                    ? `${t.expHeadingExpiredPrefix} ${stripExpPrefix(result.expiration_info?.expiry_date_text || result.expiry_date || '')}`
                    : `${t.expHeadingValidPrefix} ${stripExpPrefix(result.expiration_info?.expiry_date_text || result.expiry_date || '')}`}
                </h3>

                {isExpired && (
                  <p className="text-white font-black text-lg sm:text-2xl mt-1.5 leading-snug">
                    {t.expSubExpired}
                  </p>
                )}
                {isHsdUnclear && (
                  <p className="text-amber-950 font-black text-lg sm:text-2xl mt-1.5 leading-snug">
                    {t.expSubUnclear}
                  </p>
                )}
              </div>
            </div>

            {/* Dedicated Listen Expiry Button */}
            <button
              id="btn-listen-hsd-only"
              type="button"
              onClick={handleSpeakOnlyHSD}
              aria-label={t.listenExpBtn}
              className={`min-h-[54px] px-5 rounded-[20px] font-black text-lg flex items-center justify-center gap-2.5 shrink-0 shadow-md active:scale-95 transition-all cursor-pointer ${
                isExpired
                  ? 'bg-white text-red-700 hover:bg-gray-100'
                  : isValid
                  ? 'bg-[#137333] text-white hover:bg-[#0f5c29]'
                  : 'bg-amber-400 text-amber-950 hover:bg-amber-500'
              }`}
            >
              <Volume2 className="w-6 h-6 stroke-[2.75]" />
              <span>{t.listenExpBtn}</span>
            </button>
          </div>

          {/* Extra Expiration Metadata Sub-box */}
          {(result.detected_mfg_date ||
            result.mfg_date ||
            result.expiration_info?.mfg_date_text ||
            result.detected_shelf_life ||
            result.shelf_life_text ||
            result.after_opening_instruction ||
            result.opened_storage_note ||
            result.expiry_calculation_note ||
            result.expiration_info?.calculation_note) && (
            <div
              className={`pt-3 border-t-2 flex flex-col gap-2.5 ${
                isExpired ? 'border-white/20 text-white' : isValid ? 'border-green-200 text-green-950' : 'border-amber-200 text-amber-950'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2.5">
                {(result.detected_mfg_date || result.mfg_date || result.expiration_info?.mfg_date_text) && (
                  <div className={`px-4 py-2 rounded-[16px] text-base sm:text-lg font-black flex items-center gap-2 ${
                    isExpired ? 'bg-black/20 text-white' : isValid ? 'bg-green-700/10 text-[#137333]' : 'bg-amber-200/80 text-amber-950'
                  }`}>
                    <Calendar className="w-5 h-5 shrink-0" />
                    <span>{t.mfgPrefix} {stripMfgPrefix(result.detected_mfg_date || result.mfg_date || result.expiration_info?.mfg_date_text || '')}</span>
                  </div>
                )}
                {(result.detected_shelf_life || result.shelf_life_text || result.expiration_info?.shelf_life_text) && (
                  <div className={`px-4 py-2 rounded-[16px] text-base sm:text-lg font-black flex items-center gap-2 ${
                    isExpired ? 'bg-black/20 text-white' : isValid ? 'bg-green-700/10 text-[#137333]' : 'bg-amber-200/80 text-amber-950'
                  }`}>
                    <Clock className="w-5 h-5 shrink-0" />
                    <span>{t.shelfLifePrefix} {result.detected_shelf_life || result.shelf_life_text || result.expiration_info?.shelf_life_text}</span>
                  </div>
                )}
              </div>

              {(result.after_opening_instruction || result.opened_storage_note) && (
                <div
                  className={`px-4 py-3 rounded-[18px] text-base sm:text-lg font-black flex items-start gap-2.5 ${
                    isExpired
                      ? 'bg-black/30 text-amber-200 border border-amber-400/30'
                      : isValid
                      ? 'bg-blue-600/15 text-blue-950 border border-blue-300/40'
                      : 'bg-amber-300/70 text-amber-950 border border-amber-400'
                  }`}
                >
                  <span className="text-xl shrink-0">🥛</span>
                  <div>
                    <span className="font-black block text-sm">{t.afterOpeningLabel}</span>
                    <span>{result.after_opening_instruction || result.opened_storage_note}</span>
                  </div>
                </div>
              )}

              {(result.expiry_calculation_note || result.expiration_info?.calculation_note) && (
                <div
                  className={`px-4 py-2.5 rounded-[16px] text-base sm:text-lg font-black flex items-center gap-2.5 ${
                    isExpired
                      ? 'bg-black/25 text-yellow-300'
                      : isValid
                      ? 'bg-green-700/15 text-[#137333]'
                      : 'bg-amber-200/80 text-amber-950'
                  }`}
                >
                  <span className="text-lg shrink-0">💡</span>
                  <span>{result.expiry_calculation_note || result.expiration_info?.calculation_note}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. PRODUCT NAME & CATEGORY CARD */}
      <div
        id="card-product-identity"
        className="bg-white border-4 border-[#C2410C]/20 rounded-[32px] p-5 sm:p-8 flex flex-col gap-4 text-center shadow-md"
      >
        {/* Category Pill */}
        <div className="inline-flex items-center justify-center gap-2 bg-[#FDFBF7] text-[#1A1A1A] border-2 border-gray-300 px-4 py-1.5 rounded-full mx-auto">
          {isMedicine ? (
            <>
              <Pill className="w-5 h-5 text-red-700" strokeWidth={2.75} />
              <span className="text-sm sm:text-base font-black text-gray-900">
                {t.catMedicine}
              </span>
            </>
          ) : isPersonalItem ? (
            <>
              <Home className="w-5 h-5 text-amber-700" strokeWidth={2.75} />
              <span className="text-sm sm:text-base font-black text-amber-950">
                {t.catPersonal}
              </span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-5 h-5 text-[#1D4ED8]" strokeWidth={2.75} />
              <span className="text-sm sm:text-base font-black text-gray-900">
                {t.catConsumer}
              </span>
            </>
          )}
        </div>

        <h2 className="text-3xl sm:text-5xl font-black text-[#C2410C] tracking-tight leading-tight">
          {result.item_name || result.product_name}
        </h2>

        {isSuccess && usageSummaryText && (
          <div className="bg-[#F7F9FC] border-2 border-gray-300 rounded-[22px] p-4 sm:p-6 text-left">
            <p className="text-sm sm:text-base text-[#1D4ED8] font-black mb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#1D4ED8]" />
              <span>{isPersonalItem ? t.purposePersonal : t.purposeMain}</span>
            </p>
            <p className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] leading-relaxed">
              {usageSummaryText}
            </p>
          </div>
        )}
      </div>

      {/* 3. HOW TO USE */}
      {isSuccess && !isExpired && (
        <div className={`p-5 sm:p-7 rounded-[28px] border-l-8 shadow-sm flex flex-col gap-3 ${
          isMedicine ? 'bg-[#F7F9FC] border-[#1D4ED8]' : 'bg-[#FFF7ED] border-[#C2410C]'
        }`}>
          <p className={`text-base sm:text-lg font-black flex items-center gap-2 ${
            isMedicine ? 'text-[#1D4ED8]' : 'text-[#C2410C]'
          }`}>
            <BookOpen className="w-5 h-5" strokeWidth={2.75} />
            <span>{isMedicine ? t.usageMedHeading : t.usageOtherHeading}</span>
          </p>

          <div className="bg-white text-[#1A1A1A] border-2 border-gray-300 p-4 sm:p-6 rounded-[22px]">
            <p className="text-xl sm:text-2xl font-black leading-snug tracking-tight text-[#1A1A1A]">
              {cleanedUsageInstructions}
            </p>
          </div>
        </div>
      )}

      {/* 4. SAFETY ALERT */}
      {hasSpecificSafetyAlert && (
        <div
          id="card-safety-alert"
          className="bg-red-50 border-4 border-red-600 p-5 sm:p-7 rounded-[28px] flex flex-col gap-3 shadow-md"
        >
          <div className="flex items-center gap-3 text-red-900">
            <AlertTriangle className="w-8 h-8 shrink-0 text-red-700" strokeWidth={3} />
            <h3 className="text-xl sm:text-3xl font-black tracking-tight">
              {t.safetyAlertHeading}
            </h3>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-[22px] border-2 border-red-300">
            <p className="text-xl sm:text-3xl font-black text-red-950 leading-snug tracking-tight">
              {result.safety_alert}
            </p>
          </div>
        </div>
      )}

      {/* 5. SPOKEN SCRIPT PREVIEW */}
      <div className="bg-[#E6F4EA] p-5 sm:p-7 rounded-[28px] border-2 border-[#34A853] shadow-sm">
        <p className="text-[#137333] text-base sm:text-lg font-black mb-2 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#137333]" />
          <span>{t.speechPreviewHeading}</span>
        </p>
        <p className="text-lg sm:text-2xl font-semibold text-[#0f5c29] leading-relaxed">
          "{speechScriptText}"
        </p>
      </div>

      {/* 6. SPEECH AUDIO CONTROL CARD */}
      <div
        id="card-speech-control"
        className="bg-[#C2410C] text-white rounded-[28px] p-5 sm:p-8 flex flex-col gap-4 items-center shadow-lg"
      >
        <div className="text-center">
          <p className="text-sm sm:text-base font-black text-white mb-1">
            {t.voiceControlLabel}
          </p>
          <h3 className="text-2xl sm:text-3xl font-black leading-tight text-white">
            {speechState.isSpeaking ? t.voiceSpeakingTitle : t.voiceReplayTitle}
          </h3>
        </div>

        {/* Dynamic Animated Sound Waveform (8 bars) */}
        <div className="w-full h-14 flex items-center justify-center gap-2 sm:gap-3 py-2 bg-[#9A3412] rounded-[18px] border border-white/40">
          {[
            { height: 'h-6' },
            { height: 'h-10' },
            { height: 'h-12' },
            { height: 'h-8' },
            { height: 'h-11' },
            { height: 'h-12' },
            { height: 'h-9' },
            { height: 'h-6' },
          ].map((bar, i) => (
            <div
              key={i}
              className={`w-2.5 sm:w-3 bg-white rounded-full transition-all ${
                speechState.isSpeaking && !speechState.isPaused
                  ? `${bar.height} animate-pulse`
                  : 'h-3 opacity-50'
              }`}
              style={{
                animationDelay: `${i * 100}ms`,
              }}
            />
          ))}
        </div>

        {/* Primary Speech Control Button */}
        <button
          id="btn-main-speech-control"
          type="button"
          onClick={handleMainSpeechControl}
          className="w-full min-h-[76px] sm:min-h-[84px] bg-white text-[#C2410C] font-black text-2xl sm:text-3xl px-6 py-4 rounded-[24px] flex items-center justify-center gap-3 hover:bg-orange-50 active:scale-95 transition-all shadow-lg cursor-pointer"
        >
          {speechState.isSpeaking ? (
            <>
              <Pause className="w-8 h-8 sm:w-9 sm:h-9 fill-current text-red-700" strokeWidth={2.5} />
              <span className="text-red-700">{t.stopReadingBtn}</span>
            </>
          ) : (
            <>
              <RotateCcw className="w-8 h-8 sm:w-9 sm:h-9 text-[#C2410C]" strokeWidth={3} />
              <span>{t.replayBtn}</span>
            </>
          )}
        </button>

        {/* Expandable full speech script */}
        <div className="w-full border-t border-white/40 pt-3">
          <button
            id="btn-toggle-script"
            type="button"
            onClick={() => setShowFullScript(!showFullScript)}
            aria-expanded={showFullScript}
            className="flex items-center justify-between w-full text-white text-base sm:text-lg font-bold hover:underline cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              <span>{showFullScript ? t.hideScript : t.showScript}</span>
            </span>
            <span>{showFullScript ? '▲' : '▼'}</span>
          </button>

          {showFullScript && (
            <div className="mt-3 bg-[#9A3412] p-4 rounded-[18px] border border-white/40 text-lg leading-relaxed text-white">
              <p className="font-medium">"{speechScriptText}"</p>
            </div>
          )}
        </div>
      </div>

      {/* 7. ACTION: SCAN NEXT ITEM & CONTEXTUAL BUTTONS */}
      <div className="pt-1 flex flex-col gap-3">
        {isNeedSecondSide ? (
          <>
            <button
              id="btn-scan-flip-side"
              type="button"
              onClick={() => onScanAnother({ isFlipSecondSide: true })}
              className="w-full min-h-[72px] bg-[#1D4ED8] text-white font-black text-xl sm:text-2xl px-6 py-4 rounded-[24px] flex flex-col items-center justify-center gap-1 hover:bg-[#1E40AF] active:scale-95 transition-all shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-center gap-3">
                <RefreshCw className="w-6 h-6 text-white" strokeWidth={2.75} />
                <span>{isXemBaoBi ? t.btnFlipSeePackaging : t.btnFlipStandard}</span>
              </div>
              <span className="text-sm font-semibold text-white">
                {isXemBaoBi ? t.btnFlipSeePackagingSub : t.btnFlipStandardSub}
              </span>
            </button>

            <button
              id="btn-scan-next-item-alt"
              type="button"
              onClick={() => onScanAnother({ isFlipSecondSide: false })}
              className="w-full min-h-[66px] bg-[#C2410C] text-white font-black text-xl sm:text-2xl px-6 py-4 rounded-[24px] flex flex-col items-center justify-center gap-1 hover:bg-[#9A3412] active:scale-95 transition-all shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-center gap-3">
                <Camera className="w-6 h-6 text-white" strokeWidth={2.75} />
                <span>{t.btnScanNextAlt}</span>
              </div>
              <span className="text-sm font-semibold text-white">
                {t.btnScanNextAltSub}
              </span>
            </button>
          </>
        ) : isCrossMismatch || isUnclearOrNotFound ? (
          <>
            <button
              id="btn-retry-scan"
              type="button"
              onClick={() => onScanAnother({ isFlipSecondSide: false })}
              className="w-full min-h-[68px] bg-[#1D4ED8] text-white font-black text-xl sm:text-2xl px-6 py-4 rounded-[24px] flex items-center justify-center gap-3 hover:bg-[#1E40AF] active:scale-95 transition-all shadow-md cursor-pointer"
            >
              <RefreshCw className="w-6 h-6 text-white" strokeWidth={2.75} />
              <span>{t.btnRetryClearer}</span>
            </button>

            <button
              id="btn-scan-another-item"
              type="button"
              onClick={() => onScanAnother({ isFlipSecondSide: false })}
              className="w-full min-h-[66px] bg-[#C2410C] text-white font-black text-xl sm:text-2xl px-6 py-4 rounded-[24px] flex items-center justify-center gap-3 hover:bg-[#9A3412] active:scale-95 transition-all shadow-md cursor-pointer"
            >
              <Camera className="w-6 h-6 text-white" strokeWidth={2.75} />
              <span>{t.btnScanNextOther}</span>
            </button>
          </>
        ) : (
          <button
            id="btn-scan-another"
            type="button"
            onClick={() => onScanAnother({ isFlipSecondSide: false })}
            className="w-full min-h-[72px] bg-[#C2410C] text-white font-black text-2xl px-6 py-4 rounded-[24px] flex flex-col items-center justify-center gap-1 hover:bg-[#9A3412] active:scale-95 transition-all shadow-md cursor-pointer"
          >
            <div className="flex items-center justify-center gap-3">
              <Camera className="w-7 h-7 text-white" strokeWidth={2.75} />
              <span>{t.btnScanNext}</span>
            </div>
            <span className="text-sm font-semibold text-white">
              {t.btnScanNextSub}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
