import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Volume2, VolumeX, Copy, Check, BookOpen, ChevronRight, Bookmark } from 'lucide-react';
import { OfficialLogoIcon } from './OfficialAppLogo';
import { getDailyVerse, DAILY_VERSES, DailyVerseItem, saveFaithJourneyMission } from '../data/dailyContent';

interface DailyVerseModalProps {
  onClose: () => void;
  onOpenVerseTab?: () => void;
  onOpenFaithJourney?: () => void;
  onReadAloud?: (text: string, id: string) => void;
  onStopAudio?: () => void;
  playingAudioId?: string | null;
  playingId?: string | null;
}

export const DailyVerseModal: React.FC<DailyVerseModalProps> = ({ 
  onClose, 
  onOpenVerseTab, 
  onOpenFaithJourney,
  onReadAloud,
  onStopAudio,
  playingAudioId,
  playingId
}) => {
  const [todayVerse] = useState<DailyVerseItem>(() => getDailyVerse());
  const [activeVerse, setActiveVerse] = useState<DailyVerseItem>(todayVerse);
  const [copied, setCopied] = useState(false);
  const [reflectedToday, setReflectedToday] = useState(false);

  const currentPlayingId = playingId ?? playingAudioId ?? null;
  const isPlaying = currentPlayingId === `daily-verse-modal-${activeVerse.id}` || currentPlayingId === activeVerse.id;

  const handleAudio = (verse: DailyVerseItem) => {
    if (isPlaying) {
      if (onStopAudio) onStopAudio();
      return;
    }

    if (onReadAloud) {
      const speechText = `أعوذ بالله من الشيطان الرجيم. بسم الله الرحمن الرحيم. قال تعالى في ${verse.surahName} الآية ${verse.verseNumber}: ﴿${verse.verseText}﴾. ${verse.tafsir || ''}`;
      onReadAloud(speechText, `daily-verse-modal-${verse.id}`);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReflectComplete = () => {
    setReflectedToday(true);
    const dateStr = new Date().toISOString().split('T')[0];
    saveFaithJourneyMission(`mission-verse-${dateStr}`);
  };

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
            <span className="text-xl">📖</span>
            <div>
              <h2 className="text-lg sm:text-2xl font-bold text-[#E6C27A] font-['Amiri']">
                آية اليوم والتفسير التربوي
              </h2>
              <p className="text-[11px] text-[#A2ADA7]">آية قرآنية تتجدد يومياً مع التدبر والتأمل</p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto flex-1 custom-scroll">
          {/* Main Active Verse Card */}
          <div className="bg-gradient-to-b from-[#18362B] to-[#091A16] border-2 border-[#CBA135] p-6 rounded-3xl shadow-2xl space-y-4 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#0D2723] text-[#CBA135] border border-[#CBA135]/40 font-['Amiri']">
                  {activeVerse.surahName} - الآية {activeVerse.verseNumber}
                </span>
                <span className="text-[10px] text-[#A2ADA7] font-mono">الجزء {activeVerse.juzNumber}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleAudio(activeVerse)}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isPlaying 
                      ? 'bg-[#CBA135] text-[#091A16] border-[#CBA135] animate-pulse' 
                      : 'bg-[#0D2723] border-[#CBA135]/40 text-[#E6C27A] hover:bg-[#18362B]'
                  }`}
                  title="استمع للآية الكريمة"
                >
                  {isPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => handleCopy(activeVerse.verseText)}
                  className="p-2.5 rounded-xl bg-[#0D2723] border border-[#CBA135]/40 text-[#E6C27A] hover:bg-[#18362B] transition-all cursor-pointer"
                  title="نسخ الآية"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Verse Text */}
            <p className="text-xl sm:text-2xl text-[#FCF7E8] font-['Amiri'] leading-loose text-center font-bold py-3 px-2 border-y border-[#CBA135]/20">
              ﴿{activeVerse.verseText}﴾
            </p>

            {/* Tafsir */}
            <div className="bg-[#0D2723]/90 p-4 rounded-2xl border border-[#CBA135]/30 space-y-2 text-xs">
              <div className="text-[#E6C27A] font-bold flex items-center gap-1.5">
                <OfficialLogoIcon className="w-4 h-4" />
                <span>التفسير والبيان الميسر:</span>
              </div>
              <p className="text-[#A2ADA7] leading-relaxed">{activeVerse.tafsir}</p>

              <div className="pt-2 border-t border-[#CBA135]/20 text-[#E6C27A] font-bold flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#CBA135]" />
                <span>الهداية والدرس التربوي:</span>
                <span className="text-[#FCF7E8] font-medium">{activeVerse.keyLesson}</span>
              </div>
            </div>

            {/* Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                onClick={handleReflectComplete}
                disabled={reflectedToday}
                className={`flex-1 py-3 px-6 rounded-2xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  reflectedToday
                    ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/50 cursor-default'
                    : 'bg-gradient-to-r from-[#CBA135] to-[#E6C27A] text-[#091A16] hover:scale-105 shadow-lg'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>{reflectedToday ? 'تمت القراءة والتدبر اليوم بنجاح ✓ (+35 نقطة إيمانية)' : 'تدبرت آية اليوم'}</span>
              </button>

              {onOpenVerseTab && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenVerseTab();
                  }}
                  className="px-4 py-3 rounded-2xl bg-[#0D2723] border border-[#CBA135]/40 text-[#E6C27A] text-xs font-bold hover:bg-[#18362B] transition-all flex items-center gap-1"
                >
                  <span>عرض جميع الآيات</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Browse Other Verses */}
          <div className="space-y-3 pt-2">
            <h3 className="text-base font-bold text-[#E6C27A] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#CBA135]" />
              <span>مختارات تدبرية أخرى من كتاب الله</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DAILY_VERSES.map((v, idx) => (
                <button
                  key={`daily-verse-opt-${v.id}-${idx}`}
                  onClick={() => setActiveVerse(v)}
                  className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between gap-2 cursor-pointer ${
                    activeVerse.id === v.id
                      ? 'bg-[#18362B] border-[#CBA135] text-[#FCF7E8] shadow-md'
                      : 'bg-[#091A16]/60 border-[#CBA135]/20 text-[#A2ADA7] hover:border-[#CBA135]/40 hover:text-[#FCF7E8]'
                  }`}
                >
                  <span className="text-xs font-bold text-[#E6C27A]">{v.surahName} - الآية {v.verseNumber}</span>
                  <p className="text-xs font-['Amiri'] leading-relaxed line-clamp-2">﴿{v.verseText}﴾</p>
                  <span className="text-[10px] text-[#CBA135] font-mono">اضغط للتأمل</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
