import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  BookOpen,
  Heart,
  Sun,
  Moon,
  ChevronRight,
  Search,
  Check,
  Radio,
  SlidersHorizontal,
  Compass,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Bookmark,
  Share2,
  CheckCircle2,
  ShieldCheck,
  Layers,
  FastForward,
  Rewind
} from 'lucide-react';
import { cn } from '../lib/utils';
import { PROPHETS, QURAN_STORIES, Prophet, QuranStory } from '../constants';
import { ALL_ADHKAR, AdhkarItem } from './MorningEveningAdhkarView';
import { AUTHENTIC_DUAAS_LIST as AUTHENTIC_DUAAS, AuthenticDuaa } from '../data/authentic_duaas_data';
import { OfficialLogoIcon, OfficialAppLogo } from './OfficialAppLogo';

export interface ElderlyPortalViewProps {
  onClose?: () => void;
  onBack?: () => void;
  onSelectStory: (story: Prophet | QuranStory) => void;
  onReadAloud: (text: string, id: string) => void;
  onStopAudio: () => void;
  playingAudioId?: string | null;
  playingId?: string | null;
  selectedVoice?: string;
  onOpenVoiceSettings?: () => void;
  playbackSpeed?: number;
  onSpeedChange?: (speed: number) => void;
  haptic?: (type: 'light' | 'medium' | 'heavy' | 'selection' | 'success') => void;
}

type ElderlyCategory = 'prophets' | 'quran' | 'adhkar' | 'duaas' | 'healing_verses';

