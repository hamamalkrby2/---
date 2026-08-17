import React from 'react';
import { Search, Compass, BookOpen, Star, Palette, Download, Bookmark, Share2, Medal, Pencil, User, Heart, Mic, Calendar, RotateCcw, X, Play, Bell, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { OfficialAppLogo } from './OfficialAppLogo';
import { getDailyDuaa, getDailyVerse, getFaithJourneyData } from '../data/dailyContent';

import prophetsStoriesImg from '../assets/images/prophets_stories_1784592215947.jpg';
import quranStoriesImg from '../assets/images/quran_stories_1784592231887.jpg';
import quranVersesImg from '../assets/images/quran_verses_1784592243318.jpg';

export const HomeDashboardView = ({ setMainTab, setActiveService, recentProgress, resumeRecentProgress, clearRecentProgress, onOpenReminderModal, reminderEnabled, reminderTime }: any) => {
  const hijriDate = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  const gregorianDate = new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  const todayDuaa = getDailyDuaa();
  const todayVerse = getDailyVerse();
  const faithData = getFaithJourneyData();

  return (
    <div className="w-full flex-1 flex flex-col items-center bg-[#071311] min-h-screen text-[#E6C27A] font-['Tajawal'] pb-24 overflow-y-auto">
      {/* Background Pattern */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l30 30-30 30L0 30z' fill='%23d4af37' fill-opacity='0.15' stroke='%23d4af37' stroke-opacity='0.25' stroke-width='1'/%3E%3C/svg%3E")`,
          backgroundSize: '120px 120px',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute top-0 left-0 w-64 h-64 bg-[#0D2723] rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#18362B] rounded-full blur-[100px] pointer-events-none" />

      {/* Header Section */}
      <header className="relative w-full max-w-4xl px-4 pt-8 pb-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-2 self-start pt-2">
          <button
            onClick={onOpenReminderModal}
            className="w-10 h-10 rounded-full bg-[#18362B] border-2 border-[#CBA135] flex items-center justify-center text-[#CBA135] hover:scale-105 active:scale-95 transition-all shadow-md relative cursor-pointer"
            title="إعدادات التنبيه اليومي للورد"
            id="daily-reminder-btn"
          >
            <Bell className="w-5 h-5 text-[#CBA135]" />
            {reminderEnabled && (
              <span className="absolute top-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-[#0D2723] rounded-full animate-pulse" />
            )}
          </button>
          <div className="w-10 h-10 rounded-full bg-[#18362B] border-2 border-[#CBA135] flex items-center justify-center text-[#CBA135] shadow-md" id="user-avatar-btn">
            <User className="w-5 h-5" />
          </div>
        </div>

        {/* Official Application & Portal Logo */}
        <div className="flex flex-col items-center flex-1 max-w-[260px]">
          <OfficialAppLogo size="lg" showText={true} />
        </div>

        <div className="flex flex-col items-end text-xs self-start pt-2">
          <div className="flex flex-col items-end gap-0.5 mb-1">
            <p className="text-[#A2ADA7] font-medium text-[11px] sm:text-xs flex items-center justify-end gap-1.5 flex-wrap dir-rtl">
              <span>{hijriDate}</span>
              <span className="text-[#CBA135]/60 font-bold">|</span>
              <span className="text-[#E6C27A] font-semibold">{gregorianDate} م</span>
            </p>
          </div>
          <p className="text-[#E6C27A] font-bold text-xs sm:text-sm">مرحباً بك في رحلتك الإيمانية</p>
        </div>
      </header>
      
      <div className="w-full max-w-4xl px-4 flex flex-col items-center z-10 relative space-y-5">
        {/* Search Bar */}
        <div className="w-full max-w-[85%] border-2 border-[#CBA135]/50 rounded-full flex items-center justify-between px-5 py-3 bg-[#0D2723] shadow-xl">
           <FilterIcon className="w-5 h-5 text-[#CBA135]" />
           <input 
             type="text" 
             placeholder="ابحث في القصص، السرد، الحكم، أو آيات القرآن..."
             className="bg-transparent border-none outline-none text-right flex-1 text-sm text-[#E6C27A] placeholder-[#8d9894] px-4 font-['Tajawal'] font-medium"
           />
           <Search className="w-5 h-5 text-[#CBA135]" />
        </div>

        {/* Resume Last Read Story Feature (العودة لإكمال القصة) */}
        {recentProgress && resumeRecentProgress && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-[85%] bg-[#0D2723] border-2 border-[#CBA135] rounded-3xl p-4 sm:p-5 shadow-[0_10px_30px_rgba(203,161,53,0.3)] flex flex-col sm:flex-row items-center justify-between gap-4 relative overflow-hidden"
          >
            {/* Background glow & decorative flare */}
            <div className="absolute top-0 left-0 w-36 h-36 bg-[#CBA135]/15 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex items-center gap-4 text-right flex-1 z-10 w-full sm:w-auto">
              <div className="w-12 h-12 rounded-2xl bg-[#091A16] border border-[#CBA135]/60 flex items-center justify-center text-[#E6C27A] shrink-0 shadow-inner">
                <RotateCcw className="w-6 h-6 text-[#CBA135]" />
              </div>
              
              <div className="flex flex-col text-right">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-bold text-[#091A16] bg-gradient-to-r from-[#CBA135] to-[#E6C27A] px-2.5 py-0.5 rounded-full border border-[#CBA135]">
                    العودة لإكمال القصة 📖
                  </span>
                  <span className="text-[10px] text-[#A2ADA7] font-['Tajawal']">
                    آخر قصة توقفت عندها
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[#E6C27A] font-['Amiri'] leading-tight">
                  قصة {recentProgress.name}
                </h3>
                <p className="text-xs text-[#A2ADA7] mt-0.5 font-medium">
                  اضغط هنا لاستكمال قراءة أجزاء القصة والسيرة والدروس فوراً
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 z-10 w-full sm:w-auto justify-end">
              <button
                onClick={() => resumeRecentProgress(recentProgress.id)}
                className="flex-1 sm:flex-none px-6 py-2.5 bg-gradient-to-r from-[#CBA135] to-[#E6C27A] hover:from-[#e0b43d] hover:to-[#f5d58f] text-[#091A16] font-bold text-xs sm:text-sm rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 font-['Tajawal'] cursor-pointer"
              >
                <span>متابعة القراءة الان</span>
                <BookOpen className="w-4 h-4 fill-current" />
              </button>

              {clearRecentProgress && (
                <button
                  onClick={() => clearRecentProgress(recentProgress.id)}
                  className="p-2 text-[#A2ADA7] hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all border border-transparent hover:border-rose-500/20 cursor-pointer"
                  title="إلغاء السجل"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* Big Cards */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
           <BigCard 
             id="3" 
             title="آيات قرآنية وتعاليم الآيات" 
             desc="تفسير الآيات، الدروس والهدايات المستفادة"
             imageUrl={quranVersesImg}
             onClick={() => setMainTab('verses')}
           />
           <BigCard 
             id="2" 
             title="قصص القرآن الكريم" 
             desc="استكشف القصص الواردة في القرآن"
             imageUrl={quranStoriesImg}
             onClick={() => setMainTab('quran')}
           />
           <BigCard 
             id="1" 
             title="قصص الأنبياء والمرسلين" 
             subtitle="عليهم السلام"
             desc="تعرف على سيرة الأنبياء والرسل عليهم السلام"
             imageUrl={prophetsStoriesImg}
             onClick={() => setMainTab('prophets')}
           />
        </div>

        {/* Small Grid */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3">
          <GridCard 
            icon={<Volume2 className="w-6 h-6 text-[#CBA135]" />} 
            title="بوابة كبار السن والاستماع الميسر 👵👴" 
            desc="سرد صوتي تاريخي مباشر بخطوط كبيرة وواضحة" 
            onClick={() => setActiveService('elderly-portal')} 
          />
          <GridCard icon={<Bell className="w-6 h-6 text-[#CBA135]" />} title="التنبيه اليومي للورد" desc={reminderEnabled ? `مفعل يومياً الساعة ${reminderTime}` : "تفعيل تذكير يومي لقراءة القصة والورد"} onClick={onOpenReminderModal} />
          <GridCard icon={<Palette className="w-6 h-6" />} title="تصميم بطاقة سدرة المنتهى" desc="صمم بطاقاتك الإيمانية وابدأ بمشاركتها" onClick={() => setActiveService('card-creator')} />
          <GridCard icon={<RobotIcon />} title="المرشد الذكي" desc="اسأل عن أي قصة أو آية واحصل على إجابات فورية" onClick={() => setActiveService('smart-guide')} />
          <GridCard icon={<Calendar className="w-6 h-6" />} title="أعمار وتاريخ" desc="تواريخ وأعمار الأنبياء والرسل وصحابة الكرام" onClick={() => setMainTab('timeline')} />

          <GridCard icon={<HandsIcon className="w-6 h-6 text-[#CBA135]" />} title="أدعية مأثورة" desc="مختارات من الكتاب والسنة بصوت القارئ المفضل" onClick={() => setActiveService('authentic-duaas')} />
          <GridCard icon={<Heart className="w-6 h-6 text-rose-500" />} title="المسبحة الإليكترونية" desc="مسبحة إلكترونية متطورة مدمجة" onClick={() => setActiveService('tasbih')} />
          <GridCard icon={<BookOpen className="w-6 h-6" />} title="المكتبة المرئية" desc="شاهد مقاطع مؤثرة لقصص الأنبياء" onClick={() => setActiveService('video-library')} />
          <GridCard icon={<Bookmark className="w-6 h-6" />} title="المفضلة" desc="حفظ القصص والآيات المفضلة" onClick={() => setMainTab('bookmarks')} />

          <GridCard icon={<Pencil className="w-6 h-6" />} title="خواطري وسجل التأمل" desc="دوّن مشاعر السكينة والتأملات الفردية" onClick={() => setActiveService('private-diary')} />
          <GridCard icon={<Compass className="w-6 h-6" />} title="شجرة السيرة والحقب" desc="تتبع الترتيب الشريف للأنبياء والرسل عبر التاريخ" onClick={() => setMainTab('timeline')} />
          <GridCard icon={<Star className="w-6 h-6" />} title="تدبر اليوم" desc="تأملات يومية في آيات القرآن الكريم" onClick={() => setActiveService('daily-reflection')} />
        </div>

        {/* Bottom Cards */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3 pb-8">
           <div 
             onClick={() => setActiveService('daily-duaa')}
             className="bg-[#0D2723] border border-[#CBA135]/40 rounded-2xl p-4 flex flex-col items-center text-center shadow-xl hover:border-[#CBA135] hover:bg-[#18362B]/60 transition-all cursor-pointer group"
           >
              <h4 className="text-[#CBA135] font-bold text-sm mb-2 font-['Tajawal'] flex items-center gap-1">
                <span>🤲</span> دعاء اليوم
              </h4>
              <HandsIcon className="w-7 h-7 text-[#CBA135] mb-2 group-hover:scale-110 transition-transform" />
              <p className="text-[#FCF7E8] text-xs leading-relaxed mb-3 font-['Amiri'] font-medium line-clamp-2">
                «{todayDuaa.text}»
              </p>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveService('daily-duaa');
                }}
                className="mt-auto px-5 py-1.5 border border-[#CBA135]/50 rounded-full text-[10px] text-[#E6C27A] bg-[#18362B] hover:bg-[#CBA135] hover:text-[#091A16] cursor-pointer transition-all font-['Tajawal'] font-bold"
              >
                تلاوة ودعاء اليوم ✨
              </button>
           </div>
           
           <div 
             onClick={() => setActiveService('faith-journey')}
             className="bg-[#0D2723] border border-[#CBA135]/40 rounded-2xl p-4 flex flex-col items-center text-center shadow-xl hover:border-[#CBA135] hover:bg-[#18362B]/60 transition-all relative cursor-pointer group"
           >
              <div className="absolute top-4 right-4 text-[#CBA135]"><Star className="w-4 h-4 fill-current"/></div>
              <h4 className="text-[#CBA135] font-bold text-sm mb-1 font-['Tajawal'] flex items-center gap-1">
                <span>🌟</span> رحلتك الإيمانية
              </h4>
              <p className="text-[#FCF7E8] text-xs mb-1 font-bold">مستوى {faithData.level}: {faithData.levelTitle}</p>
              <p className="text-[#A2ADA7] text-[10px] mb-3 font-medium">سلسلة {faithData.streakDays} أيام متتالية 🔥</p>
              <div className="w-full mt-auto space-y-2">
                 <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] text-[#E6C27A] font-bold">{faithData.progressPercent}%</span>
                    <div className="flex-1 h-3 bg-[#071311] rounded-full overflow-hidden border border-[#CBA135]/30">
                       <div 
                         className="h-full bg-gradient-to-r from-[#D4AF37] to-[#F3E5AB] rounded-full shadow-[0_0_10px_rgba(212,175,55,0.4)]" 
                         style={{ width: `${faithData.progressPercent}%` }}
                       />
                    </div>
                 </div>
                 <button 
                   onClick={(e) => {
                     e.stopPropagation();
                     setActiveService('faith-journey');
                   }}
                   className="w-full py-1.5 border border-[#CBA135]/50 rounded-full text-[10px] text-[#E6C27A] bg-[#18362B] hover:bg-[#CBA135] hover:text-[#091A16] cursor-pointer transition-all font-['Tajawal'] font-bold"
                 >
                   متابعة المهمة اليومية 🎯
                 </button>
              </div>
           </div>
           
           <div 
             onClick={() => setActiveService('daily-verse')}
             className="bg-[#0D2723] border border-[#CBA135]/40 rounded-2xl p-4 flex flex-col items-center text-center shadow-xl hover:border-[#CBA135] hover:bg-[#18362B]/60 transition-all cursor-pointer group"
           >
              <h4 className="text-[#CBA135] font-bold text-sm mb-2 font-['Tajawal'] flex items-center gap-1">
                <span>📖</span> آية اليوم
              </h4>
              <p className="text-[#FCF7E8] text-xs leading-relaxed mb-2 font-['Amiri'] font-medium line-clamp-2">
                ﴿{todayVerse.verseText}﴾
              </p>
              <p className="text-[#A2ADA7] text-[10px] mb-3 font-['Tajawal'] font-bold">
                {todayVerse.surahName} - الآية {todayVerse.verseNumber}
              </p>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveService('daily-verse');
                }}
                className="mt-auto px-5 py-1.5 border border-[#CBA135]/50 rounded-full text-[10px] text-[#E6C27A] bg-[#18362B] hover:bg-[#CBA135] hover:text-[#091A16] cursor-pointer transition-all font-['Tajawal'] font-bold"
              >
                تأمل وتفسير الآية 📖
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

const BigCard = ({ id, title, subtitle, desc, imageUrl, onClick }: any) => (
  <motion.button 
    whileHover={{ scale: 1.02 }} 
    whileTap={{ scale: 0.98 }} 
    onClick={onClick} 
    className="relative rounded-[2rem] border-2 border-[#CBA135]/40 overflow-hidden flex flex-col items-center pt-8 pb-4 px-3 bg-[#0D2723] shadow-xl group h-64 hover:border-[#CBA135] transition-all duration-300 cursor-pointer"
  >
    <div className="absolute top-0 w-full flex justify-center">
      <div className="w-10 h-10 border-b border-l border-r border-[#CBA135]/50 rounded-b-xl flex justify-center items-center bg-[#18362B] group-hover:bg-[#CBA135]/30 transition-colors">
        <span className="text-[#E6C27A] font-bold text-lg">{id}</span>
      </div>
    </div>
    
    <h3 className="text-xl font-bold text-[#E6C27A] mb-1 font-['Amiri'] text-center">{title}</h3>
    {subtitle && <h4 className="text-sm text-[#CBA135] mb-2 font-['Amiri'] text-center">{subtitle}</h4>}
    
    <div className="w-full flex-1 relative flex justify-center items-center mt-2 mb-3">
       <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#071311] z-10" />
       <img src={imageUrl} alt={title} referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover object-center opacity-60 mix-blend-overlay group-hover:scale-105 transition-transform duration-700" />
       {/* Glow effect at center */}
       <div className="w-16 h-16 bg-[#CBA135]/15 rounded-full blur-xl absolute z-10" />
    </div>
    
    <p className="text-[10px] text-[#A2ADA7] text-center max-w-[85%] leading-relaxed z-20 font-bold font-['Tajawal']">
      {desc}
    </p>
  </motion.button>
);

const GridCard = ({ icon, title, desc, onClick }: any) => (
  <button 
    onClick={onClick} 
    className="bg-[#0D2723] border border-[#CBA135]/40 rounded-2xl p-3 flex items-center gap-3 text-right hover:bg-[#18362B] hover:border-[#CBA135] transition-all group shadow-md flex-row-reverse w-full cursor-pointer"
  >
     <div className="p-3 bg-[#091A16] border border-[#CBA135]/30 rounded-xl text-[#CBA135] flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
       {icon}
     </div>
     <div className="flex-1">
       <h4 className="text-[#E6C27A] font-bold text-xs mb-1 group-hover:text-[#FCF7E8] transition-colors font-['Tajawal']">{title}</h4>
       <p className="text-[#A2ADA7] text-[9.5px] leading-relaxed font-semibold font-['Tajawal']">{desc}</p>
     </div>
  </button>
);

const FilterIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="21" y1="4" x2="14" y2="4"></line>
    <line x1="10" y1="4" x2="3" y2="4"></line>
    <line x1="21" y1="12" x2="12" y2="12"></line>
    <line x1="8" y1="12" x2="3" y2="12"></line>
    <line x1="21" y1="20" x2="16" y2="20"></line>
    <line x1="12" y1="20" x2="3" y2="20"></line>
    <line x1="14" y1="2" x2="14" y2="6"></line>
    <line x1="8" y1="10" x2="8" y2="14"></line>
    <line x1="16" y1="18" x2="16" y2="22"></line>
  </svg>
);

const RobotIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <rect x="3" y="11" width="18" height="10" rx="2"></rect>
    <circle cx="12" cy="5" r="2"></circle>
    <path d="M12 7v4"></path>
    <line x1="8" y1="16" x2="8" y2="16"></line>
    <line x1="16" y1="16" x2="16" y2="16"></line>
    <line x1="2" y1="14" x2="3" y2="14"></line>
    <line x1="21" y1="14" x2="22" y2="14"></line>
  </svg>
);

const HandsIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2"></path>
    <path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2"></path>
    <path d="M10 10.5V3a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2"></path>
    <path d="M6 14V8a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v10"></path>
    <path d="M18 11v4.5A5.5 5.5 0 0 1 12.5 21h0A5.5 5.5 0 0 1 7 15.5V14"></path>
  </svg>
);
