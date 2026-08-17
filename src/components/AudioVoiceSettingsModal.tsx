import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, Music, Mic, Check, X, ShieldCheck, Compass, Radio, Play, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';

export interface AudioVoiceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedVoice: string;
  setSelectedVoice: (voice: string) => void;
  selectedDialect: string;
  setSelectedDialect: (dialect: string) => void;
  selectedPitch: string;
  setSelectedPitch: (pitch: string) => void;
  quranMelodyLevel: string;
  setQuranMelodyLevel: (level: string) => void;
  selectedAcousticSpace: string;
  setSelectedAcousticSpace: (space: string) => void;
  playbackSpeed: number;
  setPlaybackSpeed: (speed: number) => void;
  onPlaySample?: (sampleText: string) => void;
  haptic: (type?: string) => void;
}

export const GEMINI_HISTORICAL_VOICES = [
  {
    id: 'Charon',
    name: 'الراوي التاريخي (Charon)',
    badge: 'الرسمي المعتمد • سدرة المنتهى',
    desc: 'نبرة جهورة وثائقية تعكس عبق الماضي، ورصانة السير التاريخية العظيمة.',
    icon: '🏛️',
    sample: 'بسم الله الرحمن الرحيم. كان في قصصهم عبرة لأولي الألباب ما كان حديثا يفترى.'
  },
  {
    id: 'Fenrir',
    name: 'المرتل الجليل (Fenrir)',
    badge: 'عميق وخاشع جداً',
    desc: 'صوت ذو بحة جليلة وعميقة تناسب ترتيل الآيات والمواقف الإيمانية المهيبة.',
    icon: '📖',
    sample: 'قل هل يستوي الذين يعلمون والذين لا يعلمون إنما يتذكر أولو الألباب.'
  },
  {
    id: 'Zephyr',
    name: 'الحكيم النبوي (Zephyr)',
    badge: 'سكينة ودفء الحكمة',
    desc: 'صوت دافئ، هادئ ومطمئن، يفيض بالرحمة والسكينة والوقار العالي.',
    icon: '🌿',
    sample: 'يا بني أقم الصلاة وأمر بالمعروف وانه عن المنكر واصبر على ما أصابك.'
  },
  {
    id: 'Puck',
    name: 'السارد الأصيل (Puck)',
    badge: 'بيان وسلس',
    desc: 'صوت مشرق، واضح البيان ورصين، يناسب السرد الوثائقي المتتابع.',
    icon: '📜',
    sample: 'نحن نقص عليك أحسن القصص بما أوحينا إليك هذا القرآن.'
  },
  {
    id: 'Kore',
    name: 'قارئ البيان (Kore)',
    badge: 'دقيق الفصاحة',
    desc: 'صوت نقي متزن، يبرز مخارج الحروف بدقة ناصعة ومسترسلة.',
    icon: '✨',
    sample: 'وإنك لعلى خلق عظيم. فاصبر صبرا جميلا.'
  }
];

