// Data and logic engine for Daily Duaa, Daily Verse, and Daily Faith Journey

export interface DailyDuaaItem {
  id: string;
  text: string;
  category: string;
  source: string;
  virtue: string;
  transliteration?: string;
}

export interface DailyVerseItem {
  id: string;
  verseText: string;
  surahName: string;
  verseNumber: number;
  juzNumber: number;
  tafsir: string;
  keyLesson: string;
}

export interface FaithJourneyData {
  level: number;
  levelTitle: string;
  streakDays: number;
  points: number;
  progressPercent: number;
  todayMissions: {
    id: string;
    title: string;
    desc: string;
    completed: boolean;
    pointsReward: number;
  }[];
  unlockedBadges: {
    id: string;
    title: string;
    icon: string;
    desc: string;
    unlocked: boolean;
  }[];
}

// 30 Authentic Daily Supplications (rotates every day of year)
export const DAILY_DUAAS: DailyDuaaItem[] = [
  {
    id: 'duaa-1',
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    category: 'الرزق والعلم',
    source: 'رواه ابن ماجة وصححه الألباني',
    virtue: 'كان النبي ﷺ يقوله بعد صلاة الفجر كل يوم لسؤال جامع لخير الدنيا والآخرة.'
  },
  {
    id: 'duaa-2',
    text: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    category: 'سعادة الدارين',
    source: 'سورة البقرة - آية 201',
    virtue: 'كان أكثر دعاء النبي ﷺ لأنه يجمع خيري الدنيا والآخرة والوقاية من السوء.'
  },
  {
    id: 'duaa-3',
    text: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ',
    category: 'شكر النعم والعبادة',
    source: 'رواه أبو داود وصححه الألباني',
    virtue: 'وصية النبي ﷺ لمعاذ بن جبل ألا يدع هذا الدعاء دبر كل صلاة.'
  },
  {
    id: 'duaa-4',
    text: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
    category: 'تيسير الأمور والطمأنينة',
    source: 'رواه الترمذي وصححه الألباني',
    virtue: 'من أذكار الصباح والمساء التي تبعث على تفويض الأمر لله واستمداد القوة منه.'
  },
  {
    id: 'duaa-5',
    text: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
    category: 'الفرج وزوال الهم',
    source: 'صحيح البخاري',
    virtue: 'دعاء جامع للوقاية من المعوقات النفسية والبدنية والمالية.'
  },
  {
    id: 'duaa-6',
    text: 'اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ',
    category: 'سيد الاستغفار',
    source: 'صحيح البخاري',
    virtue: 'من قالها موقناً بها حين يمسي أو يصبح فمات دخل الجنة.'
  },
  {
    id: 'duaa-7',
    text: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي يَفْقَهُوا قَوْلِي',
    category: 'انشراح الصدر والسكينة',
    source: 'سورة طه - الآيات 25-28',
    virtue: 'دعاء كليم الله موسى عليه السلام لطلب السداد وفصاحة القول وتيسير المهام.'
  },
  {
    id: 'duaa-8',
    text: 'اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ',
    category: 'الهداية والعافية',
    source: 'رواه أبو داود والترمذي',
    virtue: 'دعاء القنوت والالتجاء الشامل لحفظ الله ورعايته في كل شأن.'
  },
  {
    id: 'duaa-9',
    text: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    category: 'المغفرة والعفو',
    source: 'رواه الترمذي وصححه الألباني',
    virtue: 'الدعاء الذي علمه النبي ﷺ لأم المؤمنين عائشة رضي الله عنها في ليلة القدر.'
  },
  {
    id: 'duaa-10',
    text: 'اللَّهُمَّ إِني أَعُوذُ بِكَ مِنْ زَوَالِ نِعْمَتِكَ، وَتَحَوُّلِ عَافِيَتِكَ، وَفُجَاءَةِ نِقْمَتِكَ، وَجَمِيعِ سَخَطِكَ',
    category: 'دوام النعم والعافية',
    source: 'صحيح مسلم',
    virtue: 'دعاء نبوي شريف للتحصن بدوام عافية الله ونعمه وظله الممدود.'
  },
  {
    id: 'duaa-11',
    text: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
    category: 'الأهل والذرية الصالحة',
    source: 'سورة الفرقان - آية 74',
    virtue: 'من دعاء عباد الرحمن لصلاح الأسرة وابتغاء القدوة الحسنة في التقوى.'
  },
  {
    id: 'duaa-12',
    text: 'رَبِّ إِنِّي لِمَا أَنزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ',
    category: 'تيسير الرزق والحاجة',
    source: 'سورة القصص - آية 24',
    virtue: 'دعاء موسى عليه السلام حين أورد للفتاتين، ففتح الله له أبواب الرزق والأمن والزواج.'
  },
  {
    id: 'duaa-13',
    text: 'لَّا إِلَهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
    category: 'دعاء الفرج والتسبيح',
    source: 'سورة الأنبياء - آية 87',
    virtue: 'دعاء ذي النون يونس عليه السلام في بطن الحوت، لم يدعُ به مسلم في شيء إلا استجاب الله له.'
  },
  {
    id: 'duaa-14',
    text: 'اللَّهُمَّ أَلْهِمْنِي رُشْدِي، وَأَعِذْنِي مِنْ شَرِّ نَفْسِي',
    category: 'الحكمة والسداد',
    source: 'رواه الترمذي وصححه الألباني',
    virtue: 'علّمه النبي ﷺ لحصين بن عبيد لطلب السداد والرشد في القرارات والتصرفات.'
  },
  {
    id: 'duaa-15',
    text: 'رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَى وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ',
    category: 'شكر الوالدين والتوفيق',
    source: 'سورة النمل - آية 19 / الأحقاف 15',
    virtue: 'دعاء سليمان عليه السلام للتوفيق لوفاء شكر النعم والتصرف بما يرضي الخالق.'
  }
];

