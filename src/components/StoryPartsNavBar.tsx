import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  Lock, 
  Layers, 
  BookOpen, 
  Loader2,
  Compass
} from 'lucide-react';
import { OfficialLogoIcon } from './OfficialAppLogo';
import { cn, haptic } from '../lib/utils';

interface StoryPart {
  content: string;
  takeaway: string;
  isFinal?: boolean;
}

interface StoryPartsNavBarProps {
  storyParts: StoryPart[];
  activePartIndex: number;
  onSelectPart: (partIndex: number) => void;
  onGenerateNextPart: () => void;
  isGeneratingNextPart: boolean;
  readingTheme?: string;
  prophetName?: string;
}

export const StoryPartsNavBar: React.FC<StoryPartsNavBarProps> = ({
  storyParts,
  activePartIndex,
  onSelectPart,
  onGenerateNextPart,
  isGeneratingNextPart,
  readingTheme = 'default',
  prophetName = ''
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const totalAvailableParts = storyParts.length;
  const isFinalReached = storyParts.length > 0 && storyParts[storyParts.length - 1]?.isFinal === true;
  const MAX_PARTS = 10;

  // Auto-scroll the active button into view in the horizontal bar
  useEffect(() => {
    if (scrollContainerRef.current) {
      const activeBtn = scrollContainerRef.current.querySelector(`[data-part-idx="${activePartIndex}"]`);
      if (activeBtn) {
        activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, [activePartIndex]);

  const handlePrevPart = () => {
    if (activePartIndex > 0) {
      onSelectPart(activePartIndex - 1);
    }
  };

  const handleNextPart = () => {
    if (activePartIndex < totalAvailableParts - 1) {
      onSelectPart(activePartIndex + 1);
    } else if (activePartIndex === totalAvailableParts - 1 && !isFinalReached && totalAvailableParts < MAX_PARTS) {
      onGenerateNextPart();
    }
  };

  // Determine container styling based on theme
  let navBg = "bg-[#071311]/95 border-[#CBA135]/40 text-[#FCF7E8]";
  let headerTitleColor = "text-[#E6C27A]";
  let activePillBg = "bg-[#CBA135] text-[#091A16] shadow-[0_0_12px_rgba(203,161,53,0.5)] font-black border-[#E6C27A]";
  let loadedPillBg = "bg-[#18362B]/80 text-[#E2F0EA] border-[#CBA135]/30 hover:bg-[#18362B]";
  let nextPillBg = "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30 animate-pulse";
  let futurePillBg = "bg-[#091A16]/60 text-stone-500 border-stone-800/80 hover:border-stone-700";
  let navBtnBg = "bg-[#18362B] border-[#CBA135]/30 text-[#E6C27A] hover:bg-[#204739] disabled:opacity-40";

  if (readingTheme === 'super-dark') {
    navBg = "bg-[#121212]/95 border-stone-800 text-stone-200";
    headerTitleColor = "text-[#d19c4c]";
    activePillBg = "bg-[#d19c4c] text-black shadow-none font-black border-[#d19c4c]";
    loadedPillBg = "bg-[#1e1e1e] text-stone-300 border-stone-800 hover:bg-[#282828]";
    nextPillBg = "bg-amber-950/40 text-amber-400 border-amber-800/60 hover:bg-amber-950/60 animate-pulse";
    futurePillBg = "bg-[#181818] text-stone-600 border-stone-850";
    navBtnBg = "bg-[#1e1e1e] border-stone-800 text-[#d19c4c] hover:bg-[#282828] disabled:opacity-30";
  } else if (readingTheme === 'parchment') {
    navBg = "bg-[#F4EAD4]/95 border-[#8c6b3e]/40 text-[#3d2a15]";
    headerTitleColor = "text-[#8c6b3e]";
    activePillBg = "bg-[#8c6b3e] text-[#F4EAD4] font-black border-[#6e553a]";
    loadedPillBg = "bg-[#EADCB9] text-[#3d2a15] border-[#8c6b3e]/30 hover:bg-[#DFCFA1]";
    nextPillBg = "bg-amber-200/60 text-amber-900 border-amber-400 hover:bg-amber-200 animate-pulse";
    futurePillBg = "bg-[#EADCB9]/40 text-[#8c6b3e]/50 border-[#8c6b3e]/15";
    navBtnBg = "bg-[#EADCB9] border-[#8c6b3e]/30 text-[#5c4021] hover:bg-[#DFCFA1] disabled:opacity-40";
  } else if (readingTheme === 'serene') {
    navBg = "bg-[#0F2D24]/95 border-[#CBA135]/30 text-[#E2F0EA]";
    headerTitleColor = "text-[#CBA135]";
    activePillBg = "bg-[#CBA135] text-[#0A1F18] font-black border-[#E6C27A]";
    loadedPillBg = "bg-[#153C30] text-[#E2F0EA] border-[#CBA135]/20 hover:bg-[#1A4B3C]";
    nextPillBg = "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30 animate-pulse";
    futurePillBg = "bg-[#0A1F18]/60 text-stone-500 border-stone-800/60";
    navBtnBg = "bg-[#153C30] border-[#CBA135]/20 text-[#CBA135] hover:bg-[#1A4B3C] disabled:opacity-40";
  }

  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 50, opacity: 0 }}
      className={cn(
        "fixed bottom-16 sm:bottom-4 left-1/2 -translate-x-1/2 z-40 w-[95%] sm:w-[90%] max-w-3xl border-2 backdrop-blur-xl rounded-2xl p-2.5 sm:p-3.5 shadow-[0_10px_35px_rgba(0,0,0,0.4)] text-right font-sans transition-all duration-300",
        navBg
      )}
      id="story-parts-bottom-navbar"
    >
      {/* Header bar inside navbar */}
      <div className="flex items-center justify-between gap-2 mb-2 px-1 text-xs">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#CBA135] shrink-0" />
          <span className={`font-bold font-['Amiri'] text-sm sm:text-base ${headerTitleColor}`}>
            تنقل أجزاء القصة (1 - 10)
          </span>
          <span className="text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-black/20 border border-white/10 font-bold shrink-0">
            الجزء {activePartIndex + 1} من {totalAvailableParts}
          </span>
        </div>

        {/* Quick Prev / Next Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              haptic('light');
              handlePrevPart();
            }}
            disabled={activePartIndex <= 0}
            className={`p-1.5 sm:px-2.5 sm:py-1 rounded-xl border flex items-center gap-1 text-[11px] font-bold transition-all cursor-pointer ${navBtnBg}`}
            title="الجزء السابق"
            id="story-nav-prev-btn"
          >
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">السابق</span>
          </button>

          <button
            onClick={() => {
              haptic('medium');
              handleNextPart();
            }}
            disabled={isGeneratingNextPart || (activePartIndex >= totalAvailableParts - 1 && (isFinalReached || totalAvailableParts >= MAX_PARTS))}
            className={`p-1.5 sm:px-2.5 sm:py-1 rounded-xl border flex items-center gap-1 text-[11px] font-bold transition-all cursor-pointer ${navBtnBg}`}
            title="الجزء التالي"
            id="story-nav-next-btn"
          >
            {isGeneratingNextPart ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
            ) : (
              <>
                <span className="hidden sm:inline">
                  {activePartIndex < totalAvailableParts - 1 ? "التالي" : "+ الجزء التالي"}
                </span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Bar of Parts (1 to 10) */}
      <div 
        ref={scrollContainerRef}
        className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 px-1 scrollbar-none no-scrollbar touch-pan-x"
        id="story-parts-scroll-list"
      >
        {Array.from({ length: MAX_PARTS }).map((_, idx) => {
          const partNumber = idx + 1;
          const isLoaded = idx < totalAvailableParts;
          const isActive = idx === activePartIndex;
          const isNextToGenerate = idx === totalAvailableParts && !isFinalReached;

          let pillClass = loadedPillBg;
          if (isActive) {
            pillClass = activePillBg;
          } else if (isNextToGenerate) {
            pillClass = nextPillBg;
          } else if (!isLoaded) {
            pillClass = futurePillBg;
          }

          return (
            <button
              key={`story-part-nav-pill-${idx}`}
              data-part-idx={idx}
              onClick={() => {
                haptic('light');
                if (isLoaded) {
                  onSelectPart(idx);
                } else if (isNextToGenerate || idx > totalAvailableParts) {
                  onGenerateNextPart();
                }
              }}
              disabled={isGeneratingNextPart && isNextToGenerate}
              className={cn(
                "min-w-[44px] h-[38px] px-3 sm:px-3.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all shrink-0 border cursor-pointer select-none",
                pillClass,
                isActive && "scale-105 z-10"
              )}
              title={
                isLoaded 
                  ? `الانتقال المباشر إلى الجزء ${partNumber}` 
                  : isNextToGenerate 
                    ? `توليد وقراءة الجزء ${partNumber}` 
                    : `الجزء ${partNumber} (سيتم توليده تسلسلياً)`
              }
              id={`story-part-nav-btn-${partNumber}`}
            >
              {isLoaded ? (
                <>
                  {isActive ? (
                    <BookOpen className="w-3.5 h-3.5 shrink-0 animate-pulse" />
                  ) : (
                    <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                  )}
                  <span>ج {partNumber}</span>
                </>
              ) : isNextToGenerate ? (
                <>
                  {isGeneratingNextPart ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <OfficialLogoIcon className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>+ ج {partNumber}</span>
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3 opacity-40 shrink-0" />
                  <span>ج {partNumber}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
};
