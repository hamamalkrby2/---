import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Star, Award, CheckCircle2, Flame, ChevronRight, Trophy, ShieldCheck, Heart } from 'lucide-react';
import { getFaithJourneyData, saveFaithJourneyMission, FaithJourneyData } from '../data/dailyContent';

interface FaithJourneyModalProps {
  onClose: () => void;
  onOpenAdhkar?: () => void;
  onOpenDuaa?: () => void;
  onOpenVerse?: () => void;
}

export const FaithJourneyModal: React.FC<FaithJourneyModalProps> = ({
  onClose,
  onOpenAdhkar,
  onOpenDuaa,
  onOpenVerse
}) => {
  const [data, setData] = useState<FaithJourneyData>(() => getFaithJourneyData());

  const toggleMission = (missionId: string) => {
    const updated = saveFaithJourneyMission(missionId);
    setData(updated);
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
            <span className="text-2xl">🌟</span>
            <div>
              <h2 className="text-lg sm:text-2xl font-bold text-[#E6C27A] font-['Amiri']">
                رحلتك الإيمانية اليومية
              </h2>
              <p className="text-[11px] text-[#A2ADA7]">متابعة الأوراد، المهمات اليومية وأوسمة الإيمان</p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto flex-1 custom-scroll">
          {/* Main User Card */}
          <div className="bg-gradient-to-br from-[#18362B] via-[#0D2723] to-[#091A16] border-2 border-[#CBA135] p-6 rounded-3xl shadow-2xl space-y-4 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#CBA135]/30 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#CBA135] to-[#E6C27A] text-[#091A16] flex items-center justify-center text-2xl font-black font-mono shadow-lg border border-[#FCF7E8]">
                  {data.level}
                </div>
                <div>
                  <div className="text-xs text-[#A2ADA7]">المستوى الإيماني الحالي</div>
                  <h3 className="text-xl font-bold text-[#E6C27A] font-['Amiri']">{data.levelTitle}</h3>
                </div>
              </div>

              <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-[#091A16] border border-[#CBA135]/40 text-[#E6C27A] text-xs font-bold shadow-inner">
                <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>سلسلة {data.streakDays} أيام متتالية</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-[#A2ADA7]">التقدم للمستوى التالي ({data.level + 1})</span>
                <span className="text-[#E6C27A]">{data.progressPercent}% ({data.points} نقطة إيمانية)</span>
              </div>
              <div className="w-full h-3.5 bg-[#071311] rounded-full overflow-hidden border border-[#CBA135]/40">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${data.progressPercent}%` }}
                  className="h-full bg-gradient-to-r from-[#D4AF37] to-[#F3E5AB] rounded-full shadow-[0_0_12px_rgba(212,175,55,0.6)]"
                />
              </div>
            </div>
          </div>

          {/* Today's Missions */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-[#E6C27A] flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#CBA135]" />
              <span>مهام اليوم الإيمانية ({data.todayMissions.filter(m => m.completed).length} / {data.todayMissions.length})</span>
            </h3>

            <div className="space-y-3">
              {data.todayMissions.map((m, idx) => (
                <div
                  key={`faith-mission-${m.id}-${idx}`}
                  className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                    m.completed
                      ? 'bg-[#18362B]/80 border-emerald-500/50 text-[#FCF7E8]'
                      : 'bg-[#091A16] border-[#CBA135]/30 text-[#A2ADA7] hover:border-[#CBA135]/60'
                  }`}
                >
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#E6C27A]">{m.title}</span>
                      <span className="text-[10px] text-[#CBA135] bg-[#0D2723] px-2 py-0.5 rounded-full border border-[#CBA135]/30 font-mono">
                        +{m.pointsReward} نقطة
                      </span>
                    </div>
                    <p className="text-xs">{m.desc}</p>
                  </div>

                  <button
                    onClick={() => toggleMission(m.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      m.completed
                        ? 'bg-emerald-600 text-[#FCF7E8]'
                        : 'bg-[#0D2723] border border-[#CBA135]/50 text-[#E6C27A] hover:bg-[#18362B]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{m.completed ? 'مكتملة ✓' : 'إكمال الآن'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Unlocked Badges */}
          <div className="space-y-3 pt-2">
            <h3 className="text-base font-bold text-[#E6C27A] flex items-center gap-2">
              <Award className="w-4 h-4 text-[#CBA135]" />
              <span>أوسمة الشرف الإيمانية</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {data.unlockedBadges.map((b, idx) => (
                <div
                  key={`faith-badge-${b.id}-${idx}`}
                  className={`p-4 rounded-2xl border flex items-center gap-3 ${
                    b.unlocked
                      ? 'bg-[#18362B]/60 border-[#CBA135] text-[#FCF7E8]'
                      : 'bg-[#091A16]/40 border-stone-800 text-[#8d9894] opacity-60'
                  }`}
                >
                  <div className="text-3xl p-2 rounded-2xl bg-[#0D2723] border border-[#CBA135]/30">
                    {b.icon}
                  </div>
                  <div className="space-y-0.5 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#E6C27A]">{b.title}</h4>
                      {b.unlocked && <span className="text-[10px] text-emerald-400 font-bold">مفتوح ✓</span>}
                    </div>
                    <p className="text-[10px] leading-relaxed">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
