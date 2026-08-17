import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Compass, Calendar, MapPin, Network, ArrowRight, BookOpen, ChevronRight, Hash, Heart, Volume2, Square } from 'lucide-react';
import { OfficialLogoIcon } from './OfficialAppLogo';
import { cn, haptic } from '../lib/utils';
import { PROPHETS, type Prophet } from '../constants';

interface TimelineEvent {
  id: string;
  name: string;
  title: string;
  era: string;
  location: string;
  miracleAccent: string;
  desc: string;
  relationText?: string;
  uluAlAzm: boolean;
  color: string;
}

const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: "adam",
    name: "آدم عليه السلام",
    title: "أبو البشر",
    era: "بداية الخليقة ومقدار العهد الأول",
    location: "الأرض (بعد الهبوط من الجنة)",
    miracleAccent: "خلقه بيده وتعلم الأسماء كلها",
    desc: "أول البشر وخليفة الله في الأرض الذي بدأت به قصة الإنسان والتوبة.",
    uluAlAzm: false,
    color: "emerald"
  },
  {
    id: "sheth",
    name: "شيث عليه السلام",
    title: "هبة الله وخليفة آدم",
    era: "ابن آدم الأبر والعهود الأولى",
    location: "الأرض والشرق القديم",
    miracleAccent: "أنزل الله عليه خمسين صحيفة مباركة في العبادة والتنزيل",
    desc: "نبي التوحيد الشريف الذي خلف آدم وأرسى قواعد الشرائع وصحف التوحيد.",
    uluAlAzm: false,
    color: "teal"
  },
  {
    id: "idris",
    name: "إدريس عليه السلام",
    title: "رافع المكانة العالية",
    era: "بعد آدم بعهود متعاقبة",
    location: "بابل (العراق القديم) والشام ومصر",
    miracleAccent: "أول من خط بالقلم وخاط الثياب وعلم النجوم",
    desc: "رسول الحكمة والتعلم الأول للبشرية ورافع المجد السامي.",
    uluAlAzm: false,
    color: "teal"
  },
  {
    id: "nuh",
    name: "نوح عليه السلام",
    title: "شيخ المرسلين",
    era: "قرابة 1000 سنة بعد آدم",
    location: "بلاد الرافدين (العراق)",
    miracleAccent: "السفينة الكبرى والطوفان العام للنجاة",
    desc: "أول أولي العزم من الرسل، صبر على قومه 950 سنة يدعوهم للتوحيد.",
    uluAlAzm: true,
    color: "blue"
  },
  {
    id: "hud",
    name: "هود عليه السلام",
    title: "نبي عاد",
    era: "بعد طوفان نوح بقرون",
    location: "الأحقاف (حضرموت والربع الخالي)",
    miracleAccent: "الريح الصرصر العاتية الحارقة",
    desc: "بُعث في قوم عاد العمالقة أصحاب القوة والبطش وصانعي إرم ذات العماد.",
    uluAlAzm: false,
    color: "yellow"
  },
  {
    id: "salih",
    name: "صالح عليه السلام",
    title: "نبي ثمود",
    era: "بعد عاد وعمارة الأرض",
    location: "الحجر (مدائن صالح شمال الحجاز)",
    miracleAccent: "خروج الناقة العظيمة الفتية من الصخرة الصماء",
    desc: "بُعث لقوم ثمود الذين نحتوا الجبال بيوتًا فكفروا وعقروا الناقة.",
    uluAlAzm: false,
    color: "orange"
  },
  {
    id: "ibrahim",
    name: "إبراهيم عليه السلام",
    title: "خليل الرحمن",
    era: "قرابة 2000 قبل الميلاد",
    location: "العراق (بابل)، الشام (كنعان)، الحجاز (مكة)",
    miracleAccent: "برودة النار وسلامتها وبناء الكعبة المشرفة",
    desc: "ملة حنيفية مخلصة وأبو الأنبياء الذي جعل الله في ذريته النبوة والكتاب.",
    uluAlAzm: true,
    color: "amber"
  },
  {
    id: "lut",
    name: "لوط عليه السلام",
    title: "مصلح وبشير سدوم",
    era: "عاصر إبراهيم عليه السلام",
    location: "قرى سدوم وعمورة (غور الأردن)",
    miracleAccent: "انقلاب الأرض وجعل عاليها سافلها ومطر السجيل",
    desc: "رسول الطهارة والعفة في مجتمع انغمس في الفاحشة والأثر القبيح.",
    uluAlAzm: false,
    color: "slate"
  },
  {
    id: "ismail",
    name: "إسماعيل عليه السلام",
    title: "الذبيح الفادي",
    era: "ابن إبراهيم الأكبر",
    location: "مكة المكرمة (تهامة)",
    miracleAccent: "نبع تفجر زمزم من تحت قدميه وفداؤه بالذبح العظيم",
    desc: "جد العرب المستعربة وأصيل السلالة النبوية الهاشمية المكرمة.",
    uluAlAzm: false,
    color: "lime"
  },
  {
    id: "ishaq",
    name: "إسحاق عليه السلام",
    title: "نبأ البشارة للأم",
    era: "ابن إبراهيم الأصغر من سارة",
    location: "كنعان (أرض فلسطين والشام)",
    miracleAccent: "ولادته المعجزة لزوجين هرمين وعقيمين بفتوى الملائكة",
    desc: "نبي البركة والصدق وأب ليعقوب الذي انحدرت منه نبوءات يعقوب والنواميس.",
    uluAlAzm: false,
    color: "cyan"
  },
  {
    id: "yaqub",
    name: "يعقوب عليه السلام",
    title: "إسرائيل",
    era: "حفيد إبراهيم عليه السلام",
    location: "أرض الشام ومصر تالياً",
    miracleAccent: "ارتداد البصر لعينيه وشم ريح يوسف من مسافات شاسعة",
    desc: "رمز صبر الآباء الصادقين وأبو الأسباط الـ 12 المرتضى.",
    uluAlAzm: false,
    color: "sky"
  },
  {
    id: "yusuf",
    name: "يوسف عليه السلام",
    title: "الصّدّيق",
    era: "قرابة 1700 قبل الميلاد",
    location: "أرض مصر والشام",
    miracleAccent: "تأويل الأحاديث وتفسير الرؤى وعودة البصر لقميصه",
    desc: "سيرة الحسن المفرط، والعفة الأسطورية، والملك بعد غياهب الجب والسجن.",
    uluAlAzm: false,
    color: "violet"
  },
  {
    id: "ayyub",
    name: "أيوب عليه السلام",
    title: "رمز الصبر والتسليم",
    era: "تلا عهد يوسف والأسباط",
    location: "أرض حوران والبادية بالشام",
    miracleAccent: "الماء البارد الشافي والاغتسال بأمر الله",
    desc: "ضرب به المثل في الصبر والوفاء العظيم للبلاء والرضا بقضاء الله.",
    uluAlAzm: false,
    color: "emerald"
  },
  {
    id: "shuayb",
    name: "شعيب عليه السلام",
    title: "خطيب الأنبياء",
    era: "قبل بعثة موسى عليه السلام",
    location: "مدين (أرض معان وجنوب الشام)",
    miracleAccent: "صيحة بالحق والرجفة العظيمة أهلكت المطففين",
    desc: "بُعث لأهل مدين وأصحاب الأيكة داعياً للتوحيد والعدل في الكيل والميزان.",
    uluAlAzm: false,
    color: "teal"
  },
  {
    id: "musa",
    name: "موسى عليه السلام",
    title: "كليم الله ورسول التوراة",
    era: "قرابة 1300 قبل الميلاد",
    location: "أرض مصر وسيناء وفلسطين",
    miracleAccent: "عصا اللقاء، وانفلاق البحر الأحمر، واليد البيضاء النورانية",
    desc: "رسول عظيم وأحد أولي العزم، قاد بني إسرائيل في الخروج المقدس وتلقى الألواح.",
    uluAlAzm: true,
    color: "blue"
  },
  {
    id: "harun",
    name: "هارون عليه السلام",
    title: "الشقيق والوزير المخلص",
    era: "شقيق موسى عليه السلام ومؤازره",
    location: "أرض مصر وسيناء",
    miracleAccent: "الفصاحة والبلاغة في البيان ومؤازرة الرسالة بالكفاءة",
    desc: "نبي الله المخلص وشقيق موسى الذي شد الله به عضده في التبليغ ومواجهة فرعون.",
    uluAlAzm: false,
    color: "sky"
  },
  {
    id: "khidr",
    name: "الخضر عليه السلام",
    title: "صاحب العلم الملدني الحكيم",
    era: "عاصر موسى عليه السلام",
    location: "مجمع البحرين والساحل الشريف",
    miracleAccent: "العلم اللدني الباطن وحكمة خرق السفينة وبناء الجدار",
    desc: "العبد الصالح المعلم الذي آتاه الله رحمة من عنده وعلمه من لدنه علماً.",
    uluAlAzm: false,
    color: "emerald"
  },
  {
    id: "yusha",
    name: "يوشع بن نون عليه السلام",
    title: "فتى موسى وقائد الفتح المقدس",
    era: "تلا عهد موسى عليه السلام والتيه",
    location: "سيناء وأرض الشام والقدس",
    miracleAccent: "انحباس الشمس له في الأفق حتى أتم فتح بيت المقدس",
    desc: "قاد بني إسرائيل بعد رحيل موسى وهارون وفتح القدس وتلقى التمكين الإلهي.",
    uluAlAzm: false,
    color: "amber"
  },
  {
    id: "dhul-kifl",
    name: "ذو الكفل عليه السلام",
    title: "صاحب الكفالة العادلة",
    era: "بعد عهد موسى عليه السلام وقبل داوود",
    location: "أرض العراق القديم والشام",
    miracleAccent: "الوفاء بكفالة الصالحين والقضاء بالعدل التام والوفاء العظيم",
    desc: "نبي متكفل بالصلاح وحكم بني إسرائيل بالعدل والصبر وواجب الرعاية الربانية.",
    uluAlAzm: false,
    color: "indigo"
  },
  {
    id: "samuel",
    name: "صمويل عليه السلام",
    title: "نبي وقاضي بني إسرائيل",
    era: "قبل عهد داوود وجالوت",
    location: "أرض القدس والشام",
    miracleAccent: "اختيار طالوت ملكاً وتأييده بالسكينة والتابوت",
    desc: "نبي أرسله الله لبني إسرائيل عندما طلبوا ملكاً يقاتلون معه في سبيل الله.",
    uluAlAzm: false,
    color: "indigo"
  },
  {
    id: "dawud",
    name: "داوود عليه السلام",
    title: "الملك الصالح صاحب الزبور",
    era: "قرابة 1000 قبل الميلاد",
    location: "أرض القدس وفلسطين",
    miracleAccent: "إلانة الحديد، وتسبيح الجبال والطور، والصوت الرخيم",
    desc: "نبي الله وملك بني إسرائيل العظيم الذي أقام العدل، وقهر جالوت، وأوتي الزبور.",
    uluAlAzm: false,
    color: "violet"
  },
  {
    id: "sulayman",
    name: "سليمان عليه السلام",
    title: "الحاكم الأكبر ذو الملك العجيب",
    era: "ابن داوود عليه السلام وحفيده الملكي",
    location: "أرض فلسطين والقدس وبابل تالياً",
    miracleAccent: "تسخير الجن والريح، وتسييل النحاس، وفهم منطق الطير والحيوان",
    desc: "أوتي ملكًا لم ينبغِ لأحد من بعده، سخر الله له الريح الغدو والآصال والجن يأتمرون بطلبه.",
    uluAlAzm: false,
    color: "fuchsia"
  },
  {
    id: "ilyas",
    name: "إلياس عليه السلام",
    title: "نبي التوحيد ببعلبك",
    era: "من سلالة هارون عليه السلام",
    location: "بعلبك ومحيطها بوادي لبنان القديم",
    miracleAccent: "استجابة دعائه في حبس المطر والخصب لإحقاق التوحيد",
    desc: "دعا قومه لترك عبادة صنمهم البعل والعودة لعبادة الآله الواحد الأحد الرحمن.",
    uluAlAzm: false,
    color: "purple"
  },
  {
    id: "al-yasa",
    name: "اليسع عليه السلام",
    title: "خليفة إلياس في تبليغ بني إسرائيل",
    era: "عاصر وتلا عهد إلياس عليه السلام",
    location: "أرض الشام وفلسطين",
    miracleAccent: "البركة الفياضة في الطعام والدواء وشفاء عاهات المستضعفين",
    desc: "نبي مصلح سار على شؤون الشريعة والوحي بالعدل والحكمة بعد إلياس.",
    uluAlAzm: false,
    color: "rose"
  },
  {
    id: "yunus",
    name: "يونس عليه السلام",
    title: "ذو النون ونداء الظلمات",
    era: "قرابة 800 قبل الميلاد",
    location: "نينوى (الموصل بالعراق القديم)",
    miracleAccent: "البقاء حيًا في أعماق بطن الحوت ونبتة اليقطين",
    desc: "صاحب سيرة المغفرة العظمى والتسبيح الأبدي الذي نجاه الله بفضله من الكرب والغم.",
    uluAlAzm: false,
    color: "slate"
  },
  {
    id: "uzair",
    name: "عزير عليه السلام",
    title: "حارس التوراة وصاحب المعجزة",
    era: "بعد السبي البابلي",
    location: "أرض القدس وبابل",
    miracleAccent: "إماتته مائة عام ثم بعثه وحماره وطعامه لم يتسنه",
    desc: "نبي مبارك أعاد تدوين وقراءة التوراة لبني إسرائيل بعد اندثارها وحفظ كلماتها.",
    uluAlAzm: false,
    color: "violet"
  },
  {
    id: "zakariyya",
    name: "زكريا عليه السلام",
    title: "كافل المحراب الداعي بالصدق",
    era: "القرن الأول قبل الميلاد",
    location: "أرض بيت المقدس وفلسطين",
    miracleAccent: "إنجاب يحيى بقوة الدعاء وصحف الكبر ويبس زوجه العقيم",
    desc: "نبي الله الصابر القابض بكفالة المحراب لبيت المقدس ومريم البتول العذراء.",
    uluAlAzm: false,
    color: "orange"
  },
  {
    id: "yahya",
    name: "يحيى عليه السلام",
    title: "نبي الحكمة والبرور الصبي",
    era: "ابن زكريا وعاصر عيسى عليه السلام",
    location: "أرض فلسطين والقدس ونهر الأردن",
    miracleAccent: "آتاه الله الحكم والبيان صبيًا، والرحم والشهادة بالتوحيد",
    desc: "نبي عُرف بحنانه وطهارته وعفته الكاملة، قضى شهيداً ذوداً عن التنزيل الشريف.",
    uluAlAzm: false,
    color: "yellow"
  },
  {
    id: "isa",
    name: "عيسى ابن مريم عليه السلام",
    title: "المسيح ورسول الإنجيل والرحمة",
    era: "بداية التأريخ الميلادي المجيد",
    location: "القدس وبيت لحم والناصرة بفلسطين والاستيجار بمصر",
    miracleAccent: "الولادة النادرة بلا أب، والنطق بالمهد، وإحياء الموتى وإبراء العاهات",
    desc: "رسول المحبة ومن أولي العزم من الرسل، كلمة الله الملقاة إلى مريم العذراء وروح منه.",
    uluAlAzm: true,
    color: "amber"
  },
  {
    id: "muhammad",
    name: "محمد ﷺ",
    title: "خاتم الأنبياء وحبيب الرحمن",
    era: "571 م - 632 م",
    location: "مكة المكرمة والمدينة المنورة وعموم الحجاز والشام",
    miracleAccent: "القرآن الكريم الخالد، المعراج، الإسراء، ونبع الماء بين أصابعه الشريفة",
    desc: "سيد الخلق وخاتم المرسلين وصاحب الرسالة العالمية الشاملة للناس كافة إخراجًا من الظلمات إلى النور.",
    uluAlAzm: true,
    color: "emerald"
  }
];

