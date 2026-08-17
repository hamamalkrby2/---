import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Volume2, VolumeX, Copy, Check, Share2, BookOpen, Heart, Hand, ChevronRight } from 'lucide-react';
import { OfficialLogoIcon } from './OfficialAppLogo';
import { getDailyDuaa, DAILY_DUAAS, DailyDuaaItem, saveFaithJourneyMission } from '../data/dailyContent';

interface DailyDuaaModalProps {
  onClose: () => void;
  onOpenFaithJourney?: () => void;
  onOpenAuthenticDuaas?: () => void;
  onReadAloud?: (text: string, id: string) => void;
  onStopAudio?: () => void;
  playingAudioId?: string | null;
  playingId?: string | null;
}

export const DailyDuaaModal: React.FC<DailyDuaaModalProps> = ({ 
  onClose, 
  onOpenFaithJourney, 
  onOpenAuthenticDuaas,
  onReadAloud,
  onStopAudio,
  playingAudioId,
  playingId
}) => {
  const [todayDuaa] = useState<DailyDuaaItem>(() => getDailyDuaa());
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeDuaa, setActiveDuaa] = useState<DailyDuaaItem>(todayDuaa);
  const [copied, setCopied] = useState(false);
  const [readToday, setReadToday] = useState(false);

  const currentPlayingId = playingId ?? playingAudioId ?? null;
  const isPlaying = currentPlayingId === `daily-duaa-modal-${activeDuaa.id}` || currentPlayingId === activeDuaa.id;

  const handleAudio = (duaa: DailyDuaaItem) => {
    if (isPlaying) {
      if (onStopAudio) onStopAudio();
      return;
    }

    if (onReadAloud) {
      const speechText = `بسم الله الرحمن الرحيم. ${duaa.text}. ${duaa.source}`;
      onReadAloud(speechText, `daily-duaa-modal-${duaa.id}`);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCompleteTodayDuaa = () => {
    setReadToday(true);
    const dateStr = new Date().toISOString().split('T')[0];
    saveFaithJourneyMission(`mission-duaa-${dateStr}`);
  };

  const filteredDuaas = selectedCategory === 'all' 
    ? DAILY_DUAAS 
    : DAILY_DUAAS.filter(d => d.category.includes(selectedCategory));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#071311]/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto font-['Tajawal'] text-[#FCF7E8]"
    >
      <motion.div
        initial={{ scale: 0.95, y: 15 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 15 }}
        className="bg-[#0D2723] border-2 border-[#CBA135]/60 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl relative my-auto text-right flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#CBA135]/30 flex items-center justify-between bg-gradient-to-r from-[#0D2723] via-[#18362B] to-[#0D2723]">
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#091A16] border border-[#CBA135]/30 text-[#A2ADA7] hover:text-[#FCF7E8] cursor-pointer transition-all"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xl">🤲</span>
            <div>
              <h2 className="text-lg sm:text-2xl font-bold text-[#E6C27A] font-['Amiri']">
                دعاء اليوم والأدعية المأثورة
              </h2>
              <p className="text-[11px] text-[#A2ADA7]">دعاء مأثور يتجدد يومياً لمسألة خير الدنيا والآخرة</p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto flex-1 custom-scroll">
          {/* Active Featured Duaa Card */}
          <div className="bg-gradient-to-b from-[#18362B] to-[#091A16] border-2 border-[#CBA135] p-6 rounded-3xl shadow-2xl space-y-4 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#0D2723] text-[#CBA135] border border-[#CBA135]/40">
                {activeDuaa.category} ✨
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleAudio(activeDuaa)}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isPlaying 
                      ? 'bg-[#CBA135] text-[#091A16] border-[#CBA135] animate-pulse' 
                      : 'bg-[#0D2723] border-[#CBA135]/40 text-[#E6C27A] hover:bg-[#18362B]'
                  }`}
                  title="الاستماع لدعاء اليوم"
                >
                  {isPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => handleCopy(activeDuaa.text)}
                  className="p-2.5 rounded-xl bg-[#0D2723] border border-[#CBA135]/40 text-[#E6C27A] hover:bg-[#18362B] transition-all cursor-pointer"
                  title="نسخ النص"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Duaa Main Text */}
            <p className="text-lg sm:text-2xl text-[#FCF7E8] font-['Amiri'] leading-relaxed text-center font-bold py-2">
              «{activeDuaa.text}»
            </p>

            {/* Virtue & Source */}
            <div className="bg-[#0D2723]/90 p-4 rounded-2xl border border-[#CBA135]/30 space-y-1.5 text-xs">
              <div className="text-[#E6C27A] font-bold flex items-center gap-1.5">
                <OfficialLogoIcon className="w-4 h-4" />
                <span>فضله والبركة فيه:</span>
              </div>
              <p className="text-[#A2ADA7] leading-relaxed">{activeDuaa.virtue}</p>
              <div className="text-[10px] text-[#CBA135] font-mono text-left pt-1">
                المصدر: {activeDuaa.source}
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                onClick={handleCompleteTodayDuaa}
                disabled={readToday}
                className={`flex-1 py-3 px-6 rounded-2xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  readToday
                    ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/50 cursor-default'
                    : 'bg-gradient-to-r from-[#CBA135] to-[#E6C27A] text-[#091A16] hover:scale-105 shadow-lg'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>{readToday ? 'تمت قراءة دعاء اليوم بنجاح ✓ (+25 نقطة إيمانية)' : 'قرأت وتدبرت دعاء اليوم'}</span>
              </button>

              {onOpenFaithJourney && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenFaithJourney();
                  }}
                  className="px-4 py-3 rounded-2xl bg-[#0D2723] border border-[#CBA135]/40 text-[#E6C27A] text-xs font-bold hover:bg-[#18362B] transition-all flex items-center gap-1"
                >
                  <span>عرض رحلتك الإيمانية</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Library Section */}
          <div className="space-y-3 pt-4">
            <div className="flex items-center justify-between">
              {onOpenAuthenticDuaas && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenAuthenticDuaas();
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[#CBA135]/20 hover:bg-[#CBA135] text-[#E6C27A] hover:text-[#091A16] border border-[#CBA135]/50 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <span>فتح قسم الأدعية المأثورة المرتلة</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
              <h3 className="text-base font-bold text-[#E6C27A] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#CBA135]" />
                <span>مكتبة الأدعية النبوية والمأثورة</span>
              </h3>
            </div>

            {/* Category Pills */}
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {[
                { id: 'all', label: 'الجميع' },
                { id: 'الرزق', label: 'الرزق والخير' },
                { id: 'الفرج', label: 'الفرج والهم' },
                { id: 'الهداية', label: 'الهداية والعافية' },
                { id: 'انشراح', label: 'السكينة والانشراح' }
              ].map((cat, cIdx) => (
                <button
                  key={`duaa-category-${cat.id}-${cIdx}`}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-[#CBA135] text-[#091A16] border-[#CBA135]'
                      : 'bg-[#091A16] text-[#A2ADA7] border-[#CBA135]/20 hover:border-[#CBA135]/50'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* List of Other Duaas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {filteredDuaas.map((duaa, idx) => (
                <button
                  key={`duaa-item-${duaa.id}-${idx}`}
                  onClick={() => setActiveDuaa(duaa)}
                  className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between gap-2 cursor-pointer ${
                    activeDuaa.id === duaa.id
                      ? 'bg-[#18362B] border-[#CBA135] text-[#FCF7E8] shadow-md'
                      : 'bg-[#091A16]/60 border-[#CBA135]/20 text-[#A2ADA7] hover:border-[#CBA135]/40 hover:text-[#FCF7E8]'
                  }`}
                >
                  <span className="text-xs font-bold text-[#E6C27A]">{duaa.category}</span>
                  <p className="text-xs font-['Amiri'] leading-relaxed line-clamp-3">«{duaa.text}»</p>
                  <span className="text-[10px] text-[#CBA135] font-mono mt-1">اضغط للتفاصيل</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
