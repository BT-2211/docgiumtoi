/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { TopAppBar } from './components/TopAppBar';
import { BottomNavBar } from './components/BottomNavBar';
import { CameraScanner } from './components/CameraScanner';
import { MedicineResultView } from './components/MedicineResultView';
import { HistoryView } from './components/HistoryView';
import { SettingsView } from './components/SettingsView';
import { AppLanguage, AppTab, MedicineAnalysisResult, ScannedRecord, SeniorSettings } from './types';
import { AlertTriangle, X } from 'lucide-react';
import { speechService } from './services/speechService';
import { TRANSLATIONS } from './i18n/translations';

const DEFAULT_SETTINGS: SeniorSettings = {
  autoReadSound: true,
  speechRate: 1.0,
  fontSizeScale: 1.0,
  soundFeedback: true,
  language: 'vi',
};

const STORAGE_KEYS = {
  HISTORY: 'docgiumtoi_history_records',
  SETTINGS: 'docgiumtoi_senior_settings',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('camera');
  const [currentResult, setCurrentResult] = useState<MedicineAnalysisResult | null>(null);
  const [currentImagePreview, setCurrentImagePreview] = useState<string | undefined>(undefined);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Settings from localStorage
  const [settings, setSettings] = useState<SeniorSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!saved) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return DEFAULT_SETTINGS;
      }
      const lang: AppLanguage = parsed.language === 'en' ? 'en' : 'vi';
      const validScales = [1.0, 1.15, 1.3, 1.45];
      const fontSizeScale = validScales.includes(Number(parsed.fontSizeScale))
        ? Number(parsed.fontSizeScale)
        : DEFAULT_SETTINGS.fontSizeScale;
      const validRates = [0.75, 1.0, 1.25];
      const speechRate = validRates.includes(Number(parsed.speechRate))
        ? Number(parsed.speechRate)
        : DEFAULT_SETTINGS.speechRate;
      const autoReadSound =
        typeof parsed.autoReadSound === 'boolean'
          ? parsed.autoReadSound
          : DEFAULT_SETTINGS.autoReadSound;
      const soundFeedback =
        typeof parsed.soundFeedback === 'boolean'
          ? parsed.soundFeedback
          : DEFAULT_SETTINGS.soundFeedback;
      return {
        autoReadSound,
        speechRate,
        fontSizeScale,
        soundFeedback,
        language: lang,
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // History from localStorage
  const [historyRecords, setHistoryRecords] = useState<ScannedRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.HISTORY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item: any) =>
          item &&
          typeof item === 'object' &&
          typeof item.id === 'string' &&
          item.result &&
          typeof item.result === 'object'
      );
    } catch {
      return [];
    }
  });

  // Persist settings
  const handleUpdateSettings = (newSettings: Partial<SeniorSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save settings to localStorage:', e);
      }
      return updated;
    });
  };

  // Dynamically scale root font size so all rem and Tailwind typography scale instantly
  useEffect(() => {
    const scale = settings.fontSizeScale || 1.0;
    document.documentElement.style.fontSize = `${100 * scale}%`;
  }, [settings.fontSizeScale]);

  // Sync mute state with settings.autoReadSound
  useEffect(() => {
    speechService.setMuted(!settings.autoReadSound);
  }, [settings.autoReadSound]);

  // Sync document language and tab title
  const currentLang: AppLanguage = settings.language === 'en' ? 'en' : 'vi';
  const t = TRANSLATIONS[currentLang];

  useEffect(() => {
    document.documentElement.lang = currentLang;
    document.title = t.htmlTitle;
  }, [currentLang, t.htmlTitle]);

  // Unlock browser audio on first user tap/key gesture and play any blocked speech
  useEffect(() => {
    const unlockAudio = () => {
      speechService.unlockOnFirstGesture();
    };
    window.addEventListener('pointerdown', unlockAudio, { capture: true, passive: true });
    window.addEventListener('touchstart', unlockAudio, { capture: true, passive: true });
    window.addEventListener('keydown', unlockAudio, { capture: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio, { capture: true });
      window.removeEventListener('touchstart', unlockAudio, { capture: true });
      window.removeEventListener('keydown', unlockAudio, { capture: true });
    };
  }, []);

  // Stop any reading immediately when switching tabs
  useEffect(() => {
    speechService.stop();
  }, [activeTab]);

  const handleSelectLanguage = (lang: AppLanguage) => {
    if (lang === currentLang) return;
    speechService.stop();
    handleUpdateSettings({ language: lang });
    if (settings.soundFeedback) {
      speechService.playFeedbackSound('beep');
    }
  };

  // Persist history
  const saveRecordToHistory = (result: MedicineAnalysisResult, imagePreview?: string) => {
    const newRecord: ScannedRecord = {
      id: `med_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now(),
      imagePreview: imagePreview,
      result: result,
    };

    setHistoryRecords((prev) => {
      const updated = [newRecord, ...prev.slice(0, 49)]; // keep up to 50 items
      try {
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save history to localStorage:', e);
      }
      return updated;
    });
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistoryRecords((prev) => {
      const updated = prev.filter((r) => r.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to update history:', e);
      }
      return updated;
    });
  };

  const handleClearAllHistory = () => {
    setHistoryRecords([]);
    try {
      localStorage.removeItem(STORAGE_KEYS.HISTORY);
    } catch (e) {
      console.error('Failed to clear history:', e);
    }
  };

  // Analysis completion callback
  const handleAnalysisSuccess = (result: MedicineAnalysisResult, imagePreview?: string) => {
    setCurrentResult(result);
    setCurrentImagePreview(imagePreview);
    setErrorMessage(null);
    saveRecordToHistory(result, imagePreview);
  };

  const handleScanAnother = (options?: { isFlipSecondSide?: boolean }) => {
    speechService.stop();
    if (!options?.isFlipSecondSide) {
      try {
        sessionStorage.removeItem('docgiumtoi_multi_side_session');
      } catch (e) {
        // ignore
      }
    }
    setCurrentResult(null);
    setCurrentImagePreview(undefined);
    setActiveTab('camera');
  };

  const handleSelectFromHistory = (record: ScannedRecord) => {
    speechService.stop();
    setCurrentResult(record.result);
    setCurrentImagePreview(record.imagePreview);
    setActiveTab('camera');
  };

  const handleSelectTab = (tab: AppTab) => {
    speechService.stop();
    setActiveTab(tab);
    if (tab === 'camera' && currentResult) {
      // If user taps camera tab while viewing a result, reset to scan view
      setCurrentResult(null);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#FDFBF7] text-[#1A1A1A] flex flex-col font-sans select-none"
    >
      {/* Top App Bar with font scaling, VI/EN toggle, and sound toggle */}
      <TopAppBar
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onSelectLanguage={handleSelectLanguage}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full pt-[68px] sm:pt-[76px] pb-[72px] sm:pb-[78px] flex flex-col items-center">
        {/* Error Toast Alert */}
        {errorMessage && (
          <div className="w-full max-w-2xl px-3 sm:px-4 pt-2">
            <div className="bg-red-50 border-2 border-red-400 text-red-900 p-4 rounded-[20px] flex items-start justify-between gap-3 shadow-md">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-7 h-7 text-red-700 shrink-0" strokeWidth={2.75} />
                <div>
                  <h4 className="text-lg font-black text-red-800">{t.assistantNoticeHeading}</h4>
                  <p className="text-base text-red-900 font-bold mt-0.5">{errorMessage}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="text-red-700 hover:text-red-950 p-1 cursor-pointer"
                title={t.closeNoticeTitle}
                aria-label={t.closeNoticeTitle}
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>
        )}

        {/* View Switcher */}
        {activeTab === 'camera' ? (
          currentResult ? (
            <MedicineResultView
              result={currentResult}
              imagePreview={currentImagePreview}
              settings={settings}
              onScanAnother={handleScanAnother}
            />
          ) : (
            <CameraScanner
              settings={settings}
              isActive={activeTab === 'camera' && !currentResult}
              onAnalysisSuccess={handleAnalysisSuccess}
              onError={(msg) => setErrorMessage(msg)}
            />
          )
        ) : activeTab === 'history' ? (
          <HistoryView
            records={historyRecords}
            settings={settings}
            onSelectRecord={handleSelectFromHistory}
            onDeleteRecord={handleDeleteHistoryItem}
            onClearAll={handleClearAllHistory}
          />
        ) : (
          <SettingsView settings={settings} onUpdateSettings={handleUpdateSettings} />
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <BottomNavBar activeTab={activeTab} language={currentLang} onSelectTab={handleSelectTab} />
    </div>
  );
}