interface TimelineViewProps {
  onSelectProphet: (prophet: Prophet) => void;
  bookmarks: string[];
  onToggleBookmark: (e: React.MouseEvent, id: string) => void;
  onReadAloud?: (text: string, id: string) => void;
  playingId?: string | null;
}

export default function TimelineView({ onSelectProphet, bookmarks, onToggleBookmark, onReadAloud, playingId }: TimelineViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'chronology' | 'familyTree'>('chronology');

  // Helper to resolve Prophet data from global list
  const getProphetData = (id: string): Prophet | undefined => {
    return PROPHETS.find((p) => p.id === id);
  };

  return (
    <div className="space-y-8 animate-fadeIn" id="applet-timeline-section">
      {/* Sub Tabs Selection */}
      <div className="flex justify-center">
        <div className="bg-stone-105 dark:bg-stone-850 p-1 rounded-2xl inline-flex border border-stone-200/50 dark:border-stone-700/50 shadow-sm">
          <button
            onClick={() => {
              haptic('light');
              setActiveSubTab('chronology');
            }}
            className={cn(
              "px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2",
              activeSubTab === 'chronology'
                ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-md"
                : "text-stone-500 hover:text-stone-700 dark:hover:text-stone-200"
            )}
          >
            <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            المسار الزمني والجغرافي
          </button>
          <button
            onClick={() => {
              haptic('light');
              setActiveSubTab('familyTree');
            }}
            className={cn(
              "px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2",
              activeSubTab === 'familyTree'
                ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-md"
                : "text-stone-500 hover:text-stone-700 dark:hover:text-stone-200"
            )}
          >
            <Network className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            شجرة القرابة والنسب الشريف
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeSubTab === 'chronology' ? (
          <motion.div
            key="chronology"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div className="text-center max-w-xl mx-auto space-y-2">
              <h3 className="text-xl font-bold text-amber-900 dark:text-[#E6C27A]">تسلسل الحقب النبوية المباركة</h3>
              <p className="text-xs text-stone-600 dark:text-[#A2ADA7] leading-relaxed">
                تتبع الترتيب التاريخي لبعثات الأنبياء من أبي البشر آدم إلى سلالة إبراهيم ويعقوب وأسباط مصر والشام، مع إبراز المعجزات ومراكز الرسالة الإلهية.
              </p>
            </div>

            {/* Vertical Islamic Chronological Timeline */}
            <div className="relative border-r-2 border-[#CBA135]/20 mr-4 sm:mr-8 pl-1 pr-4 sm:pr-8 space-y-12 py-4">
              {TIMELINE_EVENTS.map((event, idx) => {
                const isBookmarked = bookmarks.includes(event.id);
                const fullData = getProphetData(event.id);

                return (
                  <motion.div
                    key={`timeline-${event.id}-${idx}`}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                    className="relative group pr-2"
                  >
                    {/* Ring Icon Marker */}
                    <div className={cn(
                      "absolute -right-[23px] sm:-right-[39px] top-1.5 w-10 h-10 rounded-full border border-[#CBA135]/40 flex items-center justify-center shadow-md transition-transform group-hover:scale-110",
                      event.uluAlAzm 
                        ? "bg-amber-100 dark:bg-[#CBA135]/20 text-amber-900 dark:text-[#E6C27A]" 
                        : "bg-white dark:bg-[#18362B] text-amber-800 dark:text-[#CBA135]"
                    )}>
                      <span className="text-xs font-mono font-bold">{idx + 1}</span>
                    </div>

                    {/* Timeline Card */}
                    <div 
                      onClick={() => {
                        if (fullData) {
                          haptic('medium');
                          onSelectProphet(fullData);
                        }
                      }}
                      className="cursor-pointer bg-[#0D2723] border border-[#CBA135]/30 rounded-2xl p-5 sm:p-6 shadow-md hover:shadow-[0_0_20px_rgba(203,161,53,0.2)] hover:border-[#CBA135]/60 transition-all relative overflow-hidden"
                    >
                      {/* Left color bar */}
                      <div className={cn("absolute bottom-0 left-0 w-1.5 h-full bg-[#18362B]/50")} />

                      {/* Header row within card */}
                      <div className="flex justify-between items-start gap-2 mb-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-lg sm:text-xl font-bold text-amber-950 dark:text-[#E6C27A] group-hover:text-amber-700 dark:group-hover:text-[#F3E5AB] transition-colors">
                              {event.name}
                            </h4>
                            <span className="text-[10px] sm:text-xs font-medium px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-[#091A16] text-stone-600 dark:text-[#A2ADA7] border border-[#CBA135]/20 font-serif">
                              {event.title}
                            </span>
                            {event.uluAlAzm && (
                              <span className="text-[10px] font-bold text-amber-800 dark:text-[#CBA135] bg-[#CBA135]/10 px-2 py-0.5 rounded-full border border-[#CBA135]/30 flex items-center gap-1">
                                <OfficialLogoIcon className="w-2.5 h-2.5" />
                                أولو العزم
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Card Top Action Buttons */}
                        <div className="flex items-center gap-1.5">
                          {onReadAloud && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                haptic('light');
                                const narrationText = `${event.name} - ${event.title}. ${event.desc}. الموطن: ${event.location}. المعجزة: ${event.miracleAccent}`;
                                onReadAloud(narrationText, `timeline-${event.id}`);
                              }}
                              className={cn(
                                "p-2 rounded-xl transition-all hover:scale-105 border flex items-center gap-1 text-xs font-bold font-['Tajawal']",
                                playingId === `timeline-${event.id}`
                                  ? "bg-[#CBA135] text-[#091A16] border-[#E6C27A] shadow-[0_0_12px_rgba(203,161,53,0.5)]"
                                  : "bg-[#091A16] text-[#E6C27A] hover:bg-[#18362B] border-[#CBA135]/30"
                              )}
                              title="استمع للسرد الصوتي التاريخي"
                            >
                              {playingId === `timeline-${event.id}` ? (
                                <>
                                  <Square className="w-3.5 h-3.5 fill-current text-rose-500 animate-pulse" />
                                  <span className="hidden sm:inline text-[10px]">إيقاف</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3.5 h-3.5 text-[#CBA135]" />
                                  <span className="hidden sm:inline text-[10px]">سرد</span>
                                </>
                              )}
                            </button>
                          )}

                          {/* Heart Bookmark Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              haptic('light');
                              onToggleBookmark(e, event.id);
                            }}
                            className={cn(
                              "p-2 rounded-xl transition-all hover:scale-105 border border-transparent",
                              isBookmarked 
                                ? "bg-rose-900/20 text-rose-400 border-rose-500/30" 
                                : "bg-stone-100 dark:bg-[#091A16] text-stone-600 dark:text-[#A2ADA7] hover:text-amber-700 dark:hover:text-[#CBA135] border-[#CBA135]/20"
                            )}
                          >
                            <Heart className={cn("w-4 h-4", isBookmarked && "fill-current text-rose-500")} />
                          </button>
                        </div>
                      </div>

                      {/* Description Highlight */}
                      <p className="text-sm text-stone-800 dark:text-[#E6C27A] leading-relaxed max-w-3xl mb-4 font-['Amiri'] font-medium">
                        {event.desc}
                      </p>

                      {/* Details Strip (Time, Location, Miracle) */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-[#CBA135]/20 text-xs text-stone-600 dark:text-[#A2ADA7]">
                        {/* Time Period */}
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-amber-600 dark:text-[#CBA135] shrink-0" />
                          <span><strong className="text-amber-900 dark:text-[#E6C27A]">العهد التقريبي:</strong> {event.era}</span>
                        </div>
                        {/* Location of Mission */}
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                          <span><strong className="text-amber-900 dark:text-[#E6C27A]">موطن البعثة:</strong> {event.location}</span>
                        </div>
                        {/* Major Miracle highlight */}
                        <div className="flex items-center gap-2">
                          <OfficialLogoIcon className="w-4 h-4 shrink-0" />
                          <span><strong className="text-amber-900 dark:text-[#E6C27A]">المعجزة الأبرز:</strong> {event.miracleAccent}</span>
                        </div>
                      </div>

                      {/* Explore Button */}
                      <div className="flex justify-end items-center gap-1.5 mt-4 text-xs font-bold text-amber-800 dark:text-[#CBA135] group-hover:text-amber-600 dark:group-hover:text-[#F3E5AB] group-hover:underline">
                        <span>افتح السيرة المباركة كاملة والدروس</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="familyTree"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-8"
          >
            <div className="text-center max-w-xl mx-auto space-y-2">
              <h3 className="text-xl font-bold text-amber-900 dark:text-[#E6C27A]">شجرة قرابة ونسب الأنبياء الشريفة</h3>
              <p className="text-xs text-stone-600 dark:text-[#A2ADA7] leading-relaxed">
                تأمل في تسلسل القرابة والبيوت المباركة وتفرعاتها الشامخة من آدم ونوح (أبو البشر الثاني)، مروراً بفرع خليل الله إبراهيم وجناحي نسب الرسالة العظمى.
              </p>
            </div>

            {/* Pedigree Design */}
            <div className="bg-white/80 dark:bg-[#071311]/60 border border-[#CBA135]/30 rounded-3xl p-6 sm:p-8 shadow-inner space-y-12 overflow-x-auto">
              <div className="min-w-[650px] flex flex-col items-center space-y-12">
                
                {/* Level 1: Father of Humanity */}
                <div className="flex flex-col items-center">
                  <div className="bg-amber-100 dark:bg-[#18362B] text-amber-900 dark:text-[#E6C27A] rounded-2xl px-6 py-3 shadow-[0_0_15px_rgba(203,161,53,0.15)] text-center max-w-xs border border-[#CBA135]/40">
                    <span className="text-[10px] font-bold tracking-widest text-amber-800 dark:text-[#CBA135]">الأصل والأول</span>
                    <h5 className="font-bold text-sm">آدم عليه السلام</h5>
                    <p className="text-[10px] text-stone-600 dark:text-[#A2ADA7]">أبو البشر وخليفة الله</p>
                  </div>
                  <div className="w-0.5 h-10 bg-stone-300 dark:bg-stone-605"></div>
                </div>

                {/* Level 2: Second Father after Flood */}
                <div className="flex flex-col items-center">
                  <div className="bg-emerald-600 text-white rounded-2xl px-6 py-3 shadow-md text-center max-w-xs border border-emerald-500">
                    <span className="text-[10px] font-bold tracking-widest text-emerald-200">أبو البشر الثاني والنجاة</span>
                    <h5 className="font-bold text-sm">نوح عليه السلام</h5>
                    <p className="text-[10px] text-emerald-100">شيخ المرسلين وصاحب الطوفان</p>
                  </div>
                  <div className="w-0.5 h-10 bg-stone-300 dark:bg-stone-600"></div>
                </div>

                {/* Level 3: Abrahamic Root */}
                <div className="flex flex-col items-center">
                  <div className="bg-amber-500 text-white rounded-2xl px-8 py-3.5 shadow-md text-center max-w-xs border border-amber-450 animate-pulse">
                    <span className="text-[10px] font-bold tracking-widest text-amber-100">ملتقى النبوات ومؤسس البيوت</span>
                    <h5 className="font-bold text-md">إبراهيم عليه السلام</h5>
                    <p className="text-[10px] text-amber-50">أبو الأنبياء وخليل الرحمن</p>
                  </div>
                  <div className="w-0.5 h-8 bg-stone-300 dark:bg-stone-600"></div>
                  
                  {/* Tree branch horizontal line connecting Ismail and Ishaq */}
                  <div className="w-[450px] h-0.5 bg-stone-300 dark:bg-stone-600 relative">
                    <div className="absolute left-0 top-0 w-2.5 h-2.5 rounded-full bg-emerald-500 -translate-y-1/3"></div>
                    <div className="absolute right-0 top-0 w-2.5 h-2.5 rounded-full bg-emerald-500 -translate-y-1/3"></div>
                  </div>
                </div>

                {/* Level 4: The Two Great Branches */}
                <div className="flex justify-between w-[520px] items-start">
                  
                  {/* Left branch - Ismail Side */}
                  <div className="flex flex-col items-center w-[200px]">
                    <div className="w-0.5 h-6 bg-stone-300 dark:bg-stone-600"></div>
                    <div className="bg-emerald-50 dark:bg-stone-700 border border-emerald-200 dark:border-stone-650 rounded-xl p-3 text-center w-full shadow-sm">
                      <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">الفرع الشرقي بالحجاز</span>
                      <h6 className="font-bold text-xs text-stone-800 dark:text-stone-100">إسماعيل عليه السلام</h6>
                      <p className="text-[9px] text-stone-400 dark:text-stone-400">الذبيح - فرع مكة والبيت الحرام</p>
                    </div>
                    
                    <div className="w-0.5 h-12 bg-dotted-vertical border-r border-dashed border-stone-300 dark:border-stone-600"></div>
                    
                    {/* The ultimate Prophet */}
                    <div className="bg-emerald-600 text-white rounded-2xl p-4 text-center w-full shadow-lg border border-emerald-500 scale-105 hover:cursor-pointer hover:scale-110 transition-transform">
                      <span className="text-[9px] font-bold text-emerald-200">سيد الخلق وخاتمهم</span>
                      <h6 className="font-bold text-sm text-amber-300">محمد رسول الله ﷺ</h6>
                      <p className="text-[9px] text-emerald-100 leading-tight">بعث للناس كافة بالقرآن والرحمة الشاملة</p>
                    </div>
                  </div>

                  {/* Right branch - Ishaq / Israel Side */}
                  <div className="flex flex-col items-center w-[240px]">
                    <div className="w-0.5 h-6 bg-stone-300 dark:bg-stone-600"></div>
                    <div className="bg-emerald-50 dark:bg-stone-700 border border-emerald-200 dark:border-stone-650 rounded-xl p-3 text-center w-full shadow-sm">
                      <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">الفرع الغربي بالشام وفلسطين</span>
                      <h6 className="font-bold text-xs text-stone-800 dark:text-stone-100">إسحاق عليه السلام</h6>
                      <p className="text-[9px] text-stone-400 dark:text-stone-400">سلالة أنبياء بني إسرائيل</p>
                    </div>

                    <div className="w-0.5 h-6 bg-stone-300 dark:bg-stone-600"></div>

                    {/* Israel: Yaqub */}
                    <div className="bg-stone-50 dark:bg-stone-700 border border-stone-200 dark:border-stone-600 rounded-xl p-3 text-center w-full shadow-sm">
                      <h6 className="font-bold text-xs text-stone-800 dark:text-stone-100">يعقوب عليه السلام</h6>
                      <p className="text-[9px] text-stone-400 dark:text-stone-450">إسرائيل - أبو الأسباط الـ 12</p>
                    </div>

                    <div className="w-0.5 h-6 bg-stone-300 dark:bg-stone-600"></div>

                    {/* Yusuf */}
                    <div className="bg-stone-55 dark:bg-stone-700 border border-stone-200 dark:border-text-600 rounded-xl p-3 text-center w-full shadow-sm">
                      <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 font-serif">الصخرة والملك بمصر</span>
                      <h6 className="font-bold text-xs text-stone-800 dark:text-stone-100">يوسف عليه السلام</h6>
                      <p className="text-[9px] text-stone-400 dark:text-stone-450">الصديق عظيم التفسير والرؤى</p>
                    </div>

                    <div className="w-0.5 h-8 bg-dotted-vertical border-r border-dashed border-stone-300 dark:border-stone-600"></div>

                    {/* Sibling branches for later prophets */}
                    <div className="bg-stone-100 dark:bg-stone-750 border border-stone-200/80 dark:border-stone-700 rounded-xl p-3 text-center w-full text-stone-500 dark:text-stone-400 text-[10px]">
                      ثلة مباركة من الأنبياء بالسام ومصر: <br />
                      <strong className="text-stone-700 dark:text-stone-200 font-sans">موسى، هارون، داوود، سليمان، زكريا، يحيى، وعيسى ابن مريم عليهم السلام</strong>
                    </div>
                  </div>

                </div>

              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
