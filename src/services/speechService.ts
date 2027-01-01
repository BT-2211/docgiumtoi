/**
 * Bilingual Speech Service (Vietnamese & English) via Google Translate TTS proxy
 * with Web Speech API fallback.
 */
import { AppLanguage } from '../types';
import { formatNumericDatesForSpeech } from '../utils/dateFormat';

class SpeechService {
  private isSpeaking: boolean = false;
  private isPaused: boolean = false;
  private isMuted: boolean = false;
  private onStateChangeCallbacks: Set<(state: { isSpeaking: boolean; isPaused: boolean }) => void> = new Set();
  private audioCtx: AudioContext | null = null;
  private primedAudio: HTMLAudioElement | null = null;

  // Session ID to completely eliminate audio overlap
  private sessionId: number = 0;

  // Queue xử lý phát âm thanh từng câu
  private currentSentences: string[] = [];
  private currentSentenceIndex: number = 0;
  private currentRate: number = 1.0;
  private currentLang: AppLanguage = 'vi';
  private currentAudio: HTMLAudioElement | null = null;
  private playbackTimer: any = null;
  private pendingSpeech: { text: string; rate: number; lang: AppLanguage } | null = null;
  private audioUnlocked: boolean = false;

  // Prime and unlock browser audio on user gesture (e.g. clicking Capture or first tap)
  public primeAudio() {
    try {
      if (!this.audioCtx) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          this.audioCtx = new AudioContextClass();
        }
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }

