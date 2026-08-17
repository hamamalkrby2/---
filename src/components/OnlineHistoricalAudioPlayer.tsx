import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  Square,
  RotateCcw,
  FastForward,
  Rewind,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Radio,
  SlidersHorizontal,
  Compass,
  Sparkles,
  Music,
  Check,
  X,
  ChevronUp,
  ChevronDown,
  Clock,
  Layers,
  BookOpen
} from 'lucide-react';
import { cn } from '../lib/utils';
import { OfficialLogoIcon } from './OfficialAppLogo';

export interface ActiveAudioQueue {
  id: string;
  title?: string;
  subtitle?: string;
  playIndex: number;
  chunks: string[];
  isPlaying: boolean;
  isPaused?: boolean;
  audioBuffers: Record<number, AudioBuffer>;
  fetchInProgress: Record<number, boolean>;
  sourceNodes: AudioBufferSourceNode[];
}

export interface OnlineHistoricalAudioPlayerProps {
  queue?: ActiveAudioQueue | null;
  playingId?: string | null;
  onStopAudio?: () => void;
  onOpenSettings?: () => void;
  onOpenStudio?: () => void;
  setSelectedAcousticSpace?: (space: string) => void;
  setPlaybackSpeed?: (speed: number) => void;
  currentStoryTitle?: string;
  readingTheme?: string;
  selectedVoice: string;
  selectedAcousticSpace: string;
  playbackSpeed: number;
  selectedDialect?: string;
  selectedPitch?: string;
  quranMelodyLevel?: string;
  isAudioLoading?: boolean;
  onPlayPause?: () => void;
  onStop?: () => void;
  onNextChunk?: () => void;
  onPrevChunk?: () => void;
  onSpeedChange?: (speed: number) => void;
  onSpaceChange?: (space: string) => void;
  onOpenVoiceSettings?: () => void;
  onOpenFullStudio?: () => void;
  haptic: (type: 'light' | 'medium' | 'heavy' | 'selection' | 'success') => void;
}

