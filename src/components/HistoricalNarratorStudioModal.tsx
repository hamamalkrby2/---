import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  RotateCcw,
  FastForward,
  Rewind,
  Volume2,
  VolumeX,
  X,
  Radio,
  SlidersHorizontal,
  Compass,
  Sparkles,
  Music,
  Check,
  Clock,
  BookOpen,
  Layers,
  Moon,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Share2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { OfficialLogoIcon, OfficialAppLogo } from './OfficialAppLogo';
import { ActiveAudioQueue } from './OnlineHistoricalAudioPlayer';
import { GEMINI_HISTORICAL_VOICES } from './AudioVoiceSettingsModal';

export interface HistoricalNarratorStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  queue?: ActiveAudioQueue | null;
  selectedVoice: string;
  setSelectedVoice: (voice: string) => void;
  selectedAcousticSpace: string;
  setSelectedAcousticSpace: (space: string) => void;
  playbackSpeed: number;
  setPlaybackSpeed: (speed: number) => void;
  selectedDialect: string;
  setSelectedDialect: (dialect: string) => void;
  selectedPitch: string;
  setSelectedPitch: (pitch: string) => void;
  quranMelodyLevel: string;
  setQuranMelodyLevel: (level: string) => void;
  isAudioLoading?: boolean;
  onPlayPause?: () => void;
  onStop?: () => void;
  onNextChunk?: () => void;
  onPrevChunk?: () => void;
  onJumpToChunk?: (index: number) => void;
  onOpenVoiceSettingsModal?: () => void;
  onPlaySample?: (sampleText: string) => void;
  haptic: (type: 'light' | 'medium' | 'heavy' | 'selection' | 'success') => void;
}

