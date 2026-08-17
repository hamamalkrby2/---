import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import {
  Heart,
  Compass,
  Sparkles,
  BookOpen,
  Lightbulb,
  CheckCircle2,
  Bookmark,
  Share2,
  Copy,
  Check,
  Send,
  Loader2,
  Quote,
  Flame,
  Scale,
  Shield,
  Layers,
  ArrowRight,
  PenTool,
  Trash2,
  Save,
  MessageSquareQuote,
  Volume2,
  SlidersHorizontal,
  Info,
  Star
} from 'lucide-react';
import { Prophet, QuranStory } from '../constants';

interface StoryLessonsAndWisdomViewProps {
  item: Prophet | QuranStory;
  originalItem?: Prophet | QuranStory;
  lang?: string;
  haptic: (type: 'light' | 'medium' | 'heavy' | 'selection' | 'success') => void;
  generateContentAPI: (payload: any) => Promise<{ text: string; candidates?: any[] }>;
  speakText?: (text: string) => void;
  isSpeaking?: boolean;
}

// Categories for lessons
type LessonCategory = 'all' | 'creed' | 'morals' | 'leadership' | 'social';

interface EnhancedLesson {
  id: string;
  originalIndex: number;
  text: string;
  category: LessonCategory;
  categoryLabel: string;
  categoryBadgeColor: string;
  actionableStep: string;
  spiritualImpact: string;
  reflectionQuestion: string;
}

