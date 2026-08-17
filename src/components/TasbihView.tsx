import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, ChevronLeft, Check, Play, Square, Settings2, Volume2, VolumeX, Award, Heart, HelpCircle, RefreshCw, Zap } from 'lucide-react';
import { OfficialLogoIcon } from './OfficialAppLogo';
import { cn, haptic } from '../lib/utils';

// Core Predefined Dhikrs with Significance & Translation
interface DhikrPreset {
  text: string;
  transliteration: string;
  translation: string;
  significance: string;
}

const DHIKR_PRESETS: DhikrPreset[] = [
  {
    text: "سبحان الله",
    transliteration: "Subhan Allah",
    translation: "Glory be to Allah",
    significance: "تمحو الذنوب وتغرس للمسلم شجرة في الجنة، وترسخ كمال التنزيه الإلهي."
  },
  {
    text: "الحمد لله",
    transliteration: "Alhamdulillah",
    translation: "Praise be to Allah",
    significance: "تمكن ميزان المؤمن بالخير، وهي أصل الشكر واعتراف بفيض وسبوغ النعم."
  },
  {
    text: "لا إله إلا الله",
    transliteration: "La ilaha illa Allah",
    translation: "There is no deity except Allah",
    significance: "أفضل وأعظم الذكر على الإطلاق، وتجدد الإيمان الخالص في قلوب الموحدين."
  },
  {
    text: "الله أكبر",
    transliteration: "Allahu Akbar",
    translation: "Allah is the Greatest",
    significance: "تستحضر جلال وعظمة الخالق وتصغر في عين المصلي هموم وضغوط الدنيا الفانية."
  },
  {
    text: "أستغفر الله العظيم وأتوب إليه",
    transliteration: "Astaghfirullah Al-Azim",
    translation: "I seek forgiveness from Allah",
    significance: "مفتحة لكل الأبواب المغلقة وجالبة للأمطار السائبة وسعة الأرزاق وراحة البال والبدن."
  },
  {
    text: "اللهم صلّ وسلم على نبينا محمد",
    transliteration: "Allahumma salli ala Muhammad",
    translation: "O Allah, send blessings upon Muhammad",
    significance: "مفرجة للهموم الدنيوية العميقة ورافعة العبد مراتب رفيعة ومظلة نيل شفاعته الشريفة."
  },
  {
    text: "لا حول ولا قوة إلا بالله العلي العظيم",
    transliteration: "La hawla wa la quwwata illa billah",
    translation: "There is no power nor strength except by Allah",
    significance: "كنز ثري دافئ من تحت عرش الرحمن، وبوابة تفتح الحصون وتطرد الصعاب الشديدة."
  },
  {
    text: "سبحان الله وبحمده، سبحان الله العظيم",
    transliteration: "Subhanallahi wa bihamdihi",
    translation: "Glory be to Allah and His praise, Glory be to Allah the Almighty",
    significance: "كلمتان خفيفتان على اللسان، ثقيلتان في الميزان وبنيتا على منتهى المحبة والتوقير."
  }
];

interface TasbihViewProps {
  onClose: () => void;
  appThemeColor: 'emerald' | 'amber' | 'indigo' | 'crimson' | 'charcoal' | 'turquoise' | 'gold';
}