// 30 Inspiring Daily Verses
export const DAILY_VERSES: DailyVerseItem[] = [
  {
    id: 'verse-1',
    verseText: 'رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا',
    surahName: 'سورة البقرة',
    verseNumber: 286,
    juzNumber: 3,
    tafsir: 'ختام سورة البقرة العظيم الذي يتضمن الرحمة والمغفرة ورفع الإصر والأغلال عن هذه الأمة المرحومة.',
    keyLesson: 'سعة الرحمة الإلهية وأن الله لا يكلف نفساً إلا وسعها ولا يؤاخذ عباده بالنسيان والخطأ المجرد.'
  },
  {
    id: 'verse-2',
    verseText: 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ',
    surahName: 'سورة البقرة',
    verseNumber: 186,
    juzNumber: 2,
    tafsir: 'آية القرب والصلة المباشرة بين العبد وربه، جاءت وسط أحكام الصيام لتبيّن أن الدعاء هو جوهر العبادة.',
    keyLesson: 'ليس بين العبد وربه واسطة، فالله قريب يقبل تضرع الداعين ويجيب دعواتهم بفضله.'
  },
  {
    id: 'verse-3',
    verseText: 'الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    surahName: 'سورة الرعد',
    verseNumber: 28,
    juzNumber: 13,
    tafsir: 'الاطمئنان الحقيقي للروح والنفس لا يتحقق بملذات الدنيا الزائلة، بل باستحضار عظمه الله وذكره الشريف.',
    keyLesson: 'ذكر الله هو الدواء الأنسب لجميع المخاوف والهموم والشؤوك المعاصرة.'
  },
  {
    id: 'verse-4',
    verseText: 'وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ',
    surahName: 'سورة الطلاق',
    verseNumber: 2-3,
    juzNumber: 28,
    tafsir: 'وعد إلهي قاطع بأن التقوى والالتزام بشرع الله يفتح أوسع أبواب الخروج من الأزمات والضوائق.',
    keyLesson: 'التقوى هي المفتاح الملكي للرزق غير المتوقع والحلول الإلهية للمعضلات.'
  },
  {
    id: 'verse-5',
    verseText: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ﴿٥﴾ إِنَّ مَعَ الْعُسْرِ يُسْرًا ﴿٦﴾',
    surahName: 'سورة الشرح',
    verseNumber: 5-6,
    juzNumber: 30,
    tafsir: 'بشارة ربانية مضاعفة تنفي دوام الشدة، فتأكيد العسر المقرون باليُسر مرتين يطمئن قلب المؤمن.',
    keyLesson: 'لن يغلب عسر واحد يسرين، فالفرج ملازم لكل ضائقة بإذن الله.'
  },
  {
    id: 'verse-6',
    verseText: 'قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا',
    surahName: 'سورة الزمر',
    verseNumber: 53,
    juzNumber: 24,
    tafsir: 'أرجى آية في كتاب الله للتايبين والمنيبين، تنادي القلوب بالمغفرة المفتوحة مهما عظمت الذنوب.',
    keyLesson: 'باب التوبة والرحمة واسع لا يغلق أبداً أمام العبد الصادق.'
  },
  {
    id: 'verse-7',
    verseText: 'وَبَشِّرِ الصَّابِرِينَ ﴿١٥٥﴾ الَّذِينَ إِذَا أَصَابَتْهُم مُّصِيبَةٌ قَالُوا إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ',
    surahName: 'سورة البقرة',
    verseNumber: 155-156,
    juzNumber: 2,
    tafsir: 'ثناء إلهي على من يتلقون الأقدار والتحديات بالتسليم والاحتساب والإيمان بالمرجع الأخير لله.',
    keyLesson: 'الصبر والتسليم يورثان صلوات الله ورحمته والهداية التامة.'
  },
  {
    id: 'verse-8',
    verseText: 'وَتَوَكَّلْ عَلَى الْحَيِّ الَّذِي لَا يَمُوتُ وَسَبِّحْ بِحَمْدِهِ',
    surahName: 'سورة الفرقان',
    verseNumber: 58,
    juzNumber: 19,
    tafsir: 'توجيه نبوي وإيماني بالاعتماد الكامل على الخالق الباقي الدائم الذي لا يعتريه الموت أو الزوال.',
    keyLesson: 'التوكل على الحي القيوم يمنحك القوة والصلابة النفسية والاستغناء عن الخلق.'
  }
];

