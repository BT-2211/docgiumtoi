import React, { useState, useEffect } from 'react';
import { History, Volume2, Pause, Trash2, Clock, AlertTriangle, Play, ChevronRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { AppLanguage, ScannedRecord, SeniorSettings } from '../types';
import { speechService } from '../services/speechService';
import { TRANSLATIONS } from '../i18n/translations';
import { formatTimestampWithWordMonth } from '../utils/dateFormat';

interface HistoryViewProps {
  records: ScannedRecord[];
  settings: SeniorSettings;
  onSelectRecord: (record: ScannedRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  records,
  settings,
  onSelectRecord,
  onDeleteRecord,
  onClearAll,
}) => {
  const lang: AppLanguage = settings.language === 'en' ? 'en' : 'vi';
  const t = TRANSLATIONS[lang].history;
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [playingRecordId, setPlayingRecordId] = useState<string | null>(null);
  const [speechState, setSpeechState] = useState(speechService.getState());

  useEffect(() => {
    const unsub = speechService.subscribe((state) => {
      setSpeechState(state);
      if (!state.isSpeaking) {
        setPlayingRecordId(null);
      }
    });
    return () => {
      unsub();
      speechService.stop();
    };
  }, []);

  const formatTime = (ts: number) => formatTimestampWithWordMonth(ts, lang);

  // Replay saved offline speech without calling the API again
  const handleToggleSpeak = (e: React.MouseEvent, record: ScannedRecord) => {
    e.stopPropagation();

    if (playingRecordId === record.id && speechState.isSpeaking) {
      speechService.stop();
      setPlayingRecordId(null);
      return;
    }

    speechService.stop();

    const script =
      record.result.speech_text ||
      record.result.speech_script ||
      t.fallbackSpeech(
        record.result.item_name || record.result.product_name,
        record.result.expiration_info?.expiry_date_text,
        record.result.usage_instructions || record.result.usage_instruction
      );

    setPlayingRecordId(record.id);
    speechService.speak(script, settings.speechRate || 0.85, lang);
  };

  const handleConfirmClear = () => {
    speechService.stop();
    onClearAll();
    setShowConfirmModal(false);
    if (settings.soundFeedback) {
      speechService.playFeedbackSound('alert');
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-5 pb-6 pt-3 px-3 sm:px-4 relative">
      {/* Header Info */}
      <div className="flex items-center justify-between gap-3 bg-white border-4 border-[#C2410C]/20 p-4 sm:p-6 rounded-[28px] sm:rounded-[34px] shadow-md">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-[18px] bg-orange-100 text-[#C2410C] flex items-center justify-center font-black shrink-0">
            <History className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.75} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-3xl font-black text-[#1A1A1A] tracking-tight">
                {t.title}
              </h2>
              <span className="bg-[#C2410C] text-white px-3 py-0.5 rounded-full text-xs sm:text-sm font-black">
                {t.countLabel(records.length)}
              </span>
            </div>
            <p className="text-sm sm:text-base font-bold text-gray-700 mt-0.5">
              {t.subtitle}
            </p>
          </div>
        </div>

        {records.length > 0 && (
          <button
            id="btn-clear-all-history"
            type="button"
            onClick={() => setShowConfirmModal(true)}
            className="flex items-center gap-1.5 bg-red-50 text-red-800 border-2 border-red-300 px-3.5 py-2.5 rounded-full font-black text-xs sm:text-sm hover:bg-red-100 active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <Trash2 className="w-4 h-4 stroke-[2.5]" />
            <span>{t.clearAllBtn}</span>
          </button>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-history-title"
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div className="bg-white border-4 border-[#C2410C] rounded-[32px] p-6 sm:p-8 max-w-md w-full shadow-2xl flex flex-col gap-5 text-center">
            <div className="w-16 h-16 rounded-full bg-orange-100 text-[#C2410C] mx-auto flex items-center justify-center">
              <AlertTriangle className="w-9 h-9 stroke-[2.75]" />
            </div>

            <div>
              <h3 id="clear-history-title" className="text-2xl sm:text-3xl font-black text-[#1A1A1A] tracking-tight">
                {t.confirmTitle}
              </h3>
              <p className="text-base sm:text-lg font-bold text-gray-800 mt-2 leading-relaxed">
                {t.confirmBody}
              </p>
              <p className="text-xs sm:text-sm font-bold text-red-700 mt-1">
                {t.confirmNote}
              </p>
            </div>

            {/* Buttons: Left = Cancel, Right = Delete */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                id="btn-cancel-clear-history"
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="min-h-[56px] bg-gray-100 hover:bg-gray-200 text-gray-900 font-black text-lg rounded-[20px] border-2 border-gray-400 active:scale-95 transition-all cursor-pointer"
              >
                {t.cancelBtn}
              </button>

              <button
                id="btn-confirm-clear-history"
                type="button"
                onClick={handleConfirmClear}
                className="min-h-[56px] bg-[#C2410C] hover:bg-[#9A3412] text-white font-black text-lg rounded-[20px] shadow-md active:scale-95 transition-all cursor-pointer"
              >
                {t.confirmDeleteBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {records.length === 0 ? (
        <div className="bg-white border-4 border-[#C2410C]/20 p-8 sm:p-12 rounded-[32px] sm:rounded-[36px] flex flex-col items-center justify-center text-center gap-4 py-14 shadow-md">
          <div className="w-20 h-20 rounded-full bg-orange-100 text-[#C2410C] flex items-center justify-center">
            <Clock className="w-10 h-10" strokeWidth={2.75} />
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-[#1A1A1A] tracking-tight">
            {t.emptyTitle}
          </h3>
          <p className="text-lg text-gray-800 max-w-md font-semibold leading-relaxed">
            {t.emptyBody}
          </p>
        </div>
      ) : (
        /* Records List */
        <div className="flex flex-col gap-5">
          {records.map((rec) => {
            const isExpired = rec.result.expiration_info?.status === 'EXPIRED';
            const isValid = rec.result.expiration_info?.status === 'VALID';
            const isMedicine = rec.result.item_category === 'MEDICINE' || rec.result.item_type === 'MEDICINE';
            const isIndividual = rec.result.status === 'individual_pack';
            const isPlayingThis = playingRecordId === rec.id && speechState.isSpeaking;

            const productName = rec.result.item_name || rec.result.product_name || t.defaultProductName;
            const purpose = rec.result.usage_summary || rec.result.primary_purpose || rec.result.primary_function || t.defaultPurpose;
            const expiryText = rec.result.expiry_date || rec.result.expiration_info?.expiry_date_text || (isValid ? t.validShort : t.unclearShort);

            return (
              <div
                key={rec.id}
                id={`history-item-${rec.id}`}
                onClick={() => onSelectRecord(rec)}
                className={`bg-white border-3 ${
                  isPlayingThis ? 'border-[#C2410C] ring-4 ring-orange-500/25 shadow-xl' : 'border-gray-300 hover:border-[#C2410C]'
                } p-4 sm:p-6 rounded-[28px] flex flex-col gap-4 cursor-pointer hover:shadow-lg active:scale-[0.99] transition-all shadow-sm group`}
              >
                {/* Top Row: Thumbnail + Details */}
                <div className="flex items-start gap-4">
                  {rec.imagePreview ? (
                    <img
                      src={rec.imagePreview}
                      alt={productName}
                      className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-[20px] border-2 border-gray-300 shrink-0 bg-gray-50"
                    />
                  ) : (
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[20px] bg-orange-100 text-[#C2410C] flex items-center justify-center font-black text-3xl shrink-0 border-2 border-orange-200">
                      {isMedicine ? '💊' : '🧴'}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    {/* Badges */}
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="bg-gray-200 text-gray-900 text-xs sm:text-sm font-black px-3 py-0.5 rounded-full">
                        {isMedicine ? t.badgeMed : t.badgeItem}
                      </span>
                      <span
                        className={`text-xs sm:text-sm font-black px-3 py-0.5 rounded-full ${
                          isExpired
                            ? 'bg-red-100 text-red-800 border border-red-300'
                            : isValid
                            ? 'bg-green-100 text-green-900 border border-green-300'
                            : isIndividual
                            ? 'bg-amber-100 text-amber-950 border border-amber-400'
                            : 'bg-gray-200 text-gray-900'
                        }`}
                      >
                        {isExpired ? '⚠️ ' : isValid ? '✅ ' : 'ℹ️ '}
                        {expiryText}
                      </span>
                    </div>

                    {/* Product Name */}
                    <h3 className="text-xl sm:text-2xl font-black text-[#1A1A1A] group-hover:text-[#C2410C] tracking-tight leading-tight line-clamp-2">
                      {productName}
                    </h3>

                    {/* Purpose / Summary */}
                    <p className="text-sm sm:text-base font-bold text-gray-800 mt-1 line-clamp-2">
                      {purpose}
                    </p>

                    {/* Timestamp */}
                    <p className="text-xs sm:text-sm font-bold text-gray-700 mt-2 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatTime(rec.timestamp)}</span>
                    </p>
                  </div>
                </div>

                {/* Bottom Row: Prominent REPLAY button + Delete Button */}
                <div className="flex items-center gap-3 pt-2 border-t border-gray-200">
                  <button
                    id={`btn-replay-history-${rec.id}`}
                    type="button"
                    onClick={(e) => handleToggleSpeak(e, rec)}
                    className={`flex-1 min-h-[54px] sm:min-h-[58px] px-5 rounded-[18px] font-black text-lg flex items-center justify-center gap-2.5 transition-all active:scale-95 shadow-md cursor-pointer ${
                      isPlayingThis
                        ? 'bg-red-700 text-white hover:bg-red-800'
                        : 'bg-[#C2410C] text-white hover:bg-[#9A3412]'
                    }`}
                  >
                    {isPlayingThis ? (
                      <>
                        <Pause className="w-6 h-6 fill-current animate-pulse" />
                        <span>{t.stopBtn}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-6 h-6 stroke-[2.75]" />
                        <span>{t.replayBtn}</span>
                      </>
                    )}
                  </button>

                  {/* Delete button */}
                  <button
                    id={`btn-delete-history-${rec.id}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteRecord(rec.id);
                    }}
                    title={t.deleteTitle}
                    aria-label={t.deleteAria}
                    className="min-h-[54px] sm:min-h-[58px] px-4 bg-gray-100 hover:bg-red-50 text-gray-800 hover:text-red-700 font-bold rounded-[18px] active:scale-95 transition-all flex items-center justify-center cursor-pointer border-2 border-gray-300"
                  >
                    <Trash2 className="w-6 h-6" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
