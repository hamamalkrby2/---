import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, Check, RotateCcw, HelpCircle, RefreshCw, 
  Award, Trophy, TrendingUp, Clock, Flame, BookOpen, Volume2, 
  VolumeX, Zap, Play, CheckCircle2, AlertCircle, ArrowUpRight, 
  Torus, Compass, ShieldCheck 
} from 'lucide-react';
import { OfficialLogoIcon } from './OfficialAppLogo';
import { cn, haptic } from '../lib/utils';
import { db, auth } from '../firebase';
import { doc, setDoc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { PROPHETS, type Prophet } from '../constants';

// --- Question Interface ---
interface QuizQuestion {
  id: string;
  prophetId: string;
  prophetName: string;
  questionText: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

// --- Dynamic Questions Pool ---
const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    prophetId: "adam",
    prophetName: "آدم عليه السلام",
    questionText: "مع من تشارك آدم عليه السلام في السكنى أول خلقه وبدء معاشه بالجنة؟",
    options: ["السيدة حواء عليها السلام", "الملائكة الأبرار", "الولدان المخلدون"],
    correctIndex: 0,
    hint: "خلقها الله من ضلع وهو نائم لتسكن نفسه إليها.",
    explanation: "خلق الله حواء لتكون زوجة لآدم ويسكن إليها، وسكنا الجنة معاً قبل هبوطهما للأرض واستخلافهما فيها."
  },
  {
    id: "q2",
    prophetId: "adam",
    prophetName: "آدم عليه السلام",
    questionText: "ما الشجرة التي نُهي آدم وحواء عن الاقتراب منها في الجنة ووسوس لهما الشيطان بشأنها؟",
    options: ["شجرة الخلد والملك ويبلو", "شجرة الزقوم الكريهة", "الشجرة التي حددها الله لهما اختباراً"],
    correctIndex: 2,
    hint: "نهى الله عن الأكل منها، ولكن الشيطان خدعهما بالقسم الكاذب.",
    explanation: "لم يعين القرآن اسم الشجرة بل كانت نهياً واختباراً من الله، ووسوس الشيطان لهما ليأكلا منها بعد أن أقسم لهما كذباً أنه ناصح."
  },
  {
    id: "q3",
    prophetId: "idris",
    prophetName: "إدريس عليه السلام",
    questionText: "ما الحرفة وصنعة اليد التي اشتُهر بها نبي الله إدريس عليه السلام كأول من عمل بها؟",
    options: ["الخياطة وغزل الثياب", "النجارة والحدادة", "الزراعة وحراثة الأرض"],
    correctIndex: 0,
    hint: "هو أول من خط بالقلم وخاط الثياب ولبس المخيط.",
    explanation: "يُروى أن إدريس عليه السلام كان أول من خاط الثياب وصنع الإبرة، وكان يذكر الله عز وجل مع كل غرزة إبرة يخيطها."
  },
  {
    id: "q4",
    prophetId: "nuh",
    prophetName: "نوح عليه السلام",
    questionText: "ما المادة التي أمر الله سبحانه وتعالى نوحاً عليه السلام بطلاء السفينة بها لمنع تسرب المياه؟",
    options: ["القطران والزفت", "الذهب والفضة", "الشمع الطبيعي"],
    correctIndex: 0,
    hint: "مادة سوداء عازلة قوية تستخرج من صهر خامات معينة وتمنع تسرب المياه.",
    explanation: "أمر الله نوحاً بصنع الفلك وطلائها بالدسر (المسامير) والقطران لضمان صلابتها العالية ومقاومة الأمواج الطوفانية العاتية."
  },
  {
    id: "q5",
    prophetId: "nuh",
    prophetName: "نوح عليه السلام",
    questionText: "كم سنة لبث نوح عليه السلام يدعو قومه ليلاً ونهاراً وسراً وجهاراً؟",
    options: ["مائة وخمسون عاماً", "ألف سنة إلا خمسين عاماً", "خمسة آلاف عام"],
    correctIndex: 1,
    hint: "ذُكرت مدة دعوته الطويلة تحديداً في سورة العنكبوت.",
    explanation: "قال تعالى: {وَلَقَدْ أَرْسَلْنَا نُوحًا إِلَىٰ قَوْمِهِ فَلَبِثَ فِيهِمْ أَلْفَ سَنَةٍ إِلَّا خَمْسِينَ عَامًا} [العنكبوت: 14]."
  },
  {
    id: "q6",
    prophetId: "hud",
    prophetName: "هود عليه السلام",
    questionText: "ما اسم القوم الذين أُرسل إليهم نبي الله هود عليه السلام ليدعوهم للتخلي عن الأصنام؟",
    options: ["قوم عاد", "قوم ثمود", "أصحاب الأيكة"],
    correctIndex: 0,
    hint: "كانوا يتميزون بقوة جثمانية عظيمة وبناء القصور والخيام العملاقة ذات العماد.",
    explanation: "أرسل الله هوداً إلى قوم عاد الذين سكنوا الأحقاف (شبه جزيرة العرب) وتميزوا بقوتهم وجسامتهم الشديدة وغافلتهم لقدرة الله."
  },
  {
    id: "q7",
    prophetId: "salih",
    prophetName: "صالح عليه السلام",
    questionText: "ما هي المعجزة الباهرة الحية التي خرجت من الصخر لقوم ثمود بطلبهم وتحديهم بنبي الله صالح؟",
    options: ["الناقة العظيمة", "العصا السحرية", "نبع الماء العذب"],
    correctIndex: 0,
    hint: "ناقة تخرج من صخرة صماء لها شرب يوم محدد وللقوم يوم آخر.",
    explanation: "خرجت الناقة من الصخر ببيان الهي وتصديقاً لنبي الله صالح، وجعل الله لها شرب يوم معلوم ولهم شرب يوم آخر كاختبار لإيمانهم."
  },
  {
    id: "q8",
    prophetId: "ibrahim",
    prophetName: "إبراهيم عليه السلام",
    questionText: "أين وُضع إبراهيم عليه السلام كعقاب من قومه لتكسيره الأصنام، وكيف كانت النجاة؟",
    options: ["في سجن مظلم، فأضاء الكوخ برحمة الله", "في نار عظيمة، فجعلها الله برداً وسلاماً", "في بحر هائج، فحملته السلاحف إلى بر الأمان"],
    correctIndex: 1,
    hint: "قال الله للنار الحامية ببيان مهيب: {يَا نَارُ كُونِي بَرْدًا وَسَلَامًا}.",
    explanation: "ألقى قوم إبراهيم نبي الله في أتون نار عظيمة أوقدوها فترات طوال غاضبين لأصنامهم، فأمر الله النار أن تكون برداً وسلاماً عليه فلم تؤذه."
  },
  {
    id: "q9",
    prophetId: "ibrahim",
    prophetName: "إبراهيم عليه السلام",
    questionText: "من هو الغلام الحليم الذي رأى إبراهيم عليه السلام في المنام أنه يذبحه استجابة لأمر ربه؟",
    options: ["إسماعيل عليه السلام", "إسحاق عليه السلام", "يعقوب عليه السلام"],
    correctIndex: 0,
    hint: "هو الذي ساعد أباه إبراهيم في رفع قواعد البيت الحرام وغرس التوحيد بمكة المكرمة.",
    explanation: "الملة الإبراهيمية تجلت في استسلام إسماعيل عليه السلام لأمر الذبح ففداه الله بكبش عظيم نزل من السماء تخليداً لصبره ويقينه."
  },
  {
    id: "q10",
    prophetId: "ismail",
    prophetName: "إسماعيل عليه السلام",
    questionText: "ما اسم النبع المائي الذي انفجر تحت قدمي إسماعيل عليه السلام وهو طفل رضيع بالصحراء بضربة الملك؟",
    options: ["بئر زمزم", "نبع قيس", "عين العافية"],
    correctIndex: 0,
    hint: "ماء طاهر مبارك تسعى إليه أقدام الحجيج والزوار منذ عهود الأنبياء.",
    explanation: "انفجر ماء زمزم الطاهر بضربة قدَم الصبي أو جناح جبريل إغاثة لهاجر الرضيعة وإسماعيل بعد نفاد الزاد والماء بوادٍ غير ذي زرع."
  },
  {
    id: "q11",
    prophetId: "yusuf",
    prophetName: "يوسف عليه السلام",
    questionText: "ما الرؤيا الغريبة التي رآها يوسف عليه السلام في منامه وقصها على أبيه يعقوب؟",
    options: ["رأى أحد عشر كوكباً والشمس والقمر له ساجدين", "رأى حديقة غناء تطير في السماء الفسيحة", "رأى سبع بقرات يبتلعن بقرات هزيلات"],
    correctIndex: 0,
    hint: "ذُكرت الرؤيا في مطلع السورة القرآنية الكريمة التي تحمل اسمه.",
    explanation: "رأى يوسف أحد عشر كوكباً (إخوته) والشمس والقمر (والديه) يسجدون له سجود تحية ورفعة، وتحققت الرؤيا بعد سنين طويلة بمصر."
  },
  {
    id: "q12",
    prophetId: "yusuf",
    prophetName: "يوسف عليه السلام",
    questionText: "كيف ارتد بصر يعقوب عليه السلام بعد أن ابيضّت عيناه من الحزن والدموع على فراق يوسف؟",
    options: ["بإلقاء قميص يوسف على وجهه", "بشرب ماء بئر السكينة", "بدعاء وصلاة من أخوة يوسف الأحد عشر"],
    correctIndex: 0,
    hint: "قال يوسف لإخوته: {اذْهَبُوا بِقَمِيصِي هَٰذَا فَأَلْقُوهُ عَلَىٰ وَجْهِ أَبِي يَأْتِ بَصِيرًا}.",
    explanation: "أرسل يوسف قميصه المبارك مع إخوته، وعندما أُلقي على وجه أبيه يعقوب، ارتد ببطولة اللقاء ويقين النبوة بصيراً في الحال."
  },
  {
    id: "q13",
    prophetId: "ayyub",
    prophetName: "أيوب عليه السلام",
    questionText: "ما العبارة العظيمة التي دعا بها نبي الله أيوب ربه عندما اشتد عليه المرض وعظم الابتلاء لسنوات؟",
    options: ["رب إني مسني الضر وأنت أرحم الراحمين", "رب نجني وأهلي مما يعملون", "ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة"],
    correctIndex: 0,
    hint: "ضرب أروع وأعظم أمثلة الصبر والرضا بأقدار الله لقرابة ثمانية عشر عاماً.",
    explanation: "دعا أيوب ربه متأدباً راضياً {أَنِّي مَسَّنِيَ الضُّرُّ وَأَنتَ أَرْحَمُ الرَّاحِمِينَ} فأمره الله بركض الأرض لينبع نبع يغتسل منه فيشفى بدنه."
  },
  {
    id: "q14",
    prophetId: "yunus",
    prophetName: "يونس عليه السلام",
    questionText: "ما اسم المدينة العظيمة التي أُرسل إليها يونس عليه السلام في العراق والذين تابوا بكاملهم؟",
    options: ["نينوى", "بابل", "بغداد"],
    correctIndex: 0,
    hint: "تقع شمال العراق وعُرفت بخصوبة أرضها وحيازة أهلها للإيمان بعد استشعارهم العذاب.",
    explanation: "أرسل يونس عليه السلام إلى أهل نينوى، فكذبوه فغادر غاضباً، وعندما غادر رأوا دلائل العذاب فآمنوا مخلصين فكشف الله عنهم الخزي."
  },
  {
    id: "q15",
    prophetId: "shuayb",
    prophetName: "شعيب عليه السلام",
    questionText: "ما هي الظاهرة والآفة الاقتصادية التي نهى شعيب عليه السلام قومه (أصحاب مدين) عنها بشدة؟",
    options: ["تطفيف المكاييل والموازين وبخس الناس أشيائهم", "بناء الأبراج العالية من الطين", "الاحتكار الشامل للحق والماشية"],
    correctIndex: 0,
    hint: "كانوا يطففون في الكيل ويقطعون السبل ويسرقون المارة.",
    explanation: "نهى شعيب قومه مدين عن الغش والسرقة في المكاييل {وَيَا قَوْمِ أَوْفُوا الْمِكْيَالَ وَالْمِيزَانَ بِالْقِسْطِ ۖ وَلَا تَبْخَسُوا النَّاسَ أَشْيَاءَهُمْ}."
  },
  {
    id: "q16",
    prophetId: "musa",
    prophetName: "موسى عليه السلام",
    questionText: "بماذا تلقف ثعبان موسى (عصاه المعجزة) سحر وضلالات سحرة فرعون في يوم الزينة؟",
    options: ["ابتلعت وتلقفت كل حبالهم وعصيهم التي ألقوها بمكر", "أضاءت المكان بنور شديد أعمى الأبصار الكافرة", "تحولت إلى نبع ماء أغرق الأوهام والساحرين"],
    correctIndex: 0,
    hint: "قال تعالى: {فَأَلْقَىٰ مُوسَىٰ عَصَاهُ فَإِذَا هِيَ تَلْقَفُ مَا يَأْفِكُونَ}.",
    explanation: "ألقى موسى عصاه فتحولت لثعبان مبين التهم حبال وعصي السحرة وأبطل مكرهم، فخر السحرة ساجدين لرب العالمين فوراً."
  },
  {
    id: "q17",
    prophetId: "dawud",
    prophetName: "داوود عليه السلام",
    questionText: "ما المعجزة المادية والفيزيائية التي أعطاها الله لداود عليه السلام ليسهل عليه صنع الدروع والسيوف؟",
    options: ["إلانة الحديد في يده كالعجين والصلصال", "إذابة النحاس السائل كالنبع الجاري", "تسخير الطير لتشكيل المعادن الوعرة"],
    correctIndex: 0,
    hint: "قال تعالى في سورة سبأ المباركة: {وَأَلَنَّا لَهُ الْحَدِيدَ}.",
    explanation: "وهب الله داود معجزة إلانة الحديد يشكله بيديه كالعجين دون نار أو مطارق، لصنع الدروع السابغات حماية للحق والسلم."
  },
  {
    id: "q18",
    prophetId: "sulayman",
    prophetName: "سليمان عليه السلام",
    questionText: "من هي ملكة سبأ التي بهرتها الحكمة وقوة وجيش سليمان عليه السلام وأقامت التوحيد معه؟",
    options: ["بلقيس", "شجر الدر", "كليوباترا"],
    correctIndex: 0,
    hint: "رأى الهدهد عرشها العظيم باليمن وقومها يسجدون للشمس من دون الله عز وجل.",
    explanation: "بلقيس ملكة سبأ باليمن، انبهرت من علم وقوة صرح سليمان الممرّد من قوارير وأعلنت إسلامها لله رب العالمين."
  },
  {
    id: "q19",
    prophetId: "zakariyya",
    prophetName: "زكريا عليه السلام",
    questionText: "بماذا بشرت الملائكة زكريا عليه السلام وهو قائم يصلي في المحراب رغم شيخوخته وعقم امرأته؟",
    options: ["بولده يحيى عليه السلام سيداً وحصوراً ونبياً", "بنزول مائدة ثرية من السماء تكريماً له", "بالخلود الأبدي وعودة صباه ليعمر طويلاً"],
    correctIndex: 0,
    hint: "بشره الله بغلام مبارك اسمه لم يجعل له من قبل سمّياً.",
    explanation: "نادته الملائكة وهو قائم يصلي تبشره بيحيى {أَنَّ اللَّهَ يُبَشِّرُكَ بِيَحْيَىٰ مُصَدِّقًا بِكَلِمَةٍ مِّنَ اللَّهِ وَسَيِّدًا وَحَصُورًا وَنَبِيًّا مِّنَ الصَّالِحِينَ}."
  },
  {
    id: "q20",
    prophetId: "isa",
    prophetName: "عيسى عليه السلام",
    questionText: "من المعجزات الطبية العظيمة لعيسى عليه السلام بإذن ربه، ما معنى كلمة (الأكمه) في الشفاء؟",
    options: ["من وُلد أعمى فاقد البصر تماماً", "من به مرض بالجلد بقع بيضاء وسوداء", "من فقد قدرته على الكلام والنطق منذ صباه"],
    correctIndex: 0,
    hint: "كان يبرئ الأكمه والأبرص ويحيي الموتى بإذن الله للتحدي الطبي.",
    explanation: "الأكمه هو من ولد أعمى تماماً من بطن أمه، وهي من المعجزات الفارقة التي برع بها عيسى لتحدي عمالقة أطباء زمانه."
  },
  {
    id: "q21",
    prophetId: "muhammad",
    prophetName: "محمد صلى الله عليه وسلم",
    questionText: "مع من تشارك نبينا محمد صلى الله عليه وسلم الهجرة النبوية المباركة من مكة المكرمة إلى يثرب؟",
    options: ["أبو بكر الصديق رضي الله عنه", "عمر بن الخطاب رضي الله عنه", "علي بن أبي طالب رضي الله عنه"],
    correctIndex: 0,
    hint: "قال النبي لصاحبه في الغار مهدئاً جأشه: {لا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا}.",
    explanation: "رافق أبو بكر الصديق حبيبنا المصطفى بالهجرة، واختبئا بغار ثور فعمى الله أعين قريش عنهما بحزام الحفظ الإلهي."
  },
  {
    id: "q22",
    prophetId: "muhammad",
    prophetName: "محمد صلى الله عليه وسلم",
    questionText: "ما اسم الناقة المباركة التي بركت في موضع المسجد النبوي الشريف بالمدينة إعلاناً لنزوله؟",
    options: ["القصواء", "الشهباء", "العضباء"],
    correctIndex: 0,
    hint: "قال النبي صلى الله عليه وسلم للأنصار: 'دعوها فإنها مأمورة' من السماء.",
    explanation: "القصواء هي ناقة النبي التي ركبها في الهجرة، وبركت في دار أبي أيوب الأنصاري إيذاناً لبركة البناء والمسجد النبوي."
  },
  {
    id: "q23",
    prophetId: "sulayman",
    prophetName: "سليمان عليه السلام",
    questionText: "ماذا قالت النملة لرفيقاتها عندما مر سليمان وجنوده خوفاً من أن يحطموهما؟",
    options: ["يا أيها النمل ادخلوا مساكنكم لا يحطمنكم سليمان وجنوده وهم لا يشعرون", "اهربوا جميعاً للكهوف البعيدة والجبال", "اصعدوا الأغصان والورق الطائر نجاة لكم"],
    correctIndex: 0,
    hint: "فتبسم سليمان ضاحكاً من قولها ودعا الله شاكراً نعمته وسعة علمه.",
    explanation: "قالت النملة {يا أَيُّهَا النَّمْلُ ادْخُلُوا مَسَاكنَكُمْ لَا يَحْطِمَنَّكُمْ سُلَيْمَانُ وَجُنُودُهُ وَهُمْ لَا يَشْعُرُونَ} فرزقها الله حكمة التحذير الدقيق السليم."
  },
  {
    id: "q24",
    prophetId: "yunus",
    prophetName: "يونس عليه السلام",
    questionText: "ما الشجرة ذات الورق العريض المانع للحشرات التي سخرها الله ليونس للتظليل والداواة بعد مغادرة الحوت؟",
    options: ["شجرة اليقطين (القرع)", "شجرة النخيل والموز", "شجرة السدر الخضراء"],
    correctIndex: 0,
    hint: "تتميز بورق عريض ناعم لا تقربه حشرة ويمنع وهج الشمس الشديد وسريع المداواة للجلد الرقيق.",
    explanation: "أنبت الله عليه شجرة يقطين {وَأَنبَتْنَا عَلَيْهِ شَجَرَةً مِّن يَقْطِينٍ} لتحميه وتداوي جلده الملتهب بعد الخروج من بطن الحوت."
  }
];