export const AudioVoiceSettingsModal: React.FC<AudioVoiceSettingsModalProps> = ({
  isOpen,
  onClose,
  selectedVoice,
  setSelectedVoice,
  selectedDialect,
  setSelectedDialect,
  selectedPitch,
  setSelectedPitch,
  quranMelodyLevel,
  setQuranMelodyLevel,
  selectedAcousticSpace,
  setSelectedAcousticSpace,
  playbackSpeed,
  setPlaybackSpeed,
  onPlaySample,
  haptic
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          key="audio-voice-settings-modal"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-[#091A16] border border-[#CBA135]/40 text-[#E6C27A] rounded-3xl p-5 sm:p-6 w-full max-w-xl shadow-2xl overflow-hidden relative max-h-[90vh] flex flex-col font-sans"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#CBA135]/20 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-2xl bg-[#CBA135]/15 border border-[#CBA135]/30 text-[#CBA135]">
                <Volume2 className="w-6 h-6" />
              </div>
              <div className="text-right">
                <h2 className="text-lg font-bold text-[#E6C27A] flex items-center gap-2">
                  <span>إعدادات السرد الصوتي المطور</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#CBA135]/20 text-[#CBA135] border border-[#CBA135]/30">
                    Gemini 3.1 TTS
                  </span>
                </h2>
                <p className="text-xs text-[#A2ADA7]">أحدث أصوات جيمناي ذات النبرة التاريخية واللحن القرآني المرتل</p>
              </div>
            </div>
            <button
              onClick={() => { haptic('light'); onClose(); }}
              className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-[#18362B] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="overflow-y-auto py-4 space-y-6 text-right pr-1 custom-scrollbar shrink">
            
            {/* 1. Voice Selector */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#CBA135] flex items-center gap-1.5">
                  <Radio className="w-4 h-4" />
                  <span>اختر صوت القراءة والسرد الرئيسي (Gemini Voice):</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {GEMINI_HISTORICAL_VOICES.map((v) => {
                  const isSelected = selectedVoice === v.id;
                  return (
                    <div
                      key={`voice-option-${v.id}`}
                      onClick={() => {
                        haptic('medium');
                        setSelectedVoice(v.id);
                      }}
                      className={cn(
                        "p-3 rounded-2xl border text-right transition-all flex flex-col justify-between gap-2 relative overflow-hidden cursor-pointer",
                        isSelected
                          ? "bg-[#18362B] border-[#CBA135] text-[#E6C27A] shadow-[0_0_15px_rgba(203,161,53,0.2)]"
                          : "bg-[#071311]/60 border-[#CBA135]/20 text-[#A2ADA7] hover:border-[#CBA135]/40 hover:text-[#E6C27A]"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{v.icon}</span>
                          <span className="text-xs font-bold text-[#E6C27A]">{v.name}</span>
                        </div>
                        {isSelected && (
                          <span className="p-1 rounded-full bg-[#CBA135] text-[#091A16]">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[#CBA135] font-semibold bg-[#CBA135]/10 px-2 py-0.5 rounded-md self-start border border-[#CBA135]/20">
                        {v.badge}
                      </span>
                      <p className="text-[11px] leading-relaxed text-[#A2ADA7] line-clamp-2">
                        {v.desc}
                      </p>

                      {onPlaySample && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            haptic('light');
                            setSelectedVoice(v.id);
                            onPlaySample(v.sample);
                          }}
                          className="mt-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-[#091A16]/80 hover:bg-[#CBA135] hover:text-[#091A16] border border-[#CBA135]/30 text-[10px] font-bold text-[#E6C27A] transition-all cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>استماع لعينة صوتية</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. Quranic Recitation & Melody Level */}
            <div className="space-y-3 p-4 rounded-2xl bg-[#071311]/80 border border-[#CBA135]/30">
              <label className="text-xs font-bold text-[#E6C27A] flex items-center gap-2">
                <Music className="w-4 h-4 text-[#CBA135]" />
                <span>درجة اللحن والترتيل للآيات القرآنية:</span>
              </label>
              <p className="text-[11px] text-[#A2ADA7]">
                تحسين أداء الترتيل والنغم القرآني الشجي لمحاكاة قراءة المقامات التجويدية الخاشعة عند المرور بالآيات
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[
                  { id: 'high', label: 'لحن شجي ومحبر 🎵', desc: 'نغم المقامات والترتيل الخاشع' },
                  { id: 'medium', label: 'ترتيل متزن 📖', desc: 'تجويد هادئ ومحكم' },
                  { id: 'standard', label: 'قراءة مرتلة 🌿', desc: 'سكينة وبساطة' }
                ].map((item) => (
                  <button
                    key={`quran-melody-${item.id}`}
                    onClick={() => {
                      haptic('light');
                      setQuranMelodyLevel(item.id);
                    }}
                    className={cn(
                      "p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer",
                      quranMelodyLevel === item.id
                        ? "bg-[#CBA135] text-[#091A16] font-bold border-[#CBA135] shadow-md"
                        : "bg-[#091A16] text-[#A2ADA7] border-[#CBA135]/20 hover:border-[#CBA135]/50 hover:text-[#E6C27A]"
                    )}
                  >
                    <span className="text-xs font-bold">{item.label}</span>
                    <span className="text-[9px] opacity-80">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Arabic Dialect & Style */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-[#CBA135] flex items-center gap-1.5">
                <Compass className="w-4 h-4" />
                <span>اللهجة والنطق العربي الأصيل:</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'fusha', label: 'الفصحى التراثية 🏛️' },
                  { id: 'gulf', label: 'الخليجية الوقورة 🐪' },
                  { id: 'levantine', label: 'الشامية الدافئة 🌸' },
                  { id: 'egyptian', label: 'المصرية الأصيلة 📜' }
                ].map((d) => (
                  <button
                    key={`dialect-${d.id}`}
                    onClick={() => {
                      haptic('light');
                      setSelectedDialect(d.id);
                    }}
                    className={cn(
                      "p-2.5 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer",
                      selectedDialect === d.id
                        ? "bg-[#18362B] border-[#CBA135] text-[#E6C27A]"
                        : "bg-[#071311]/50 border-[#CBA135]/20 text-[#A2ADA7] hover:text-[#E6C27A]"
                    )}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Pitch & Resonance */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-[#CBA135] flex items-center gap-1.5">
                <Mic className="w-4 h-4" />
                <span>طبقة الصوت والجهير (Voice Resonance):</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'low', label: 'جهير عميق (Deep Bass)' },
                  { id: 'normal', label: 'جهير متزن (Classic)' },
                  { id: 'high', label: 'رنان ناصع (Bright)' }
                ].map((p) => (
                  <button
                    key={`pitch-${p.id}`}
                    onClick={() => {
                      haptic('light');
                      setSelectedPitch(p.id);
                    }}
                    className={cn(
                      "p-2.5 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer",
                      selectedPitch === p.id
                        ? "bg-[#18362B] border-[#CBA135] text-[#E6C27A]"
                        : "bg-[#071311]/50 border-[#CBA135]/20 text-[#A2ADA7] hover:text-[#E6C27A]"
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. Acoustic Space & Speed */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#CBA135]">الصدى والبيئة التاريخية:</label>
                <div className="flex flex-col gap-1.5">
                  {[
                    { id: 'mosque', label: 'محراب التاريخ 🕌' },
                    { id: 'mountain', label: 'صدى الجبال ⛰️' },
                    { id: 'studio', label: 'الاستوديو الملكي 🎙️' }
                  ].map((s) => (
                    <button
                      key={`space-${s.id}`}
                      onClick={() => {
                        haptic('light');
                        setSelectedAcousticSpace(s.id);
                      }}
                      className={cn(
                        "p-2 px-3 rounded-xl border text-xs font-bold text-right transition-all flex items-center justify-between cursor-pointer",
                        selectedAcousticSpace === s.id
                          ? "bg-[#18362B] border-[#CBA135] text-[#E6C27A]"
                          : "bg-[#071311]/50 border-[#CBA135]/20 text-[#A2ADA7]"
                      )}
                    >
                      <span>{s.label}</span>
                      {selectedAcousticSpace === s.id && <Check className="w-3.5 h-3.5 text-[#CBA135]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-[#CBA135]">سرعة القراءة والسرد:</label>
                <div className="grid grid-cols-2 gap-2">
                  {[0.8, 1.0, 1.25, 1.5].map((speedVal) => (
                    <button
                      key={`playback-speed-${speedVal}`}
                      onClick={() => {
                        haptic('light');
                        setPlaybackSpeed(speedVal);
                      }}
                      className={cn(
                        "p-2.5 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer",
                        playbackSpeed === speedVal
                          ? "bg-[#CBA135] text-[#091A16] font-bold border-[#CBA135]"
                          : "bg-[#071311]/50 border-[#CBA135]/20 text-[#A2ADA7]"
                      )}
                    >
                      {speedVal}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </div>

          {/* Footer Save / Close */}
          <div className="pt-4 border-t border-[#CBA135]/20 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1.5 text-[11px] text-[#A2ADA7]">
              <ShieldCheck className="w-4 h-4 text-[#CBA135]" />
              <span>يتم الحفظ تلقائياً لجلسات الاستماع القادمة</span>
            </div>
            <button
              onClick={() => {
                haptic('medium');
                onClose();
              }}
              className="px-5 py-2.5 bg-[#CBA135] hover:bg-[#E6C27A] text-[#091A16] text-xs font-black rounded-xl transition-all shadow-lg active:scale-95 cursor-pointer"
            >
              تم واعتماد الإعدادات
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