export const StoryLessonsAndWisdomView: React.FC<StoryLessonsAndWisdomViewProps> = ({
  item,
  originalItem,
  lang = 'ar',
  haptic,
  generateContentAPI,
  speakText,
  isSpeaking
}) => {
  const isArabic = lang === 'ar' || !lang;
  const currentItem = item;
  const rawLessons: string[] = currentItem.lessons || [];

  // Selected Category Filter
  const [selectedCategory, setSelectedCategory] = useState<LessonCategory>('all');
  
  // Bookmarked lessons (persisted in localStorage)
  const [bookmarkedLessons, setBookmarkedLessons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`bookmarked_lessons_${currentItem.id}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // User Notes / Personal Journal (persisted in localStorage)
  const [userNote, setUserNote] = useState<string>(() => {
    try {
      return localStorage.getItem(`lesson_journal_${currentItem.id}`) || '';
    } catch {
      return '';
    }
  });
  const [isNoteSaved, setIsNoteSaved] = useState(false);

  // Copied state
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  // AI Guidance State
  const [guidanceQuery, setGuidanceQuery] = useState('');
  const [guidanceResponse, setGuidanceResponse] = useState<string | null>(null);
  const [isGuidanceLoading, setIsGuidanceLoading] = useState(false);
  const [copiedGuidance, setCopiedGuidance] = useState(false);

  // View Mode: 'detailed' vs 'compact'
  const [viewMode, setViewMode] = useState<'detailed' | 'compact'>('detailed');

  // Toggle bookmark
  const toggleBookmark = (lessonId: string) => {
    haptic('selection');
    setBookmarkedLessons(prev => {
      const next = prev.includes(lessonId)
        ? prev.filter(id => id !== lessonId)
        : [...prev, lessonId];
      try {
        localStorage.setItem(`bookmarked_lessons_${currentItem.id}`, JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  };

  // Save journal note
  const handleSaveNote = () => {
    haptic('success');
    try {
      localStorage.setItem(`lesson_journal_${currentItem.id}`, userNote);
      setIsNoteSaved(true);
      setTimeout(() => setIsNoteSaved(false), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  // Clear journal note
  const handleClearNote = () => {
    haptic('medium');
    setUserNote('');
    try {
      localStorage.removeItem(`lesson_journal_${currentItem.id}`);
    } catch (e) {
      console.error(e);
    }
  };

  // Copy single lesson
  const copyLesson = (id: string, text: string) => {
    haptic('light');
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Copy all lessons
  const copyAllLessons = () => {
    haptic('light');
    const fullText = `🌟 عبر وتعاليم من سيرة ${currentItem.name}:\n\n` +
      rawLessons.map((l, idx) => `${idx + 1}. ${l}`).join('\n\n') +
      `\n\n📌 من تطبيق قصص الأنبياء والتاريخ الإسلامي`;
    navigator.clipboard.writeText(fullText);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  // Enhanced Categorized Lessons Engine
  const enhancedLessons: EnhancedLesson[] = useMemo(() => {
    return rawLessons.map((lessonText, index) => {
      const id = `${currentItem.id}-lesson-${index}`;
      
      // Determine category based on keywords
      const lower = lessonText.toLowerCase();
      let category: LessonCategory = 'creed';
      let categoryLabel = 'عقيدة وتوحيد';
      let categoryBadgeColor = 'bg-amber-950/60 text-amber-300 border-amber-500/30';
      let actionableStep = 'جدد إخلاصك لله وتوكل عليه في كل أمورك وتيقن أن ما أصابك لم يكن ليخطئك.';
      let spiritualImpact = 'يبث في النفس السكينة العظمى والتحرر من الخوف من المخلوقين والتعلق بالخالق وحده.';
      let reflectionQuestion = 'هل فوضت أمرك لله حقاً في أمر يقلقك، أم ما زلت تعتمد على الأسباب المادية فقط؟';

      if (
        lower.includes('صبر') ||
        lower.includes('عفو') ||
        lower.includes('صدق') ||
        lower.includes('أخلاق') ||
        lower.includes('تواضع') ||
        lower.includes('حلم') ||
        lower.includes('تسامح') ||
        lower.includes('إحسان') ||
        lower.includes('بر') ||
        lower.includes('شكر') ||
        lower.includes('كظم')
      ) {
        category = 'morals';
        categoryLabel = 'تزكية وأخلاق';
        categoryBadgeColor = 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30';
        actionableStep = 'مارس كظم الغيظ والعفو عند المقدرة تجاه من أساء إليك، واجعل خلقك نابعاً من مراقبة الله.';
        spiritualImpact = 'يطهر القلب من الأحقاد والضغائن ويملأ الروح بالسلام الداخلي ونور التقوى.';
        reflectionQuestion = 'من هو الشخص الذي يحتاج منك إلى مبادرة عفو أو كلمة طيبة لوجه الله اليوم؟';
      } else if (
        lower.includes('دعوة') ||
        lower.includes('حكمة') ||
        lower.includes('قياد') ||
        lower.includes('ثبات') ||
        lower.includes('شورى') ||
        lower.includes('حوار') ||
        lower.includes('صدع') ||
        lower.includes('أمر بالمعروف') ||
        lower.includes('مواجهة') ||
        lower.includes('بلاغ') ||
        lower.includes('نصح')
      ) {
        category = 'leadership';
        categoryLabel = 'منهج وقيادة';
        categoryBadgeColor = 'bg-blue-950/60 text-blue-300 border-blue-500/30';
        actionableStep = 'استعمل الرفق والحكمة في إبداء رأيك ونصح من حولك، وكن قدوة بأفعالك قبل كلماتك.';
        spiritualImpact = 'يمنح المؤمن العزة والشجاعة الأدبية في نصرة الحق دون بغي ولا استعلاء.';
        reflectionQuestion = 'كيف يمكنك أن تكون صوتاً للحكمة والعدل في بيئة عملك أو محيطك الاجتماعي؟';
      } else if (
        lower.includes('أسرة') ||
        lower.includes('مجتمع') ||
        lower.includes('رحم') ||
        lower.includes('فقر') ||
        lower.includes('مساكين') ||
        lower.includes('أخ') ||
        lower.includes('زوج') ||
        lower.includes('أبناء') ||
        lower.includes('فتنة') ||
        lower.includes('حسد') ||
        lower.includes('كيد') ||
        lower.includes('إشاع')
      ) {
        category = 'social';
        categoryLabel = 'بناء اجتماعي وأسري';
        categoryBadgeColor = 'bg-purple-950/60 text-purple-300 border-purple-500/30';
        actionableStep = 'بادر بصلة أرحامك وتفقد المحتاجين من حولك، واحذر من نقل الإشاعات والظنون السيئة.';
        spiritualImpact = 'يوثق روابط المحبة والتكافل ويحصن المجتمع والأسرة من التفكك والبغضاء.';
        reflectionQuestion = 'ما هي الخطوة التي يمكنك فعلها لتعزيز الألفة والمودة في بيتك وأسرتك؟';
      }

      // Generate custom contextual actionable advice based on item context
      if (currentItem.id.includes('yusuf') || currentItem.id.includes('joseph')) {
        if (category === 'morals') {
          actionableStep = 'إذا تذكرت إساءة أحد المقربين، قل بقلبك: "لا تثريب عليكم اليوم يغفر الله لكم"، واصفح الصفح الجميل.';
          spiritualImpact = 'الارتقاء من مرتبة المظلوم إلى مرتبة الإحسان والتمكين في الدنيا والآخرة.';
        }
      } else if (currentItem.id.includes('ayyub') || currentItem.id.includes('job')) {
        actionableStep = 'عند نزول المرض أو تعسر الرزق، أكثر من مناجاة: "رب أني مسني الضر وأنت أرحم الراحمين" مع الرضا التام.';
        spiritualImpact = 'تحويل الابتلاء إلى منحة وقربة ومغفرة للذنوب ومضاعفة للأجور.';
      } else if (currentItem.id.includes('musa') || currentItem.id.includes('moses')) {
        actionableStep = 'عندما تتكاثر عليك المخاوف والضغوط، استشعر معية الله وتذكر: "كلا إن معي ربي سيهدين".';
        spiritualImpact = 'انفلاق بحار الأزمات وفتح أبواب الفرج من حيث لا تحتسب.';
      } else if (currentItem.id.includes('yunus') || currentItem.id.includes('jonah')) {
        actionableStep = 'الزم التسبيح والاعتراف بالتقصير: "لا إله إلا أنت سبحانك إني كنت من الظالمين" في أوقات الضيق والغم.';
        spiritualImpact = 'النجاة السريعة من كربات النفس وظلمات الشكوك والقلق.';
      } else if (currentItem.id.includes('ibrahim') || currentItem.id.includes('abraham')) {
        actionableStep = 'اجعل الله غايتك الأولى فوق حب الأهل والمال، وكن أمة في الثبات على مبادئ الحق.';
        spiritualImpact = 'برود وسلام في القلب وسط نيران الفتن وتحديات العصر.';
      }

      return {
        id,
        originalIndex: index,
        text: lessonText,
        category,
        categoryLabel,
        categoryBadgeColor,
        actionableStep,
        spiritualImpact,
        reflectionQuestion
      };
    });
  }, [rawLessons, currentItem]);

  // Filtered Lessons
  const filteredLessons = useMemo(() => {
    if (selectedCategory === 'all') return enhancedLessons;
    return enhancedLessons.filter(l => l.category === selectedCategory);
  }, [enhancedLessons, selectedCategory]);

  // Pre-configured questions for AI guidance
  const promptSuggestions = useMemo(() => {
    const name = currentItem.name;
    return [
      `كيف أستلهم الصبر واليقين التام بالله من مسيرة ${name} عند مواجهة الشدائد؟`,
      `ما هي الخطوات العملية لتطبيق خلق العفو والتسامح الوارد في قصة ${name}؟`,
      `كيف أتعامل مع كيد وحسد الحاسدين والمشككين كما تعلمنا هذه السيرة المباركة؟`,
      `كيف أثبت على مبادئ الحق والدعوة في بيئة مليئة بالفتن والمغريات؟`
    ];
  }, [currentItem.name]);

  // Fetch AI Spiritual Guidance
  const handleFetchGuidance = async (customQuery?: string) => {
    const q = customQuery || guidanceQuery;
    if (!q.trim()) return;

    haptic('medium');
    setIsGuidanceLoading(true);
    setGuidanceResponse(null);

    const arabicName = originalItem?.name || currentItem.name;
    const lessonsList = (originalItem || currentItem).lessons || [];

    try {
      const res = await generateContentAPI({
        model: 'gemini-3.7-flash',
        contents: `أنت مرشد روحي وموجه تربوي إسلامي حكيم وبليغ. 
يسأل المستخدم السؤال التالي مستلهماً من سيرة وعبر ${arabicName}:
"${q}"

الدروس المستنبطة من القصة:
${lessonsList.map((l, i) => `${i + 1}. ${l}`).join('\n')}

المطلوب:
1. صغ نصيحة روحية وسلوكية بالغة العمق والجمال (Heartfelt Guidance) بأسلوب عربي فصيح ودافئ.
2. قدم 3 إلى 4 خطوات عملية تطبيقية محددة لحياة الإنسان المعاصر (Actionable Blueprint).
3. اختم بدعاء قرآني أو نبوي مأثور يوافق هذا الموقف ويزرع السكينة في القلب.
اجعل الأسلوب مرتباً ومقسماً بعناوين فرعية واضحة وبنقاط ملهمة.`
      });

      setGuidanceResponse(res.text || 'عذراً، لم نتمكن من صياغة التوجيه حالياً.');
    } catch (err: any) {
      console.error(err);
      setGuidanceResponse(err?.message || 'حدث خطأ أثناء الاتصال بالمرشد الروحي. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsGuidanceLoading(false);
    }
  };

  // Copy AI Guidance
  const copyGuidanceText = () => {
    if (!guidanceResponse) return;
    haptic('light');
    navigator.clipboard.writeText(guidanceResponse);
    setCopiedGuidance(true);
    setTimeout(() => setCopiedGuidance(false), 2000);
  };

  return (
    <div className="space-y-10 font-['Tajawal'] text-right select-text" dir="rtl">
      
      {/* 1. Main Header & Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden bg-gradient-to-br from-[#0D2723] via-[#10332B] to-[#091A16] border border-[#CBA135]/40 rounded-3xl p-6 sm:p-10 shadow-2xl"
      >
        {/* Background Islamic Pattern Accent */}
        <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-[#CBA135]/5 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-64 h-64 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#18362B] border border-[#CBA135]/30 text-[#E6C27A] text-xs sm:text-sm font-bold">
              <Sparkles className="w-4 h-4 text-[#CBA135] animate-pulse" />
              <span>مدرسة الحكمة والتزكية القرآنية</span>
            </div>
            
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#FCF7E8] font-['Amiri'] tracking-wide">
              العبر والتعاليم والدروس والوصايا
            </h1>
            
            <p className="text-[#A2ADA7] text-sm sm:text-base max-w-2xl leading-relaxed">
              منهاج إيماني عملي مستنبط من سيرة وحكمة <span className="text-[#E6C27A] font-bold">{currentItem.name}</span> لتزكية النفس وبناء السلوك وتوجيه الحياة المعاصرة.
            </p>
          </div>

          {/* Quick Metrics & Actions */}
          <div className="flex flex-wrap md:flex-col items-center sm:items-end gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 bg-[#091A16]/80 px-4 py-2.5 rounded-2xl border border-[#CBA135]/20">
              <BookOpen className="w-5 h-5 text-[#CBA135]" />
              <span className="text-sm font-bold text-[#FCF7E8]">
                {rawLessons.length} عبر ومناهج تربوية
              </span>
            </div>

            <div className="flex items-center gap-2">
              {speakText && (
                <button
                  onClick={() => {
                    haptic('light');
                    const fullLessonAudioText = `عبر وتعاليم سيرة ${currentItem.name}. ` + rawLessons.join('. ');
                    speakText(fullLessonAudioText);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#18362B] hover:bg-[#CBA135] text-[#E6C27A] hover:text-[#091A16] border border-[#CBA135]/30 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                  title="استمع للدروس صوتياً"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{isSpeaking ? 'جارٍ الاستماع...' : 'استمع للدروس'}</span>
                </button>
              )}

              <button
                onClick={copyAllLessons}
                className="px-3.5 py-2 rounded-xl bg-[#18362B] hover:bg-[#CBA135] text-[#E6C27A] hover:text-[#091A16] border border-[#CBA135]/30 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                title="نسخ جميع الدروس"
              >
                {copiedAll ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedAll ? 'تم النسخ!' : 'نسخ الكل'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Central Core Wisdom Highlight Box */}
        <div className="mt-8 pt-6 border-t border-[#CBA135]/20 bg-[#091A16]/60 rounded-2xl p-4 sm:p-6 border border-[#CBA135]/15 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="p-3 rounded-2xl bg-[#18362B] text-[#CBA135] border border-[#CBA135]/30 shrink-0">
            <Quote className="w-6 h-6 rotate-180" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-[#CBA135] uppercase tracking-wider">
              الخلاصة الكبرى والرسالة المركزية للقصة
            </h4>
            <p className="text-[#FCF7E8] text-sm sm:text-base font-['Amiri'] font-semibold leading-relaxed">
              {currentItem.description || 'كل محنة في طريق الحق تحمل في طياتها منحة إلهية، والعاقبة للمتقين بالصبر واليقين.'}
            </p>
          </div>
        </div>
      </motion.div>

      {/* 2. Interactive Category Filter & View Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0D2723] p-4 rounded-2xl border border-[#CBA135]/20 shadow-md">
        
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#A2ADA7] flex items-center gap-1.5 ml-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#CBA135]" />
            <span>تصنيف الدروس:</span>
          </span>

          {[
            { id: 'all', label: 'جميع الدروس', icon: Layers },
            { id: 'creed', label: 'عقيدة ويقين', icon: Flame },
            { id: 'morals', label: 'تزكية وأخلاق', icon: Heart },
            { id: 'leadership', label: 'منهج وقيادة', icon: Compass },
            { id: 'social', label: 'أسرة ومجتمع', icon: Scale }
          ].map((cat) => {
            const IconComponent = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  haptic('light');
                  setSelectedCategory(cat.id as LessonCategory);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#CBA135] text-[#091A16] shadow-md scale-105'
                    : 'bg-[#18362B] text-[#A2ADA7] hover:text-[#FCF7E8] hover:bg-[#1f4537] border border-[#CBA135]/20'
                }`}
              >
                <IconComponent className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={() => {
              haptic('light');
              setViewMode(viewMode === 'detailed' ? 'compact' : 'detailed');
            }}
            className="px-3 py-1.5 text-xs font-bold bg-[#18362B] text-[#E6C27A] hover:bg-[#CBA135] hover:text-[#091A16] rounded-xl border border-[#CBA135]/30 transition-all flex items-center gap-1.5"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>{viewMode === 'detailed' ? 'عرض مدمج' : 'عرض تفصيلي'}</span>
          </button>
        </div>
      </div>

      {/* 3. Predefined & Enhanced Lessons Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-[#E6C27A] font-['Amiri'] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#CBA135]" />
            <span>محاور الحكمة والدروس المستفادة ({filteredLessons.length})</span>
          </h3>

          {bookmarkedLessons.length > 0 && (
            <span className="text-xs text-[#CBA135] font-semibold bg-[#18362B] px-3 py-1 rounded-full border border-[#CBA135]/30 flex items-center gap-1">
              <Bookmark className="w-3 h-3 fill-current" />
              <span>{bookmarkedLessons.length} دروس مميزة</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredLessons.map((itemLesson, idx) => {
              const isBookmarked = bookmarkedLessons.includes(itemLesson.id);
              const isCopied = copiedId === itemLesson.id;

              return (
                <motion.div
                  key={`lesson-card-${itemLesson.id}-${idx}`}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.25, delay: idx * 0.05 }}
                  className={`bg-[#0D2723] border ${
                    isBookmarked ? 'border-[#CBA135] shadow-[#CBA135]/10' : 'border-[#CBA135]/30'
                  } rounded-3xl p-6 sm:p-7 shadow-xl hover:border-[#CBA135]/70 transition-all flex flex-col justify-between group relative overflow-hidden`}
                >
                  {/* Subtle top indicator bar */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#CBA135]/40 to-transparent" />

                  <div>
                    {/* Card Header: Number + Category Badge + Actions */}
                    <div className="flex items-center justify-between mb-4 border-b border-[#CBA135]/15 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl sm:text-3xl font-extrabold text-[#CBA135] font-['Amiri']">
                          {String(itemLesson.originalIndex + 1).padStart(2, '0')}
                        </span>
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${itemLesson.categoryBadgeColor}`}>
                          {itemLesson.categoryLabel}
                        </span>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => toggleBookmark(itemLesson.id)}
                          className={`p-2 rounded-xl transition-all ${
                            isBookmarked
                              ? 'bg-[#CBA135] text-[#091A16]'
                              : 'bg-[#18362B] text-[#A2ADA7] hover:text-[#CBA135]'
                          }`}
                          title={isBookmarked ? 'إلغاء التمييز' : 'حفظ في المفضلة'}
                        >
                          <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                        </button>

                        <button
                          onClick={() => copyLesson(itemLesson.id, itemLesson.text)}
                          className="p-2 rounded-xl bg-[#18362B] text-[#A2ADA7] hover:text-[#CBA135] transition-all"
                          title="نسخ العبرة"
                        >
                          {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Main Lesson Content */}
                    <p className="text-[#FCF7E8] font-bold text-base sm:text-lg mb-5 leading-relaxed text-justify">
                      {itemLesson.text}
                    </p>

                    {/* Expanded Detail Modules */}
                    {viewMode === 'detailed' && (
                      <div className="space-y-3 mt-4 pt-4 border-t border-[#CBA135]/10">
                        {/* 1. Actionable Application */}
                        <div className="bg-[#091A16]/70 rounded-2xl p-3.5 border border-[#CBA135]/15 space-y-1">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#E6C27A]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>كيف تطبق هذا الدرس اليوم؟</span>
                          </div>
                          <p className="text-xs sm:text-sm text-[#E1E8E5] leading-relaxed text-justify">
                            {itemLesson.actionableStep}
                          </p>
                        </div>

                        {/* 2. Spiritual Soul Impact */}
                        <div className="bg-[#18362B]/40 rounded-2xl p-3.5 border border-[#CBA135]/15 space-y-1">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                            <Heart className="w-3.5 h-3.5 text-[#CBA135]" />
                            <span>الأثر القلبي والنفسي:</span>
                          </div>
                          <p className="text-xs sm:text-sm text-[#A2ADA7] leading-relaxed text-justify">
                            {itemLesson.spiritualImpact}
                          </p>
                        </div>

                        {/* 3. Self-Reflection Prompt */}
                        <div className="bg-[#091A16]/40 rounded-2xl p-3.5 border border-[#CBA135]/10 space-y-1">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#CBA135]">
                            <Lightbulb className="w-3.5 h-3.5 text-[#CBA135]" />
                            <span>سؤال للتأمل والمحاسبة:</span>
                          </div>
                          <p className="text-xs text-[#A2ADA7] italic">
                            "{itemLesson.reflectionQuestion}"
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer Tag */}
                  <div className="mt-5 pt-3 border-t border-[#CBA135]/20 text-[11px] font-semibold flex items-center justify-between text-[#A2ADA7]">
                    <span className="flex items-center gap-1 text-[#E6C27A]">
                      <Star className="w-3 h-3 text-[#CBA135] fill-current" />
                      منهج حياة وتزكية سلوكية
                    </span>
                    <span>سيرة {currentItem.name}</span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* 4. Interactive Soul Reflection Journal (دفتر التدبر وتدوين الخواطر الشخصية) */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="bg-[#0D2723] border border-[#CBA135]/30 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xl relative overflow-hidden"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#CBA135]/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#18362B] text-[#CBA135] border border-[#CBA135]/30">
              <PenTool className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#E6C27A] font-['Amiri']">
                دفتر التدبر والعهد الإيماني الشخصي
              </h3>
              <p className="text-xs sm:text-sm text-[#A2ADA7]">
                دوّن أثر هذه القصة في قلبك وقرارك السلوكي الذي تنوي الالتزام به (يُحفظ تلقائياً في جهازك).
              </p>
            </div>
          </div>

          {userNote.trim() && (
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                onClick={handleClearNote}
                className="px-3 py-1.5 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/40 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>مسح</span>
              </button>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <textarea
            value={userNote}
            onChange={(e) => setUserNote(e.target.value)}
            placeholder={`مثال: استشعرت من قصة ${currentItem.name} عظمة الصبر عند الابتلاء، وأعاهد الله أن أكظم غيظي وأعفو عن من ظلمني وأكثر من التسبيح والاستغفار...`}
            rows={4}
            className="w-full px-4 py-3.5 text-sm bg-[#091A16] border border-[#CBA135]/30 text-[#FCF7E8] placeholder-[#A2ADA7]/60 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#CBA135] transition-all resize-y leading-relaxed font-['Tajawal']"
          />

          <div className="flex items-center justify-between">
            <span className="text-xs text-[#A2ADA7] flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-[#CBA135]" />
              يتم حفظ خواطرك في جهازك للرجوع إليها في أي وقت.
            </span>

            <button
              onClick={handleSaveNote}
              disabled={!userNote.trim()}
              className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
                isNoteSaved
                  ? 'bg-emerald-600 text-white'
                  : userNote.trim()
                  ? 'bg-[#CBA135] hover:bg-[#E6C27A] text-[#091A16]'
                  : 'bg-[#18362B] text-[#A2ADA7] cursor-not-allowed border border-[#CBA135]/20'
              }`}
            >
              {isNoteSaved ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>تم الحفظ بنجاح!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>حفظ الخاطرة</span>
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>

      {/* 5. AI Moral & Spiritual Companion (المُوجّه والرفيق الروحي التفاعلي) */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="bg-gradient-to-br from-[#0D2723] via-[#0F2F29] to-[#091A16] border border-[#CBA135]/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#CBA135]/20 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#18362B] text-[#E6C27A] border border-[#CBA135]/30 text-xs font-bold mb-1">
              <Compass className="w-3.5 h-3.5 text-[#CBA135]" />
              <span>الاسترشاد النبوي المعاصر</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#E6C27A] font-['Amiri']">
              المُوجّه والرفيق الروحي التفاعلي
            </h3>
            <p className="text-[#A2ADA7] text-xs sm:text-sm">
              كيف تطبق أخلاق وقيم ومواقف <span className="text-[#FCF7E8] font-semibold">{currentItem.name}</span> لمواجهة ظروف حياتك وتحدياتك اليومية؟
            </p>
          </div>
        </div>

        {/* Suggested Prompt Buttons */}
        <div className="space-y-2.5">
          <span className="text-xs font-bold text-[#E6C27A] block">
            نماذج تساؤلات تدبرية للاسترشاد:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {promptSuggestions.map((questionText, qIdx) => (
              <button
                key={`guidance-prompt-${qIdx}`}
                onClick={() => {
                  haptic('light');
                  setGuidanceQuery(questionText);
                  handleFetchGuidance(questionText);
                }}
                className="p-3 text-xs bg-[#18362B] hover:bg-[#CBA135] hover:text-[#091A16] border border-[#CBA135]/30 text-[#E6C27A] rounded-2xl font-medium transition-all text-right flex items-start gap-2 shadow-sm group"
              >
                <MessageSquareQuote className="w-4 h-4 text-[#CBA135] group-hover:text-[#091A16] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{questionText}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Question Input */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={guidanceQuery}
            onChange={(e) => setGuidanceQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && guidanceQuery.trim() && !isGuidanceLoading) {
                handleFetchGuidance();
              }
            }}
            placeholder={`اكتب موقفاً أو سؤالاً حياتياً لربطه بهدي ${currentItem.name}...`}
            className="flex-1 px-4 py-3.5 text-sm bg-[#091A16] border border-[#CBA135]/30 text-[#FCF7E8] placeholder-[#A2ADA7]/60 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#CBA135] transition-all"
          />

          <button
            onClick={() => handleFetchGuidance()}
            disabled={isGuidanceLoading || !guidanceQuery.trim()}
            className={`px-6 py-3.5 rounded-2xl font-bold transition-all shadow-md flex items-center justify-center gap-2 shrink-0 font-['Tajawal'] ${
              isGuidanceLoading || !guidanceQuery.trim()
                ? 'bg-[#18362B] text-[#A2ADA7] cursor-not-allowed border border-[#CBA135]/20'
                : 'bg-[#CBA135] text-[#091A16] hover:bg-[#E6C27A] hover:scale-105 active:scale-95 shadow-[#CBA135]/20'
            }`}
          >
            {isGuidanceLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            <span>اطلب التوجيه</span>
          </button>
        </div>

        {/* Loading Spinner */}
        {isGuidanceLoading && (
          <div className="py-12 text-center space-y-3 bg-[#091A16] rounded-2xl border border-[#CBA135]/30">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="inline-block"
            >
              <Compass className="w-8 h-8 text-[#CBA135]" />
            </motion.div>
            <p className="text-[#A2ADA7] font-medium animate-pulse text-sm">
              جاري صياغة التوجيه الروحي والموعظة الإيمانية من سيرة {currentItem.name}...
            </p>
          </div>
        )}

        {/* AI Guidance Response Output */}
        {guidanceResponse && !isGuidanceLoading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#091A16] border border-[#CBA135]/40 rounded-2xl p-6 sm:p-8 shadow-lg space-y-5 relative"
          >
            <div className="flex items-center justify-between border-b border-[#CBA135]/20 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#CBA135]" />
                <span className="text-sm font-bold text-[#E6C27A]">
                  توجيه روحي وسلوكي مخصص
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={copyGuidanceText}
                  className="px-3 py-1.5 rounded-xl bg-[#18362B] text-[#E6C27A] hover:bg-[#CBA135] hover:text-[#091A16] border border-[#CBA135]/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
                  title="نسخ التوجيه"
                >
                  {copiedGuidance ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedGuidance ? 'تم النسخ!' : 'نسخ التوجيه'}</span>
                </button>
              </div>
            </div>

            <div className="prose prose-invert max-w-none text-right">
              <div className="markdown-body text-[#FCF7E8] leading-relaxed text-sm sm:text-base text-justify">
                <Markdown>{guidanceResponse}</Markdown>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>

    </div>
  );
};
export default StoryLessonsAndWisdomView;
