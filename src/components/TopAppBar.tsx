import React from 'react';
import { Volume2, VolumeX, Plus, Minus, Eye } from 'lucide-react';
import { AppLanguage, SeniorSettings } from '../types';
import { speechService } from '../services/speechService';
import { APP_NAME, TRANSLATIONS } from '../i18n/translations';

interface TopAppBarProps {
  settings: SeniorSettings;
  onUpdateSettings: (newSettings: Partial<SeniorSettings>) => void;
  onSelectLanguage: (lang: AppLanguage) => void;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  settings,
  onUpdateSettings,
  onSelectLanguage,
}) => {
  const currentLang: AppLanguage = settings.language === 'en' ? 'en' : 'vi';
  const t = TRANSLATIONS[currentLang];

  const toggleSound = () => {
    const nextSoundState = !settings.autoReadSound;
    onUpdateSettings({ autoReadSound: nextSoundState });
    if (!nextSoundState) {
      speechService.stop();
      speechService.setMuted(true);
    } else {
      speechService.setMuted(false);
      speechService.primeAudio();
      speechService.playFeedbackSound('beep');
    }
  };

  const scaleSteps = [1.0, 1.15, 1.3, 1.45];
  const currentScale = settings.fontSizeScale || 1.0;
  const currentPercentage = Math.round(currentScale * 100);

  const increaseFontSize = () => {
    const next = scaleSteps.find((s) => s > currentScale + 0.01);
    if (next) {
      onUpdateSettings({ fontSizeScale: next });
    }
  };

  const decreaseFontSize = () => {
    const prev = [...scaleSteps].reverse().find((s) => s < currentScale - 0.01);
    if (prev) {
      onUpdateSettings({ fontSizeScale: prev });
    }
  };

  const isMinFont = currentScale <= 1.0;
  const isMaxFont = currentScale >= 1.45;

  return (
    <header
      id="top-app-bar"
      className="fixed top-0 left-0 w-full z-40 bg-[#C2410C] px-1.5 sm:px-4 md:px-6 h-[68px] sm:h-[76px] flex items-center justify-between gap-1 sm:gap-3 shadow-md"
    >
      {/* Brand logo & title */}
      <div className="flex items-center gap-1 sm:gap-2.5 min-w-0 shrink-0">
        <div className="w-7 h-7 sm:w-10 sm:h-10 bg-white rounded-full flex items-center justify-center shadow-sm shrink-0">
          <Eye className="w-4 h-4 sm:w-6 sm:h-6 text-[#C2410C]" strokeWidth={2.75} />
        </div>
        <div className="min-w-0">
          <h1 className="text-[13px] sm:text-xl md:text-2xl font-black text-white tracking-tight leading-none whitespace-nowrap">
            {APP_NAME}
          </h1>
          <p className="hidden sm:block text-xs text-white font-semibold mt-0.5 leading-tight truncate">
            {t.brandSubtitle}
          </p>
        </div>
      </div>

      {/* Action controls: Font adjust, VI/EN toggle, Sound Toggle */}
      <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
        {/* Quick Text Size Adjuster */}
        <div className="flex items-center bg-[#9A3412] rounded-full h-[48px] px-0.5 sm:px-1 border border-white/60 shrink-0">
          <button
            id="btn-decrease-font"
            type="button"
            onClick={decreaseFontSize}
            title={t.topBar.decreaseFont}
            aria-label={t.topBar.decreaseFont}
            disabled={isMinFont}
            className="w-6 h-11 sm:w-9 sm:h-10 rounded-full flex items-center justify-center text-white hover:bg-white/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={3} />
          </button>
          <div className="px-0.5 sm:px-1.5 text-center flex flex-col items-center justify-center min-w-[32px] sm:min-w-[56px]">
            <span className="hidden sm:block text-[11px] font-bold text-white leading-none whitespace-nowrap">
              {t.topBar.fontSizeLabel}
            </span>
            <span className="text-[11px] sm:text-xs font-black text-white leading-tight whitespace-nowrap">
              {currentPercentage}%
            </span>
          </div>
          <button
            id="btn-increase-font"
            type="button"
            onClick={increaseFontSize}
            title={t.topBar.increaseFont}
            aria-label={t.topBar.increaseFont}
            disabled={isMaxFont}
            className="w-6 h-11 sm:w-9 sm:h-10 rounded-full flex items-center justify-center text-white hover:bg-white/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={3} />
          </button>
        </div>

        {/* Compact High-Contrast VI / EN Toggle (min 48px tall) */}
        <div
          id="language-switch-bar"
          role="group"
          aria-label={t.langSwitchAria}
          className="flex items-center bg-[#9A3412] border-2 border-white rounded-full h-[48px] overflow-hidden shrink-0"
        >
          <button
            id="btn-lang-vi"
            type="button"
            onClick={() => onSelectLanguage('vi')}
            aria-pressed={currentLang === 'vi'}
            aria-label={t.langViAria}
            className={`h-[48px] min-w-[40px] sm:min-w-[48px] px-2 sm:px-3 text-[13px] sm:text-sm font-black flex items-center justify-center transition-colors cursor-pointer ${
              currentLang === 'vi'
                ? 'bg-white text-[#C2410C]'
                : 'bg-transparent text-white hover:bg-white/15'
            }`}
          >
            VI
          </button>
          <button
            id="btn-lang-en"
            type="button"
            onClick={() => onSelectLanguage('en')}
            aria-pressed={currentLang === 'en'}
            aria-label={t.langEnAria}
            className={`h-[48px] min-w-[40px] sm:min-w-[48px] px-2 sm:px-3 text-[13px] sm:text-sm font-black flex items-center justify-center transition-colors cursor-pointer ${
              currentLang === 'en'
                ? 'bg-white text-[#C2410C]'
                : 'bg-transparent text-white hover:bg-white/15'
            }`}
          >
            EN
          </button>
        </div>

        {/* Master Voice Audio Toggle */}
        <button
          id="btn-toggle-sound"
          type="button"
          onClick={toggleSound}
          title={settings.autoReadSound ? t.topBar.soundOnTitle : t.topBar.soundOffTitle}
          aria-label={settings.autoReadSound ? t.topBar.soundOnAria : t.topBar.soundOffAria}
          aria-pressed={settings.autoReadSound}
          className={`flex items-center justify-center gap-1.5 h-[48px] w-[48px] md:w-auto md:px-3.5 rounded-full font-black transition-all active:scale-95 shadow-sm cursor-pointer shrink-0 ${
            settings.autoReadSound
              ? 'bg-white text-[#C2410C] hover:bg-orange-50'
              : 'bg-[#9A3412] text-white border-2 border-white hover:bg-white/15'
          }`}
        >
          {settings.autoReadSound ? (
            <>
              <Volume2 className="w-5 h-5 text-[#C2410C] shrink-0" strokeWidth={2.75} />
              <span className="whitespace-nowrap font-black text-sm text-[#C2410C] hidden md:inline">
                {t.topBar.soundOnDesktop}
              </span>
            </>
          ) : (
            <>
              <VolumeX className="w-5 h-5 text-white shrink-0" strokeWidth={2.75} />
              <span className="whitespace-nowrap font-black text-sm text-white hidden md:inline">
                {t.topBar.soundOffDesktop}
              </span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