export const OnlineHistoricalAudioPlayer: React.FC<OnlineHistoricalAudioPlayerProps> = ({
  queue = null,
  playingId,
  onStopAudio,
  onOpenSettings,
  onOpenStudio,
  setSelectedAcousticSpace,
  setPlaybackSpeed,
  currentStoryTitle,
  readingTheme = 'dark',
  selectedVoice,
  selectedAcousticSpace,
  playbackSpeed,
  selectedDialect,
  selectedPitch,
  quranMelodyLevel,
  isAudioLoading = false,
  onPlayPause = () => {},
  onStop = () => {},
  onNextChunk,
  onPrevChunk,
  onSpeedChange,
  onSpaceChange,
  onOpenVoiceSettings,
  onOpenFullStudio,
  haptic
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showSpaceMenu, setShowSpaceMenu] = useState(false);

  const isAudioActive = Boolean(playingId || (queue && (queue.isPlaying || queue.isPaused)));

  if (!isAudioActive) {
    return null;
  }

  const isPlaying = queue ? (queue.isPlaying && !queue.isPaused) : Boolean(playingId);
  const currentChunkIndex = queue?.playIndex ?? 0;
  const totalChunks = queue?.chunks?.length ? queue.chunks.length : 1;
  const progressPercent = queue?.chunks?.length
    ? Math.min(100, Math.round(((currentChunkIndex + 1) / totalChunks) * 100))
    : 100;
  const currentText = queue?.chunks?.[currentChunkIndex] || currentStoryTitle || '';
  const displayTitle = queue?.title || currentStoryTitle || 'سرد القصة التاريخية المباركة';

  const handleStop = () => {
    onStop();
    if (onStopAudio) onStopAudio();
  };

  const handleOpenStudio = () => {
    if (onOpenFullStudio) onOpenFullStudio();
    else if (onOpenStudio) onOpenStudio();
  };

  const handleOpenSettings = () => {
    if (onOpenVoiceSettings) onOpenVoiceSettings();
    else if (onOpenSettings) onOpenSettings();
  };

  const handleSpeedChange = (sp: number) => {
    if (onSpeedChange) onSpeedChange(sp);
    if (setPlaybackSpeed) setPlaybackSpeed(sp);
  };

  const handleSpaceChange = (spId: string) => {
    if (onSpaceChange) onSpaceChange(spId);
    if (setSelectedAcousticSpace) setSelectedAcousticSpace(spId);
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

  const getSpaceDisplayName = (s: string) => {
    switch (s) {
      case 'mosque': return 'محراب المسجد 🕌';
      case 'mountain': return 'صدى الجبال ⛰️';
      case 'studio': return 'استوديو نقي 🎙️';
      default: return 'محراب المسجد 🕌';
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="fixed bottom-20 sm:bottom-6 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-xl z-50 font-['Tajawal']"
      >
        <div className="bg-[#091A16]/95 backdrop-blur-xl border-2 border-[#CBA135]/60 rounded-3xl shadow-[0_15px_40px_rgba(0,0,0,0.8),0_0_20px_rgba(203,161,53,0.25)] text-[#E6C27A] overflow-hidden">
          
          {/* Top Progress Strip */}
          <div className="h-1.5 w-full bg-[#071311] relative overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-[#CBA135] via-[#F3E5AB] to-[#CBA135] shadow-[0_0_10px_rgba(203,161,53,0.8)]"
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          <div className="p-3.5 sm:p-4 space-y-3">
            
            {/* Header info & Badges */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#18362B] to-[#0D2723] border border-[#CBA135]/60 flex items-center justify-center text-[#CBA135] shadow-inner">
                    <OfficialLogoIcon className="w-5 h-5 text-[#CBA135]" />
                  </div>
                  {isPlaying && (
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border border-[#091A16]"></span>
                    </span>
                  )}
                </div>

                <div className="flex flex-col min-w-0 text-right">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#CBA135]/20 text-[#CBA135] font-bold border border-[#CBA135]/40 flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>القارئ التاريخي المطور (أونلاين)</span>
                    </span>
                    {queue && queue.chunks?.length > 1 && (
                      <span className="text-[10px] text-[#A2ADA7] font-semibold">
                        مقطع {currentChunkIndex + 1} من {totalChunks}
                      </span>
                    )}
                  </div>

                  <h4 className="text-sm font-bold text-[#FCF7E8] truncate font-['Amiri']">
                    {displayTitle}
                  </h4>
                </div>
              </div>

              {/* Action buttons on header */}
              <div className="flex items-center gap-1.5 shrink-0">
                {(onOpenFullStudio || onOpenStudio) && (
                  <button
                    onClick={() => {
                      haptic('light');
                      handleOpenStudio();
                    }}
                    className="p-2 rounded-xl text-[#E6C27A] hover:bg-[#18362B] hover:text-[#F3E5AB] border border-[#CBA135]/30 transition-all cursor-pointer"
                    title="فتح استوديو القراءة والسينما التفاعلية"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                )}

                <button
                  onClick={() => {
                    haptic('light');
                    setIsExpanded(!isExpanded);
                  }}
                  className="p-2 rounded-xl text-[#A2ADA7] hover:bg-[#18362B] hover:text-[#E6C27A] border border-transparent hover:border-[#CBA135]/20 transition-all cursor-pointer"
                  title={isExpanded ? 'طي التفاصيل' : 'عرض نص القراءة الحالي'}
                >
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => {
                    haptic('medium');
                    handleStop();
                  }}
                  className="p-2 rounded-xl text-rose-400 hover:bg-rose-500/20 border border-rose-500/20 hover:border-rose-500/40 transition-all cursor-pointer"
                  title="إيقاف القراءة"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Current Text Snippet (Expandable) */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-3 rounded-2xl bg-[#0D2723]/90 border border-[#CBA135]/40 text-right">
                    <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-[#CBA135]/20">
                      <span className="text-[11px] font-bold text-[#CBA135] flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>النص المقروء حالياً:</span>
                      </span>
                      <span className="text-[10px] text-[#A2ADA7]">نطق متزن وأحكام تجويد</span>
                    </div>
                    <p className="text-xs text-[#FCF7E8] leading-relaxed font-['Amiri'] font-semibold max-h-24 overflow-y-auto custom-scrollbar">
                      {currentText || 'جاري تحميل المقطع الصوتي المبارك...'}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Audio Waveform Animation when playing */}
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-1">
                {[40, 70, 30, 90, 50, 80, 45, 95, 60, 35, 85, 55].map((height, idx) => (
                  <motion.span
                    key={`sound-wave-${idx}`}
                    className="w-1 rounded-full bg-gradient-to-t from-[#CBA135] to-[#F3E5AB]"
                    animate={{
                      height: isPlaying ? `${Math.max(6, (height * Math.random()) % 22)}px` : '4px',
                      opacity: isPlaying ? 0.9 : 0.3
                    }}
                    transition={{ duration: 0.25, repeat: Infinity, repeatType: 'reverse' }}
                  />
                ))}
              </div>

              {/* Status Text & Voice Badge */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    haptic('light');
                    handleOpenSettings();
                  }}
                  className="text-[11px] font-bold text-[#E6C27A] hover:text-[#F3E5AB] flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#18362B]/80 hover:bg-[#18362B] border border-[#CBA135]/30 cursor-pointer transition-all"
                  title="تغيير صوت القارئ أو اللهجة"
                >
                  <Radio className="w-3 h-3 text-[#CBA135]" />
                  <span>{getVoiceDisplayName(selectedVoice)}</span>
                </button>
              </div>
            </div>

            {/* Main Controls Row */}
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#CBA135]/20">
              
              {/* Left Controls: Speed & Space Toggles */}
              <div className="flex items-center gap-1.5">
                {/* Speed Toggle */}
                <div className="relative">
                  <button
                    onClick={() => {
                      haptic('light');
                      setShowSpeedMenu(!showSpeedMenu);
                      setShowSpaceMenu(false);
                    }}
                    className={cn(
                      "px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1",
                      showSpeedMenu
                        ? "bg-[#CBA135] text-[#091A16] border-[#CBA135]"
                        : "bg-[#18362B] text-[#E6C27A] border-[#CBA135]/30 hover:border-[#CBA135]"
                    )}
                  >
                    <span>{playbackSpeed}x</span>
                  </button>

                  {/* Speed Popup */}
                  {showSpeedMenu && (
                    <div className="absolute bottom-full mb-2 left-0 bg-[#091A16] border-2 border-[#CBA135] rounded-2xl p-1.5 shadow-2xl z-30 flex flex-col gap-1 min-w-[100px]">
                      <span className="text-[10px] text-[#A2ADA7] px-2 py-0.5 font-bold text-center">سرعة السرد</span>
                      {[0.75, 1.0, 1.25, 1.5].map((sp) => (
                        <button
                          key={`speed-opt-${sp}`}
                          onClick={() => {
                            haptic('light');
                            handleSpeedChange(sp);
                            setShowSpeedMenu(false);
                          }}
                          className={cn(
                            "px-3 py-1.5 rounded-xl text-xs font-bold text-right transition-all flex items-center justify-between cursor-pointer",
                            playbackSpeed === sp
                              ? "bg-[#CBA135] text-[#091A16]"
                              : "text-[#E6C27A] hover:bg-[#18362B]"
                          )}
                        >
                          <span>{sp === 0.75 ? '0.75x (متأنٍ)' : `${sp}x`}</span>
                          {playbackSpeed === sp && <Check className="w-3 h-3 stroke-[3]" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Acoustic Space Toggle */}
                <div className="relative">
                  <button
                    onClick={() => {
                      haptic('light');
                      setShowSpaceMenu(!showSpaceMenu);
                      setShowSpeedMenu(false);
                    }}
                    className={cn(
                      "px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1",
                      showSpaceMenu
                        ? "bg-[#CBA135] text-[#091A16] border-[#CBA135]"
                        : "bg-[#18362B] text-[#E6C27A] border-[#CBA135]/30 hover:border-[#CBA135]"
                    )}
                    title="الصدى والمؤثرات الصوتية"
                  >
                    <span>{getSpaceDisplayName(selectedAcousticSpace)}</span>
                  </button>

                  {/* Space Popup */}
                  {showSpaceMenu && (
                    <div className="absolute bottom-full mb-2 left-0 bg-[#091A16] border-2 border-[#CBA135] rounded-2xl p-1.5 shadow-2xl z-30 flex flex-col gap-1 min-w-[150px]">
                      <span className="text-[10px] text-[#A2ADA7] px-2 py-0.5 font-bold text-center">البيئة والصدى التاريخي</span>
                      {[
                        { id: 'mosque', label: 'محراب المسجد 🕌' },
                        { id: 'mountain', label: 'صدى الجبال ⛰️' },
                        { id: 'studio', label: 'استوديو نقي 🎙️' }
                      ].map((sp) => (
                        <button
                          key={`space-opt-${sp.id}`}
                          onClick={() => {
                            haptic('light');
                            handleSpaceChange(sp.id);
                            setShowSpaceMenu(false);
                          }}
                          className={cn(
                            "px-3 py-1.5 rounded-xl text-xs font-bold text-right transition-all flex items-center justify-between cursor-pointer",
                            selectedAcousticSpace === sp.id
                              ? "bg-[#CBA135] text-[#091A16]"
                              : "text-[#E6C27A] hover:bg-[#18362B]"
                          )}
                        >
                          <span>{sp.label}</span>
                          {selectedAcousticSpace === sp.id && <Check className="w-3 h-3 stroke-[3]" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Center Controls: Skip Back / Play-Pause / Skip Next */}
              <div className="flex items-center gap-2">
                {onPrevChunk && (
                  <button
                    onClick={() => {
                      haptic('light');
                      onPrevChunk();
                    }}
                    disabled={currentChunkIndex <= 0}
                    className="p-2 rounded-xl bg-[#18362B] text-[#E6C27A] hover:text-white hover:bg-[#CBA135] hover:text-[#091A16] disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer border border-[#CBA135]/30"
                    title="المقطع السابق"
                  >
                    <Rewind className="w-4 h-4" />
                  </button>
                )}

                {/* Primary Play/Pause Button */}
                <button
                  onClick={() => {
                    haptic('medium');
                    onPlayPause();
                  }}
                  className="w-12 h-12 rounded-2xl bg-gradient-to-r from-[#CBA135] via-[#E6C27A] to-[#CBA135] text-[#091A16] flex items-center justify-center shadow-[0_0_20px_rgba(203,161,53,0.4)] hover:scale-105 active:scale-95 transition-all cursor-pointer font-bold"
                  title={isPlaying ? 'إيقاف مؤقت' : 'متابعة الاستماع'}
                >
                  {isAudioLoading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    >
                      <Sparkles className="w-6 h-6 text-[#091A16]" />
                    </motion.div>
                  ) : isPlaying ? (
                    <Pause className="w-6 h-6 fill-current" />
                  ) : (
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  )}
                </button>

                {onNextChunk && (
                  <button
                    onClick={() => {
                      haptic('light');
                      onNextChunk();
                    }}
                    disabled={currentChunkIndex >= totalChunks - 1}
                    className="p-2 rounded-xl bg-[#18362B] text-[#E6C27A] hover:text-white hover:bg-[#CBA135] hover:text-[#091A16] disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer border border-[#CBA135]/30"
                    title="المقطع التالي"
                  >
                    <FastForward className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Right Button: Stop / Reset */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    haptic('light');
                    handleOpenSettings();
                  }}
                  className="p-2 rounded-xl bg-[#18362B] text-[#CBA135] hover:bg-[#CBA135] hover:text-[#091A16] border border-[#CBA135]/30 transition-all cursor-pointer"
                  title="تخصيص النبرة واللحن القرآني"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                </button>
              </div>

            </div>

          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
