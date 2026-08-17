import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Heart,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Share2,
  Search,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Palette,
  Play,
  Pause,
  Sliders,
  Award,
  ChevronDown,
  Info,
  Layers,
  Star,
  CheckCircle2,
  Radio,
  X
} from 'lucide-react';
import { cn } from '../lib/utils';
import {
  AUTHENTIC_DUAAS_LIST,
  DUAA_CATEGORIES,
  DUAA_RECITERS,
  AuthenticDuaa,
  DuaaReciter,
  getBookmarkedDuaas,
  toggleBookmarkDuaa,
  getPreferredDuaaReciter,
  setPreferredDuaaReciter
} from '../data/authentic_duaas_data';

interface AuthenticDuaasViewProps {
  onClose?: () => void;
  onOpenCardCreator?: (duaaText: string, duaaSource: string) => void;
  onOpenFaithJourney?: () => void;
  readAloudMaster?: (text: string, id: string) => Promise<void>;
  playingIdMaster?: string | null;
}

export const AuthenticDuaasView: React.FC<AuthenticDuaasViewProps> = ({
  onClose,
  onOpenCardCreator,
  onOpenFaithJourney,
  readAloudMaster,
  playingIdMaster
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<'all' | 'quran' | 'sunnah'>('all');
  
  // Bookmarks state
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => getBookmarkedDuaas());
  
  // Reciter state
  const [reciterId, setReciterId] = useState<string>(() => getPreferredDuaaReciter());
  const [showReciterModal, setShowReciterModal] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(0.9);
  
  // Audio state (internal fallback or master integration)
  const [activePlayingId, setActivePlayingId] = useState<string | null>(null);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  
  // Repetition counters map
  const [repetitionCounts, setRepetitionCounts] = useState<Record<string, number>>({});
  const [completedDuaas, setCompletedDuaas] = useState<Record<string, boolean>>({});

  // Toast / Copy notification
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const activeReciter = useMemo(() => {
    return DUAA_RECITERS.find(r => r.id === reciterId) || DUAA_RECITERS[0];
  }, [reciterId]);

  // Haptic feedback helper
  const triggerHaptic = (type: 'light' | 'medium' | 'success' = 'light') => {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      if (type === 'light') navigator.vibrate(12);
      else if (type === 'medium') navigator.vibrate(25);
      else if (type === 'success') navigator.vibrate([15, 30, 20]);
    }
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg(null);
    }, 2800);
  };

  const handleSelectReciter = (newReciterId: string) => {
    triggerHaptic('medium');
    setReciterId(newReciterId);
    setPreferredDuaaReciter(newReciterId);
    setShowReciterModal(false);
    showToast(`تم اختيار ${DUAA_RECITERS.find(r => r.id === newReciterId)?.name}`);
    if (activePlayingId) {
      stopAudio();
    }
  };

  const handleToggleBookmark = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    triggerHaptic('medium');
    const updated = toggleBookmarkDuaa(id);
    setBookmarkedIds(updated);
    if (updated.includes(id)) {
      showToast('✨ تم حفظ الدعاء في المفضلة');
    } else {
      showToast('تمت إزالة الدعاء من المفضلة');
    }
  };

  const handleRepetitionTap = (duaa: AuthenticDuaa, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const current = repetitionCounts[duaa.id] || 0;
    const target = duaa.recommendedCount;
    
    if (current + 1 >= target) {
      triggerHaptic('success');
      setRepetitionCounts(prev => ({ ...prev, [duaa.id]: target }));
      setCompletedDuaas(prev => ({ ...prev, [duaa.id]: true }));
      showToast(`تقبل الله! أكملت تكرار «${duaa.title}» 🤲`);
    } else {
      triggerHaptic('light');
      setRepetitionCounts(prev => ({ ...prev, [duaa.id]: current + 1 }));
    }
  };

  const handleResetRepetition = (duaaId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    triggerHaptic('light');
    setRepetitionCounts(prev => ({ ...prev, [duaaId]: 0 }));
    setCompletedDuaas(prev => ({ ...prev, [duaaId]: false }));
  };

  // Play audio using recitation online AI audio narrator
  const playDuaaAudio = (duaa: AuthenticDuaa) => {
    triggerHaptic('medium');
    
    if (activePlayingId === duaa.id || playingIdMaster === `duaa-recitation-${duaa.id}`) {
      stopAudio();
      return;
    }

    stopAudio();
    setActivePlayingId(duaa.id);
    setIsAudioLoading(true);

    if (readAloudMaster) {
      const speechText = `${duaa.title}. ${duaa.text}. ${duaa.source}`;
      readAloudMaster(speechText, `duaa-recitation-${duaa.id}`).finally(() => {
        setIsAudioLoading(false);
      });
      return;
    }

    setIsAudioLoading(false);
  };

  const stopAudio = () => {
    setActivePlayingId(null);
    setIsAudioLoading(false);
  };

  const handleCopyDuaa = (duaa: AuthenticDuaa, e?: React.MouseEvent) => {
    e?.stopPropagation();
    triggerHaptic('light');
    const formatted = `«${duaa.text}»\n\n📌 ${duaa.title}\n📖 المرجع: ${duaa.source}\n✨ سدرة المنتهى - تطبيق قصص القرآن والأنبياء`;
    navigator.clipboard.writeText(formatted);
    setCopiedId(duaa.id);
    showToast('تم نسخ نص الدعاء والمرجع إلى الحافظة 📋');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleShareDuaa = async (duaa: AuthenticDuaa, e?: React.MouseEvent) => {
    e?.stopPropagation();
    triggerHaptic('light');
    const shareData = {
      title: duaa.title,
      text: `«${duaa.text}»\n\n📌 ${duaa.title}\n📖 ${duaa.source}`,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // user cancelled or share failed
      }
    } else {
      handleCopyDuaa(duaa);
    }
  };

  // Filtered Duaas
  const filteredDuaas = useMemo(() => {
    return AUTHENTIC_DUAAS_LIST.filter(duaa => {
      // Category filter
      if (selectedCategory === 'favorites') {
        if (!bookmarkedIds.includes(duaa.id)) return false;
      } else if (selectedCategory === 'quran') {
        if (duaa.type !== 'quran') return false;
      } else if (selectedCategory === 'sunnah') {
        if (duaa.type !== 'sunnah') return false;
      } else if (selectedCategory !== 'all') {
        if (duaa.categorySlug !== selectedCategory) return false;
      }

      // Type subfilter
      if (selectedTypeFilter !== 'all' && duaa.type !== selectedTypeFilter) {
        return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const matchTitle = duaa.title.toLowerCase().includes(query);
        const matchText = duaa.text.toLowerCase().includes(query);
        const matchSource = duaa.source.toLowerCase().includes(query);
        const matchVirtue = duaa.virtue.toLowerCase().includes(query);
        return matchTitle || matchText || matchSource || matchVirtue;
      }

      return true;
    });
  }, [selectedCategory, selectedTypeFilter, searchQuery, bookmarkedIds]);

  // Dynamic category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: AUTHENTIC_DUAAS_LIST.length,
      favorites: bookmarkedIds.length,
      quran: AUTHENTIC_DUAAS_LIST.filter(d => d.type === 'quran').length,
      sunnah: AUTHENTIC_DUAAS_LIST.filter(d => d.type === 'sunnah').length,
      distress: AUTHENTIC_DUAAS_LIST.filter(d => d.categorySlug === 'distress').length,
      guidance: AUTHENTIC_DUAAS_LIST.filter(d => d.categorySlug === 'guidance').length,
      provision: AUTHENTIC_DUAAS_LIST.filter(d => d.categorySlug === 'provision').length,
      healing: AUTHENTIC_DUAAS_LIST.filter(d => d.categorySlug === 'healing').length,
      family: AUTHENTIC_DUAAS_LIST.filter(d => d.categorySlug === 'family').length,
      peace: AUTHENTIC_DUAAS_LIST.filter(d => d.categorySlug === 'peace').length
    };
    return counts;
  }, [bookmarkedIds]);

  return (
    <div className="w-full flex-1 flex flex-col items-center bg-[#071311] min-h-screen text-[#E6C27A] font-['Tajawal'] pb-28 select-none relative overflow-x-hidden">
      {/* Background Decorative Pattern */}
      <div
        className="fixed inset-0 pointer-events-none opacity-20 z-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l30 30-30 30L0 30z' fill='%23d4af37' fill-opacity='0.15' stroke='%23d4af37' stroke-opacity='0.25' stroke-width='1'/%3E%3C/svg%3E")`,
          backgroundSize: '120px 120px',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute top-0 left-0 w-80 h-80 bg-[#0D2723] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/4 right-0 w-72 h-72 bg-[#18362B] rounded-full blur-[100px] pointer-events-none" />

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-6 z-[130] bg-[#091A16] border-2 border-[#CBA135] text-[#FCF7E8] px-5 py-2.5 rounded-full shadow-[0_8px_30px_rgba(203,161,53,0.4)] text-xs sm:text-sm font-bold flex items-center gap-2 backdrop-blur-md"
          >
            <Sparkles className="w-4 h-4 text-[#CBA135]" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header */}
      <header className="relative w-full max-w-4xl px-4 pt-6 pb-4 flex items-center justify-between z-10 border-b border-[#CBA135]/20">
        <div className="flex items-center gap-2">
          {onClose && (
            <button
              onClick={onClose}
              className="p-2.5 rounded-2xl bg-[#0D2723] border border-[#CBA135]/40 text-[#E6C27A] hover:bg-[#18362B] hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-md"
              title="العودة للرئيسية"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          )}

          {/* Reciter Selector Trigger Button */}
          <button
            onClick={() => {
              triggerHaptic('light');
              setShowReciterModal(true);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#0D2723] border border-[#CBA135]/60 hover:border-[#CBA135] text-[#E6C27A] hover:bg-[#18362B] transition-all shadow-md cursor-pointer group"
          >
            <span className="text-base">{activeReciter.avatarIcon}</span>
            <div className="text-right flex flex-col">
              <span className="text-[10px] text-[#A2ADA7] leading-none">القارئ المفضل:</span>
              <span className="text-xs font-bold text-[#FCF7E8] group-hover:text-[#E6C27A] truncate max-w-[120px] sm:max-w-[160px]">
                {activeReciter.name}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#CBA135]" />
          </button>
        </div>

        <div className="flex flex-col items-end text-right">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🤲</span>
            <h1 className="text-xl sm:text-2xl font-bold text-[#E6C27A] font-['Amiri'] tracking-wide">
              أدعية مأثورة
            </h1>
          </div>
          <p className="text-[11px] text-[#A2ADA7] font-medium">
            مختارات مستجابة من الكتاب والسنة مع السماع المرتل
          </p>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-4xl px-4 flex flex-col items-center z-10 relative space-y-5 pt-4">
        
        {/* Reciter Banner & Quick Audio Controls */}
        <div className="w-full bg-gradient-to-r from-[#0D2723] via-[#18362B] to-[#0D2723] border border-[#CBA135]/50 rounded-3xl p-4 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-right w-full sm:w-auto">
            <div className="w-12 h-12 rounded-2xl bg-[#091A16] border border-[#CBA135] flex items-center justify-center text-2xl shadow-inner shrink-0">
              {activeReciter.avatarIcon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-[#FCF7E8]">
                  {activeReciter.name}
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#CBA135]/20 text-[#CBA135] border border-[#CBA135]/30">
                  {activeReciter.badge}
                </span>
              </div>
              <p className="text-[11px] text-[#A2ADA7] line-clamp-1">
                {activeReciter.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => setShowReciterModal(true)}
              className="px-3.5 py-1.5 bg-[#091A16] hover:bg-[#18362B] border border-[#CBA135]/60 text-xs font-bold text-[#E6C27A] rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5 text-[#CBA135]" />
              <span>تغيير القارئ</span>
            </button>

            {activePlayingId && (
              <button
                onClick={stopAudio}
                className="px-3.5 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/50 text-xs font-bold text-rose-300 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer animate-pulse"
              >
                <VolumeX className="w-3.5 h-3.5" />
                <span>إيقاف الصوت</span>
              </button>
            )}
          </div>
        </div>

        {/* Search Bar & Type Quick Toggles */}
        <div className="w-full flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في نصوص الأدعية، الفضائل، أو الآيات والأحاديث..."
              className="w-full bg-[#0D2723] border border-[#CBA135]/40 focus:border-[#CBA135] rounded-2xl py-3 pr-11 pl-10 text-right text-xs sm:text-sm text-[#FCF7E8] placeholder-[#A2ADA7]/60 outline-none transition-all shadow-inner font-medium"
            />
            <Search className="w-4 h-4 text-[#CBA135] absolute right-4 top-1/2 -translate-y-1/2" />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-1 text-[#A2ADA7] hover:text-[#FCF7E8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Source Type Filter (الكل / القرآن الكريم / السنة النبوية) */}
          <div className="flex items-center gap-1.5 bg-[#0D2723] p-1 rounded-2xl border border-[#CBA135]/30 w-full sm:w-auto justify-center">
            {[
              { id: 'all', label: 'الكل' },
              { id: 'quran', label: '📖 القرآن' },
              { id: 'sunnah', label: '🕌 السنة' }
            ].map((tab) => (
              <button
                key={`type-filter-${tab.id}`}
                onClick={() => {
                  triggerHaptic('light');
                  setSelectedTypeFilter(tab.id as any);
                }}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer",
                  selectedTypeFilter === tab.id
                    ? "bg-gradient-to-r from-[#CBA135] to-[#E6C27A] text-[#091A16] shadow-md"
                    : "text-[#A2ADA7] hover:text-[#FCF7E8]"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Categories Scrollable Pills */}
        <div className="w-full overflow-x-auto no-scrollbar py-1">
          <div className="flex items-center gap-2 min-w-max pb-1">
            {DUAA_CATEGORIES.map((cat, idx) => {
              const isSelected = selectedCategory === cat.id;
              const count = categoryCounts[cat.id] ?? 0;
              return (
                <button
                  key={`cat-pill-${cat.id}-${idx}`}
                  onClick={() => {
                    triggerHaptic('light');
                    setSelectedCategory(cat.id);
                  }}
                  className={cn(
                    "px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-2 cursor-pointer shadow-sm",
                    isSelected
                      ? "bg-[#CBA135] text-[#091A16] border-[#CBA135] shadow-[0_0_12px_rgba(203,161,53,0.3)] scale-[1.02]"
                      : "bg-[#0D2723] text-[#E6C27A] border-[#CBA135]/30 hover:border-[#CBA135]/70 hover:bg-[#18362B]"
                  )}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded-full text-[10px]",
                      isSelected ? "bg-[#091A16] text-[#E6C27A]" : "bg-[#091A16] text-[#A2ADA7]"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Counter & Stats Bar */}
        <div className="w-full flex items-center justify-between text-xs text-[#A2ADA7] px-1">
          <div className="flex items-center gap-2">
            <span>عرض {filteredDuaas.length} من أصل {AUTHENTIC_DUAAS_LIST.length} دعاء</span>
            {selectedCategory === 'favorites' && (
              <span className="text-[#CBA135] font-bold">★ قائمة الأدعية المفضلة</span>
            )}
          </div>

          {bookmarkedIds.length > 0 && selectedCategory !== 'favorites' && (
            <button
              onClick={() => {
                triggerHaptic('light');
                setSelectedCategory('favorites');
              }}
              className="text-[#CBA135] hover:underline flex items-center gap-1 cursor-pointer font-bold"
            >
              <span>المحفوظات ({bookmarkedIds.length})</span>
              <Star className="w-3.5 h-3.5 fill-current" />
            </button>
          )}
        </div>

        {/* Duaas Cards Grid */}
        <div className="w-full space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredDuaas.length > 0 ? (
              filteredDuaas.map((duaa, dIdx) => {
                const isBookmarked = bookmarkedIds.includes(duaa.id);
                const isPlaying = activePlayingId === duaa.id;
                const repCount = repetitionCounts[duaa.id] || 0;
                const isCompleted = completedDuaas[duaa.id] || false;

                return (
                  <motion.div
                    key={`duaa-card-${duaa.id}-${dIdx}`}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      "w-full bg-[#0D2723] border rounded-3xl p-5 sm:p-6 shadow-xl transition-all relative overflow-hidden text-right flex flex-col gap-4",
                      isPlaying
                        ? "border-[#CBA135] ring-2 ring-[#CBA135]/40 bg-gradient-to-b from-[#18362B] to-[#0D2723]"
                        : "border-[#CBA135]/40 hover:border-[#CBA135]"
                    )}
                  >
                    {/* Background Subtle Accent */}
                    <div className="absolute -top-10 -left-10 w-40 h-40 bg-[#CBA135]/5 rounded-full blur-2xl pointer-events-none" />

                    {/* Card Header (Category, Source badge, Bookmark & Actions) */}
                    <div className="flex items-center justify-between gap-2 border-b border-[#CBA135]/20 pb-3">
                      <div className="flex items-center gap-2">
                        {/* Bookmark Button */}
                        <button
                          onClick={(e) => handleToggleBookmark(duaa.id, e)}
                          className={cn(
                            "p-2 rounded-xl border transition-all cursor-pointer",
                            isBookmarked
                              ? "bg-[#CBA135] text-[#091A16] border-[#CBA135] shadow-[0_0_10px_rgba(203,161,53,0.4)]"
                              : "bg-[#091A16] text-[#A2ADA7] border-[#CBA135]/30 hover:text-[#E6C27A] hover:border-[#CBA135]/60"
                          )}
                          title={isBookmarked ? "إزالة من المفضلة" : "حفظ في المفضلة"}
                        >
                          <Star className={cn("w-4 h-4", isBookmarked && "fill-current")} />
                        </button>

                        {/* Copy button */}
                        <button
                          onClick={(e) => handleCopyDuaa(duaa, e)}
                          className="p-2 rounded-xl bg-[#091A16] border border-[#CBA135]/30 text-[#A2ADA7] hover:text-[#FCF7E8] hover:border-[#CBA135] transition-all cursor-pointer"
                          title="نسخ نص الدعاء"
                        >
                          {copiedId === duaa.id ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>

                        {/* Share button */}
                        <button
                          onClick={(e) => handleShareDuaa(duaa, e)}
                          className="p-2 rounded-xl bg-[#091A16] border border-[#CBA135]/30 text-[#A2ADA7] hover:text-[#FCF7E8] hover:border-[#CBA135] transition-all cursor-pointer"
                          title="مشاركة الدعاء"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>

                        {/* Card Creator Button */}
                        {onOpenCardCreator && (
                          <button
                            onClick={() => onOpenCardCreator(duaa.text, `${duaa.title} - ${duaa.source}`)}
                            className="p-2 rounded-xl bg-[#091A16] border border-[#CBA135]/30 text-[#A2ADA7] hover:text-[#CBA135] hover:border-[#CBA135] transition-all cursor-pointer"
                            title="تصميم بطاقة دعاء إيمانية"
                          >
                            <Palette className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {/* Duaa Title & Badge */}
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                            duaa.type === 'quran'
                              ? "bg-emerald-950/60 text-emerald-300 border-emerald-500/40"
                              : "bg-amber-950/60 text-amber-300 border-amber-500/40"
                          )}
                        >
                          {duaa.type === 'quran' ? '📖 من القرآن' : '🕌 من السنة'}
                        </span>
                        <span className="text-xs font-bold text-[#E6C27A] font-['Tajawal'] line-clamp-1">
                          {duaa.title}
                        </span>
                      </div>
                    </div>

                    {/* Main Arabic Duaa Calligraphy Text */}
                    <div className="py-2 px-1 text-center sm:text-right">
                      <p className="text-xl sm:text-2xl font-bold font-['Amiri'] text-[#FCF7E8] leading-loose tracking-wide select-text">
                        «{duaa.text}»
                      </p>
                    </div>

                    {/* Source & Narrator / Prophet Info */}
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-[#091A16]/80 p-3 rounded-2xl border border-[#CBA135]/20 text-xs">
                      <div className="flex items-center gap-1.5 text-[#CBA135]">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span className="font-bold font-['Tajawal']">{duaa.source}</span>
                      </div>
                      {duaa.prophetOrNarrator && (
                        <div className="text-[11px] text-[#A2ADA7] font-medium">
                          سياق: <span className="text-[#E6C27A]">{duaa.prophetOrNarrator}</span>
                        </div>
                      )}
                    </div>

                    {/* Virtue & Wisdom Box */}
                    {duaa.virtue && (
                      <div className="bg-[#18362B]/50 border-r-2 border-[#CBA135] p-3 rounded-xl text-xs text-[#E6C27A] leading-relaxed">
                        <span className="font-bold text-[#FCF7E8] block mb-0.5">🌟 فضيلة وسر الدعاء:</span>
                        <p className="text-[#A2ADA7] text-[11.5px]">{duaa.virtue}</p>
                      </div>
                    )}

                    {/* Bottom Action Strip: Audio Reciter Play & Repetition Counter */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-[#CBA135]/20">
                      
                      {/* Audio Recitation Button with Active Reciter Profile */}
                      <button
                        onClick={() => playDuaaAudio(duaa)}
                        className={cn(
                          "w-full sm:w-auto px-5 py-2.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-md",
                          isPlaying
                            ? "bg-rose-500 text-white shadow-[0_0_15px_rgba(244,63,94,0.5)]"
                            : "bg-gradient-to-r from-[#CBA135] to-[#E6C27A] hover:from-[#e0b43d] hover:to-[#f5d58f] text-[#091A16]"
                        )}
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="w-4 h-4 fill-current" />
                            <span>إيقاف تلاوة {activeReciter.name.split(' ')[1] || 'القارئ'}</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 fill-current" />
                            <span>استماع بصوت {activeReciter.name.split(' ')[1] || 'القارئ'} 🎙️</span>
                          </>
                        )}
                      </button>

                      {/* Repetition Counter (الورد / عدد التكرار المستحب) */}
                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        <span className="text-[11px] text-[#A2ADA7]">الورد المستحب:</span>
                        
                        <button
                          onClick={(e) => handleRepetitionTap(duaa, e)}
                          className={cn(
                            "px-4 py-2 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer",
                            isCompleted
                              ? "bg-emerald-600 text-white border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.4)]"
                              : "bg-[#091A16] text-[#E6C27A] border-[#CBA135]/40 hover:border-[#CBA135]"
                          )}
                          title="اضغط لاحتساب تكرار الدعاء"
                        >
                          {isCompleted ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                              <span>اكتمل الورد ({duaa.recommendedCount} مرات) ✨</span>
                            </>
                          ) : (
                            <>
                              <RotateCcw className="w-3.5 h-3.5 text-[#CBA135]" />
                              <span>
                                {repCount} / {duaa.recommendedCount} تكرار
                              </span>
                            </>
                          )}
                        </button>

                        {repCount > 0 && !isCompleted && (
                          <button
                            onClick={(e) => handleResetRepetition(duaa.id, e)}
                            className="p-2 text-[#A2ADA7] hover:text-rose-400 rounded-xl transition-all"
                            title="إعادة تعيين العداد"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              /* Empty State */
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full bg-[#0D2723] border border-[#CBA135]/30 rounded-3xl p-8 sm:p-12 text-center space-y-4 shadow-xl"
              >
                <div className="w-16 h-16 rounded-full bg-[#091A16] border border-[#CBA135]/40 flex items-center justify-center text-3xl mx-auto text-[#CBA135]">
                  {selectedCategory === 'favorites' ? '⭐' : '🔍'}
                </div>
                <h3 className="text-lg font-bold text-[#FCF7E8]">
                  {selectedCategory === 'favorites'
                    ? 'لم تقم بحفظ أي أدعية في المفضلة بعد'
                    : 'لم يتم العثور على أدعية مطابقة للبحث'}
                </h3>
                <p className="text-xs text-[#A2ADA7] max-w-md mx-auto leading-relaxed">
                  {selectedCategory === 'favorites'
                    ? 'يمكنك الضغط على رمز النجمة (⭐) بجانب أي دعاء مأثور لحفظه والرجوع إليه بسهولة في وردك اليومي.'
                    : 'جرّب البحث بكلمات أخرى أو تصفح الأقسام والتصنيفات المتاحة.'}
                </p>
                <button
                  onClick={() => {
                    triggerHaptic('light');
                    setSelectedCategory('all');
                    setSelectedTypeFilter('all');
                    setSearchQuery('');
                  }}
                  className="px-6 py-2.5 bg-gradient-to-r from-[#CBA135] to-[#E6C27A] text-[#091A16] font-bold text-xs rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
                >
                  عرض جميع الأدعية المأثورة 🌟
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Reciter Selector Modal (صوت القارئ المفضل) */}
      <AnimatePresence>
        {showReciterModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#091A16] border-2 border-[#CBA135]/50 text-[#E6C27A] rounded-3xl p-5 sm:p-6 w-full max-w-xl shadow-2xl overflow-hidden relative max-h-[90vh] flex flex-col font-['Tajawal']"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#CBA135]/20 shrink-0">
                <button
                  onClick={() => setShowReciterModal(false)}
                  className="p-2 rounded-xl bg-[#0D2723] border border-[#CBA135]/30 text-[#A2ADA7] hover:text-[#FCF7E8] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="text-right">
                  <h2 className="text-lg sm:text-xl font-bold text-[#FCF7E8] flex items-center gap-2">
                    <span>اختر صوت القارئ المفضل</span>
                    <span className="text-xl">🎙️</span>
                  </h2>
                  <p className="text-xs text-[#A2ADA7]">
                    حدد نبرة التلاوة والتضرع التي تفضل الاستماع إليها عند قراءة الأدعية
                  </p>
                </div>
              </div>

              {/* Reciters List */}
              <div className="py-4 space-y-3 overflow-y-auto flex-1 custom-scroll">
                {DUAA_RECITERS.map((reciter, rIdx) => {
                  const isSelected = reciterId === reciter.id;
                  return (
                    <button
                      key={`reciter-select-${reciter.id}-${rIdx}`}
                      onClick={() => handleSelectReciter(reciter.id)}
                      className={cn(
                        "w-full text-right p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer group shadow-sm",
                        isSelected
                          ? "bg-[#18362B] border-[#CBA135] shadow-[0_0_15px_rgba(203,161,53,0.3)]"
                          : "bg-[#0D2723] border-[#CBA135]/30 hover:border-[#CBA135] hover:bg-[#18362B]/50"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        {isSelected && (
                          <div className="w-6 h-6 rounded-full bg-[#CBA135] text-[#091A16] flex items-center justify-center">
                            <Check className="w-4 h-4 stroke-[3]" />
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-right flex-1 justify-end">
                        <div className="flex flex-col items-end">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#FCF7E8] group-hover:text-[#E6C27A]">
                              {reciter.name}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#CBA135]/20 text-[#CBA135] border border-[#CBA135]/30">
                              {reciter.badge}
                            </span>
                          </div>
                          <span className="text-[11px] text-[#CBA135] font-medium mt-0.5">
                            {reciter.title}
                          </span>
                          <p className="text-[10px] text-[#A2ADA7] mt-0.5 line-clamp-1">
                            {reciter.description}
                          </p>
                        </div>

                        <div className="w-12 h-12 rounded-2xl bg-[#091A16] border border-[#CBA135]/40 flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 transition-transform">
                          {reciter.avatarIcon}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Speed & Tuning Footer */}
              <div className="pt-3 border-t border-[#CBA135]/20 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-[#A2ADA7]">السرعة:</span>
                  {[0.8, 0.9, 1.0, 1.15].map((spd) => (
                    <button
                      key={`playback-spd-${spd}`}
                      onClick={() => setPlaybackSpeed(spd)}
                      className={cn(
                        "px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer",
                        playbackSpeed === spd
                          ? "bg-[#CBA135] text-[#091A16] border-[#CBA135]"
                          : "bg-[#0D2723] text-[#A2ADA7] border-[#CBA135]/30"
                      )}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setShowReciterModal(false)}
                  className="px-5 py-2 bg-gradient-to-r from-[#CBA135] to-[#E6C27A] text-[#091A16] font-bold rounded-xl cursor-pointer shadow-md"
                >
                  تأكيد الاختيار ✓
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