export const HistoricalNarratorStudioModal: React.FC<HistoricalNarratorStudioModalProps> = ({
  isOpen,
  onClose,
  queue = null,
  selectedVoice,
  setSelectedVoice,
  selectedAcousticSpace,
  setSelectedAcousticSpace,
  playbackSpeed,
  setPlaybackSpeed,
  selectedDialect,
  setSelectedDialect,
  selectedPitch,
  setSelectedPitch,
  quranMelodyLevel,
  setQuranMelodyLevel,
  isAudioLoading = false,
  onPlayPause = () => {},
  onStop = () => {},
  onNextChunk,
  onPrevChunk,
  onJumpToChunk,
  onOpenVoiceSettingsModal = () => {},
  onPlaySample,
  haptic
}) => {
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'huge'>('large');
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);
  const [sleepTimerRemaining, setSleepTimerRemaining] = useState<number | null>(null);

  // Handle Sleep Timer countdown
  useEffect(() => {
    if (!sleepTimerMinutes) {
      setSleepTimerRemaining(null);
      return;
    }

    setSleepTimerRemaining(sleepTimerMinutes * 60);
    const interval = setInterval(() => {
      setSleepTimerRemaining((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          onStop();
          setSleepTimerMinutes(null);
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [sleepTimerMinutes, onStop]);

  if (!isOpen || !queue) return null;

  const currentChunkIndex = queue.playIndex || 0;
  const totalChunks = Math.max(queue.chunks.length, 1);
  const progressPercent = Math.min(100, Math.round(((currentChunkIndex + 1) / totalChunks) * 100));

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const getVoiceDisplayName = (v: string) => {
    switch (v) {
      case 'Charon': return 'الراوي التاريخي (Charon)';
      case 'Fenrir': return 'المرتل الجليل (Fenrir)';
      case 'Zephyr': return 'الحكيم النبوي (Zephyr)';
      case 'Puck': return 'السارد الأصيل (Puck)';
      case 'Kore': return 'قارئ البيان (Kore)';
      default: return 'القارئ المطور أونلاين';
    }
  };

  const textSizeClasses = {
    normal: 'text-lg sm:text-xl leading-relaxed',
    large: 'text-xl sm:text-2xl leading-loose',
    huge: 'text-2xl sm:text-3xl leading-loose'
  }[fontSize];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-xl font-['Tajawal'] text-[#FCF7E8]">
        
        {/* Background Islamic Geometric Ambient */}
        <div 
          className="fixed inset-0 pointer-events-none opacity-15"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l30 30-30 30L0 30z' fill='%23d4af37' fill-opacity='0.2' stroke='%23d4af37' stroke-opacity='0.3' stroke-width='1'/%3E%3C/svg%3E")`,
            backgroundSize: '100px 100px',
            backgroundPosition: 'center',
          }}
        />

        <motion.div
          key="historical-narrator-studio-modal"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-[#091A16] border-2 border-[#CBA135] text-[#E6C27A] rounded-3xl w-full max-w-4xl shadow-[0_20px_60px_rgba(0,0,0,0.9),0_0_30px_rgba(203,161,53,0.3)] overflow-hidden relative max-h-[92vh] flex flex-col z-10"
        >
          {/* Studio Header */}
          <div className="p-4 sm:p-6 border-b border-[#CBA135]/30 flex items-center justify-between gap-4 bg-[#0D2723]/90 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#18362B] to-[#071311] border border-[#CBA135] flex items-center justify-center text-[#CBA135] shadow-inner">
                <OfficialLogoIcon className="w-7 h-7 text-[#CBA135]" />
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#CBA135]/20 text-[#CBA135] border border-[#CBA135]/40">
                    استوديو السرد وسينما القراءة
                  </span>
                  <span className="text-xs text-[#A2ADA7] font-semibold">
                    المقطع {currentChunkIndex + 1} من {totalChunks}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-[#FCF7E8] font-['Amiri'] truncate max-w-md">
                  {queue.title || 'سرد القصة التاريخية الشريفة'}
                </h2>
              </div>
            </div>

            {/* Header Right Actions */}
            <div className="flex items-center gap-2">
              {/* Font Size Selector */}
              <div className="hidden sm:flex items-center gap-1 bg-[#071311] p-1 rounded-xl border border-[#CBA135]/30">
                {(['normal', 'large', 'huge'] as const).map((sz) => (
                  <button
                    key={`studio-sz-${sz}`}
                    onClick={() => {
                      haptic('light');
                      setFontSize(sz);
                    }}
                    className={cn(
                      "px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer",
                      fontSize === sz ? "bg-[#CBA135] text-[#091A16]" : "text-[#A2ADA7] hover:text-[#E6C27A]"
                    )}
                  >
                    {sz === 'normal' ? 'A' : sz === 'large' ? 'A+' : 'A++'}
                  </button>
                ))}
              </div>

              {/* Close Button */}
              <button
                onClick={() => {
                  haptic('light');
                  onClose();
                }}
                className="p-2.5 rounded-2xl bg-[#18362B] text-[#A2ADA7] hover:text-white hover:bg-rose-500/20 hover:text-rose-300 border border-[#CBA135]/30 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Synchronized Reading Area (Scrollable with glowing highlighted active chunk) */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6 text-right custom-scrollbar">
            
            {/* Ambient Waveform Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#CBA135]/20">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#CBA135]" />
                <span className="text-xs font-bold text-[#E6C27A]">{getVoiceDisplayName(selectedVoice)}</span>
              </div>

              {/* Audio Frequency Bars */}
              <div className="flex items-center gap-1">
                {[50, 80, 40, 95, 60, 85, 45, 90, 70, 35, 75, 55].map((h, i) => (
                  <motion.span
                    key={`studio-wave-${i}`}
                    className="w-1.5 rounded-full bg-gradient-to-t from-[#CBA135] to-[#F3E5AB]"
                    animate={{
                      height: queue.isPlaying && !queue.isPaused ? `${Math.max(6, (h * Math.random()) % 28)}px` : '4px',
                      opacity: queue.isPlaying && !queue.isPaused ? 0.95 : 0.3
                    }}
                    transition={{ duration: 0.25, repeat: Infinity, repeatType: 'reverse' }}
                  />
                ))}
              </div>
            </div>

            {/* Story Chunks rendered sequentially */}
            <div className="space-y-4 font-['Amiri']">
              {queue.chunks.map((chunkText, idx) => {
                const isActive = idx === currentChunkIndex;
                const isPast = idx < currentChunkIndex;

                return (
                  <motion.div
                    key={`studio-chunk-${idx}`}
                    onClick={() => {
                      if (onJumpToChunk) {
                        haptic('medium');
                        onJumpToChunk(idx);
                      }
                    }}
                    animate={{
                      scale: isActive ? 1.01 : 1,
                      opacity: isActive ? 1 : isPast ? 0.65 : 0.45
                    }}
                    className={cn(
                      "p-5 sm:p-6 rounded-3xl transition-all cursor-pointer relative overflow-hidden border text-justify",
                      isActive
                        ? "bg-[#18362B] border-2 border-[#CBA135] shadow-[0_0_30px_rgba(203,161,53,0.35)] text-[#FCF7E8]"
                        : "bg-[#071311]/60 border-[#CBA135]/20 hover:border-[#CBA135]/50 text-[#A2ADA7]"
                    )}
                  >
                    {/* Active Indicator Icon */}
                    <div className="flex items-center justify-between mb-2">
                      <span className={cn(
                        "text-xs font-bold px-2 py-0.5 rounded-full font-['Tajawal']",
                        isActive ? "bg-[#CBA135] text-[#091A16]" : "bg-[#0D2723] text-[#A2ADA7]"
                      )}>
                        فقرة {idx + 1}
                      </span>
                      {isActive && (
                        <span className="text-xs font-bold text-[#CBA135] flex items-center gap-1 font-['Tajawal'] animate-pulse">
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>يُقرأ الآن بصوت وقور</span>
                        </span>
                      )}
                    </div>

                    <p className={cn("font-semibold leading-relaxed", textSizeClasses, isActive ? "text-[#FCF7E8]" : "text-[#A2ADA7]")}>
                      {chunkText}
                    </p>
                  </motion.div>
                );
              })}
            </div>

          </div>

          {/* Studio Footer Playback Dock */}
          <div className="p-4 sm:p-6 bg-[#0D2723] border-t-2 border-[#CBA135]/40 space-y-4 shrink-0">
            
            {/* Progress Bar with Scrubbing indication */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-[#A2ADA7] font-['Tajawal']">
                <span>المقطع {currentChunkIndex + 1} من {totalChunks}</span>
                <span className="text-[#CBA135]">{progressPercent}% مكتمل</span>
              </div>
              <div className="h-2 w-full bg-[#071311] rounded-full overflow-hidden border border-[#CBA135]/30 relative">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#CBA135] via-[#F3E5AB] to-[#CBA135] shadow-[0_0_15px_rgba(203,161,53,0.8)]"
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Controls Row */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 font-['Tajawal']">
              
              {/* Left Controls: Quick Voices & Spaces */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
                <button
                  onClick={() => {
                    haptic('light');
                    onOpenVoiceSettingsModal();
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-[#18362B] hover:bg-[#CBA135] hover:text-[#091A16] border border-[#CBA135]/40 text-[#E6C27A] text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-md"
                >
                  <Radio className="w-4 h-4 text-[#CBA135]" />
                  <span>تخصيص القارئ</span>
                </button>

                {/* Sleep Timer button */}
                <div className="relative">
                  <button
                    onClick={() => {
                      haptic('light');
                      if (!sleepTimerMinutes) setSleepTimerMinutes(15);
                      else if (sleepTimerMinutes === 15) setSleepTimerMinutes(30);
                      else if (sleepTimerMinutes === 30) setSleepTimerMinutes(45);
                      else setSleepTimerMinutes(null);
                    }}
                    className={cn(
                      "px-3.5 py-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 shadow-md",
                      sleepTimerMinutes
                        ? "bg-[#CBA135] text-[#091A16] border-[#CBA135]"
                        : "bg-[#18362B] text-[#E6C27A] border-[#CBA135]/40 hover:border-[#CBA135]"
                    )}
                    title="مؤقت الإيقاف قبل النوم"
                  >
                    <Moon className="w-4 h-4" />
                    <span>
                      {sleepTimerRemaining ? formatTimer(sleepTimerRemaining) : 'مؤقت النوم'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Center Controls: Big Play/Pause & Step Buttons */}
              <div className="flex items-center gap-3">
                {onPrevChunk && (
                  <button
                    onClick={() => {
                      haptic('light');
                      onPrevChunk();
                    }}
                    disabled={currentChunkIndex <= 0}
                    className="p-3 rounded-2xl bg-[#18362B] text-[#E6C27A] hover:bg-[#CBA135] hover:text-[#091A16] disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer border border-[#CBA135]/40"
                    title="المقطع السابق"
                  >
                    <Rewind className="w-5 h-5" />
                  </button>
                )}

                {/* Primary Huge Play/Pause Button */}
                <button
                  onClick={() => {
                    haptic('medium');
                    onPlayPause();
                  }}
                  className="w-16 h-16 rounded-3xl bg-gradient-to-r from-[#CBA135] via-[#F3E5AB] to-[#CBA135] text-[#091A16] flex items-center justify-center shadow-[0_0_30px_rgba(203,161,53,0.5)] hover:scale-105 active:scale-95 transition-all cursor-pointer font-bold"
                  title={queue.isPlaying && !queue.isPaused ? 'إيقاف مؤقت' : 'تشغيل السرد'}
                >
                  {isAudioLoading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    >
                      <Sparkles className="w-8 h-8 text-[#091A16]" />
                    </motion.div>
                  ) : queue.isPlaying && !queue.isPaused ? (
                    <Pause className="w-8 h-8 fill-current" />
                  ) : (
                    <Play className="w-8 h-8 fill-current ml-1" />
                  )}
                </button>

                {onNextChunk && (
                  <button
                    onClick={() => {
                      haptic('light');
                      onNextChunk();
                    }}
                    disabled={currentChunkIndex >= totalChunks - 1}
                    className="p-3 rounded-2xl bg-[#18362B] text-[#E6C27A] hover:bg-[#CBA135] hover:text-[#091A16] disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer border border-[#CBA135]/40"
                    title="المقطع التالي"
                  >
                    <FastForward className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Right Controls: Speed Selector */}
              <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end">
                {[0.75, 1.0, 1.25, 1.5].map((sp) => (
                  <button
                    key={`studio-speed-${sp}`}
                    onClick={() => {
                      haptic('light');
                      setPlaybackSpeed(sp);
                    }}
                    className={cn(
                      "px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border",
                      playbackSpeed === sp
                        ? "bg-[#CBA135] text-[#091A16] border-[#CBA135]"
                        : "bg-[#18362B] text-[#A2ADA7] border-[#CBA135]/20 hover:text-[#E6C27A]"
                    )}
                  >
                    {sp === 0.75 ? '0.75x (متأنٍ)' : `${sp}x`}
                  </button>
                ))}
              </div>

            </div>

          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};