      if (!this.primedAudio) {
        this.primedAudio = new Audio();
      }
      // Play a tiny silent data URI to unlock HTML5 Audio autoplay permissions
      this.primedAudio.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      const p = this.primedAudio.play();
      if (p !== undefined) {
        p.then(() => {
          this.audioUnlocked = true;
        }).catch(() => {});
      }
    } catch (e) {
      console.warn('Audio prime error:', e);
    }
  }

  public unlockOnFirstGesture() {
    if (!this.audioUnlocked || (this.audioCtx && this.audioCtx.state === 'suspended')) {
      this.primeAudio();
    }
    if (this.pendingSpeech && !this.isMuted) {
      const pending = this.pendingSpeech;
      this.pendingSpeech = null;
      this.speak(pending.text, pending.rate, pending.lang);
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.pendingSpeech = null;
      this.stop();
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public subscribe(callback: (state: { isSpeaking: boolean; isPaused: boolean }) => void) {
    this.onStateChangeCallbacks.add(callback);
    callback({ isSpeaking: this.isSpeaking, isPaused: this.isPaused });
    return () => {
      this.onStateChangeCallbacks.delete(callback);
    };
  }

  private notify() {
    this.onStateChangeCallbacks.forEach((cb) =>
      cb({ isSpeaking: this.isSpeaking, isPaused: this.isPaused })
    );
  }

  public normalizeTextForSpeech(text: string, lang: AppLanguage = this.currentLang): string {
    if (!text) return '';
    let clean = text;

    if (lang === 'en') {
      clean = clean
        .replace(/\bHSD\b/gi, 'expiry date')
        .replace(/\bEXP\b/gi, 'expiry date')
        .replace(/\bBBE\b/gi, 'best before')
        .replace(/\bNSX\b/gi, 'manufacture date')
        .replace(/\bMFG\b/gi, 'manufacture date')
        .replace(/\bMFD\b/gi, 'manufacture date')
        .replace(/\bPROD\b/gi, 'manufacture date');
      clean = formatNumericDatesForSpeech(clean, 'en');
      clean = clean.replace(/\s+/g, ' ').trim();
      return clean;
    }

    // Vietnamese normalization
    clean = clean
      .replace(/\bHSD\b/gi, 'hạn sử dụng')
      .replace(/\bEXP\b/gi, 'hạn sử dụng')
      .replace(/\bBest\s*Before\b/gi, 'hạn sử dụng tốt nhất trước')
      .replace(/\bUse\s*By\b/gi, 'hạn sử dụng đến')
      .replace(/\bNSX\b/gi, 'ngày sản xuất')
      .replace(/\bMFG\b/gi, 'ngày sản xuất')
      .replace(/\bMFD\b/gi, 'ngày sản xuất')
      .replace(/\bPROD\b/gi, 'ngày sản xuất')
      .replace(/\bHDSD\b/gi, 'hướng dẫn sử dụng')
      .replace(/\bKLT\b/gi, 'khối lượng tịnh');

    clean = formatNumericDatesForSpeech(clean, 'vi');

    clean = clean
      .replace(/nhé\s+ạ/gi, 'ạ')
      .replace(/nhé\s+Bác/gi, 'Bác ạ')
      .replace(/Bác\s+nhé/gi, 'Bác ạ')
      .replace(/\s+/g, ' ')
      .trim();

    return clean;
  }

  private splitIntoSentences(text: string, lang: AppLanguage): string[] {
    if (!text) return [];
    let clean = this.normalizeTextForSpeech(text, lang);
    const parts = clean.split(/(?<=[.!?:\n])\s+/);
    const result: string[] = [];

    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.length > 0) {
        if (trimmed.length > 140) {
          const subParts = trimmed.split(/(?<=[,;])\s+/);
          for (const sub of subParts) {
            const subTrimmed = sub.trim();
            if (subTrimmed.length > 0) result.push(subTrimmed);
          }
        } else {
          result.push(trimmed);
        }
      }
    }
    return result.length > 0 ? result : [clean];
  }

  public speak(text: string, rate = 0.85, lang: AppLanguage = this.currentLang) {
    if (!text || text.trim().length === 0) return;
    if (this.isMuted) return;

    this.stop();

    this.sessionId++;
    const currentSession = this.sessionId;

    this.currentLang = lang === 'en' ? 'en' : 'vi';
    this.currentRate = rate || 0.85;
    this.currentSentences = this.splitIntoSentences(text, this.currentLang);
    this.currentSentenceIndex = 0;
    this.isSpeaking = true;
    this.isPaused = false;
    this.pendingSpeech = null;
    this.notify();

    this.playNextSentence(currentSession);
  }

  private playNextSentence(session: number) {
    if (this.playbackTimer) {
      clearTimeout(this.playbackTimer);
      this.playbackTimer = null;
    }

    if (this.sessionId !== session || !this.isSpeaking || this.isPaused || this.isMuted) {
      return;
    }

    if (this.currentSentenceIndex >= this.currentSentences.length) {
      this.isSpeaking = false;
      this.isPaused = false;
      this.currentSentences = [];
      this.currentSentenceIndex = 0;
      this.notify();
      return;
    }

    const sentence = this.currentSentences[this.currentSentenceIndex];
    const encodedText = encodeURIComponent(sentence);
    const lang = this.currentLang;

    // Bilingual Google TTS proxy (vi or en)
    const audioUrl = `/api/tts?text=${encodedText}&lang=${lang}`;

    try {
      if (this.currentAudio) {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
        this.currentAudio.src = '';
        this.currentAudio = null;
      }

      const audio = new Audio(audioUrl);
      this.currentAudio = audio;

      const rate = this.currentRate || 0.85;
      audio.defaultPlaybackRate = rate;
      audio.playbackRate = rate;

      audio.addEventListener('canplay', () => {
        if (this.sessionId === session && this.currentAudio === audio) {
          audio.playbackRate = rate;
        }
      });

      audio.addEventListener('play', () => {
        if (this.sessionId === session && this.currentAudio === audio) {
          audio.playbackRate = rate;
        }
      });

      audio.onended = () => {
        if (this.sessionId === session && this.currentAudio === audio) {
          this.currentAudio = null;
          if (!this.isPaused && this.isSpeaking && !this.isMuted) {
            this.currentSentenceIndex++;
            this.playbackTimer = setTimeout(() => {
              this.playNextSentence(session);
            }, 180);
          }
        }
      };

      audio.onerror = () => {
        // Fallback đường dẫn trực tiếp Google nếu Proxy /api/tts lỗi
        if (this.sessionId === session && this.currentAudio === audio) {
          const directUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodedText}&tl=${lang}&client=tw-ob`;
          const directAudio = new Audio(directUrl);
          this.currentAudio = directAudio;
          directAudio.playbackRate = rate;

          directAudio.onended = () => {
            if (this.sessionId === session && this.currentAudio === directAudio) {
              this.currentAudio = null;
              if (!this.isPaused && this.isSpeaking && !this.isMuted) {
                this.currentSentenceIndex++;
                this.playbackTimer = setTimeout(() => {
                  this.playNextSentence(session);
                }, 180);
              }
            }
          };

          directAudio.onerror = () => {
            if (this.sessionId === session) {
              this.currentAudio = null;
              if (!this.isPaused && this.isSpeaking && !this.isMuted) {
                this.speakWithWebSpeech(sentence, session);
              }
            }
          };

          directAudio.play().catch((directErr) => {
            if (this.sessionId === session) {
              this.currentAudio = null;
              if (directErr?.name === 'NotAllowedError') {
                this.queuePendingSpeech();
              } else if (!this.isPaused && this.isSpeaking && !this.isMuted) {
                this.speakWithWebSpeech(sentence, session);
              }
            }
          });
        }
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            this.audioUnlocked = true;
          })
          .catch((err) => {
            console.warn('Lỗi autoplay audio proxy, chuyển sang WebSpeech/Direct:', err);
            if (this.sessionId === session && this.currentAudio === audio) {
              this.currentAudio = null;
              if (err?.name === 'NotAllowedError') {
                this.queuePendingSpeech();
                return;
              }
              // Immediate fallback to Web Speech API to guarantee elderly user hears audio
              this.speakWithWebSpeech(sentence, session);
            }
          });
      }
    } catch (err) {
      console.warn('Audio initialization error:', err);
      if (this.sessionId === session) {
        this.speakWithWebSpeech(sentence, session);
      }
    }
  }

  private speakWithWebSpeech(sentence: string, session: number) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (this.sessionId === session) {
        this.currentSentenceIndex++;
        this.playNextSentence(session);
      }
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(sentence);
      const isEn = this.currentLang === 'en';
      utterance.lang = isEn ? 'en-US' : 'vi-VN';
      utterance.rate = this.currentRate || 0.9;

      const voices = window.speechSynthesis.getVoices();
      const matchedVoice = isEn
        ? voices.find((v) => v.lang.toLowerCase().startsWith('en-us')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('en-gb')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('en'))
        : voices.find(
            (v) => v.lang.toLowerCase().includes('vi') || v.lang.toLowerCase().includes('vn')
          );
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onend = () => {
        if (this.sessionId === session) {
          if (!this.isPaused && this.isSpeaking && !this.isMuted) {
            this.currentSentenceIndex++;
            this.playbackTimer = setTimeout(() => {
              this.playNextSentence(session);
            }, 100);
          }
        }
      };

      utterance.onerror = () => {
        if (this.sessionId === session) {
          this.currentSentenceIndex++;
          this.playNextSentence(session);
        }
      };

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      if (this.sessionId === session) {
        this.currentSentenceIndex++;
        this.playNextSentence(session);
      }
    }
  }

  public pause() {
    if (this.playbackTimer) {
      clearTimeout(this.playbackTimer);
      this.playbackTimer = null;
    }
    if (this.currentAudio) {
      this.currentAudio.pause();
    }
    this.isPaused = true;
    this.isSpeaking = true;
    this.notify();
  }

  public resume() {
    if (!this.isSpeaking || this.isMuted) return;
    this.isPaused = false;
    this.notify();
    if (this.currentAudio && this.currentAudio.paused) {
      this.currentAudio.play().catch((err) => {
        if (err?.name === 'NotAllowedError') {
          this.queuePendingSpeech();
        }
      });
    } else {
      this.playNextSentence(this.sessionId);
    }
  }

  private queuePendingSpeech() {
    const remaining = this.currentSentences.slice(this.currentSentenceIndex).join(' ').trim();
    if (remaining && !this.isMuted) {
      this.pendingSpeech = {
        text: remaining,
        rate: this.currentRate,
        lang: this.currentLang,
      };
    }
    this.isSpeaking = false;
    this.isPaused = false;
    this.notify();
  }

  public stop() {
    this.sessionId++; // Invalidate all pending callbacks from prior sessions
    this.pendingSpeech = null;
    if (this.playbackTimer) {
      clearTimeout(this.playbackTimer);
      this.playbackTimer = null;
    }
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio.src = '';
      this.currentAudio = null;
    }
    this.isSpeaking = false;
    this.isPaused = false;
    this.currentSentences = [];
    this.currentSentenceIndex = 0;
    this.notify();
  }

  public togglePlayPause(text: string, rate = 0.85, lang: AppLanguage = this.currentLang) {
    if (this.isMuted) return;
    if (this.isSpeaking) {
      if (this.isPaused) {
        this.resume();
      } else {
        this.pause();
      }
    } else {
      this.speak(text, rate, lang);
    }
  }

  public getState() {
    return {
      isSpeaking: this.isSpeaking,
      isPaused: this.isPaused,
      isMuted: this.isMuted,
      voiceName: this.currentLang === 'en' ? 'English voice' : 'Giọng đọc Tiếng Việt chuẩn',
    };
  }

  public playFeedbackSound(type: 'beep' | 'success' | 'alert' | 'shutter' | 'camera' = 'beep') {
    if (this.isMuted) return;
    try {
      if (!this.audioCtx) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          this.audioCtx = new AudioContextClass();
        }
      }

      if (!this.audioCtx) return;

      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }

      const now = this.audioCtx.currentTime;

      if (type === 'shutter' || type === 'camera') {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.12);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.13);
        return;
      }

      if (type === 'beep') {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(660, now);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.11);
        return;
      }

      if (type === 'success') {
        const osc1 = this.audioCtx.createOscillator();
        const osc2 = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(523.25, now);
        osc2.frequency.setValueAtTime(659.25, now + 0.1);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.25);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc1.start(now);
        osc1.stop(now + 0.1);
        osc2.start(now + 0.1);
        osc2.stop(now + 0.25);
        return;
      }

      if (type === 'alert') {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(330, now + 0.15);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.3);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.32);
        return;
      }
    } catch (e) {
      console.warn('Audio feedback failed:', e);
    }
  }
}

export const speechService = new SpeechService();