// --- Simulated Scholar Leaders for Leaderboard baseline ---
const LEADERBOARD_SCHOLARS = [
  { name: "الإمام البخاري 📜", points: 2850, badge: "شيخ الحفاظ" },
  { name: "ابن كثير الدمشقي 📖", points: 2120, badge: "مفسر الأثر" },
  { name: "عبدالله بن عمر 🌴", points: 1840, badge: "صاحب السنة" },
  { name: "الإمام السرخسي 🖋️", points: 1530, badge: "منارة الفقه" },
  { name: "الإمام السيوطي 📚", points: 1120, badge: "عالم السِيَر" }
];

interface ProphetQuizzesViewProps {
  onClose: () => void;
}

export default function ProphetQuizzesView({ onClose }: ProphetQuizzesViewProps) {
  // --- Game State Engine ---
  const [quizMode, setQuizMode] = useState<'lobby' | 'quiz' | 'submitting' | 'result'>('lobby');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'single' | 'daily'>('all');
  const [targetProphetId, setTargetProphetId] = useState<string>('all');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  
  // Quiz running variables
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState<boolean>(false);
  const [scoreCount, setScoreCount] = useState<number>(0);
  const [xpGained, setXpGained] = useState<number>(0);
  const [wrongStreakCount, setWrongStreakCount] = useState<number>(0);
  
  // Stats / Profile parameters
  const [points, setPoints] = useState<number>(() => {
    return parseInt(localStorage.getItem('quizzes_total_points') || '0', 10);
  });
  const [quizzesTaken, setQuizzesTaken] = useState<number>(() => {
    return parseInt(localStorage.getItem('quizzes_taken_count') || '0', 10);
  });
  const [correctAnswers, setCorrectAnswers] = useState<number>(() => {
    return parseInt(localStorage.getItem('quizzes_correct_answers') || '0', 10);
  });
  const [totalQuestionsAttempted, setTotalQuestionsAttempted] = useState<number>(() => {
    return parseInt(localStorage.getItem('quizzes_total_questions') || '0', 10);
  });
  const [streak, setStreak] = useState<number>(() => {
    return parseInt(localStorage.getItem('quizzes_daily_streak') || '0', 10);
  });
  const [lastQuizDate, setLastQuizDate] = useState<string>(() => {
    return localStorage.getItem('quizzes_last_quiz_date') || '';
  });

  // Sound and Haptic config
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return localStorage.getItem('quizzes_sound_enabled') !== 'false';
  });

  // Lifelines / Helpers status
  const [lifelineFiftyFifty, setLifelineFiftyFifty] = useState<boolean>(true); // One use per quiz
  const [lifelineHint, setLifelineHint] = useState<boolean>(true); // One use per question
  const [showHintModal, setShowHintModal] = useState<boolean>(false);
  const [disabledOptions, setDisabledOptions] = useState<number[]>([]);

  // Timer parameters
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [floatingIndicator, setFloatingIndicator] = useState<{ show: boolean; text: string; success: boolean } | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // User state from Firebase
  const [user, setUser] = useState<any>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // --- Auth / Sync Listener ---
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Fetch values from first doc securely if available to sync with local
        try {
          const docRef = doc(db, 'quizProfiles', currentUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setPoints(data.totalPoints ?? 0);
            setQuizzesTaken(data.quizzesTaken ?? 0);
            setCorrectAnswers(data.correctAnswers ?? 0);
            setTotalQuestionsAttempted(data.totalQuestions ?? 0);
            setStreak(data.streak ?? 0);
            setLastQuizDate(data.lastQuizDate ?? '');
            
            // Sync locally
            localStorage.setItem('quizzes_total_points', (data.totalPoints ?? 0).toString());
            localStorage.setItem('quizzes_taken_count', (data.quizzesTaken ?? 0).toString());
            localStorage.setItem('quizzes_correct_answers', (data.correctAnswers ?? 0).toString());
            localStorage.setItem('quizzes_total_questions', (data.totalQuestions ?? 0).toString());
            localStorage.setItem('quizzes_daily_streak', (data.streak ?? 0).toString());
            localStorage.setItem('quizzes_last_quiz_date', data.lastQuizDate ?? '');
          }
        } catch (err) {
          console.warn("Could not fetch quiz profile database syncing:", err);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Sync to localstorage
  useEffect(() => {
    localStorage.setItem('quizzes_total_points', points.toString());
    localStorage.setItem('quizzes_taken_count', quizzesTaken.toString());
    localStorage.setItem('quizzes_correct_answers', correctAnswers.toString());
    localStorage.setItem('quizzes_total_questions', totalQuestionsAttempted.toString());
    localStorage.setItem('quizzes_daily_streak', streak.toString());
    localStorage.setItem('quizzes_last_quiz_date', lastQuizDate);
    localStorage.setItem('quizzes_sound_enabled', soundEnabled ? 'true' : 'false');
  }, [points, quizzesTaken, correctAnswers, totalQuestionsAttempted, streak, lastQuizDate, soundEnabled]);

  // --- Timer Tick Component ---
  useEffect(() => {
    if (timerActive && timeLeft > 0 && !hasAnswered) {
      timerIntervalRef.current = setTimeout(() => {
        setTimeLeft(prev => prev - 1);
        if (timeLeft <= 5) {
          playAudioClick(350, 'sine', 0.05); // clicking countdown
        }
      }, 1000);
    } else if (timeLeft === 0 && !hasAnswered) {
      handleTimeOut();
    }
    return () => {
      if (timerIntervalRef.current) clearTimeout(timerIntervalRef.current);
    };
  }, [timerActive, timeLeft, hasAnswered]);

  // --- HTML Canvas Sizing or Dynamic Audio Synthesizer ---
  const playAudioClick = (freq: number = 220, type: OscillatorType = 'triangle', duration: number = 0.05) => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio feedback context failure", e);
    }
  };

  const playSuccessChime = () => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const now = ctx.currentTime;
      const notes = [329.63, 392.00, 523.25, 659.25]; // E4, G4, C5, E5
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.1);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.12, now + i * 0.1 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.5);
      });
    } catch (e) {}
  };

  const playFailureBuzz = () => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.2);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(now + 0.3);
    } catch (e) {}
  };

  // --- Helper: Get rank title ---
  const getRankTitle = (pts: number) => {
    if (pts >= 1000) return { title: "فارس السير الأكبر 🏆", color: "text-amber-600 border-amber-500 bg-amber-500/5" };
    if (pts >= 600) return { title: "رائد قصص الأنبياء 🛡️", color: "text-emerald-600 border-emerald-500 bg-emerald-500/5" };
    if (pts >= 300) return { title: "باحث متبحر في الأثر 📜", color: "text-indigo-600 border-indigo-500 bg-indigo-500/5" };
    if (pts >= 100) return { title: "مستكشف السير الفاضل ✨", color: "text-blue-600 border-blue-500 bg-blue-500/5" };
    return { title: "باحث سيرة مبتدئ 🌱", color: "text-stone-500 border-stone-300 bg-stone-500/5" };
  };

  // --- Handle timeout ---
  const handleTimeOut = () => {
    haptic('heavy');
    setSelectedAnswer(null);
    setHasAnswered(true);
    setTimerActive(false);
    playFailureBuzz();
    setWrongStreakCount(prev => prev + 1);
  };

  // --- Start Quiz Engine ---
  const startQuiz = () => {
    haptic('medium');
    playAudioClick(445, 'triangle', 0.1);
    
    // Select questions
    let filtered = [...QUIZ_QUESTIONS];
    if (selectedCategory === 'single' && targetProphetId !== 'all') {
      filtered = QUIZ_QUESTIONS.filter(q => q.prophetId === targetProphetId);
      if (filtered.length === 0) {
        // Fallback to all if no questions
        filtered = [...QUIZ_QUESTIONS];
      }
    } else if (selectedCategory === 'daily') {
      // Rotating static seed for daily quiz based on day
      const day = new Date().getDate();
      const seed = day % QUIZ_QUESTIONS.length;
      filtered = [
        QUIZ_QUESTIONS[seed],
        QUIZ_QUESTIONS[(seed + 3) % QUIZ_QUESTIONS.length],
        QUIZ_QUESTIONS[(seed + 7) % QUIZ_QUESTIONS.length],
        QUIZ_QUESTIONS[(seed + 11) % QUIZ_QUESTIONS.length],
        QUIZ_QUESTIONS[(seed + 15) % QUIZ_QUESTIONS.length]
      ];
    } else {
      // Randomly shuffle all questions and pick 5
      filtered = QUIZ_QUESTIONS.sort(() => 0.5 - Math.random()).slice(0, 5);
    }

    // Set maximum of 5 questions or available length
    const limitQuestions = filtered.slice(0, 5);
    setQuizQuestions(limitQuestions);
    
    // Reset indices
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setHasAnswered(false);
    setScoreCount(0);
    setXpGained(0);
    setDisabledOptions([]);
    setLifelineFiftyFifty(true);
    setLifelineHint(true);
    setWrongStreakCount(0);
    
    // Setup Timer
    const t = difficulty === 'easy' ? 99999 : difficulty === 'medium' ? 18 : 10;
    setTimeLeft(t);
    setTimerActive(difficulty !== 'easy');
    setQuizMode('quiz');
  };

  // --- Choose Answer Option ---
  const selectOption = (optIdx: number) => {
    if (hasAnswered) return;
    haptic('light');
    setSelectedAnswer(optIdx);
    setHasAnswered(true);
    setTimerActive(false);

    const question = quizQuestions[currentIndex];
    const isCorrect = optIdx === question.correctIndex;

    if (isCorrect) {
      setScoreCount(prev => prev + 1);
      playSuccessChime();
      
      // Calculate Points based on difficulty and bonuses
      let basePoints = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 20 : 40;
      // Double points for daily mode
      if (selectedCategory === 'daily') basePoints *= 2;
      
      setXpGained(prev => prev + basePoints);
      
      // floating indicator animation
      setFloatingIndicator({
        show: true,
        text: `+${basePoints} XP`,
        success: true
      });
      setTimeout(() => setFloatingIndicator(null), 1500);
      setWrongStreakCount(0);
    } else {
      playFailureBuzz();
      setWrongStreakCount(prev => prev + 1);
      
      // Negative points for hard difficulty
      if (difficulty === 'hard') {
        setXpGained(prev => Math.max(0, prev - 10));
        setFloatingIndicator({
          show: true,
          text: `-10 XP`,
          success: false
        });
        setTimeout(() => setFloatingIndicator(null), 1500);
      }
    }
  };

  // --- Lifelines Action ---
  const applyFiftyFifty = () => {
    if (!lifelineFiftyFifty || hasAnswered) return;
    haptic('medium');
    playAudioClick(600, 'sine', 0.1);
    
    const correctIdx = quizQuestions[currentIndex].correctIndex;
    // Collect wrong index positions
    const wrongIndices = [0, 1, 2].filter(idx => idx !== correctIdx);
    // Shuffle wrong indices and choose two to hide, leaving one wrong and one right
    const shuffledWrong = wrongIndices.sort(() => 0.5 - Math.random());
    const hiddenOptions = shuffledWrong.slice(0, 2);
    
    setDisabledOptions(hiddenOptions);
    setLifelineFiftyFifty(false);
  };

  const applyHint = () => {
    if (!lifelineHint || hasAnswered) return;
    haptic('light');
    playAudioClick(520, 'sine', 0.08);
    setShowHintModal(true);
    setLifelineHint(false);
  };

  // --- Next Question / Finish Quiz ---
  const handleNext = () => {
    haptic('medium');
    playAudioClick(400, 'triangle', 0.05);
    setDisabledOptions([]);

    if (currentIndex + 1 < quizQuestions.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setHasAnswered(false);
      
      // Restart Timer
      const t = difficulty === 'easy' ? 99999 : difficulty === 'medium' ? 18 : 10;
      setTimeLeft(t);
      setTimerActive(difficulty !== 'easy');
    } else {
      // Complete and save results
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    setQuizMode('submitting');
    haptic('heavy');
    
    // Overall calculations
    const finalPoints = points + xpGained;
    const finalQuizzes = quizzesTaken + 1;
    const finalCorrectAns = correctAnswers + scoreCount;
    const finalTotalQuestions = totalQuestionsAttempted + quizQuestions.length;
    
    // Streak calculation
    let finalStreak = streak;
    const todayStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    
    if (lastQuizDate === '') {
      finalStreak = 1;
    } else {
      const lastDate = new Date(lastQuizDate);
      const todayDate = new Date(todayStr);
      const diffMs = todayDate.getTime() - lastDate.getTime();
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        finalStreak += 1;
      } else if (diffDays > 1) {
        finalStreak = 1; // Streak broken
      }
    }

    // Save states locally
    setPoints(finalPoints);
    setQuizzesTaken(finalQuizzes);
    setCorrectAnswers(finalCorrectAns);
    setTotalQuestionsAttempted(finalTotalQuestions);
    setStreak(finalStreak);
    setLastQuizDate(todayStr);

    // Sync to Firestore if user logged in
    if (auth.currentUser) {
      try {
        const userId = auth.currentUser.uid;
        
        // 1. Update overall Profile
        const profileRef = doc(db, 'quizProfiles', userId);
        const profilePayload = {
          userId,
          totalPoints: finalPoints,
          quizzesTaken: finalQuizzes,
          correctAnswers: finalCorrectAns,
          totalQuestions: finalTotalQuestions,
          streak: finalStreak,
          lastQuizDate: todayStr,
          unlockedBadges: [getRankTitle(finalPoints).title],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };

        // Enforce using isValidQuizProfile and strict rules
        await setDoc(profileRef, profilePayload, { merge: true });

        // 2. Add detailed quiz attempt
        const attemptCollectionRef = collection(db, 'quizAttempts');
        const attemptId = `attempt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const attemptPayload = {
          id: attemptId,
          userId,
          prophetId: selectedCategory === 'single' ? targetProphetId : selectedCategory === 'daily' ? 'daily' : 'grand',
          prophetName: selectedCategory === 'single' ? PROPHETS.find(p => p.id === targetProphetId)?.name || 'سورة نبوية' : selectedCategory === 'daily' ? 'مسابقة الفرسان اليومية' : 'التحدي الإيماني الشامل',
          score: scoreCount,
          totalCount: quizQuestions.length,
          pointsEarned: xpGained,
          difficulty,
          createdAt: serverTimestamp()
        };

        await addDoc(attemptCollectionRef, attemptPayload);
      } catch (err: any) {
        console.error("Firestore update failed, relying on local backup:", err);
      }
    }

    setQuizMode('result');
    playSuccessChime();
  };

  // --- Reset All stats (debug / new day) ---
  const handleResetScores = () => {
    if (confirm('هل أنت متأكد من رغبتك في إعادة ضبط نقاطك وسجلاتك بالكامل؟')) {
      haptic('medium');
      setPoints(0);
      setQuizzesTaken(0);
      setCorrectAnswers(0);
      setTotalQuestionsAttempted(0);
      setStreak(0);
      setLastQuizDate('');
      
      if (auth.currentUser) {
        try {
          const profileRef = doc(db, 'quizProfiles', auth.currentUser.uid);
          setDoc(profileRef, {
            userId: auth.currentUser.uid,
            totalPoints: 0,
            quizzesTaken: 0,
            correctAnswers: 0,
            totalQuestions: 0,
            streak: 0,
            lastQuizDate: '',
            unlockedBadges: ["باحث سيرة مبتدئ 🌱"],
            updatedAt: serverTimestamp()
          }, { merge: true });
        } catch (e) {}
      }
    }
  };

  // --- Dynamic statistics parameters ---
  const correctRatio = totalQuestionsAttempted > 0 ? Math.round((correctAnswers / totalQuestionsAttempted) * 100) : 0;
  const userRank = getRankTitle(points);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="space-y-6 sm:space-y-8 bg-[#0D2723] p-4 sm:p-8 rounded-[2rem] border border-[#CBA135]/40 text-right max-w-5xl mx-auto shadow-2xl font-['Tajawal']"
    >
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/60 dark:border-stone-800 pb-5">
        <div className="flex items-center gap-3 justify-end sm:justify-start w-full sm:w-auto">
          <div className="p-2.5 rounded-2xl bg-amber-500 text-white shadow-md relative overflow-hidden order-1 sm:order-none">
            <Trophy className="w-6 h-6 animate-pulse" />
          </div>
          <div className="text-right">
            <h2 className="text-xl sm:text-2xl font-black text-stone-850 dark:text-stone-100 font-sans">
              قسم المسابقات والاختبارات الإيمانية
            </h2>
            <p className="text-xs text-stone-400 mt-1">
              أبدع وسابِق في قصص الأنبياء وسيرهم العطرة لجمع النقاط والحصول على الأوسمة الإيمانية
            </p>
          </div>
        </div>
        
        <button
          onClick={onClose}
          className="px-4 py-2 hover:bg-stone-100 dark:hover:bg-stone-800 dark:text-stone-300 rounded-xl transition text-xs sm:text-sm font-bold border border-stone-200 dark:border-stone-700 self-start sm:self-auto flex items-center gap-1.5 h-10 shadow-sm justify-center w-full sm:w-auto"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {/* --- 1. LOBBY / DASHBOARD VIEW --- */}
        {quizMode === 'lobby' && (
          <motion.div
            key="quiz-mode-lobby"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Right: Select Quiz Mode / Settings */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Grand Banner and streak alert */}
              {streak > 0 && (
                <div className="bg-gradient-to-r from-amber-500/10 to-transparent border border-amber-500/20 p-4 rounded-2xl flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Flame className="w-5 h-5 text-amber-500 fill-amber-500 animate-bounce" />
                    <span className="text-sm font-bold text-stone-800 dark:text-stone-200">
                      نشاطك متصل ومستمر لـ {streak} أيام متتالية! لا تفقد قوتك اليوم.
                    </span>
                  </div>
                  <span className="text-xs bg-amber-500 text-white font-black px-2 py-0.5 rounded-full select-none">بطل اليوم 🔥</span>
                </div>
              )}

              {/* Modes Selection Grid */}
              <div className="space-y-4">
                <span className="text-stone-400 block font-bold text-xs">اختر أحد مستويات التحدي:</span>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Mode 1: Daily Knight */}
                  <button
                    onClick={() => { setSelectedCategory('daily'); haptic('light'); }}
                    className={cn(
                      "p-5 rounded-2xl border text-right transition-all flex flex-col justify-between h-44 group relative overflow-hidden",
                      selectedCategory === 'daily'
                        ? "bg-amber-500/5 border-amber-500/40 shadow-inner"
                        : "bg-white dark:bg-stone-850 hover:bg-stone-100/50 dark:hover:bg-stone-800/50 border-stone-200 dark:border-stone-800/80"
                    )}
                  >
                    <div className="absolute -left-4 -top-4 opacity-5 text-amber-500 rotate-12 transition-transform group-hover:scale-110">
                      <Flame className="w-24 h-24" />
                    </div>
                    <div className="z-10 space-y-2">
                      <div className="flex items-center gap-2">
                        <Flame className={cn("w-5 h-5", selectedCategory === 'daily' ? "text-amber-500" : "text-stone-400")} />
                        <h4 className="font-extrabold text-stone-800 dark:text-stone-100 text-base">فرسان السيرة اليومي</h4>
                      </div>
                      <p className="text-xs text-stone-450 dark:text-stone-400 leading-relaxed font-sans">
                        خمسة أسئلة يومية متجددة، تمنحك مضاعفة متكاملة للنقاط لترسيخ حفظك واستخراج المواعظ.
                      </p>
                    </div>
                    <span className="text-[10px] font-black mt-3 text-amber-600 dark:text-amber-400 group-hover:underline">نقاط مضاعفة ⚠️</span>
                  </button>

                  {/* Mode 2: Grand Multi-Prophet */}
                  <button
                    onClick={() => { setSelectedCategory('all'); haptic('light'); }}
                    className={cn(
                      "p-5 rounded-2xl border text-right transition-all flex flex-col justify-between h-44 group relative overflow-hidden",
                      selectedCategory === 'all'
                        ? "bg-emerald-500/5 border-emerald-500/40 shadow-inner"
                        : "bg-white dark:bg-stone-850 hover:bg-stone-100/50 dark:hover:bg-stone-800/50 border-stone-200 dark:border-stone-800/80"
                    )}
                  >
                    <div className="absolute -left-4 -top-4 opacity-5 text-emerald-500 rotate-12 transition-transform group-hover:scale-110">
                      <Compass className="w-24 h-24" />
                    </div>
                    <div className="z-10 space-y-2">
                      <div className="flex items-center gap-2">
                        <Compass className={cn("w-5 h-5", selectedCategory === 'all' ? "text-emerald-500" : "text-stone-400")} />
                        <h4 className="font-extrabold text-stone-800 dark:text-stone-100 text-base">التحدي الروتيني الشامل</h4>
                      </div>
                      <p className="text-xs text-stone-450 dark:text-stone-400 leading-relaxed font-sans">
                        أسئلة عشوائية تسحب من كامل بنك الأسئلة الشمولي لكافة الأنبياء عليهم السلام لتحدي الحفظ.
                      </p>
                    </div>
                    <span className="text-[10px] font-black mt-3 text-emerald-600 dark:text-emerald-400 group-hover:underline">متنوع ومتجدد 🧭</span>
                  </button>

                  {/* Mode 3: Single Prophet */}
                  <button
                    onClick={() => { setSelectedCategory('single'); haptic('light'); }}
                    className={cn(
                      "p-5 rounded-2xl border text-right transition-all flex flex-col justify-between h-44 group relative overflow-hidden",
                      selectedCategory === 'single'
                        ? "bg-indigo-500/5 border-indigo-500/40 shadow-inner"
                        : "bg-white dark:bg-stone-850 hover:bg-stone-100/50 dark:hover:bg-stone-800/50 border-stone-200 dark:border-stone-800/80"
                    )}
                  >
                    <div className="absolute -left-4 -top-4 opacity-5 text-indigo-500 rotate-12 transition-transform group-hover:scale-110">
                      <BookOpen className="w-24 h-24" />
                    </div>
                    <div className="z-10 space-y-2">
                      <div className="flex items-center gap-2">
                        <BookOpen className={cn("w-5 h-5", selectedCategory === 'single' ? "text-indigo-500" : "text-stone-400")} />
                        <h4 className="font-extrabold text-stone-800 dark:text-stone-100 text-base">اختبار السيرة الفردي</h4>
                      </div>
                      <p className="text-xs text-stone-450 dark:text-stone-400 leading-relaxed font-sans">
                        اختبر معلوماتك لقصة نبي واحد تحدده بدقة لترسيخ ما قرأته أو استمعت إليه للتو.
                      </p>
                    </div>
                    <span className="text-[10px] font-black mt-3 text-indigo-600 dark:text-indigo-400 group-hover:underline">محدد لكل نبي 📚</span>
                  </button>
                </div>
              </div>

              {/* Dynamic subselection based on category */}
              {selectedCategory === 'single' && (
                <motion.div
                  key="single-prophet-selector-panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="bg-white dark:bg-stone-850 border border-stone-200 dark:border-stone-800/80 p-5 rounded-2xl shadow-sm text-right space-y-3"
                >
                  <label className="text-xs font-bold text-stone-500">اختر نبي الله للتركيز والامتحان:</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-[170px] overflow-y-auto pr-1">
                    <button
                      onClick={() => { setTargetProphetId('all'); haptic('light'); }}
                      className={cn(
                        "py-2 font-sans px-3 text-xs rounded-xl border font-extrabold text-center transition-all",
                        targetProphetId === 'all'
                          ? "bg-stone-900 border-stone-950 text-white dark:bg-stone-700 dark:border-stone-600"
                          : "bg-stone-50 dark:bg-stone-900 border-stone-200 dark:border-stone-800 dark:text-stone-300"
                      )}
                    >
                      عشوائي ومفتوع
                    </button>
                    {PROPHETS.map((prophet) => (
                      <button
                        key={`quiz-target-prophet-${prophet.id}`}
                        onClick={() => { setTargetProphetId(prophet.id); haptic('light'); }}
                        className={cn(
                          "py-2 font-sans px-3 text-xs rounded-xl border font-bold text-center transition-all",
                          targetProphetId === prophet.id
                            ? "bg-indigo-600 border-indigo-700 text-white dark:bg-indigo-700 dark:border-indigo-600"
                            : "bg-stone-50 dark:bg-stone-900 border-stone-200 dark:border-stone-800 dark:text-stone-300 hover:bg-stone-100"
                        )}
                      >
                        {prophet.name}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 3: Choose Difficulty */}
              <div className="bg-white dark:bg-stone-850 p-5 rounded-3xl border border-stone-200 dark:border-stone-800/80 shadow-sm space-y-4">
                <div className="flex items-center gap-2 justify-end sm:justify-start">
                  <span className="text-xs font-bold text-stone-400">تحجيم مستوى الصعوبة ونوع التجربة:</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'easy', title: 'سهل 🟢', detail: "ثبات 10 نقاط | لا خسارة نقاط | مساعدات حرة" },
                    { id: 'medium', title: 'متوسط 🟡', detail: "ثبات 20 نقطة | 18 ثانية للجواب | إجابتين تحذف" },
                    { id: 'hard', title: 'صعب 🔥', detail: "عز 40 نقطة | 10 ثواني فقط | الخطأ ينقص 10 نقاط" }
                  ].map((level) => (
                    <button
                      key={`quiz-level-${level.id}`}
                      onClick={() => { setDifficulty(level.id as any); haptic('light'); }}
                      className={cn(
                        "p-4 rounded-2xl border text-center transition-all flex flex-col justify-between items-center gay-2",
                        difficulty === level.id
                          ? "bg-stone-905 border-stone-950 text-white dark:bg-stone-750 dark:border-stone-700 shadow-sm"
                          : "bg-stone-50 dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-100"
                      )}
                    >
                      <span className="font-extrabold text-sm">{level.title}</span>
                      <span className="text-[9px] opacity-75 hidden sm:inline font-sans mt-1">{level.detail}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Start Trigger Component Button */}
              <motion.button
                key="start-quiz-trigger-btn"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={startQuiz}
                className="w-full py-4.5 bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-lg rounded-2xl shadow-lg border border-emerald-500/20 flex items-center justify-center gap-2"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>ابدأ الآن التحدي التفاعلي الكبير</span>
              </motion.button>

            </div>

            {/* Left: User Progress Dashboard & Leaderboard mock */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Profile Card Summary */}
              <div className="bg-gradient-to-br from-white to-stone-50/50 dark:from-stone-855 dark:to-stone-900 border border-stone-200/80 dark:border-stone-800 p-6 rounded-3xl shadow-sm text-right space-y-5">
                <div className="flex items-center gap-3 justify-end border-b pb-4">
                  <div>
                    <h3 className="font-sans font-black text-stone-850 dark:text-stone-50 text-base">
                      {user ? user.displayName || 'قارئ السيرة' : 'ضيف كريم'}
                    </h3>
                    <span className={cn("text-[10px] font-sans font-extrabold px-2.5 py-0.5 rounded-full border border-current", userRank.color)}>
                      {userRank.title}
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-stone-100 dark:bg-stone-800 border-2 border-amber-500 flex items-center justify-center text-xl shadow-md">
                    👑
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white dark:bg-stone-850/60 p-3 rounded-2xl border shadow-subtle select-none">
                    <span className="text-[10px] text-stone-400 font-extrabold block">مجموع نقاطك</span>
                    <span className="text-2xl font-black text-stone-800 dark:text-stone-100 font-mono block mt-1">{points} XP</span>
                  </div>
                  <div className="bg-white dark:bg-stone-850/60 p-3 rounded-2xl border shadow-subtle select-none">
                    <span className="text-[10px] text-stone-400 font-extrabold block">اجتياز سليم</span>
                    <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono block mt-1">{correctRatio}%</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between border-b pb-1 border-dashed">
                    <span className="font-mono font-bold dark:text-stone-220">{quizzesTaken} اختبار</span>
                    <span className="text-stone-400">مجموع الجلسات الفائتة:</span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-1 border-dashed">
                    <span className="font-mono font-bold dark:text-stone-220">{correctAnswers} / {totalQuestionsAttempted}</span>
                    <span className="text-stone-400">إجمالي الأجوبة الصحيحة:</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className={cn(
                      "p-2 rounded-xl border transition flex items-center justify-center gap-1.5 font-sans font-bold shadow-sm text-xs",
                      soundEnabled
                        ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-250 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400"
                        : "bg-stone-100 dark:bg-stone-800 border-stone-200 dark:border-stone-750 text-stone-400"
                    )}
                  >
                    {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    <span>{soundEnabled ? 'صوت المراجعة مفعل' : 'صوت صامت'}</span>
                  </button>
                  
                  <button
                    onClick={handleResetScores}
                    className="text-[10px] text-rose-500 hover:underline flex items-center gap-1 py-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>تصفير إحصائياتي</span>
                  </button>
                </div>
              </div>

              {/* Leaderboard Section */}
              <div className="bg-white dark:bg-stone-850 p-5 rounded-3xl border border-stone-200 dark:border-stone-800/80 shadow-sm text-right space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="text-[10px] uppercase font-bold text-amber-500">الأسبوعي ⚡</span>
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-bold text-sm">لوحة فرسان السيرة</h4>
                    <Award className="w-4 h-4 text-amber-500" />
                  </div>
                </div>

                <div className="space-y-2">
                  {/* Dynamic user location logic */}
                  {LEADERBOARD_SCHOLARS.map((scholar, idx) => (
                    <div
                      key={`scholar-${scholar.name || idx}-${idx}`}
                      className="p-2.5 rounded-xl border border-stone-100 dark:border-stone-800/40 bg-stone-50/40 dark:bg-stone-900/10 flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="font-sans font-black text-stone-800 dark:text-stone-300">{scholar.points} XP</span>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <span className="font-bold block text-stone-800 dark:text-stone-100">{scholar.name}</span>
                          <span className="text-[9px] text-stone-400">{scholar.badge}</span>
                        </div>
                        <span className="w-5 h-5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-500 flex items-center justify-center font-bold text-[10px]">
                          {idx + 1}
                        </span>
                      </div>
                    </div>
                  ))}

                  {/* Highlight current user in rank list */}
                  <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/5 flex items-center justify-between gap-3 text-xs dynamic-user-row animate-pulse">
                    <span className="font-sans font-black text-amber-600 dark:text-amber-400">{points} XP</span>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <span className="font-extrabold block text-stone-900 dark:text-stone-50">أنت ({user ? user.displayName?.split(' ')[0] || 'قارئ مبهر' : 'ضيف كريم'})</span>
                        <span className="text-[9px] text-amber-650 font-bold">{userRank.title}</span>
                      </div>
                      <span className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-[10px]">
                        *
                      </span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* --- 2. ACTIVE QUIZ PLAYGROUND VIEW --- */}
        {quizMode === 'quiz' && quizQuestions.length > 0 && (
          <motion.div
            key="quiz-mode-active"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="max-w-3xl mx-auto space-y-6"
          >
            {/* Top Indicator / Timer progress bar */}
            <div className="flex items-center justify-between text-xs font-bold bg-white dark:bg-stone-850 p-4 rounded-2xl border border-stone-200 dark:border-stone-800">
              {/* Timer indicator */}
              <div className="flex items-center gap-1.5 shrink-0">
                <Clock className={cn("w-4 h-4 animate-spin-slow", timeLeft <= 5 ? "text-rose-500 animate-pulse" : "text-stone-400")} />
                <span className={cn("font-mono text-sm", timeLeft <= 5 ? "text-rose-500" : "text-stone-700 dark:text-stone-300")}>
                  {difficulty === 'easy' ? 'مفتوح (سهل)' : `${timeLeft} ثانية`}
                </span>
              </div>

              {/* Progress counter */}
              <div className="flex items-center gap-1 text-[13px]">
                <span className="text-stone-400">/ {quizQuestions.length}</span>
                <span className="font-bold text-stone-900 dark:text-stone-150">{currentIndex + 1}</span>
                <span className="text-stone-400">السؤال:</span>
              </div>
            </div>

            {/* Visual Linear Progress */}
            <div className="w-full h-2 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
              <motion.div
                key="quiz-linear-progress-bar"
                initial={{ width: 0 }}
                animate={{ width: `${((currentIndex + 1) / quizQuestions.length) * 100}%` }}
                className="h-full bg-emerald-500 rounded-full"
              />
            </div>

            {/* Floating indicator anim (+20 xp or similar) */}
            <AnimatePresence>
              {floatingIndicator?.show && (
                <motion.div
                  key="quiz-floating-indicator"
                  initial={{ opacity: 0, y: 10, scale: 0.8 }}
                  animate={{ opacity: 1, y: -20, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className={cn(
                    "absolute left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full font-black text-sm shadow-md flex items-center gap-1",
                    floatingIndicator.success ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                  )}
                >
                  {floatingIndicator.success ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{floatingIndicator.text}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quiz Body Card */}
            <div className="bg-white dark:bg-stone-850 p-6 sm:p-10 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xl relative overflow-hidden">
              {/* Backglow ornament */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

              <div className="text-right space-y-6">
                
                {/* Prophet Source badge */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-400 text-xs font-black select-none">
                  <Compass className="w-3.5 h-3.5" />
                  <span>قصة {quizQuestions[currentIndex].prophetName}</span>
                </div>

                {/* Question Text */}
                <h3 className="text-lg sm:text-2xl font-black text-stone-900 dark:text-stone-50 leading-snug">
                  {quizQuestions[currentIndex].questionText}
                </h3>

                {/* Multiple choice Option list */}
                <div className="space-y-3.5">
                  {quizQuestions[currentIndex].options.map((option, oIdx) => {
                    const isSelected = selectedAnswer === oIdx;
                    const isCorrect = oIdx === quizQuestions[currentIndex].correctIndex;
                    const isDisabled = disabledOptions.includes(oIdx);
                    
                    return (
                      <motion.button
                        key={`quiz-opt-${currentIndex}-${oIdx}`}
                        disabled={hasAnswered || isDisabled}
                        whileHover={!hasAnswered && !isDisabled ? { x: -6, scale: 1.01 } : {}}
                        onClick={() => selectOption(oIdx)}
                        className={cn(
                          "w-full p-4.5 rounded-2xl border text-right transition-all text-sm sm:text-base font-sans font-extrabold flex items-center justify-between",
                          isDisabled
                            ? "opacity-20 pointer-events-none select-none grayscale cursor-not-allowed bg-stone-100 border-stone-100 text-stone-300 dark:bg-stone-900 dark:border-transparent dark:text-stone-700"
                            : hasAnswered
                              ? isCorrect
                                ? "bg-emerald-500 text-white border-emerald-600 shadow-lg"
                                : isSelected
                                  ? "bg-rose-500 text-white border-rose-600 shadow-md"
                                  : "bg-stone-50 dark:bg-stone-900 text-stone-400 dark:text-stone-500 border-stone-100 dark:border-stone-800 opacity-60"
                              : "bg-stone-50 dark:bg-stone-900 border-stone-200/80 dark:border-stone-800 dark:text-stone-200 hover:bg-stone-100/80 dark:hover:bg-stone-800/80 active:bg-stone-200"
                        )}
                      >
                        {/* Check mark or error icon icon */}
                        {hasAnswered && isCorrect && (
                          <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-white" />
                        )}
                        {hasAnswered && oIdx === selectedAnswer && !isCorrect && (
                          <AlertCircle className="w-5 h-5 flex-shrink-0 text-white" />
                        )}
                        {!hasAnswered && (
                          <span className="w-6 h-6 rounded-lg bg-stone-200 dark:bg-stone-800 flex items-center justify-center font-mono text-xs text-stone-500 dark:text-stone-400 select-none">
                            {oIdx + 1}
                          </span>
                        )}
                        
                        <span className="text-right select-none flex-1 pr-3">{option}</span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Educational Explanation Box (Shown after answering) */}
                <AnimatePresence>
                  {hasAnswered && (
                    <motion.div
                      key={`quiz-explanation-${currentIndex}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="space-y-4 mt-6"
                    >
                      {/* Interactive Feedback Comment Panel */}
                      {selectedAnswer === null ? (
                        <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl flex items-start gap-3 text-right">
                          <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <h4 className="font-black text-amber-600 dark:text-amber-400 text-sm sm:text-base">⏰ انتهى الوقت المحدد للسؤال!</h4>
                            <p className="text-xs sm:text-sm text-stone-650 dark:text-stone-300 leading-relaxed font-medium">
                              لا بأس يا صديقي، العجلة جزء من التحدي والمعرفة تكتسب بالمحاولة! الجواب الصحيح والكامل هو: <strong className="text-amber-600 dark:text-amber-400">"{quizQuestions[currentIndex].options[quizQuestions[currentIndex].correctIndex]}"</strong>. ندعوك للتأمل بالفوائد القرآنية المسرودة أدناه.
                            </p>
                          </div>
                        </div>
                      ) : selectedAnswer === quizQuestions[currentIndex].correctIndex ? (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl flex items-start gap-3 text-right">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <h4 className="font-black text-emerald-600 dark:text-emerald-400 text-sm sm:text-base">✨ إجابة صحيحة وموفّقة (أحسنت القراءة!)</h4>
                            <p className="text-xs sm:text-sm text-stone-650 dark:text-stone-300 leading-relaxed font-medium">
                              تبارك الرحمن! معلوماتك إيمانية رفيعة ومدروسة. لقد وفقت في التوصل للإجابة الصحيحة وكسبت نقاط التحدي الإيماني المضافة بجدارة وسرور.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-2xl flex items-start gap-3 text-right">
                          <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <h4 className="font-black text-rose-600 dark:text-rose-400 text-sm sm:text-base">💡 محاولة مباركة.. ولكن الجواب غير دقيق!</h4>
                            <p className="text-xs sm:text-sm text-stone-650 dark:text-stone-300 leading-relaxed font-medium">
                              لقد كان خياراً قريباً، لكن الجواب الصحيح المعتمد هو: <strong className="text-emerald-600 dark:text-emerald-400">"{quizQuestions[currentIndex].options[quizQuestions[currentIndex].correctIndex]}"</strong>. تذكّر دائماً أن الخطأ يعبّد طريق الهداية والعلم، وتدبُّر الفوائد اللاحقة يزيدك نوراً وبصيرة.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Detailed Storyline Explanation Box */}
                      <div className="bg-stone-50 dark:bg-stone-900/60 p-5 rounded-2xl border border-stone-100 dark:border-stone-800 space-y-2">
                        <span className="text-xs font-black text-amber-500 flex items-center justify-end gap-1 select-none font-sans">
                          <span>الدروس والفوائد والعبر القرآنية</span>
                          <OfficialLogoIcon className="w-3.5 h-3.5" />
                        </span>
                        <p className="text-xs sm:text-sm text-stone-650 dark:text-stone-300 leading-relaxed font-sans font-bold text-justify">
                          {quizQuestions[currentIndex].explanation}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            </div>

            {/* Bottom Actions and Helpers bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {/* Active Lifelines */}
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <button
                  disabled={hasAnswered || !lifelineFiftyFifty}
                  onClick={applyFiftyFifty}
                  className={cn(
                    "px-4 py-2 border rounded-xl font-bold font-sans text-xs flex items-center gap-1.5 transition-all shadow-sm select-none",
                    lifelineFiftyFifty && !hasAnswered
                      ? "bg-stone-850 dark:bg-stone-800 border-stone-700 text-stone-100 hover:scale-103"
                      : "bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed opacity-40"
                  )}
                  title="حذف خيارين خاطئين للتسهيل والتأكد"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>مساعدة (50:50)</span>
                </button>

                <button
                  disabled={hasAnswered || !lifelineHint}
                  onClick={applyHint}
                  className={cn(
                    "px-4 py-2 border rounded-xl font-bold font-sans text-xs flex items-center gap-1.5 transition-all shadow-sm select-none",
                    lifelineHint && !hasAnswered
                      ? "bg-stone-850 dark:bg-stone-800 border-stone-700 text-stone-100 hover:scale-103"
                      : "bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed opacity-40"
                  )}
                  title="تزويدك بآية مأثورة أو تلميح إيماني للحل"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>تلميح السيرة (Hint)</span>
                </button>
              </div>

              {/* Next Question CTA button */}
              <button
                disabled={!hasAnswered}
                onClick={handleNext}
                className={cn(
                  "px-6 py-3 rounded-xl font-black text-xs sm:text-sm transition-all shadow-md flex items-center justify-center gap-1.5 font-sans w-full sm:w-auto",
                  hasAnswered
                    ? "bg-emerald-600 text-white hover:bg-emerald-700 hover:scale-102"
                    : "bg-stone-200 text-stone-400 cursor-not-allowed select-none"
                )}
              >
                <span>الجواب التالي</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* --- 3. SUBMITTING STATE VIEW --- */}
        {quizMode === 'submitting' && (
          <motion.div
            key="quiz-mode-submitting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-20 text-center space-y-4"
          >
            <motion.div
              key="quiz-submitting-spinner"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              className="w-12 h-12 border-4 border-stone-200 border-t-amber-500 rounded-full mx-auto"
            />
            <p className="text-stone-500 animate-pulse font-medium font-sans">
              جاري تسجيل ورصد الحصيلة الإيمانية وتحديث النقاط بقبة سدرة المنتهى...
            </p>
          </motion.div>
        )}

        {/* --- 4. SUCCESS RESULTS BOARD VIEW --- */}
        {quizMode === 'result' && (
          <motion.div
            key="quiz-mode-result"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="max-w-xl mx-auto bg-white dark:bg-stone-850 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 sm:p-10 shadow-2xl text-center space-y-6"
          >
            <div className="space-y-2">
              <span className="text-4xl">🏆</span>
              <h3 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-50 font-sans">
                اكتمل الاختبار والامتحان التدبري بنجاح!
              </h3>
              <p className="text-xs text-stone-400">
                تقبل الله طاعاتكم وزادكم علماً غزيراً وتدبراً حسناً لسير الرسل والأنبياء
              </p>
            </div>

            {/* Big Statistics ring summary */}
            <div className="bg-stone-50 dark:bg-stone-900/60 p-6 rounded-2xl border flex items-center justify-around gap-4 text-center">
              <div>
                <span className="text-[10px] text-stone-400 font-extrabold block uppercase">النقاط المكتسبة</span>
                <span className="text-xl font-mono font-black text-amber-600 block mt-1">+{xpGained} XP</span>
              </div>

              <div className="h-8 w-[1px] bg-stone-200 dark:bg-stone-800" />

              <div>
                <span className="text-[10px] text-stone-400 font-extrabold block uppercase">النتيجة الكلية</span>
                <span className="text-xl font-mono font-black text-emerald-600 block mt-1">
                  {scoreCount} / {quizQuestions.length}
                </span>
              </div>

              <div className="h-8 w-[1px], bg-stone-200 dark:bg-stone-800" />

              <div>
                <span className="text-[10px] text-stone-400 font-extrabold block uppercase">رتبتك الجديدة</span>
                <span className="text-[10px] font-bold px-2 py-0.5 mt-1 block rounded-full border bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                  {userRank.title.split(' ')[0]}
                </span>
              </div>
            </div>

            {/* Educating reflection sentence */}
            <div className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed max-w-sm mx-auto bg-indigo-500/5 p-4 rounded-xl border border-indigo-500/10">
              {scoreCount === quizQuestions.length ? (
                <span>🌟 هنيئاً لكم المجموع الكامل! إن هذه البصيرة الواسعة بسير الأنبياء تعكس حباً وتدبراً عظيماً للقرآن الكريم.</span>
              ) : scoreCount >= 3 ? (
                <span>✨ اجتياز طيب ومبارك ومعلومات ممتازة، مراجعة بضع سير تزيدكم عزة وثباتاً على التوحيد.</span>
              ) : (
                <span>📖 خيرها في غيرها، العلم بالسعي والمثابرة، ننصح بقراءة تفاصيل سير الأنبياء من البوابة والعودة للاختبار ثانية.</span>
              )}
            </div>

            {/* Actions for results */}
            <div className="grid grid-cols-2 gap-3.5 pt-4">
              <button
                onClick={() => { setQuizMode('lobby'); haptic('medium'); }}
                className="w-full py-3.5 bg-stone-850 hover:bg-stone-900 text-white font-extrabold text-xs sm:text-sm rounded-xl transition shadow-md flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-4 h-4" />
                <span>العودة للرئيسية</span>
              </button>

              <button
                onClick={startQuiz}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm rounded-xl transition shadow-md flex items-center justify-center gap-1"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>إعادة المحاولة والتحدي</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- LIFELINE HINT CUSTOM MODAL --- */}
      <AnimatePresence>
        {showHintModal && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <motion.div
              key="quiz-hint-modal-card"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0D2723] border border-[#CBA135]/40 p-6 sm:p-8 rounded-3xl max-w-sm w-full text-right space-y-4 shadow-2xl relative text-[#FCF7E8]"
            >
              <div className="flex items-center gap-2 justify-end text-amber-500">
                <h4 className="font-sans font-black text-base text-stone-900 dark:text-stone-50">تلميح السيرة الإيمانية</h4>
                <HelpCircle className="w-5 h-5 animate-pulse" />
              </div>
              <p className="text-xs sm:text-sm text-stone-650 dark:text-stone-300 leading-relaxed font-sans font-bold bg-amber-500/5 p-4 rounded-xl border border-amber-500/10">
                "{quizQuestions[currentIndex].hint}"
              </p>
              <button
                onClick={() => { haptic('light'); setShowHintModal(false); }}
                className="w-full py-2 bg-stone-900 dark:bg-stone-800 text-white text-xs font-black rounded-xl hover:bg-stone-800"
              >
                حسنًا، فهمت التلميح
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
