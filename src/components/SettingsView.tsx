import React, { useState, useEffect, useRef } from 'react';
import {
  Settings,
  Volume2,
  Type,
  Heart,
  Play,
  Check,
  Camera,
  CameraOff,
  CheckCircle2,
  AlertTriangle,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { AppLanguage, SeniorSettings } from '../types';
import { speechService } from '../services/speechService';
import { TRANSLATIONS } from '../i18n/translations';

interface SettingsViewProps {
  settings: SeniorSettings;
  onUpdateSettings: (newSettings: Partial<SeniorSettings>) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const lang: AppLanguage = settings.language === 'en' ? 'en' : 'vi';
  const t = TRANSLATIONS[lang].settings;
  // Camera permission states in Settings
  const [cameraPermissionStatus, setCameraPermissionStatus] = useState<'granted' | 'denied' | 'prompt' | 'unknown'>('unknown');
  const [isTestingCamera, setIsTestingCamera] = useState<boolean>(false);
  const [cameraTestSuccess, setCameraTestSuccess] = useState<boolean | null>(null);
  const [cameraErrorMessage, setCameraErrorMessage] = useState<string | null>(null);
  const testVideoRef = useRef<HTMLVideoElement | null>(null);
  const testStreamRef = useRef<MediaStream | null>(null);

  // Check initial camera permission
  useEffect(() => {
    const checkPermission = async () => {
      try {
        if (navigator.permissions && navigator.permissions.query) {
          const result = await navigator.permissions.query({ name: 'camera' as any });
          setCameraPermissionStatus(result.state as 'granted' | 'denied' | 'prompt');
          result.onchange = () => {
            setCameraPermissionStatus(result.state as 'granted' | 'denied' | 'prompt');
          };
        }
      } catch {
        setCameraPermissionStatus('unknown');
      }
    };
    checkPermission();

    return () => {
      stopTestCamera();
      speechService.stop();
    };
  }, []);

  const stopTestCamera = () => {
    if (testStreamRef.current) {
      testStreamRef.current.getTracks().forEach((track) => track.stop());
      testStreamRef.current = null;
    }
    setIsTestingCamera(false);
  };

  const handleRequestAndTestCamera = async () => {
    stopTestCamera();
    setIsTestingCamera(true);
    setCameraErrorMessage(null);
    setCameraTestSuccess(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });

      testStreamRef.current = stream;
      setCameraPermissionStatus('granted');
      setCameraTestSuccess(true);

      if (testVideoRef.current) {
        testVideoRef.current.srcObject = stream;
        await testVideoRef.current.play();
      }

      if (settings.soundFeedback) {
        speechService.playFeedbackSound('beep');
      }

      // Auto stop test after 6 seconds
      setTimeout(() => {
        stopTestCamera();
      }, 6000);
    } catch (err: any) {
      console.warn('Camera request error:', err);
      stopTestCamera();
      setCameraTestSuccess(false);

      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setCameraPermissionStatus('denied');
        setCameraErrorMessage(t.camErrDenied);
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        setCameraErrorMessage(t.camErrNotFound);
      } else {
        setCameraErrorMessage(t.camErrUnknown);
      }
    }
  };

  const handleTestVoice = () => {
    speechService.stop();
    speechService.speak(t.spokenIntro, settings.speechRate, lang);
  };

  const handleRateChange = (rate: number) => {
    speechService.stop();
    onUpdateSettings({ speechRate: rate });
    if (settings.soundFeedback) {
      speechService.playFeedbackSound('beep');
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-5 pb-6 pt-3 px-3 sm:px-4">
      {/* Header */}
      <div className="bg-white border-4 border-[#C2410C]/20 p-5 sm:p-6 rounded-[28px] sm:rounded-[34px] flex items-center gap-4 shadow-md">
        <div className="w-12 h-12 rounded-[18px] bg-orange-100 text-[#C2410C] flex items-center justify-center font-black shrink-0">
          <Settings className="w-7 h-7" strokeWidth={2.75} />
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#1A1A1A] tracking-tight">
            {t.title}
          </h2>
          <p className="text-sm sm:text-base font-bold text-gray-700 mt-0.5">
            {t.subtitle}
          </p>
        </div>
      </div>

      {/* CAMERA PERMISSION & ACCESS MANAGEMENT CARD */}
      <div
        id="card-camera-permission-settings"
        className="bg-white border-2 border-gray-300 p-5 sm:p-7 rounded-[28px] flex flex-col gap-4 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 text-[#1A1A1A]">
            <Camera className="w-7 h-7 text-[#C2410C]" strokeWidth={2.75} />
            <h3 className="text-xl sm:text-2xl font-black tracking-tight">{t.cameraTitle}</h3>
          </div>

          <span
            className={`text-xs font-black px-3 py-1.5 rounded-full flex items-center gap-1.5 ${
              cameraPermissionStatus === 'granted'
                ? 'bg-[#E6F4EA] text-[#137333] border border-[#34A853]'
                : cameraPermissionStatus === 'denied'
                ? 'bg-red-50 text-red-800 border border-red-300'
                : 'bg-orange-100 text-[#9A3412] border border-orange-300'
            }`}
          >
            {cameraPermissionStatus === 'granted' ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t.permGranted}</span>
              </>
            ) : cameraPermissionStatus === 'denied' ? (
              <>
                <CameraOff className="w-3.5 h-3.5" />
                <span>{t.permDenied}</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{t.permPending}</span>
              </>
            )}
          </span>
        </div>

        {/* Short, clear, high-contrast description (min 16px) */}
        <p className="text-base sm:text-lg font-bold text-[#1A1A1A] leading-relaxed">
          {t.cameraDesc}
        </p>

        {/* Error / Denied message with instructions if permission was rejected */}
        {cameraErrorMessage && cameraPermissionStatus !== 'granted' && (
          <div className="bg-red-50 border-2 border-red-200 p-4 rounded-[20px] flex flex-col gap-2 text-red-900">
            <div className="flex items-center gap-2 font-black text-base text-red-700">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>{cameraErrorMessage}</span>
            </div>
            <div className="bg-white/90 p-3 rounded-[16px] text-sm font-semibold text-gray-800 flex flex-col gap-1 border border-red-100">
              <p className="font-bold flex items-center gap-1.5 text-red-800">
                <Lock className="w-4 h-4 text-red-600" />
                <span>{t.camHowToUnlockTitle}</span>
              </p>
              <p>{t.camStep1}</p>
              <p>{t.camStep2}</p>
              <p>{t.camStep3}</p>
            </div>
          </div>
        )}

        {/* Conditional state: Ready text if granted, Action button if not granted */}
        {cameraPermissionStatus === 'granted' ? (
          <div
            id="status-camera-granted"
            className="w-full min-h-[56px] bg-[#F5F5F3] border border-gray-200/90 rounded-[22px] px-5 py-3.5 flex items-center gap-3 text-gray-700"
          >
            <CheckCircle2 className="w-6 h-6 text-[#137333] shrink-0" />
            <span className="text-base sm:text-lg font-bold text-gray-700">
              {t.camReadyText}
            </span>
          </div>
        ) : (
          <button
            id="btn-request-camera-permission"
            type="button"
            onClick={handleRequestAndTestCamera}
            className="w-full min-h-[60px] bg-[#C2410C] hover:bg-[#9A3412] text-white font-black text-lg sm:text-xl rounded-[20px] flex items-center justify-center gap-3 active:scale-95 transition-all shadow-md cursor-pointer"
          >
            {isTestingCamera ? (
              <>
                <RefreshCw className="w-6 h-6 animate-spin" />
                <span>{t.camActivatingBtn}</span>
              </>
            ) : (
              <>
                <Camera className="w-7 h-7 stroke-[2.75]" />
                <span>{t.camAllowBtn}</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* 1. VOICE SPEED (3 OPTIONS) */}
      <div className="bg-white border-2 border-gray-300 p-5 sm:p-7 rounded-[28px] flex flex-col gap-4 shadow-xs">
        <div className="flex items-center gap-3 text-[#1A1A1A]">
          <Volume2 className="w-7 h-7 text-[#137333]" strokeWidth={2.75} />
          <h3 className="text-xl sm:text-2xl font-black tracking-tight">{t.speedTitle}</h3>
        </div>

        <p className="text-base sm:text-lg font-bold text-gray-800">
          {t.speedDesc}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { rate: 0.75, label: t.speedSlow, desc: t.speedSlowDesc },
            { rate: 1.0, label: t.speedNormal, desc: t.speedNormalDesc },
            { rate: 1.25, label: t.speedFast, desc: t.speedFastDesc },
          ].map((item) => {
            const isSelected = Math.abs(settings.speechRate - item.rate) < 0.05;
            return (
              <button
                key={item.rate}
                id={`btn-rate-${item.rate}`}
                type="button"
                onClick={() => handleRateChange(item.rate)}
                aria-pressed={isSelected}
                className={`min-h-[76px] rounded-[22px] p-3.5 font-black text-center flex flex-col items-center justify-center transition-all active:scale-95 cursor-pointer ${
                  isSelected
                    ? 'bg-[#137333] text-white shadow-md ring-4 ring-green-600/20'
                    : 'bg-[#FDFBF7] text-[#1A1A1A] border-2 border-gray-400 hover:border-[#137333] hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-1.5 text-lg font-black">
                  {isSelected && <Check className="w-5 h-5 stroke-[3] shrink-0" />}
                  <span>{item.label}</span>
                </div>
                <span className={`text-xs font-bold mt-0.5 ${isSelected ? 'text-white' : 'text-gray-700'}`}>
                  {item.desc}
                </span>
              </button>
            );
          })}
        </div>

        {/* Test voice button */}
        <button
          id="btn-test-voice-primary"
          type="button"
          onClick={handleTestVoice}
          className="w-full min-h-[58px] bg-[#137333] text-white hover:bg-[#0f5c29] font-black text-lg rounded-[20px] flex items-center justify-center gap-3 active:scale-95 transition-all shadow-md cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>{t.testVoiceBtn}</span>
        </button>
      </div>

      {/* 2. FONT SIZE ADJUSTMENT */}
      <div className="bg-white border-2 border-gray-300 p-5 sm:p-7 rounded-[28px] flex flex-col gap-4 shadow-xs">
        <div className="flex items-center gap-3 text-[#1A1A1A]">
          <Type className="w-7 h-7 text-[#C2410C]" strokeWidth={2.75} />
          <h3 className="text-xl sm:text-2xl font-black tracking-tight">{t.fontTitle}</h3>
        </div>

        <p className="text-base sm:text-lg font-bold text-gray-800">
          {t.fontDesc}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { scale: 1.0, label: t.fontMedium, desc: '100%' },
            { scale: 1.15, label: t.fontLarge, desc: '115%' },
            { scale: 1.3, label: t.fontVeryLarge, desc: '130%' },
            { scale: 1.45, label: t.fontExtraLarge, desc: '145%' },
          ].map((item) => {
            const isSelected = Math.abs(settings.fontSizeScale - item.scale) < 0.05;
            return (
              <button
                key={item.scale}
                id={`btn-font-scale-${item.scale}`}
                type="button"
                onClick={() => onUpdateSettings({ fontSizeScale: item.scale })}
                aria-pressed={isSelected}
                className={`min-h-[70px] rounded-[22px] font-black flex flex-col items-center justify-center p-2.5 transition-all active:scale-95 cursor-pointer select-none ${
                  isSelected
                    ? 'bg-[#C2410C] text-white shadow-md ring-4 ring-orange-600/25'
                    : 'bg-[#FDFBF7] text-[#1A1A1A] border-2 border-gray-400 hover:border-[#C2410C] hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-1">
                  {isSelected && <Check className="w-5 h-5 stroke-[3]" />}
                  <span className="text-lg font-black">{item.label}</span>
                </div>
                <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-gray-700'}`}>
                  {item.desc}
                </span>
              </button>
            );
          })}
        </div>

        {/* Live Font Preview Box */}
        <div className="bg-[#FDFBF7] border-2 border-gray-300 p-4 rounded-[20px] mt-1">
          <p className="text-xs text-[#C2410C] font-black mb-1">
            {t.fontPreviewLabel}
          </p>
          <p
            style={{ fontSize: `${20 * settings.fontSizeScale}px`, lineHeight: 1.4 }}
            className="font-black text-[#1A1A1A]"
          >
            {t.fontPreviewSample}
          </p>
        </div>
      </div>

      {/* 3. AUTO-PLAY SOUND TOGGLE */}
      <div className="bg-white border-2 border-gray-300 p-5 sm:p-7 rounded-[28px] flex items-center justify-between gap-4 shadow-xs">
        <div>
          <h3 className="text-xl sm:text-2xl font-black text-[#1A1A1A] tracking-tight">
            {t.autoReadTitle}
          </h3>
          <p className="text-sm sm:text-base font-bold text-gray-700 mt-0.5">
            {t.autoReadDesc}
          </p>
        </div>

        <button
          id="btn-toggle-auto-read"
          type="button"
          aria-pressed={settings.autoReadSound}
          aria-label={settings.autoReadSound ? t.autoReadAriaOn : t.autoReadAriaOff}
          onClick={() => {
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
          }}
          className={`w-20 h-11 rounded-full transition-colors relative flex items-center px-1 shrink-0 cursor-pointer ${
            settings.autoReadSound ? 'bg-[#C2410C]' : 'bg-gray-500'
          }`}
        >
          <div
            className={`w-9 h-9 rounded-full bg-white shadow-md transition-transform ${
              settings.autoReadSound ? 'translate-x-9' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* 4. ABOUT THE APP */}
      <div className="bg-[#E6F4EA] border-2 border-[#34A853]/30 p-5 rounded-[24px] flex items-center gap-4 text-center justify-center shadow-xs">
        <Heart className="w-7 h-7 text-red-500 fill-current shrink-0" />
        <p className="text-base text-[#137333] font-bold text-left">
          {t.aboutText}
        </p>
      </div>
    </div>
  );
};