export const ElderlyPortalView: React.FC<ElderlyPortalViewProps> = ({
  onClose,
  onBack,
  onSelectStory,
  onReadAloud,
  onStopAudio,
  playingAudioId,
  playingId,
  selectedVoice = 'Charon',
  onOpenVoiceSettings,
  playbackSpeed = 1.0,
  onSpeedChange,
  haptic = () => {}
}) => {
  const currentPlayingId = playingId ?? playingAudioId ?? null;
  const handleClose = onBack || onClose || (() => {});
  const [activeCategory, setActiveCategory] = useState<ElderlyCategory>('prophets');
  const [searchQuery, setSearchQuery] = useState('');
  const [fontSizeLevel, setFontSizeLevel] = useState<'large' | 'xlarge' | 'huge'>('xlarge');
  const [autoPlayNext, setAutoPlayNext] = useState<boolean>(true);
  const [selectedItemForModal, setSelectedItemForModal] = useState<any | null>(null);

  // Healing and Peace Quranic Verses curated for seniors
  const HEALING_VERSES = useMemo(() => [
    {
      id: 'healing-1',
      title: 'آية السكينة وطمأنينة القلوب',
      surah: 'سورة الرعد',
      verseNumber: '28',
      text: 'الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
      virtue: 'باعثة على السكينة وراحة النفس وإزالة القلق والوحشة من الفؤاد.'
    },
    {
      id: 'healing-2',
      title: 'آية الشفاء والرحمة للمؤمنين',
      surah: 'سورة الإسراء',
      verseNumber: '82',
      text: 'وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِّلْمُؤْمِنِينَ ۙ وَلَا يَزِيدُ الظَّالِمِينَ إِلَّا خَسَارًا',
      virtue: 'شفاء للأرواح والأبدان ومصدر رحمة وبركة عظيمة للمسلم.'
    },
    {
      id: 'healing-3',
      title: 'آية الفرج وإذهاب الحزن والهم',
      surah: 'سورة الشرح',
      verseNumber: '5-6',
      text: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۞ إِنَّ مَعَ الْعُسْرِ يُسْرًا',
      virtue: 'وعد إلهي قاطع بأن كل ضيق يعقبه يسر وفرح من الله تعالى.'
    },
    {
      id: 'healing-4',
      title: 'دعاء الشفاء العظيم (سيدنا أيوب عليه السلام)',
      surah: 'سورة الأنبياء',
      verseNumber: '83',
      text: 'وَأَيُّوبَ إِذْ نَادَىٰ رَبَّهُ أَنِّي مَسَّنِيَ الضُّرُّ وَأَنتَ أَرْحَمُ الرَّاحِمِينَ',
      virtue: 'أعظم دعاء لطلب الشفاء والعافية واللطف الإلهي في المرض والضر.'
    },
    {
      id: 'healing-5',
      title: 'دعاء كشف الضر والظلمات (سيدنا يونس عليه السلام)',
      surah: 'سورة الأنبياء',
      verseNumber: '87',
      text: 'لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
      virtue: 'دعوة ذي النون ما دعا بها مكروب إلا فرّج الله عنه كربه وغمه.'
    }
  ], []);

  // Filtered stories & content based on category and search
  const displayedItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (activeCategory === 'prophets') {
      return PROPHETS.filter(p => !query || p.name.toLowerCase().includes(query) || p.title.toLowerCase().includes(query));
    }
    if (activeCategory === 'quran') {
      return QURAN_STORIES.filter(q => !query || q.name.toLowerCase().includes(query) || q.title.toLowerCase().includes(query));
    }
    if (activeCategory === 'adhkar') {
      return ALL_ADHKAR.filter(a => !query || a.text.toLowerCase().includes(query) || (a.title && a.title.toLowerCase().includes(query)));
    }
    if (activeCategory === 'duaas') {
      return AUTHENTIC_DUAAS.filter(d => !query || d.title.toLowerCase().includes(query) || d.text.toLowerCase().includes(query));
    }
    if (activeCategory === 'healing_verses') {
      return HEALING_VERSES.filter(v => !query || v.title.toLowerCase().includes(query) || v.text.toLowerCase().includes(query));
    }
    return [];
  }, [activeCategory, searchQuery, HEALING_VERSES]);

  // Voice name display
  const getVoiceDisplayName = (v: string) => {
    switch (v) {
      case 'Charon': return 'الراوي التاريخي (Charon) - وقار وجهارة';
      case 'Fenrir': return 'المرتل الجليل (Fenrir) - ترتيل خاشع';
      case 'Zephyr': return 'الحكيم النبوي (Zephyr) - دفء وطمأنينة';
      case 'Puck': return 'السارد الأصيل (Puck) - وضوح وبيان';
      case 'Kore': return 'قارئ البيان (Kore) - فصاحة ناصعة';
      default: return 'القارئ المطور أونلاين';
    }
  };

  // Font size classes
  const fontSizes = {
    large: {
      title: 'text-xl sm:text-2xl',
      body: 'text-lg sm:text-xl',
      sub: 'text-base',
      cardPad: 'p-5 sm:p-6'
    },
    xlarge: {
      title: 'text-2xl sm:text-3xl',
      body: 'text-xl sm:text-2xl',
      sub: 'text-lg',
      cardPad: 'p-6 sm:p-8'
    },
    huge: {
      title: 'text-3xl sm:text-4xl',
      body: 'text-2xl sm:text-3xl',
      sub: 'text-xl',
      cardPad: 'p-7 sm:p-10'
    }
  }[fontSizeLevel];

  // Helper to trigger audio for an item
  const handleItemAudio = (item: any, e?: React.MouseEvent) => {
    e?.stopPropagation();
    haptic('medium');

    const itemId = item.id;
    if (currentPlayingId === itemId) {
      onStopAudio();
      return;
    }

    let speechText = '';
    if (activeCategory === 'prophets' || activeCategory === 'quran') {
      const storyTitle = item.name || item.title;
      const desc = item.desc || item.summary || '';
      const lessons = item.lessons ? `ومن أهم الدروس والعبر في مسيرته: ${item.lessons.join('، ')}.` : '';
      speechText = `بسم الله الرحمن الرحيم. قصة ${storyTitle}. ${desc}. ${lessons}`;
    } else if (activeCategory === 'adhkar') {
      speechText = `${item.title || 'ذكر مبارك'}. ${item.text}. فضل هذا الذكر: ${item.virtue || ''}. المصدر: ${item.source || ''}`;
    } else if (activeCategory === 'duaas') {
      speechText = `${item.title}. ${item.text}. المرجع: ${item.source || ''}`;
    } else if (activeCategory === 'healing_verses') {
      speechText = `أعوذ بالله من الشيطان الرجيم. بسم الله الرحمن الرحيم. قال تعالى في ${item.surah}، الآية ${item.verseNumber}: ﴿${item.text}﴾. ${item.virtue}`;
    }

    onReadAloud(speechText, itemId);
  };

  return (
    <div className="w-full flex-1 flex flex-col items-center bg-[#071311] min-h-screen text-[#E6C27A] font-['Tajawal'] pb-32 overflow-y-auto">
      
      {/* Background Decorative Grid */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l30 30-30 30L0 30z' fill='%23d4af37' fill-opacity='0.15' stroke='%23d4af37' stroke-opacity='0.25' stroke-width='1'/%3E%3C/svg%3E")`,
          backgroundSize: '120px 120px',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute top-0 left-0 w-80 h-80 bg-[#0D2723] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-0 right-0 w-80 h-80 bg-[#18362B] rounded-full blur-[120px] pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-5xl px-4 sm:px-6 pt-6 flex flex-col items-center z-10 relative space-y-6">
        
        {/* Top Navigation Bar */}
        <div className="w-full flex items-center justify-between gap-4 pb-4 border-b border-[#CBA135]/30">
          <button
            onClick={() => {
              haptic('light');
              handleClose();
            }}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#0D2723] hover:bg-[#18362B] border-2 border-[#CBA135]/60 text-[#E6C27A] font-bold text-base shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <ArrowRight className="w-6 h-6 text-[#CBA135]" />
            <span>العودة للرئيسية</span>
          </button>

          {/* Logo Title */}
          <div className="flex items-center gap-3">
            <OfficialLogoIcon className="w-10 h-10 text-[#CBA135]" />
            <div className="text-right">
              <h1 className="text-xl sm:text-2xl font-bold text-[#FCF7E8] font-['Amiri']">
                بوابة كبار السن والاستماع الميسر
              </h1>
              <p className="text-xs text-[#A2ADA7] font-semibold">
                قصص مسموعة بخطوط واضحة وقارئ تاريخي مطور أونلاين
              </p>
            </div>
          </div>
        </div>

        {/* Accessibility & Audio Control Ribbon */}
        <div className="w-full bg-[#0D2723] border-2 border-[#CBA135] rounded-3xl p-5 sm:p-6 shadow-[0_10px_35px_rgba(0,0,0,0.6),0_0_20px_rgba(203,161,53,0.2)] space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            
            {/* Font Size Adjusters */}
            <div className="flex items-center gap-2 bg-[#091A16] p-2 rounded-2xl border border-[#CBA135]/40 justify-between sm:justify-start">
              <span className="text-xs sm:text-sm font-bold text-[#E6C27A] px-2 flex items-center gap-1">
                <span>حجم الخط:</span>
              </span>
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'large', label: 'كبير (A)' },
                  { id: 'xlarge', label: 'ضخم (A+)' },
                  { id: 'huge', label: 'فائق الكبر (A++)' }
                ].map((f) => (
                  <button
                    key={`font-sz-${f.id}`}
                    onClick={() => {
                      haptic('light');
                      setFontSizeLevel(f.id as any);
                    }}
                    className={cn(
                      "px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer",
                      fontSizeLevel === f.id
                        ? "bg-[#CBA135] text-[#091A16] shadow-md"
                        : "bg-[#18362B] text-[#A2ADA7] hover:text-[#E6C27A] hover:bg-[#18362B]/80"
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Reading Speed Preset for Seniors */}
            <div className="flex items-center gap-2 bg-[#091A16] p-2 rounded-2xl border border-[#CBA135]/40 justify-between sm:justify-start">
              <span className="text-xs sm:text-sm font-bold text-[#E6C27A] px-2">سرعة السرد:</span>
              <div className="flex items-center gap-1.5">
                {[
                  { sp: 0.75, label: 'قراءة متأنية جداً 🌿' },
                  { sp: 1.0, label: 'طبيعية 📖' }
                ].map((item) => (
                  <button
                    key={`speed-pref-${item.sp}`}
                    onClick={() => {
                      haptic('light');
                      onSpeedChange(item.sp);
                    }}
                    className={cn(
                      "px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer",
                      playbackSpeed === item.sp
                        ? "bg-[#CBA135] text-[#091A16] shadow-md"
                        : "bg-[#18362B] text-[#A2ADA7] hover:text-[#E6C27A]"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Voice Info & Customizer */}
            <button
              onClick={() => {
                haptic('medium');
                onOpenVoiceSettings();
              }}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#18362B] to-[#0D2723] hover:from-[#CBA135] hover:to-[#E6C27A] hover:text-[#091A16] border border-[#CBA135] text-[#E6C27A] font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer group"
            >
              <Radio className="w-5 h-5 text-[#CBA135] group-hover:text-[#091A16]" />
              <div className="flex flex-col text-right">
                <span className="text-[10px] opacity-80">القارئ المعتمد:</span>
                <span className="truncate max-w-[170px]">{getVoiceDisplayName(selectedVoice)}</span>
              </div>
              <SlidersHorizontal className="w-4 h-4 ml-1 opacity-70" />
            </button>
          </div>

          {/* Quick Notice Banner for Senior Ease */}
          <div className="bg-[#091A16]/80 p-3 sm:p-4 rounded-2xl border border-[#CBA135]/30 flex items-center justify-between gap-3 text-right">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#CBA135]/20 border border-[#CBA135]/40 flex items-center justify-center text-[#CBA135] shrink-0">
                <Volume2 className="w-5 h-5" />
              </div>
              <p className="text-xs sm:text-sm text-[#FCF7E8] font-semibold leading-relaxed">
                اضغط على زر <span className="text-[#CBA135] font-bold">«استمع للقصة الآن»</span> بجانب أي قصة أو دعاء لبدء القارئ الصوتي المطور فصيحاً ومباشراً بصوت وقور.
              </p>
            </div>

            {/* Stop Audio button if playing */}
            {currentPlayingId && (
              <button
                onClick={() => {
                  haptic('medium');
                  onStopAudio();
                }}
                className="px-4 py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer"
              >
                <VolumeX className="w-4 h-4" />
                <span>إيقاف الصوت</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Navigation Pills (Giant, Senior-Friendly Touch Targets) */}
        <div className="w-full grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
          {[
            { id: 'prophets', title: 'سير الأنبياء', icon: '📜', desc: 'قصص مروية مسموعة' },
            { id: 'quran', title: 'قصص القرآن', icon: '📖', desc: 'العبر والآيات' },
            { id: 'adhkar', title: 'أذكار خاشعة', icon: '🤲', desc: 'الصباح والمساء' },
            { id: 'duaas', title: 'أدعية مأثورة', icon: '✨', desc: 'الشفاء والسكينة' },
            { id: 'healing_verses', title: 'آيات الشفاء', icon: '🌿', desc: 'تلاوة وطمأنينة' }
          ].map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={`senior-cat-${cat.id}`}
                onClick={() => {
                  haptic('medium');
                  setActiveCategory(cat.id as ElderlyCategory);
                }}
                className={cn(
                  "p-4 rounded-2xl border-2 text-right transition-all flex flex-col justify-between gap-1 relative overflow-hidden cursor-pointer min-h-[90px] shadow-lg",
                  isSelected
                    ? "bg-gradient-to-br from-[#18362B] to-[#0D2723] border-[#CBA135] text-[#FCF7E8] shadow-[0_0_20px_rgba(203,161,53,0.3)] scale-[1.02]"
                    : "bg-[#0D2723]/60 border-[#CBA135]/25 text-[#A2ADA7] hover:border-[#CBA135]/60 hover:text-[#E6C27A]"
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-2xl">{cat.icon}</span>
                  {isSelected && (
                    <span className="p-1 rounded-full bg-[#CBA135] text-[#091A16]">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  )}
                </div>
                <div className="mt-1">
                  <h3 className="text-base sm:text-lg font-bold font-['Amiri'] leading-tight">
                    {cat.title}
                  </h3>
                  <span className="text-[11px] opacity-75">{cat.desc}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Search Bar for Seniors */}
        <div className="w-full bg-[#0D2723] border-2 border-[#CBA135]/50 rounded-2xl flex items-center px-4 py-3 shadow-lg">
          <Search className="w-6 h-6 text-[#CBA135] ml-3 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث باسم النبي، القصة، السورة، أو موضوع الدعاء..."
            className="bg-transparent border-none outline-none text-right flex-1 text-base sm:text-lg text-[#FCF7E8] placeholder-[#A2ADA7] font-['Tajawal'] font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="p-1 text-[#A2ADA7] hover:text-white"
            >
              ×
            </button>
          )}
        </div>

        {/* Content List of Cards (Large Typography, Massive Audio Buttons) */}
        <div className="w-full space-y-5">
          {displayedItems.length === 0 ? (
            <div className="w-full py-16 text-center bg-[#0D2723] border border-[#CBA135]/30 rounded-3xl space-y-3">
              <OfficialLogoIcon className="w-12 h-12 text-[#CBA135]/40 mx-auto" />
              <h4 className="text-xl font-bold text-[#E6C27A]">لم يتم العثور على نتائج</h4>
              <p className="text-sm text-[#A2ADA7]">يرجى تجربة كلمة بحث أخرى أو تغيير القسم</p>
            </div>
          ) : (
            displayedItems.map((item: any, idx: number) => {
              const isPlayingThis = currentPlayingId === item.id;
              const title = item.name || item.title || `فقرة ${idx + 1}`;
              const subtitle = item.title && item.name ? item.title : (item.surah ? `${item.surah} - الآية ${item.verseNumber}` : '');
              const contentText = item.text || item.desc || item.summary || '';
              const virtueText = item.virtue || item.lessons?.[0] || '';

              return (
                <motion.div
                  key={`elderly-item-${item.id}-${idx}`}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.05, 0.3) }}
                  className={cn(
                    "w-full bg-[#0D2723] border-2 rounded-3xl transition-all shadow-xl text-right relative overflow-hidden flex flex-col justify-between gap-4",
                    fontSizes.cardPad,
                    isPlayingThis
                      ? "border-[#CBA135] bg-[#18362B]/90 shadow-[0_0_25px_rgba(203,161,53,0.3)]"
                      : "border-[#CBA135]/40 hover:border-[#CBA135]/80 hover:bg-[#18362B]/40"
                  )}
                >
                  {/* Top Bar inside Card */}
                  <div className="flex items-start justify-between gap-4 border-b border-[#CBA135]/20 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#091A16] border border-[#CBA135]/60 flex items-center justify-center text-[#CBA135] font-bold text-lg font-['Amiri'] shrink-0 shadow-inner">
                        {String(idx + 1).padStart(2, '0')}
                      </div>
                      <div>
                        <h3 className={cn("font-bold text-[#FCF7E8] font-['Amiri'] leading-tight", fontSizes.title)}>
                          {title}
                        </h3>
                        {subtitle && (
                          <span className={cn("text-[#CBA135] font-semibold block mt-0.5", fontSizes.sub)}>
                            {subtitle}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Audio Status Pill */}
                    {isPlayingThis && (
                      <span className="px-3.5 py-1.5 rounded-full bg-[#CBA135] text-[#091A16] font-bold text-xs sm:text-sm flex items-center gap-1.5 animate-pulse shadow-md">
                        <Volume2 className="w-4 h-4" />
                        <span>جاري السرد الصوتي...</span>
                      </span>
                    )}
                  </div>

                  {/* Body Text (Huge & Clear) */}
                  <div className="space-y-3">
                    <p className={cn("text-[#FCF7E8] leading-relaxed font-['Amiri'] font-semibold text-justify", fontSizes.body)}>
                      {contentText}
                    </p>

                    {virtueText && (
                      <div className="p-3.5 rounded-2xl bg-[#091A16]/80 border border-[#CBA135]/30 flex items-start gap-2.5 text-right">
                        <Sparkles className="w-5 h-5 text-[#CBA135] shrink-0 mt-0.5" />
                        <div>
                          <span className="text-xs font-bold text-[#CBA135] block">الفضل والأثر الروحي:</span>
                          <p className="text-sm sm:text-base text-[#E6C27A] font-medium leading-relaxed">
                            {virtueText}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Giant Action Buttons (Senior Optimized) */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-[#CBA135]/20">
                    
                    {/* Primary Massive 1-Click Audio Button */}
                    <button
                      onClick={(e) => handleItemAudio(item, e)}
                      className={cn(
                        "flex-1 py-4 px-6 rounded-2xl font-bold text-base sm:text-lg transition-all flex items-center justify-center gap-3 shadow-lg hover:scale-[1.02] active:scale-[0.98] cursor-pointer",
                        isPlayingThis
                          ? "bg-gradient-to-r from-rose-600 to-rose-700 text-white shadow-rose-900/40"
                          : "bg-gradient-to-r from-[#CBA135] via-[#E6C27A] to-[#CBA135] text-[#091A16] hover:from-[#e0b43d] hover:to-[#f5d58f] shadow-[#CBA135]/20"
                      )}
                    >
                      {isPlayingThis ? (
                        <>
                          <Pause className="w-6 h-6 fill-current" />
                          <span>إيقاف السرد مؤقتاً</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-6 h-6 fill-current ml-1" />
                          <span>استمع للقصة كاملة بصوت القارئ المطور 🔊</span>
                        </>
                      )}
                    </button>

                    {/* Secondary Action: Open Complete Story in Full View if applicable */}
                    {(activeCategory === 'prophets' || activeCategory === 'quran') && (
                      <button
                        onClick={() => {
                          haptic('medium');
                          onSelectStory(item);
                        }}
                        className="py-4 px-6 rounded-2xl bg-[#091A16] hover:bg-[#18362B] text-[#E6C27A] border-2 border-[#CBA135]/50 font-bold text-base sm:text-lg transition-all flex items-center justify-center gap-2 hover:border-[#CBA135] cursor-pointer"
                      >
                        <BookOpen className="w-5 h-5 text-[#CBA135]" />
                        <span>فتح كامل الأجزاء والتفاصيل</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
};
