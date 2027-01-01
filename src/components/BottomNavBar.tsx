import React from 'react';
import { Camera, History, Settings } from 'lucide-react';
import { AppLanguage, AppTab } from '../types';
import { TRANSLATIONS } from '../i18n/translations';

interface BottomNavBarProps {
  activeTab: AppTab;
  language: AppLanguage;
  onSelectTab: (tab: AppTab) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeTab, language, onSelectTab }) => {
  const t = TRANSLATIONS[language === 'en' ? 'en' : 'vi'].nav;
  return (
    <nav
      id="bottom-nav-bar"
      aria-label={t.navAria}
      className="fixed bottom-0 left-0 w-full z-40 bg-white border-t-2 border-gray-300 flex justify-around items-center px-2 sm:px-6 h-[72px] sm:h-[78px] shadow-[0_-4px_20px_rgba(0,0,0,0.08)]"
    >
      {/* Camera Tab */}
      <button
        id="tab-camera"
        type="button"
        onClick={() => onSelectTab('camera')}
        aria-label={t.camera}
        aria-current={activeTab === 'camera' ? 'page' : undefined}
        className={`flex flex-col items-center justify-center h-[56px] sm:h-[62px] w-1/3 mx-1 rounded-[18px] transition-all font-black cursor-pointer ${
          activeTab === 'camera'
            ? 'bg-[#C2410C] text-white shadow-md'
            : 'text-[#1A1A1A] hover:bg-gray-100 active:bg-gray-200'
        }`}
      >
        <Camera className="w-6 h-6 mb-0.5" strokeWidth={activeTab === 'camera' ? 2.75 : 2.25} />
        <span className="text-[13px] sm:text-sm leading-tight">{t.camera}</span>
      </button>

      {/* History Tab */}
      <button
        id="tab-history"
        type="button"
        onClick={() => onSelectTab('history')}
        aria-label={t.history}
        aria-current={activeTab === 'history' ? 'page' : undefined}
        className={`flex flex-col items-center justify-center h-[56px] sm:h-[62px] w-1/3 mx-1 rounded-[18px] transition-all font-black cursor-pointer ${
          activeTab === 'history'
            ? 'bg-[#C2410C] text-white shadow-md'
            : 'text-[#1A1A1A] hover:bg-gray-100 active:bg-gray-200'
        }`}
      >
        <History className="w-6 h-6 mb-0.5" strokeWidth={activeTab === 'history' ? 2.75 : 2.25} />
        <span className="text-[13px] sm:text-sm leading-tight">{t.history}</span>
      </button>

      {/* Settings Tab */}
      <button
        id="tab-settings"
        type="button"
        onClick={() => onSelectTab('settings')}
        aria-label={t.settings}
        aria-current={activeTab === 'settings' ? 'page' : undefined}
        className={`flex flex-col items-center justify-center h-[56px] sm:h-[62px] w-1/3 mx-1 rounded-[18px] transition-all font-black cursor-pointer ${
          activeTab === 'settings'
            ? 'bg-[#C2410C] text-white shadow-md'
            : 'text-[#1A1A1A] hover:bg-gray-100 active:bg-gray-200'
        }`}
      >
        <Settings className="w-6 h-6 mb-0.5" strokeWidth={activeTab === 'settings' ? 2.75 : 2.25} />
        <span className="text-[13px] sm:text-sm leading-tight">{t.settings}</span>
      </button>
    </nav>
  );
};