export default function TasbihView({ onClose, appThemeColor }: TasbihViewProps) {
  // Key state variables
  const [count, setCount] = useState<number>(0);
  const [selectedDhikr, setSelectedDhikr] = useState<number>(0);
  const [target, setTarget] = useState<number>(33);
  const [totalToday, setTotalToday] = useState<number>(() => {
    return parseInt(localStorage.getItem('tasbih_total_today') || '0', 10);
  });
  const [cycles, setCycles] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return localStorage.getItem('tasbih_sound') !== 'false';
  });
  const [hapticEnabled, setHapticEnabled] = useState<boolean>(true);
  const [customTarget, setCustomTarget] = useState<string>('');
  const [showConfig, setShowConfig] = useState<boolean>(false);
  const [beadAnimate, setBeadAnimate] = useState<boolean>(false);
  
  // Audio Context for mechanical clicking sound synthesis
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Synchronize total today to local storage
  useEffect(() => {
    localStorage.setItem('tasbih_total_today', totalToday.toString());
  }, [totalToday]);

  useEffect(() => {
    localStorage.setItem('tasbih_sound', soundEnabled ? 'true' : 'false');
  }, [soundEnabled]);

  // Handle synthesized sound click & chime
  const playClickSound = (isChime: boolean = false) => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      if (isChime) {
        // Serene golden chime sound for goal completion
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc1.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.15); // C6

        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
        osc2.frequency.exponentialRampToValueAtTime(1318.51, ctx.currentTime + 0.15); // E6

        gainNode.gain.setValueAtTime(0.001, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc1.start();
        osc2.start();
        osc1.stop(ctx.currentTime + 0.9);
        osc2.stop(ctx.currentTime + 0.9);
      } else {
        // High quality physical wooden bead click sound
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.03);

        gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.05);
      }
    } catch (e) {
      console.warn('Audio Context failed to play', e);
    }
  };

  // Increment Tasbih helper
  const handleIncrement = () => {
    if (hapticEnabled) {
      haptic('light');
    }
    
    setBeadAnimate(true);
    setTimeout(() => setBeadAnimate(false), 80);

    const nextCount = count + 1;
    const isCompleted = nextCount === target;

    if (isCompleted) {
      setCount(0);
      setCycles(prev => prev + 1);
      setTotalToday(prev => prev + 1);
      // Play chime on completing target
      playClickSound(true);
      if (hapticEnabled) {
        haptic('heavy');
      }
    } else {
      setCount(nextCount);
      setTotalToday(prev => prev + 1);
      playClickSound(false);
    }
  };

  // Reset current cycle or overall state
  const handleResetCurrent = () => {
    haptic('medium');
    setCount(0);
  };

  const handleResetTotal = () => {
    if (confirm('هل أنت متأكد من تصفير مجموع التسبيحات اليوم؟')) {
      haptic('medium');
      setCount(0);
      setCycles(0);
      setTotalToday(0);
    }
  };

  const handleSelectDhikr = (idx: number) => {
    haptic('light');
    setSelectedDhikr(idx);
    setCount(0);
  };

  // Circle styling and progress formula
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const progressPercent = target > 0 ? (count / target) * 100 : 0;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  // Determine current active theme color styling classes
  const getThemeClasses = () => {
    switch (appThemeColor) {
      case 'amber':
        return {
          text: 'text-amber-600 dark:text-amber-400',
          bg: 'bg-amber-600 dark:bg-amber-700',
          bgHover: 'hover:bg-amber-700 dark:hover:bg-amber-800',
          border: 'border-amber-250',
          glow: 'shadow-amber-500/20 dark:shadow-amber-500/10',
          themeAccent: 'amber'
        };
      case 'indigo':
        return {
          text: 'text-indigo-600 dark:text-indigo-400',
          bg: 'bg-indigo-600 dark:bg-indigo-700',
          bgHover: 'hover:bg-indigo-700 dark:hover:bg-indigo-800',
          border: 'border-indigo-250',
          glow: 'shadow-indigo-500/20 dark:shadow-indigo-500/10',
          themeAccent: 'indigo'
        };
      case 'crimson':
        return {
          text: 'text-rose-600 dark:text-rose-400',
          bg: 'bg-rose-600 dark:bg-rose-700',
          bgHover: 'hover:bg-rose-700 dark:hover:bg-rose-800',
          border: 'border-rose-250',
          glow: 'shadow-rose-500/20 dark:shadow-rose-500/10',
          themeAccent: 'rose'
        };
      case 'charcoal':
        return {
          text: 'text-stone-600 dark:text-stone-400',
          bg: 'bg-stone-600 dark:bg-stone-700',
          bgHover: 'hover:bg-stone-700 dark:hover:bg-stone-800',
          border: 'border-stone-400',
          glow: 'shadow-stone-500/20 dark:shadow-stone-500/10',
          themeAccent: 'stone'
        };
      case 'turquoise':
        return {
          text: 'text-cyan-650 dark:text-cyan-400',
          bg: 'bg-cyan-600 dark:bg-cyan-700',
          bgHover: 'hover:bg-cyan-700 dark:hover:bg-cyan-800',
          border: 'border-cyan-250',
          glow: 'shadow-cyan-500/20 dark:shadow-cyan-500/10',
          themeAccent: 'cyan'
        };
      case 'gold':
        return {
          text: 'text-[#c29d38] dark:text-[#ebd59a]',
          bg: 'bg-[#d4af37] dark:bg-[#ebd59a]',
          bgHover: 'hover:bg-[#bfa232] dark:hover:bg-[#dfc480]',
          border: 'border-[#ebd59a]/60',
          glow: 'shadow-[#d4af37]/20 dark:shadow-[#ebd59a]/10',
          themeAccent: 'amber'
        };
      default: // emerald
        return {
          text: 'text-emerald-700 dark:text-emerald-400',
          bg: 'bg-emerald-600 dark:bg-emerald-700',
          bgHover: 'hover:bg-emerald-700 dark:hover:bg-emerald-800',
          border: 'border-emerald-250',
          glow: 'shadow-emerald-500/20 dark:shadow-emerald-500/10',
          themeAccent: 'emerald'
        };
    }
  };

  const theme = getThemeClasses();

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="space-y-6 sm:space-y-8 bg-[#0D2723] p-4 sm:p-8 rounded-[2rem] border border-[#CBA135]/40 text-right max-w-5xl mx-auto shadow-2xl font-['Tajawal']"
    >
      {/* Title Header with return buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#CBA135]/20 pb-5">
        <div className="flex items-center gap-3">
          <div className="bg-[#18362B] border border-[#CBA135]/30 p-2.5 rounded-2xl text-[#CBA135] shadow-[0_0_15px_rgba(203,161,53,0.15)] relative overflow-hidden">
            <OfficialLogoIcon className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#E6C27A] font-['Amiri'] flex items-center gap-2">
              <span>المسبحة الرقمية الكبرى والأذكار الشاملة</span>
            </h2>
            <p className="text-xs text-stone-400 dark:text-stone-500 mt-1">
              مسبحة إلكترونية متكاملة لترطيب لسانك بذكر الله وتتبع أذكارك بمؤثرات صوتية وسمات راقية
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="px-4 py-2 hover:bg-stone-100 dark:hover:bg-stone-800 dark:text-stone-300 rounded-xl transition text-xs sm:text-sm font-bold border border-stone-200 dark:border-stone-700 self-start sm:self-auto flex items-center gap-1.5 h-10 shadow-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </button>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
        
        {/* Left Side: Select Preset Dhikr & Custom Configuration */}
        <div className="lg:col-span-5 space-y-5 flex flex-col justify-between">
          
          {/* Preset Selector Container */}
          <div className="bg-white dark:bg-stone-850 border border-stone-200/40 dark:border-stone-800/80 p-5 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800/60 pb-2">
              <span className="text-[10px] uppercase font-sans tracking-wide text-stone-400 dark:text-stone-500 font-extrabold">الركن الإيماني التعبدي</span>
              <h4 className="font-bold text-stone-850 dark:text-stone-100 text-sm font-sans">اختر من الأذكار المأثورة</h4>
            </div>

            <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
              {DHIKR_PRESETS.map((item, idx) => (
                <button
                  key={`dhikr-${item.text || idx}-${idx}`}
                  onClick={() => handleSelectDhikr(idx)}
                  className={cn(
                    "w-full p-3.5 rounded-xl text-right transition-all border text-xs flex flex-col gap-1 select-none",
                    selectedDhikr === idx
                      ? "border-emerald-500/40 dark:border-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-500/10 font-bold"
                      : "border-stone-150 dark:border-stone-800/40 bg-stone-50/25 dark:bg-stone-900/15 hover:bg-stone-100/50 dark:hover:bg-stone-800/40 text-stone-700 dark:text-stone-300"
                  )}
                >
                  <div className="flex items-center justify-between w-full">
                    {selectedDhikr === idx ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-stone-300 dark:bg-stone-600" />
                    )}
                    <span className="text-right text-[13px] font-sans text-stone-900 dark:text-stone-100">{item.text}</span>
                  </div>
                  <span className="text-[10px] text-stone-400 dark:text-stone-500 font-serif leading-relaxed text-justify mt-0.5">
                    {item.significance}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Stats Banner */}
          <div className="bg-gradient-to-br from-amber-500/[0.02] to-emerald-500/[0.02] dark:from-stone-850 dark:to-stone-855 border border-stone-200/50 dark:border-stone-800/60 p-4 rounded-2xl flex items-center justify-between gap-4">
            <div className="text-right flex items-center gap-3">
              <div className="bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 p-2.5 rounded-xl shadow-inner flex-shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold text-stone-400 dark:text-stone-500 block">دورة تسبيحات كاملة اليوم</span>
                <span className="text-sm font-black text-stone-800 dark:text-stone-200 font-sans">{cycles} دورة</span>
              </div>
            </div>
            
            <div className="h-8 w-[1px] bg-stone-200 dark:bg-stone-850" />

            <div className="text-left">
              <span className="text-[10px] font-extrabold text-stone-400 dark:text-stone-500 block">مجموع الذِكر اليوم</span>
              <div className="flex items-baseline gap-1 justify-end">
                <span className={cn("text-lg font-black font-sans", theme.text)}>{totalToday}</span>
                <span className="text-[9px] text-stone-400 dark:text-stone-500 font-bold">تسبيحة</span>
              </div>
            </div>
          </div>

          {/* Configuration Settings Panel */}
          <div className="bg-white dark:bg-stone-850 border border-stone-200/45 dark:border-stone-800/80 p-5 rounded-2xl shadow-sm space-y-4">
            <button
              onClick={() => { haptic('light'); setShowConfig(!showConfig); }}
              className="flex items-center justify-between w-full text-right text-xs font-black text-stone-500 dark:text-stone-400"
            >
              <Settings2 className={cn("w-4 h-4 transition-transform", showConfig ? "rotate-90" : "")} />
              <div className="flex items-center gap-1.5 font-sans justify-end">
                <span>تعديل الأهداف والتنبيهات المخصصة</span>
                <Zap className="w-3.5 h-3.5 text-amber-500" />
              </div>
            </button>

            <AnimatePresence>
              {(showConfig || true) && (
                <motion.div
                  key="tasbih-config-panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-4 pt-1.5 overflow-hidden text-right text-xs"
                >
                  {/* Select Target Limit */}
                  <div className="space-y-2">
                    <label className="text-[10px] text-stone-450 dark:text-stone-400 font-extrabold">الهدف الرقمي التنبيهي</label>
                    <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5">
                      {[33, 99, 100, 1000].map((num) => (
                        <button
                          key={`target-num-${num}`}
                          onClick={() => { haptic('light'); setTarget(num); setCount(0); }}
                          className={cn(
                            "py-2 px-1.5 rounded-lg text-center transition font-sans text-xs font-black select-none",
                            target === num
                              ? "bg-stone-850 dark:bg-stone-700 text-white shadow-sm"
                              : "bg-stone-100 dark:bg-stone-800 hover:bg-stone-150 dark:hover:bg-stone-750 text-stone-605 dark:text-stone-300 border border-transparent dark:border-stone-700/40"
                          )}
                        >
                          {num === 1000 ? "١٠٠٠ (ألفية)" : num}
                        </button>
                      ))}
                      {/* Free mode option */}
                      <button
                        onClick={() => { haptic('light'); setTarget(999999); setCount(0); }}
                        className={cn(
                          "py-2 px-1.5 rounded-lg text-center transition font-sans text-xs font-black select-none col-span-4 sm:col-span-1",
                          target === 999999
                            ? "bg-stone-850 dark:bg-stone-700 text-white shadow-sm"
                            : "bg-stone-100 dark:bg-stone-800 hover:bg-stone-150 dark:hover:bg-stone-750 text-stone-605 dark:text-stone-300 border border-transparent"
                        )}
                      >
                        مفتوح ∞
                      </button>
                    </div>
                  </div>

                  {/* Toggle audio alerts & haptics */}
                  <div className="flex items-center justify-between border-t border-stone-100 dark:border-stone-800/40 pt-3">
                    <button
                      onClick={() => setSoundEnabled(!soundEnabled)}
                      className={cn(
                        "p-2 rounded-xl border transition flex items-center justify-center gap-1.5 font-sans font-bold shadow-sm",
                        soundEnabled
                          ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-250 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400"
                          : "bg-stone-100 dark:bg-stone-800 border-stone-200 dark:border-stone-750 text-stone-400"
                      )}
                    >
                      {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                      <span className="text-[11px]">{soundEnabled ? 'صوت التنبيه مفعل' : 'صوت التنبيه صامت'}</span>
                    </button>

                    <button
                      onClick={() => setHapticEnabled(!hapticEnabled)}
                      className={cn(
                        "p-2 rounded-xl border transition flex items-center justify-center gap-1.5 font-sans font-bold shadow-sm",
                        hapticEnabled
                          ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-250 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400"
                          : "bg-stone-100 dark:bg-stone-800 border-stone-200 dark:border-stone-750 text-stone-400"
                      )}
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span className="text-[11px]">{hapticEnabled ? 'الاهتزاز مفعل' : 'الاهتزاز متوقف'}</span>
                    </button>
                  </div>

                </motion.div>
              )}
            </AnimatePresence>

          </div>

        </div>

        {/* Right Side: Circular Clicking Central Prayer Bead & Subtleties */}
        <div className="lg:col-span-7 bg-white dark:bg-stone-850 border border-stone-200/40 dark:border-stone-800/80 rounded-2xl p-6 flex flex-col items-center justify-between shadow-sm relative overflow-hidden">
          
          {/* Subtle Background Ornament Symbol */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.02] dark:opacity-[0.01] flex items-center justify-center">
            <div className="w-[320px] h-[320px] rounded-full border-[16px] border-emerald-500 animate-spin-slow" />
          </div>

          {/* Header Description about current dhikr preset */}
          <div className="text-center w-full z-10 space-y-1">
            <span className={cn("text-xs font-black tracking-widest font-sans block uppercase", theme.text)}>
              الذكر الحالي لترطيب اللسان
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-50 font-serif leading-tight">
              {DHIKR_PRESETS[selectedDhikr].text}
            </h3>
            <p className="text-[10px] text-stone-400 max-w-md mx-auto italic font-sans">
              " {DHIKR_PRESETS[selectedDhikr].translation} "
            </p>
          </div>

          {/* Central Interactive Clickable Circular Bead Card */}
          <div className="my-8 relative select-none">
            
            {/* SVG Progress Circle behind bead clicker */}
            <svg width="220" height="220" className="rotate-[-90deg]">
              <circle
                cx="110"
                cy="110"
                r={radius}
                stroke="currentColor"
                strokeWidth="7"
                fill="transparent"
                className="text-stone-100 dark:text-stone-800"
              />
              <motion.circle
                cx="110"
                cy="110"
                r={radius}
                stroke={appThemeColor === 'amber' ? '#f59e0b' : appThemeColor === 'indigo' ? '#4f46e5' : appThemeColor === 'crimson' ? '#f43f5e' : appThemeColor === 'charcoal' ? '#57534e' : appThemeColor === 'turquoise' ? '#0891b2' : appThemeColor === 'gold' ? '#d4af37' : '#10b981'}
                strokeWidth="10"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-150"
              />
            </svg>

            {/* Pulsing Outer Glowing Rings */}
            <div className="absolute inset-4 rounded-full pointer-events-none animate-pulse opacity-25 border-2 border-emerald-500/10 dark:border-emerald-500/5" />

            {/* Real Clicking Circular Button Grid */}
            <motion.button
              whileTap={{ scale: 0.94 }}
              animate={{ scale: beadAnimate ? 0.96 : 1 }}
              transition={{ duration: 0.08 }}
              onClick={handleIncrement}
              className={cn(
                "absolute inset-5 rounded-full bg-gradient-to-br from-stone-50 to-stone-100 dark:from-stone-800 dark:to-stone-900 flex flex-col items-center justify-center border border-stone-200/50 dark:border-stone-750 cursor-pointer shadow-lg active:shadow-sm focus:outline-none z-20 group hover:border-emerald-500/30",
                theme.glow
              )}
            >
              {/* Inner Circle Frame decoration */}
              <div className="absolute inset-2.5 rounded-full border border-dashed border-stone-300 dark:border-stone-700/60 opacity-60" />

              <span className="text-[10px] sm:text-[11px] font-extrabold text-stone-400 dark:text-stone-500 uppercase tracking-widest font-sans">
                {target === 999999 ? "تسبيح مفتوح" : `الهدف: ${target}`}
              </span>
              
              <span className={cn("text-5xl sm:text-6xl font-black font-sans leading-none my-1", theme.text)}>
                {count}
              </span>

              <span className="text-[10px] font-black font-sans text-stone-500 dark:text-stone-400 px-3 py-0.5 rounded-full bg-stone-200/30 dark:bg-stone-800/40 flex items-center gap-1">
                <span>انقر للتسبيح</span>
                <Heart className="w-2.5 h-2.5 text-rose-500 fill-rose-500 animate-heartbeat" />
              </span>
            </motion.button>

          </div>

          {/* Action Bar: Reset, Toggles, Controls */}
          <div className="flex items-center justify-between w-full border-t border-stone-150 dark:border-stone-800/60 pt-4 z-10 gap-3">
            
            {/* Reset Current Counter Button */}
            <button
              onClick={handleResetCurrent}
              disabled={count === 0}
              className="flex items-center gap-2 px-3 py-2 text-stone-550 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl transition text-xs font-bold disabled:opacity-40"
              title="تصفير العداد الحالي للمسبحة"
            >
              <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
              <span className="font-sans">تصفير العداد</span>
            </button>

            {/* Info Message about Cycle counts and automatic increments */}
            <span className="text-[10px] text-stone-400 text-left shrink font-sans hidden sm:inline select-none leading-tight">
              * للتذكير: يتصفر العداد تلقائياً ويضيف دورة جديدة عند بلوغك الهدف الرقمي المحدد.
            </span>

            {/* Absolute overall reset of the stats */}
            <button
              onClick={handleResetTotal}
              disabled={totalToday === 0}
              className="flex items-center gap-1.5 px-3 py-2 text-stone-500 hover:text-rose-550 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl transition text-xs font-bold disabled:opacity-40"
              title="تصفير كافة الإحصائيات لليوم بالكامل"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="font-sans text-[11px]">بدء يوم جديد</span>
            </button>

          </div>

        </div>

      </div>

    </motion.div>
  );
}