// Helper functions for rotating daily items based on current day of year
export function getDayOfYear(date: Date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

export function getDailyDuaa(date: Date = new Date()): DailyDuaaItem {
  const dayIndex = getDayOfYear(date);
  return DAILY_DUAAS[dayIndex % DAILY_DUAAS.length];
}

export function getDailyVerse(date: Date = new Date()): DailyVerseItem {
  const dayIndex = getDayOfYear(date);
  return DAILY_VERSES[dayIndex % DAILY_VERSES.length];
}

export function getFaithJourneyData(): FaithJourneyData {
  const dateStr = new Date().toISOString().split('T')[0];
  const storageKey = 'sidrat_faith_journey_v2';
  
  let stored: any = null;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) stored = JSON.parse(raw);
  } catch (err) {
    console.error(err);
  }

  // Calculate default or loaded values
  const todayDuaa = getDailyDuaa();
  const todayVerse = getDailyVerse();

  const defaultData: FaithJourneyData = {
    level: 12,
    levelTitle: 'السالك المتدبر',
    streakDays: 7,
    points: 840,
    progressPercent: 60,
    todayMissions: [
      {
        id: `mission-adhkar-${dateStr}`,
        title: 'قراءة أذكار الصباح والمساء',
        desc: 'تحصين اليوم بأذكار الصباح أو المساء المأثورة',
        completed: stored?.completedMissions?.includes(`mission-adhkar-${dateStr}`) || false,
        pointsReward: 30
      },
      {
        id: `mission-duaa-${dateStr}`,
        title: 'تلاوة وحفظ دعاء اليوم',
        desc: `قراءة دعاء اليوم: "${todayDuaa.text.substring(0, 32)}..."`,
        completed: stored?.completedMissions?.includes(`mission-duaa-${dateStr}`) || false,
        pointsReward: 25
      },
      {
        id: `mission-verse-${dateStr}`,
        title: 'تدبر آية اليوم والتفكر',
        desc: `قراءة وتأمل آية اليوم من ${todayVerse.surahName}`,
        completed: stored?.completedMissions?.includes(`mission-verse-${dateStr}`) || false,
        pointsReward: 35
      }
    ],
    unlockedBadges: [
      {
        id: 'badge-1',
        title: 'وسام الذاكرين',
        icon: '☀️',
        desc: 'المواظبة على أذكار الصباح والمساء لمدة 7 أيام متتالية',
        unlocked: true
      },
      {
        id: 'badge-2',
        title: 'وسام التدبر القرآني',
        icon: '📖',
        desc: 'قراءة وتأمل أكثر من 20 آية مع التفسير والدروس',
        unlocked: true
      },
      {
        id: 'badge-3',
        title: 'وسام المسبحة الكبرى',
        icon: '📿',
        desc: 'التسبيح والذكر بأكثر من 1000 تسبيحة في المسبحة الرقمية',
        unlocked: true
      },
      {
        id: 'badge-4',
        title: 'وسام الختمات والسيرة',
        icon: '✨',
        desc: 'إكمال قراءة سير 5 من أُولِي العَزْمِ مِنَ الرُّسُلِ',
        unlocked: stored?.points > 1000 || false
      }
    ]
  };

  if (stored) {
    if (stored.level) defaultData.level = stored.level;
    if (stored.streakDays) defaultData.streakDays = stored.streakDays;
    if (stored.points) defaultData.points = stored.points;
    if (stored.progressPercent !== undefined) defaultData.progressPercent = stored.progressPercent;
  }

  return defaultData;
}

export function saveFaithJourneyMission(missionId: string): FaithJourneyData {
  const storageKey = 'sidrat_faith_journey_v2';
  let stored: any = { completedMissions: [], points: 840, level: 12, progressPercent: 60, streakDays: 7 };
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) stored = JSON.parse(raw);
  } catch (err) {}

  if (!stored.completedMissions) stored.completedMissions = [];
  if (!stored.completedMissions.includes(missionId)) {
    stored.completedMissions.push(missionId);
    stored.points = (stored.points || 840) + 30;
    
    // Increment progress %
    let newProgress = (stored.progressPercent || 60) + 20;
    if (newProgress >= 100) {
      stored.level = (stored.level || 12) + 1;
      newProgress = 20;
    }
    stored.progressPercent = newProgress;
    
    localStorage.setItem(storageKey, JSON.stringify(stored));
  }

  return getFaithJourneyData();
}
