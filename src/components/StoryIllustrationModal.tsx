import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, Share2, Copy, Check, Volume2, ChevronRight, ChevronLeft, Sparkles, BookOpen, Eye } from 'lucide-react';
import { cn, haptic } from '../lib/utils';
import { OfficialLogoIcon } from './OfficialAppLogo';

export interface IllustrationModalData {
  title: string;
  text: string;
  imageUrl: string;
  quranAyah?: string;
  quranSurah?: string;
  prophetName?: string;
  partIndex?: number;
  sceneIndex?: number;
}

interface StoryIllustrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  illustration: IllustrationModalData | null;
  onDownload: (url: string, filename: string) => void;
  isDownloading?: boolean;
  onNavigateNext?: () => void;
  onNavigatePrev?: () => void;
  hasNext?: boolean;
  hasPrev?: boolean;
  onSpeak?: (text: string) => void;
}

export const StoryIllustrationModal: React.FC<StoryIllustrationModalProps> = ({
  isOpen,
  onClose,
  illustration,
  onDownload,
  isDownloading = false,
  onNavigateNext,
  onNavigatePrev,
  hasNext = false,
  hasPrev = false,
  onSpeak
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen || !illustration) return null;

  const handleCopy = () => {
    haptic('light');
    const content = `${illustration.title}\n\n${illustration.text}${
      illustration.quranAyah ? `\n\nقال تعالى: "${illustration.quranAyah}" [${illustration.quranSurah || ''}]` : ''
    }`;
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filename = `${illustration.prophetName || 'prophet'}-part${(illustration.partIndex ?? 0) + 1}-scene${(illustration.sceneIndex ?? 0) + 1}.jpg`;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl bg-stone-900 border border-[#CBA135]/40 rounded-3xl overflow-hidden shadow-2xl z-10 flex flex-col my-auto text-right"
          dir="rtl"
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-800 bg-stone-950/80 backdrop-blur-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#18362B] border border-[#CBA135] flex items-center justify-center text-[#CBA135]">
                <OfficialLogoIcon className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-white font-extrabold text-sm sm:text-base font-sans flex items-center gap-2">
                  <span>{illustration.title}</span>
                  {typeof illustration.sceneIndex === 'number' && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#CBA135]/20 text-[#E6C27A] font-bold border border-[#CBA135]/30">
                      المشهد {illustration.sceneIndex + 1}
                    </span>
                  )}
                </h4>
                <p className="text-stone-400 text-xs font-sans">
                  {illustration.prophetName ? `سيرة ${illustration.prophetName}` : 'قصص الأنبياء المصورة'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
                title="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Visual & Content Area */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden">
            {/* Image Container */}
            <div className="lg:col-span-7 relative bg-stone-950 flex items-center justify-center p-3 sm:p-5">
              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border border-stone-800 group">
                <img
                  src={illustration.imageUrl}
                  alt={illustration.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />

                {/* Quick Next/Prev Floating Overlays */}
                {hasPrev && onNavigatePrev && (
                  <button
                    onClick={onNavigatePrev}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md flex items-center justify-center border border-white/20 transition-all cursor-pointer shadow-lg"
                    title="المشهد السابق"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                )}

                {hasNext && onNavigateNext && (
                  <button
                    onClick={onNavigateNext}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md flex items-center justify-center border border-white/20 transition-all cursor-pointer shadow-lg"
                    title="المشهد التالي"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                )}
              </div>
            </div>

            {/* Narrative & Verse Details */}
            <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between space-y-4 bg-gradient-to-b from-stone-900 to-stone-950">
              <div className="space-y-4 overflow-y-auto max-h-[360px] scrollbar-thin">
                {/* Quranic Ayah Box */}
                {illustration.quranAyah && (
                  <div className="p-4 rounded-2xl bg-[#0D2723]/80 border border-[#CBA135]/40 text-[#FCF7E8] space-y-2 relative overflow-hidden shadow-inner">
                    <div className="flex items-center gap-1.5 text-[#E6C27A] text-xs font-bold font-sans">
                      <BookOpen className="w-3.5 h-3.5 text-[#CBA135]" />
                      <span>الآية القرآنية الكريمة</span>
                    </div>
                    <p className="text-sm sm:text-base font-serif leading-relaxed text-[#FCF7E8]">
                      {illustration.quranAyah}
                    </p>
                    {illustration.quranSurah && (
                      <p className="text-left text-[11px] text-[#CBA135] font-sans font-bold">
                        — {illustration.quranSurah}
                      </p>
                    )}
                  </div>
                )}

                {/* Narrative Text */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#E6C27A] font-sans flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#CBA135]" />
                      <span>السرد القصصي المرتبط بالمشهد</span>
                    </span>
                    {onSpeak && (
                      <button
                        onClick={() => onSpeak(illustration.text)}
                        className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition-all text-xs flex items-center gap-1 cursor-pointer"
                        title="استماع للسرد"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#CBA135]" />
                        <span className="text-[10px]">استماع</span>
                      </button>
                    )}
                  </div>
                  <p className="text-stone-300 text-sm leading-relaxed font-sans">
                    {illustration.text}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-stone-800 flex items-center justify-between gap-2">
                <button
                  onClick={handleCopy}
                  className="px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'تم النسخ' : 'نسخ النص'}</span>
                </button>

                <button
                  onClick={() => onDownload(illustration.imageUrl, filename)}
                  disabled={isDownloading}
                  className="flex-1 max-w-[200px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#CBA135] to-[#E6C27A] hover:brightness-110 text-stone-950 font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{isDownloading ? 'جاري التحميل...' : 'تحميل اللوحة HD'}</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
