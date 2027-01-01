import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  RefreshCw,
  Zap,
  ZapOff,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Pill,
  Search,
  X,
  Calendar,
  Clock,
  Scan,
  Tag,
  RotateCcw,
  Timer
} from 'lucide-react';
import { getSampleMedicines, SampleMedicine } from '../data/sampleMedicines';
import { AppLanguage, MedicineAnalysisResult, MultiSideSession, SeniorSettings } from '../types';
import { speechService } from '../services/speechService';
import { compressImage } from '../utils/imageCompressor';
import { TRANSLATIONS } from '../i18n/translations';

const MULTI_SIDE_STORAGE_KEY = 'docgiumtoi_multi_side_session';
const MULTI_SIDE_TIMEOUT_SECONDS = 45;

interface CameraScannerProps {
  settings: SeniorSettings;
  isActive?: boolean;
  onAnalysisSuccess: (result: MedicineAnalysisResult, imagePreview?: string) => void;
  onError: (errorMsg: string) => void;
}

export type ScanMode = 'ALL_INFO' | 'EXPIRATION_FOCUS';

export const CameraScanner: React.FC<CameraScannerProps> = ({
  settings,
  isActive = true,
  onAnalysisSuccess,
  onError,
}) => {
  const lang: AppLanguage = settings.language === 'en' ? 'en' : 'vi';
  const t = TRANSLATIONS[lang].scanner;
  const sampleMedicines = getSampleMedicines(lang);

  const [scanMode, setScanMode] = useState<ScanMode>('ALL_INFO');
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [hasTorch, setHasTorch] = useState<boolean>(false);
  const [torchOn, setTorchOn] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>(t.loadingStepSending);
  const [textQuery, setTextQuery] = useState<string>('');
  const [showTextInput, setShowTextInput] = useState<boolean>(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [cameraPermissionDenied, setCameraPermissionDenied] = useState<boolean>(false);
  const [isCameraStarting, setIsCameraStarting] = useState<boolean>(true);
  const [cameraErrorDetail, setCameraErrorDetail] = useState<{
    code: 'NONE' | 'PERMISSION_DENIED' | 'NOT_FOUND' | 'NOT_READABLE' | 'UNSUPPORTED' | 'UNKNOWN';
    title: string;
    description: string;
    actionHint: string;
  }>({
    code: 'NONE',
    title: '',
    description: '',
    actionHint: '',
  });

  // Multi-side session state
  const [multiSideSession, setMultiSideSession] = useState<MultiSideSession | null>(null);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(MULTI_SIDE_TIMEOUT_SECONDS);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState<string | null>(null);

  // Flash shutter visual state & capture flash state
  const [isFlashingShutter, setIsFlashingShutter] = useState<boolean>(false);

  // Smart Auto-Flash state
  const [autoFlashNotice, setAutoFlashNotice] = useState<boolean>(false);
  const manualTorchOverrideRef = useRef<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isMountedRef = useRef<boolean>(true);
  const isActiveRef = useRef<boolean>(isActive);
  const isStartingCameraRef = useRef<boolean>(false);
  const cameraSessionIdRef = useRef<number>(0);

  useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopCamera();
    };
  }, []);

  // Initialize and check multi-side session on mount and reload
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(MULTI_SIDE_STORAGE_KEY);
      if (raw) {
        const parsed: MultiSideSession = JSON.parse(raw);
        const elapsed = (Date.now() - parsed.timestamp) / 1000;
        if (elapsed < MULTI_SIDE_TIMEOUT_SECONDS) {
          setMultiSideSession(parsed);
          setCountdownSeconds(Math.max(1, Math.round(MULTI_SIDE_TIMEOUT_SECONDS - elapsed)));
        } else {
          sessionStorage.removeItem(MULTI_SIDE_STORAGE_KEY);
          setMultiSideSession(null);
        }
      }
    } catch (e) {
      console.warn('Failed to parse multi-side session from sessionStorage:', e);
    }
  }, []);

  // 45-second timer countdown for multi-side capture
  useEffect(() => {
    if (!multiSideSession) return;

    const timer = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          // 45 seconds expired! Clean up sessionStorage and reset
          clearInterval(timer);
          sessionStorage.removeItem(MULTI_SIDE_STORAGE_KEY);
          setMultiSideSession(null);
          setSessionExpiredNotice(t.multiSideExpiredNotice);
          setTimeout(() => setSessionExpiredNotice(null), 6000);
          return MULTI_SIDE_TIMEOUT_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [multiSideSession]);

  const handleCancelMultiSide = () => {
    sessionStorage.removeItem(MULTI_SIDE_STORAGE_KEY);
    setMultiSideSession(null);
    setCountdownSeconds(MULTI_SIDE_TIMEOUT_SECONDS);
  };

  // Smart Auto-Flash: Detect ambient light level from video stream and auto-trigger Flash
  useEffect(() => {
    if (!cameraActive) return;

    const offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = 24;
    offscreenCanvas.height = 24;
    const ctx = offscreenCanvas.getContext('2d', { willReadFrequently: true });

    const checkBrightnessInterval = setInterval(() => {
      const video = videoRef.current;
      if (!video || video.readyState < 2 || !ctx) return;

      try {
        ctx.drawImage(video, 0, 0, 24, 24);
        const frameData = ctx.getImageData(0, 0, 24, 24);
        const data = frameData.data;
        let totalBrightness = 0;
        const totalPixels = 24 * 24;

        for (let i = 0; i < data.length; i += 4) {
          totalBrightness += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        }

        const avgBrightness = totalBrightness / totalPixels;

        // If environment is dark (< 48 luminance out of 255) and user hasn't manually overridden
        if (avgBrightness < 48 && !torchOn && !manualTorchOverrideRef.current) {
          triggerAutoFlash();
        }
      } catch (err) {
        // Ignore cross-origin issues
      }
    }, 1200);

    return () => {
      clearInterval(checkBrightnessInterval);
    };
  }, [cameraActive, torchOn, hasTorch]);

  const triggerAutoFlash = async () => {
    if (streamRef.current && hasTorch) {
      const track = streamRef.current.getVideoTracks()[0];
      if (track) {
        try {
          const capabilities = (track.getCapabilities?.() as any) || {};
          if (capabilities.torch && typeof (track as any).applyConstraints === 'function') {
            await (track as any).applyConstraints({
              advanced: [{ torch: true }],
            }).catch(() => {});
          }
        } catch (e) {
          console.warn('Auto torch apply failed:', e);
        }
      }
    }
    setTorchOn(true);
    setAutoFlashNotice(true);
    if (settings.soundFeedback) {
      speechService.playFeedbackSound('beep');
    }
    setTimeout(() => {
      setAutoFlashNotice(false);
    }, 4500);
  };

  const releaseMediaStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          if (track && typeof track.getCapabilities === 'function') {
            const capabilities = (track.getCapabilities() as any) || {};
            if (capabilities.torch && typeof (track as any).applyConstraints === 'function') {
              (track as any).applyConstraints({
                advanced: [{ torch: false }],
              }).catch(() => {});
            }
          }
        } catch {}
        try {
          track.stop();
        } catch {}
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      try {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      } catch {}
    }
    setTorchOn(false);
    setAutoFlashNotice(false);
  };

  const stopCamera = () => {
    cameraSessionIdRef.current++; // Invalidate pending startCamera promises
    releaseMediaStream();
    setCameraActive(false);
    setIsCameraStarting(false);
  };

  // Initialize camera stream
  const startCamera = async () => {
    if (isStartingCameraRef.current) {
      return;
    }
    isStartingCameraRef.current = true;

    // Release any old stream without invalidating the new session
    releaseMediaStream();

    const currentSession = ++cameraSessionIdRef.current;

    if (!isActiveRef.current || !isMountedRef.current) {
      isStartingCameraRef.current = false;
      return;
    }

    setIsCameraStarting(true);

    try {
      setCameraPermissionDenied(false);
      setCameraErrorDetail({ code: 'NONE', title: '', description: '', actionHint: '' });

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraActive(false);
        setIsCameraStarting(false);
        setCameraErrorDetail({
          code: 'UNSUPPORTED',
          title: t.cameraErrUnsupportedTitle,
          description: t.cameraErrUnsupportedDesc,
          actionHint: t.cameraErrUnsupportedHint,
        });
        return;
      }

      let stream: MediaStream | null = null;
      const tryConstraints = async (videoConstraints: MediaTrackConstraints | boolean) =>
        navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });

      if (facingMode === 'environment') {
        try {
          // Force rear camera first on phones; desktop laptops smoothly fall back below.
          stream = await tryConstraints({
            facingMode: { exact: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          });
        } catch (exactErr) {
          console.warn('Exact rear camera unavailable, falling back to ideal:', exactErr);
        }
      }

      if (!stream) {
        try {
          stream = await tryConstraints({
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          });
        } catch (constraintErr: any) {
          console.warn('Primary camera constraints failed, attempting fallback:', constraintErr);
          try {
            stream = await tryConstraints({ facingMode });
          } catch {
            stream = await tryConstraints(true);
          }
        }
      }

      if (!stream) {
        setCameraActive(false);
        setIsCameraStarting(false);
        return;
      }

      // Critical check: if user navigated away or unmounted while waiting for camera access
      if (!isMountedRef.current || !isActiveRef.current || currentSession !== cameraSessionIdRef.current) {
        stream.getTracks().forEach((track) => {
          try {
            const capabilities = (track.getCapabilities?.() as any) || {};
            if (capabilities.torch && typeof (track as any).applyConstraints === 'function') {
              (track as any).applyConstraints({ advanced: [{ torch: false }] }).catch(() => {});
            }
          } catch {}
          try {
            track.stop();
          } catch {}
        });
        return;
      }

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        videoRef.current.setAttribute('autoplay', 'true');
        videoRef.current.setAttribute('muted', 'true');
        videoRef.current.muted = true;
        try {
          await videoRef.current.play();
        } catch (playErr) {
          console.warn('Video play error:', playErr);
        }
      }

      setCameraActive(true);
      setCameraPermissionDenied(false);
      setCameraErrorDetail({ code: 'NONE', title: '', description: '', actionHint: '' });

      // Check for torch capability safely
      const track = stream.getVideoTracks()[0];
      if (track && typeof track.getCapabilities === 'function') {
        try {
          const capabilities = (track.getCapabilities() as any) || {};
          setHasTorch(Boolean(capabilities.torch));
        } catch {
          setHasTorch(false);
        }
      } else {
        setHasTorch(false);
      }
    } catch (err: any) {
      console.warn('Cannot open live camera:', err);
      setCameraActive(false);
      const errName = err?.name || '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setCameraPermissionDenied(true);
        setCameraErrorDetail({
          code: 'PERMISSION_DENIED',
          title: t.cameraErrDeniedTitle,
          description: t.cameraErrDeniedDesc,
          actionHint: t.cameraErrDeniedHint,
        });
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setCameraErrorDetail({
          code: 'NOT_FOUND',
          title: t.cameraErrNotFoundTitle,
          description: t.cameraErrNotFoundDesc,
          actionHint: t.cameraErrNotFoundHint,
        });
      } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
        setCameraErrorDetail({
          code: 'NOT_READABLE',
          title: t.cameraErrBusyTitle,
          description: t.cameraErrBusyDesc,
          actionHint: t.cameraErrBusyHint,
        });
      } else {
        setCameraErrorDetail({
          code: 'UNKNOWN',
          title: t.cameraErrUnknownTitle,
          description: err?.message || t.cameraErrUnknownDesc,
          actionHint: t.cameraErrUnknownHint,
        });
      }
    } finally {
      setIsCameraStarting(false);
      isStartingCameraRef.current = false;
    }
  };

  useEffect(() => {
    isMountedRef.current = true;
    isActiveRef.current = isActive;
    if (isActive) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      isMountedRef.current = false;
      stopCamera();
    };
  }, [facingMode, isActive]);

  // Turn off camera & flash when user switches browser tab or minimizes app, resume when visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopCamera();
      } else if (isActiveRef.current && isMountedRef.current) {
        startCamera();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const toggleCameraFacing = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  const toggleTorch = async () => {
    const nextState = !torchOn;
    manualTorchOverrideRef.current = !nextState; // If turning off manually, respect override

    if (streamRef.current && hasTorch) {
      const track = streamRef.current.getVideoTracks()[0];
      if (track && typeof (track as any).applyConstraints === 'function') {
        try {
          const capabilities = (track.getCapabilities?.() as any) || {};
          if (capabilities.torch) {
            await (track as any).applyConstraints({
              advanced: [{ torch: nextState }],
            }).catch(() => {});
          }
        } catch (e) {
          console.warn('Torch toggle failed:', e);
        }
      }
    }
    setTorchOn(nextState);
    if (nextState) {
      setAutoFlashNotice(false);
    }
  };

  const processImagePayload = async (imageBase64: string, customQuery?: string) => {
    setIsLoading(true);
    setLoadingStep(
      multiSideSession
        ? t.loadingStepComparing(multiSideSession.item_name)
        : t.loadingStepSending
    );
    if (settings.soundFeedback) speechService.playFeedbackSound('beep');

    const step1 = setTimeout(() => {
      setLoadingStep(t.loadingStepScanning);
    }, 1800);

    const step2 = setTimeout(() => {
      setLoadingStep(t.loadingStepPreparing);
    }, 3800);

    try {
      const payload: any = {
        imageBase64: imageBase64,
        mimeType: 'image/jpeg',
        textQuery: customQuery || textQuery,
        scanMode: multiSideSession ? 'EXPIRATION_FOCUS' : scanMode,
        step: multiSideSession ? 2 : 1,
        previousItemName: multiSideSession ? multiSideSession.item_name : undefined,
        language: lang,
      };

      let response: Response;
      try {
        response = await fetch('/api/analyze-medicine', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch (networkErr) {
        console.warn('Network request failed, auto-retrying once:', networkErr);
        setLoadingStep(t.loadingStepRetryingNet);
        await new Promise((r) => setTimeout(r, 1500));
        response = await fetch('/api/analyze-medicine', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      let rawText = await response.text();

      // If server returned 502/503/504 or HTML proxy error, auto-retry once after a brief pause
      if (rawText.trim().startsWith('<') || response.status === 502 || response.status === 503 || response.status === 504) {
        console.warn('Server busy or returned non-JSON, auto-retrying once...', response.status);
        setLoadingStep(t.loadingStepRetryingServer);
        await new Promise((r) => setTimeout(r, 2000));
        try {
          const retryRes = await fetch('/api/analyze-medicine', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const retryText = await retryRes.text();
          if (!retryText.trim().startsWith('<')) {
            response = retryRes;
            rawText = retryText;
          }
        } catch (retryErr) {
          console.warn('Retry failed:', retryErr);
        }
      }

      clearTimeout(step1);
      clearTimeout(step2);
      setLoadingStep(t.loadingStepFinishing);

      let json: any = null;
      try {
        json = JSON.parse(rawText);
      } catch (parseErr) {
        console.warn('Failed to parse response JSON:', parseErr, 'Raw snippet:', rawText.slice(0, 150));
        throw new Error(t.errorNetwork);
      }

      if (!response.ok || !json || !json.success || !json.data) {
        throw new Error(json?.error || t.errorIdentify);
      }

      const result: MedicineAnalysisResult = json.data;

      // Handle multi-side session persistence
      if (result.status === 'need_second_side') {
        const newSession: MultiSideSession = {
          step: 2,
          item_name: result.item_name || result.product_name || t.defaultProductName,
          timestamp: Date.now(),
          first_side_data: result,
          first_side_image: imageBase64,
        };
        try {
          sessionStorage.setItem(MULTI_SIDE_STORAGE_KEY, JSON.stringify(newSession));
          setMultiSideSession(newSession);
          setCountdownSeconds(MULTI_SIDE_TIMEOUT_SECONDS);
        } catch (e) {
          console.warn('Failed to save to sessionStorage:', e);
        }
      } else {
        sessionStorage.removeItem(MULTI_SIDE_STORAGE_KEY);
        setMultiSideSession(null);
      }

      if (settings.soundFeedback) speechService.playFeedbackSound('success');
      stopCamera();
      onAnalysisSuccess(result, imageBase64);
    } catch (err: any) {
      clearTimeout(step1);
      clearTimeout(step2);
      console.error('Analysis error:', err);
      if (settings.soundFeedback) speechService.playFeedbackSound('alert');

      let message = err?.message || t.errorGeneral;
      const lowerMsg = String(message).toLowerCase();
      if (
        err?.name === 'TypeError' ||
        lowerMsg.includes('failed to fetch') ||
        lowerMsg.includes('networkerror') ||
        lowerMsg.includes('load failed') ||
        lowerMsg.includes('network request failed') ||
        (typeof navigator !== 'undefined' && navigator.onLine === false)
      ) {
        message = t.errorNetwork;
      } else if (message.includes('high demand') || message.includes('503') || message.includes('UNAVAILABLE')) {
        message = t.errorHighDemand;
      } else if (message.startsWith('{') && message.includes('error')) {
        try {
          const parsed = JSON.parse(message);
          if (parsed?.error?.message) {
            message = parsed.error.message.includes('high demand')
              ? t.errorHighDemand
              : parsed.error.message;
          }
        } catch {
          message = t.errorGeneral;
        }
      }
      onError(message);
    } finally {
      setIsLoading(false);
    }
  };

  // Capture current camera frame with simultaneous flash activation and post-capture shutoff
  const capturePhoto = async () => {
    // Prime and unlock audio context immediately on direct user click
    speechService.primeAudio();

    if (!videoRef.current || !cameraActive) {
      if (nativeCameraInputRef.current) {
        nativeCameraInputRef.current.click();
      } else if (fileInputRef.current) {
        fileInputRef.current.click();
      }
      return;
    }

    if (settings.soundFeedback) speechService.playFeedbackSound('camera');

    // Trigger visual screen shutter flash
    setIsFlashingShutter(true);
    setTimeout(() => setIsFlashingShutter(false), 300);

    const track = streamRef.current?.getVideoTracks()[0];
    let temporaryTorchActivated = false;

    // Turn ON flash simultaneously when clicking capture to illuminate the object and avoid blurry images
    if (track && !torchOn) {
      try {
        const capabilities = (track.getCapabilities?.() as any) || {};
        if (capabilities.torch && typeof (track as any).applyConstraints === 'function') {
          await (track as any).applyConstraints({
            advanced: [{ torch: true }],
          }).catch(() => {});
          temporaryTorchActivated = true;
          // Brief 180ms delay for camera sensor exposure and focus to adapt to bright flash light
          await new Promise((resolve) => setTimeout(resolve, 180));
        }
      } catch (err) {
        console.warn('Capture flash activation error:', err);
      }
    }

    let compressedDataUrl: string | null = null;
    try {
      compressedDataUrl = await compressImage(videoRef.current, 1024, 0.85);
    } catch (err) {
      console.warn('Capture/compression fallback:', err);
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(1024, video.videoWidth || 640);
      canvas.height = Math.min(1024, video.videoHeight || 480);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
      }
    }

    // Turn OFF flash immediately after the photo frame has been captured
    if (temporaryTorchActivated && track) {
      try {
        if (typeof (track as any).applyConstraints === 'function') {
          await (track as any).applyConstraints({
            advanced: [{ torch: false }],
          }).catch(() => {});
        }
      } catch (err) {
        console.warn('Capture flash deactivation error:', err);
      }
    }

    if (compressedDataUrl) {
      setCapturedImage(compressedDataUrl);
      processImagePayload(compressedDataUrl);
    }
  };

  // Handle uploaded file from device with compression
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const looksLikeImage =
      file.type.startsWith('image/') ||
      /\.(jpe?g|png|webp|gif|heic|heif)$/i.test(file.name);
    if (!looksLikeImage) {
      if (settings.soundFeedback) speechService.playFeedbackSound('alert');
      onError(t.errorInvalidFile);
      return;
    }

    try {
      const compressed = await compressImage(file, 1024, 0.8);
      setCapturedImage(compressed);
      processImagePayload(compressed);
    } catch (err) {
      console.warn('File upload compression failed, falling back to raw reader:', err);
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        if (!base64 || typeof base64 !== 'string') {
          onError(t.errorInvalidFile);
          return;
        }
        setCapturedImage(base64);
        processImagePayload(base64);
      };
      reader.onerror = () => {
        if (settings.soundFeedback) speechService.playFeedbackSound('alert');
        onError(t.errorInvalidFile);
      };
      reader.readAsDataURL(file);
    }
  };

  // Select a preset sample medicine for instant demo
  const handleSelectSample = (sample: SampleMedicine) => {
    if (settings.soundFeedback) speechService.playFeedbackSound('success');
    stopCamera();
    sessionStorage.removeItem(MULTI_SIDE_STORAGE_KEY);
    setMultiSideSession(null);
    onAnalysisSuccess(sample.result);
  };

  // Search by text query
  const handleTextSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedQuery = textQuery.trim();
    if (!trimmedQuery || isLoading) return;
    setIsLoading(true);
    setLoadingStep(t.loadingStepSearch(trimmedQuery));

    try {
      const res = await fetch('/api/analyze-medicine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          textQuery: trimmedQuery,
          scanMode: scanMode,
          language: lang,
        }),
      });

      const rawText = await res.text();
      let json: any = null;
      try {
        json = JSON.parse(rawText);
      } catch {
        throw new Error(t.errorNetwork);
      }

      if (!res.ok || !json?.success || !json?.data) {
        throw new Error(json?.error || t.errorNotFoundSearch);
      }
      if (settings.soundFeedback) speechService.playFeedbackSound('success');
      stopCamera();
      sessionStorage.removeItem(MULTI_SIDE_STORAGE_KEY);
      setMultiSideSession(null);
      onAnalysisSuccess(json.data);
    } catch (err: any) {
      if (settings.soundFeedback) speechService.playFeedbackSound('alert');
      const msg = String(err?.message || '');
      const lowerMsg = msg.toLowerCase();
      if (
        err?.name === 'TypeError' ||
        lowerMsg.includes('failed to fetch') ||
        lowerMsg.includes('networkerror') ||
        lowerMsg.includes('load failed') ||
        (typeof navigator !== 'undefined' && navigator.onLine === false)
      ) {
        onError(t.errorNetwork);
      } else {
        onError(msg || t.errorSearchFailed);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-4 pb-6 px-2.5 sm:px-4">
      {/* PRIMARY ABOVE-THE-FOLD STAGE: Camera Viewfinder + Capture Button */}
      <div className="w-full h-[calc(100dvh-148px)] sm:h-[calc(100dvh-164px)] min-h-[400px] max-h-[820px] flex flex-col gap-2.5 sm:gap-3 pt-2">
        {/* MULTI-SIDE CAPTURE STATE BANNER (WITH 45S COUNTDOWN TIMER) */}
        {multiSideSession && (
          <div
            id="banner-multi-side-mode"
            className="shrink-0 bg-blue-700 text-white rounded-[20px] p-3 sm:p-4 flex flex-col gap-1.5 shadow-md border-2 border-blue-400"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <RotateCcw className="w-5 h-5 text-yellow-300 shrink-0 animate-spin" style={{ animationDuration: '8s' }} strokeWidth={2.75} />
                <span className="text-sm sm:text-base font-black truncate">
                  {t.multiSideBannerTitle}
                </span>
              </div>
              <div className="flex items-center gap-1 bg-yellow-300 text-blue-950 px-2.5 py-0.5 rounded-full font-black text-xs sm:text-sm shrink-0">
                <Timer className="w-3.5 h-3.5" />
                <span>{countdownSeconds}s</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-white">
              <p className="truncate">
                {t.multiSideBannerDescPrefix}{' '}
                <span className="text-yellow-200 underline font-black">{multiSideSession.item_name}</span>
              </p>
              <button
                type="button"
                onClick={handleCancelMultiSide}
                className="shrink-0 bg-white/20 hover:bg-white/30 text-white px-2.5 py-1 rounded-full font-bold transition-all cursor-pointer"
              >
                {t.multiSideCancel}
              </button>
            </div>
          </div>
        )}

        {/* SESSION EXPIRED TOAST NOTICE */}
        {sessionExpiredNotice && (
          <div className="shrink-0 bg-amber-100 border-2 border-amber-500 text-amber-950 rounded-[18px] p-2.5 text-sm sm:text-base font-bold text-center shadow-sm">
            {sessionExpiredNotice}
          </div>
        )}

        {/* CAMERA VIEWFINDER (MAIN ELEMENT) */}
        <div
          id="camera-viewfinder-container"
          className={`relative flex-1 min-h-[240px] w-full bg-[#111827] border-4 ${
            multiSideSession ? 'border-blue-600' : 'border-[#C2410C]'
          } rounded-[28px] sm:rounded-[32px] overflow-hidden shadow-xl flex flex-col items-center justify-center transition-all`}
        >
          {/* Live Video */}
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              cameraActive ? 'opacity-100' : 'opacity-0 absolute inset-0 pointer-events-none'
            } ${
              facingMode === 'user' ? '-scale-x-100' : 'scale-x-100'
            } ${
              torchOn ? 'brightness-110 contrast-105' : ''
            }`}
          />

          {/* Visual Camera Shutter Flash Overlay */}
          {isFlashingShutter && (
            <div
              id="shutter-flash-overlay"
              className="absolute inset-0 bg-white z-30 pointer-events-none transition-opacity duration-300 opacity-90"
            />
          )}

          {/* Instruction Pill Badge inside Camera View */}
          <div className="absolute top-3 left-3 right-[108px] sm:inset-x-0 sm:px-28 flex justify-start sm:justify-center pointer-events-none z-20">
            <div
              id="pill-instruction-badge"
              className={`${
                multiSideSession ? 'bg-blue-950/95 border-blue-300' : 'bg-[#111827]/90 border-white/60'
              } text-white backdrop-blur-md px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border-2 shadow-lg flex items-center gap-1.5 sm:gap-2 max-w-full`}
            >
              {multiSideSession ? (
                <>
                  <RotateCcw className="w-4 h-4 text-yellow-300 shrink-0" strokeWidth={2.75} />
                  <span className="text-xs sm:text-sm font-black text-white truncate">
                    {t.pillFlipSide}
                  </span>
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4 text-orange-300 shrink-0" strokeWidth={2.75} />
                  <span className="text-xs sm:text-sm font-black text-white truncate">
                    {t.pillFrameItem}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Smart Auto-Flash Toast Notification */}
          {autoFlashNotice && (
            <div
              id="toast-auto-flash-notification"
              className="absolute bottom-3 inset-x-3 mx-auto max-w-sm bg-yellow-300 text-yellow-950 border-2 border-yellow-100 px-3.5 py-2 rounded-full shadow-2xl flex items-center justify-center gap-2 z-20 font-black text-xs sm:text-sm text-center"
            >
              <span className="text-base">💡</span>
              <span>{t.autoFlashToast}</span>
            </div>
          )}

          {/* Camera Starting / Initializing State */}
          {!cameraActive && isCameraStarting && (
            <div className="flex flex-col items-center justify-center p-5 text-center text-white gap-3 z-10">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#C2410C]/30 flex items-center justify-center border-2 border-orange-300">
                <Camera className="w-8 h-8 sm:w-10 sm:h-10 text-orange-200 animate-pulse" strokeWidth={2.75} />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black text-white leading-tight">
                  {t.cameraStartingTitle}
                </p>
                <p className="text-sm sm:text-base text-white font-semibold mt-1">
                  {t.cameraStartingDesc}
                </p>
              </div>
            </div>
          )}

          {/* Fallback if camera is inactive / Access Request */}
          {!cameraActive && !isCameraStarting && (
            <div className="flex flex-col items-center justify-center p-4 sm:p-6 text-center text-white gap-3 z-10 max-w-lg mx-auto overflow-y-auto">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#C2410C]/30 border-2 border-orange-300 flex items-center justify-center shrink-0">
                <Camera className="w-7 h-7 sm:w-8 sm:h-8 text-orange-200" strokeWidth={2.75} />
              </div>

              <div>
                <h3 className="text-lg sm:text-2xl font-black text-white leading-tight">
                  {cameraErrorDetail.title || (cameraPermissionDenied ? t.cameraFallbackTitleDenied : t.cameraFallbackTitleDefault)}
                </h3>
                <p className="text-sm sm:text-base text-white font-semibold mt-1 leading-snug">
                  {cameraErrorDetail.description || t.cameraFallbackDesc}
                </p>
              </div>

              {/* Instruction pill for unlocking permission */}
              {(cameraPermissionDenied || cameraErrorDetail.code === 'PERMISSION_DENIED') && (
                <div className="bg-amber-950/90 border-2 border-amber-300 text-amber-100 px-3.5 py-2 rounded-[16px] text-xs sm:text-sm font-bold text-left flex items-center gap-2">
                  <span className="text-lg shrink-0">🔒</span>
                  <span>
                    {t.unlockHintPrefix}
                    <b>{t.unlockHintBold}</b>
                    {t.unlockHintSuffix}
                  </span>
                </div>
              )}

              {/* Direct Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2 w-full pt-0.5">
                <button
                  id="btn-open-native-camera"
                  type="button"
                  onClick={() => nativeCameraInputRef.current?.click()}
                  className="flex-1 min-h-[48px] bg-[#C2410C] text-white font-black px-4 py-2.5 rounded-[18px] hover:bg-[#9A3412] active:scale-95 shadow-lg text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Camera className="w-5 h-5 stroke-[2.75]" />
                  <span>{t.nativeCameraBtn}</span>
                </button>

                <button
                  id="btn-camera-access-request"
                  type="button"
                  onClick={startCamera}
                  className="min-h-[48px] bg-white text-[#1A1A1A] font-black px-4 py-2.5 rounded-[18px] hover:bg-gray-100 active:scale-95 text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <RefreshCw className="w-5 h-5" />
                  <span>{t.retryCameraBtn}</span>
                </button>
              </div>
            </div>
          )}

          {/* Viewfinder Target Corner Framing Guides */}
          {cameraActive && (
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between p-5 sm:p-7 z-10">
              <div className="w-full flex justify-between">
                <div className={`w-10 h-10 sm:w-12 sm:h-12 border-t-4 border-l-4 ${multiSideSession ? 'border-blue-300' : 'border-orange-300'} rounded-tl-2xl`} />
                <div className={`w-10 h-10 sm:w-12 sm:h-12 border-t-4 border-r-4 ${multiSideSession ? 'border-blue-300' : 'border-orange-300'} rounded-tr-2xl`} />
              </div>

              <div className="w-full flex justify-between">
                <div className={`w-10 h-10 sm:w-12 sm:h-12 border-b-4 border-l-4 ${multiSideSession ? 'border-blue-300' : 'border-orange-300'} rounded-bl-2xl`} />
                <div className={`w-10 h-10 sm:w-12 sm:h-12 border-b-4 border-r-4 ${multiSideSession ? 'border-blue-300' : 'border-orange-300'} rounded-br-2xl`} />
              </div>
            </div>
          )}

          {/* Camera Control Overlays (Top-Right) */}
          {cameraActive && (
            <div className="absolute top-3 right-3 flex items-center gap-2 z-20">
              {/* Manual Flash Toggle Icon Button */}
              <button
                id="btn-toggle-flash-manual"
                type="button"
                onClick={toggleTorch}
                className={`w-11 h-11 rounded-full flex items-center justify-center shadow-xl backdrop-blur-md border-2 transition-all cursor-pointer ${
                  torchOn
                    ? 'bg-yellow-300 text-yellow-950 border-yellow-100 ring-2 ring-yellow-300/80'
                    : 'bg-black/75 text-white border-white/60 hover:bg-black/90'
                }`}
                title={torchOn ? t.flashOnTitle : t.flashOffTitle}
                aria-label={torchOn ? t.flashOnAria : t.flashOffAria}
              >
                {torchOn ? (
                  <Zap className="w-5 h-5 fill-current text-yellow-950 animate-pulse" />
                ) : (
                  <ZapOff className="w-5 h-5 text-white" />
                )}
              </button>

              {/* Flip camera */}
              <button
                id="btn-toggle-camera-facing"
                type="button"
                onClick={toggleCameraFacing}
                className="w-11 h-11 rounded-full bg-black/75 text-white shadow-lg hover:bg-black/90 flex items-center justify-center border-2 border-white/60 cursor-pointer transition-all active:scale-95"
                title={t.flipCameraTitle}
                aria-label={t.flipCameraAria}
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute inset-0 bg-white/95 z-30 flex flex-col items-center justify-center p-5 text-center gap-4 backdrop-blur-md">
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 flex items-center justify-center">
                <div className="w-full h-full rounded-full border-[6px] border-orange-200 shrink-0" />
                <div className="absolute inset-0 w-full h-full rounded-full border-[6px] border-transparent border-t-[#C2410C] border-r-[#C2410C] animate-spin shrink-0" />
                <div className="absolute inset-0 flex items-center justify-center text-[#C2410C]">
                  <Camera className="w-8 h-8 animate-pulse text-[#C2410C]" strokeWidth={2.5} />
                </div>
              </div>

              <div className="max-w-md">
                <h3 className="text-xl sm:text-2xl font-black text-[#C2410C] mb-1.5 tracking-tight">
                  {multiSideSession ? t.loadingTitleSecondSide : t.loadingTitleDefault}
                </h3>
                <p className="text-base sm:text-xl font-bold text-[#1A1A1A] leading-snug">
                  {loadingStep}
                </p>
                <p className="text-sm sm:text-base text-gray-700 mt-2 font-semibold">
                  {t.loadingSubnote}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* MASSIVE PRIMARY CAPTURE BUTTON (always visible with camera without scrolling) */}
        <button
          id="btn-capture-medicine"
          type="button"
          onClick={capturePhoto}
          disabled={isLoading}
          className={`shrink-0 w-full min-h-[82px] sm:min-h-[100px] ${
            multiSideSession ? 'bg-blue-700 hover:bg-blue-800' : 'bg-[#C2410C] hover:bg-[#9A3412]'
          } text-white rounded-[24px] sm:rounded-[28px] flex items-center justify-center gap-3 sm:gap-4 px-5 py-3 active:scale-[0.98] transition-all shadow-xl focus:outline-none focus:ring-4 focus:ring-orange-300 disabled:opacity-60 cursor-pointer`}
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 border-2 border-white/50 rounded-full flex items-center justify-center shrink-0">
            {multiSideSession ? (
              <RotateCcw className="w-7 h-7 sm:w-8 sm:h-8 text-white" strokeWidth={2.75} />
            ) : (
              <Camera className="w-7 h-7 sm:w-8 sm:h-8 text-white" strokeWidth={2.75} />
            )}
          </div>
          <div className="flex flex-col items-start text-left min-w-0">
            <span className="text-2xl sm:text-3xl font-black tracking-tight leading-tight text-white">
              {multiSideSession ? t.captureBtnSecondSide : t.captureBtnPrimary}
            </span>
            <span className="text-xs sm:text-sm font-bold text-white leading-snug">
              {multiSideSession
                ? t.captureBtnSubSecondSide(multiSideSession.item_name)
                : t.captureBtnSubPrimary}
            </span>
          </div>
        </button>
      </div>

      {/* SECONDARY ACTIONS: UPLOAD PHOTO & TYPE MEDICINE (below the main camera view) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        {/* Hidden File and Native Camera Inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileUpload}
        />
        <input
          ref={nativeCameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileUpload}
        />

        <button
          id="btn-upload-photo"
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading}
          className="min-h-[60px] bg-[#C2410C] text-white rounded-[22px] flex items-center justify-center gap-3 font-black text-lg px-5 hover:bg-[#9A3412] active:scale-95 transition-all shadow-md cursor-pointer disabled:opacity-60"
        >
          <Upload className="w-6 h-6 text-white" strokeWidth={2.75} />
          <span>{t.uploadPhotoBtn}</span>
        </button>

        <button
          id="btn-toggle-text-search"
          type="button"
          onClick={() => setShowTextInput(!showTextInput)}
          className="min-h-[60px] bg-white text-[#1A1A1A] border-2 border-gray-400 rounded-[22px] flex items-center justify-center gap-3 font-black text-lg px-5 hover:bg-gray-50 active:scale-95 transition-all shadow-sm cursor-pointer"
        >
          <Search className="w-6 h-6 text-[#C2410C]" strokeWidth={2.75} />
          <span>{t.typeNameBtn}</span>
        </button>
      </div>

      {/* Manual Text Search Accordion */}
      {showTextInput && (
        <form
          onSubmit={handleTextSearch}
          className="bg-white border-2 border-[#C2410C]/40 p-5 sm:p-6 rounded-[26px] flex flex-col gap-3.5 shadow-lg"
        >
          <label htmlFor="input-medicine-name" className="text-lg sm:text-xl font-bold text-[#1A1A1A] flex items-center gap-2">
            <Pill className="w-6 h-6 text-[#C2410C]" />
            <span>{t.searchLabel}</span>
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="input-medicine-name"
              type="text"
              value={textQuery}
              onChange={(e) => setTextQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="flex-1 min-h-[54px] bg-[#F7F9FC] border-2 border-gray-400 rounded-[18px] px-4 text-lg font-bold text-[#1A1A1A] placeholder-gray-600 focus:border-[#C2410C] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !textQuery.trim()}
              className="min-h-[54px] px-7 bg-[#C2410C] text-white font-black text-lg rounded-[18px] hover:bg-[#9A3412] active:scale-95 disabled:opacity-60 cursor-pointer shadow-md"
            >
              {t.searchSubmitBtn}
            </button>
          </div>
        </form>
      )}

      {/* SAMPLE ITEMS FOR INSTANT 1-TAP DEMO */}
      <div className="flex flex-col gap-3 pt-2">
        <div className="flex items-center gap-2 text-[#1A1A1A]">
          <Sparkles className="w-6 h-6 text-[#C2410C]" />
          <h3 className="text-lg sm:text-xl font-black tracking-tight">
            {t.sampleHeading}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {sampleMedicines.map((sample) => (
            <button
              key={sample.id}
              id={`sample-btn-${sample.id}`}
              type="button"
              onClick={() => handleSelectSample(sample)}
              className="bg-white border-2 border-gray-300 rounded-[22px] p-4 flex items-center justify-between gap-3 text-left hover:border-[#C2410C] hover:shadow-md active:scale-95 transition-all group cursor-pointer"
            >
              <div className="flex flex-col min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-gray-200 text-gray-900">
                    {sample.typeBadge}
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      sample.result.status === 'need_second_side'
                        ? 'bg-blue-100 text-blue-900'
                        : sample.result.status === 'individual_pack'
                        ? 'bg-amber-100 text-amber-950'
                        : sample.result.status === 'cross_product_mismatch'
                        ? 'bg-red-100 text-red-900'
                        : sample.result.expiration_info?.status === 'EXPIRED'
                        ? 'bg-red-100 text-red-800'
                        : sample.result.expiration_info?.status === 'VALID'
                        ? 'bg-green-100 text-green-900'
                        : 'bg-amber-100 text-amber-950'
                    }`}
                  >
                    {sample.result.status === 'need_second_side'
                      ? t.sampleBadgeFlip
                      : sample.result.status === 'individual_pack'
                      ? t.sampleBadgeSingle
                      : sample.result.status === 'cross_product_mismatch'
                      ? t.sampleBadgeMismatch
                      : sample.result.expiration_info?.status === 'EXPIRED'
                      ? t.sampleBadgeExpired
                      : sample.result.expiration_info?.status === 'VALID'
                      ? t.sampleBadgeValid
                      : t.sampleBadgeUnclear}
                  </span>
                </div>
                <h4 className="text-lg font-black text-[#1A1A1A] mt-1 group-hover:text-[#C2410C] transition-colors">
                  {sample.name}
                </h4>
                <p className="text-xs sm:text-sm font-semibold text-gray-700 line-clamp-1">
                  {sample.result.expiration_info?.expiry_date_text}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-orange-100 text-[#C2410C] flex items-center justify-center shrink-0 group-hover:bg-[#C2410C] group-hover:text-white transition-all">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
