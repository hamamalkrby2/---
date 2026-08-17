// Comprehensive Authentic Supplications Dataset from the Holy Quran and Prophetic Sunnah

export interface AuthenticDuaa {
  id: string;
  title: string;
  text: string;
  type: 'quran' | 'sunnah';
  category: string;
  categorySlug: 'quran' | 'sunnah' | 'distress' | 'guidance' | 'provision' | 'healing' | 'family' | 'peace';
  source: string;
  prophetOrNarrator?: string;
  virtue: string;
  recommendedCount: number;
  transliteration?: string;
  meaningEn?: string;
  audioPrompt?: string;
}

export interface DuaaReciter {
  id: string;
  name: string;
  title: string;
  badge: string;
  avatarIcon: string;
  voicePitch: number;
  voiceRate: number;
  voiceType: 'tts' | 'neural' | 'native';
  geminiVoiceId?: string;
  description: string;
}

export const DUAA_RECITERS: DuaaReciter[] = [
  {
    id: 'mishary',
    name: 'الشيخ مشاري راشد العفاسي',
    title: 'تضرع وابتهال خاشع',
    badge: 'الأكثر استماعاً 🌟',
    avatarIcon: '🕌',
    voicePitch: 1.0,
    voiceRate: 0.85,
    voiceType: 'neural',
    geminiVoiceId: 'Fenrir',
    description: 'نبرة دعائية رخيمة تفيض بالخشوع والتأثر والسكينة القلبية.'
  },
  {
    id: 'abdulbasit',
    name: 'الشيخ عبد الباسط عبد الصمد',
    title: 'ترتيل كلاسيكي مهيب',
    badge: 'صوت مكة الخالد 🕊️',
    avatarIcon: '📜',
    voicePitch: 0.95,
    voiceRate: 0.8,
    voiceType: 'neural',
    geminiVoiceId: 'Charon',
    description: 'ترتيل مجود وقور بمدود محكمة وفصاحة قرآنية تاريخية آسرة.'
  },
  {
    id: 'muaiqly',
    name: 'الشيخ ماهر المعيقلي',
    title: 'تضرع وسكينة الحرم',
    badge: 'إمام الحرم المكي 🕋',
    avatarIcon: '✨',
    voicePitch: 1.05,
    voiceRate: 0.9,
    voiceType: 'neural',
    geminiVoiceId: 'Zephyr',
    description: 'قراءة عذبة سلسة مفعمة بالرجاء والطمأنينة وانشراح الصدر.'
  },
  {
    id: 'ghamdi',
    name: 'الشيخ سعد الغامدي',
    title: 'تلاوة ندية هادئة',
    badge: 'سكينة المساء 🌿',
    avatarIcon: '🍃',
    voicePitch: 1.0,
    voiceRate: 0.88,
    voiceType: 'neural',
    geminiVoiceId: 'Puck',
    description: 'نبرة عذبة متأنية تناسب التأمل واستحضار معاني التبتل والدعاء.'
  },
  {
    id: 'sudais',
    name: 'الشيخ عبد الرحمن السديس',
    title: 'دعاء وقنوت الحرم الشريف',
    badge: 'نبرة القنوت 🌙',
    avatarIcon: '🤲',
    voicePitch: 1.1,
    voiceRate: 0.92,
    voiceType: 'neural',
    geminiVoiceId: 'Fenrir',
    description: 'صوت جهوري ملؤه التضرع والإلحاح على الله في السؤال والاستغاثة.'
  },
  {
    id: 'idrees',
    name: 'الشيخ إدريس أبكر',
    title: 'ابتهال شجي مؤثر',
    badge: 'ترقيق القلوب 💧',
    avatarIcon: '🤍',
    voicePitch: 0.9,
    voiceRate: 0.82,
    voiceType: 'neural',
    geminiVoiceId: 'Zephyr',
    description: 'أداء عاطفي بديع ورقيق يوقظ القلب ويبعث على البكاء من خشية الله.'
  },
  {
    id: 'sidra-reciter',
    name: 'المرتل الجليل (سدرة المنتهى)',
    title: 'ذكاء اصطناعي صوتي خاشع',
    badge: 'النظام الفصيح المطور 🎙️',
    avatarIcon: '⭐',
    voicePitch: 1.0,
    voiceRate: 0.85,
    voiceType: 'neural',
    geminiVoiceId: 'Fenrir',
    description: 'سرد صوتي متزن مع تفخيم وترقيق دقيق لأحرف الأدعية المأثورة.'
  }
];

export const DUAA_CATEGORIES = [
  { id: 'all', label: 'جميع الأدعية', icon: '🌟', count: 0 },
  { id: 'favorites', label: 'المفضلة ⭐', icon: '⭐', count: 0 },
  { id: 'quran', label: 'أدعية القرآن الكريم', icon: '📖', count: 0 },
  { id: 'sunnah', label: 'أدعية السنة النبوية', icon: '🕌', count: 0 },
  { id: 'distress', label: 'تفريج الكرب والهم', icon: '🛡️', count: 0 },
  { id: 'guidance', label: 'الهداية والاستغفار', icon: '🌿', count: 0 },
  { id: 'provision', label: 'الرزق وتيسير الأمور', icon: '💰', count: 0 },
  { id: 'healing', label: 'الشفاء والعافية', icon: '🩺', count: 0 },
  { id: 'family', label: 'الوالدين والذرية', icon: '👨‍👩‍👧‍👦', count: 0 },
  { id: 'peace', label: 'السكينة والطمأنينة', icon: '🕊️', count: 0 }
];

export const AUTHENTIC_DUAAS_LIST: AuthenticDuaa[] = [
  // Quranic Duas
  {
    id: 'duaa-quran-1',
    title: 'دعاء ذي النون في بطن الحوت (كشف الكرب العظيم)',
    text: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    type: 'quran',
    category: 'أدعية القرآن الكريم',
    categorySlug: 'distress',
    source: 'سورة الأنبياء - آية 87',
    prophetOrNarrator: 'يونس عليه السلام',
    virtue: 'قال رسول الله ﷺ: "دعوة ذي النون إذ دعا وهو في بطن الحوت، لم يدع بها رجل مسلم في شيء قط إلا استجاب الله له".',
    recommendedCount: 3,
    meaningEn: 'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.'
  },
  {
    id: 'duaa-quran-2',
    title: 'دعاء جامع لخيري الدنيا والآخرة والوقاية من النار',
    text: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    type: 'quran',
    category: 'أدعية القرآن الكريم',
    categorySlug: 'quran',
    source: 'سورة البقرة - آية 201',
    prophetOrNarrator: 'دعاء قرآني كريم وسنة نبوية',
    virtue: 'كان أكثر دعاء النبي ﷺ لأنه يجمع سعادة العيش والعافية في الدنيا، والجنة والمغفرة في الآخرة.',
    recommendedCount: 7,
    meaningEn: 'Our Lord, give us in this world that which is good and in the Hereafter that which is good and protect us from the punishment of the Fire.'
  },
  {
    id: 'duaa-quran-3',
    title: 'دعاء موسى عليه السلام لانشراح الصدر وتيسير الأمر',
    text: 'رَبِّ اشْرَحْ لِي صَدْرِي * وَيَسِّرْ لِي أَمْرِي * وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي * يَفْقَهُوا قَوْلِي',
    type: 'quran',
    category: 'أدعية القرآن الكريم',
    categorySlug: 'peace',
    source: 'سورة طه - الآيات 25-28',
    prophetOrNarrator: 'موسى عليه السلام',
    virtue: 'دعاء كليم الله موسى حين كلفه الله بالرسالة العظيمة، مستعيناً به على الفصاحة والسكينة وإزالة الهموم.',
    recommendedCount: 3,
    meaningEn: 'My Lord, expand for me my breast and ease for me my task and untie the knot from my tongue that they may understand my speech.'
  },
  {
    id: 'duaa-quran-4',
    title: 'دعاء أيوب عليه السلام عند المرض والضر',
    text: 'أَنِّي مَسَّنِيَ الضُّرُّ وَأَنْتَ أَرْحَمُ الرَّاحِمِينَ',
    type: 'quran',
    category: 'أدعية القرآن الكريم',
    categorySlug: 'healing',
    source: 'سورة الأنبياء - آية 83',
    prophetOrNarrator: 'أيوب عليه السلام',
    virtue: 'غاية الأدب في التضرع إلى الله تعالى برفع البلاء والمرض مع إثبات صفة الرحمة المطلقة لله عز وجل.',
    recommendedCount: 3,
    meaningEn: 'Indeed, adversity has touched me, and You are the Most Merciful of the merciful.'
  },
  {
    id: 'duaa-quran-5',
    title: 'دعاء إبراهيم عليه السلام لبر الأهل وإقامة الصلاة',
    text: 'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِنْ ذُرِّيَّتِي ۚ رَبَّنَا وَتَقَبَّلْ دُعَاءِ * رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ',
    type: 'quran',
    category: 'أدعية القرآن الكريم',
    categorySlug: 'family',
    source: 'سورة إبراهيم - الآيات 40-41',
    prophetOrNarrator: 'إبراهيم عليه السلام',
    virtue: 'دعاء خليل الرحمن إبراهيم لحفظ الصلاة في نسله وطلب المغفرة الشاملة له ولوالديه ولسائر المؤمنين.',
    recommendedCount: 1,
    meaningEn: 'My Lord, make me an establisher of prayer, and from my descendants. Our Lord, and accept my supplication.'
  },
  {
    id: 'duaa-quran-6',
    title: 'دعاء قرة الأعين وصلاح الأزواج والذرية',
    text: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
    type: 'quran',
    category: 'أدعية القرآن الكريم',
    categorySlug: 'family',
    source: 'سورة الفرقان - آية 74',
    prophetOrNarrator: 'دعاء عباد الرحمن',
    virtue: 'من صفات عباد الرحمن الأبرار لسؤال البركة والوفاق الأسري وصلاح الذرية والارتقاء في مدارج التقوى.',
    recommendedCount: 3,
    meaningEn: 'Our Lord, grant us from among our wives and offspring comfort to our eyes and make us an example for the righteous.'
  },
  {
    id: 'duaa-quran-7',
    title: 'دعاء طلب الرحمة والهداية والتوفيق في الأمر',
    text: 'رَبَّنَا آتِنَا مِنْ لَدُنْكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا',
    type: 'quran',
    category: 'أدعية القرآن الكريم',
    categorySlug: 'guidance',
    source: 'سورة الكهف - آية 10',
    prophetOrNarrator: 'فتية أهل الكهف',
    virtue: 'دعاء الفتية المؤمنين حين لجأوا إلى الكهف فراراً بدينهم، فرزقهم الله الحفظ والعناية والتدبير العظيم.',
    recommendedCount: 3,
    meaningEn: 'Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.'
  },
  {
    id: 'duaa-quran-8',
    title: 'دعاء الثبات على الإيمان والنصر على الشدائد',
    text: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً ۚ إِنَّكَ أَنْتَ الْوَهَّابُ',
    type: 'quran',
    category: 'أدعية القرآن الكريم',
    categorySlug: 'guidance',
    source: 'سورة آل عمران - آية 8',
    prophetOrNarrator: 'الراسخون في العلم',
    virtue: 'دعاء الراسخين في العلم واليقين لحفظ نعمة الهداية من الزيغ والشبهات ونيل الرحمة الربانية.',
    recommendedCount: 3,
    meaningEn: 'Our Lord, let not our hearts deviate after You have guided us and grant us from Yourself mercy.'
  },
  {
    id: 'duaa-quran-9',
    title: 'دعاء التوكل التام والاستكفاء بالله العظيم',
    text: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    type: 'quran',
    category: 'أدعية القرآن الكريم',
    categorySlug: 'distress',
    source: 'سورة التوبة - آية 129',
    prophetOrNarrator: 'أمر إلهي لنبينا محمد ﷺ',
    virtue: 'قال رسول الله ﷺ: "من قال حين يصبح وحين يمسي: حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم سبع مرات، كفاه الله ما أهمه من أمر الدنيا والآخرة".',
    recommendedCount: 7,
    meaningEn: 'Sufficient for me is Allah; there is no deity except Him. On Him I have relied, and He is the Lord of the Great Throne.'
  },
  {
    id: 'duaa-quran-10',
    title: 'دعاء طلب سعة الرزق والخير الإلهي (دعاء موسى)',
    text: 'رَبِّ إِنِّي لِمَا أَنْزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ',
    type: 'quran',
    category: 'أدعية القرآن الكريم',
    categorySlug: 'provision',
    source: 'سورة القصص - آية 24',
    prophetOrNarrator: 'موسى عليه السلام',
    virtue: 'دعا به موسى وهو جائع غريب لا مأوى له بعد خروجه من مصر، ففتح الله له أبواب الرزق والأمان والزوجة الصالحة والعمل.',
    recommendedCount: 7,
    meaningEn: 'My Lord, indeed I am, for whatever good You would send down to me, in need.'
  },
  {
    id: 'duaa-quran-11',
    title: 'دعاء زكريا عليه السلام لطلب الذرية الصالحة والبركة',
    text: 'رَبِّ هَبْ لِي مِنْ لَدُنْكَ ذُرِّيَّةً طَيِّبَةً ۖ إِنَّكَ سَمِيعُ الدُّعَاءِ',
    type: 'quran',
    category: 'أدعية القرآن الكريم',
    categorySlug: 'family',
    source: 'سورة آل عمران - آية 38',
    prophetOrNarrator: 'زكريا عليه السلام',
    virtue: 'دعا به زكريا عليه السلام وقد كبر سنه وبلغت امرأته سن العقم، فبشره الله بيحيى نبياً صالحاً.',
    recommendedCount: 3,
    meaningEn: 'My Lord, grant me from Yourself a good offspring. Indeed, You are the Hearer of supplication.'
  },
  {
    id: 'duaa-quran-12',
    title: 'دعاء طلب العلم النافع والزيادة في الفهم',
    text: 'رَبِّ زِدْنِي عِلْمًا',
    type: 'quran',
    category: 'أدعية القرآن الكريم',
    categorySlug: 'guidance',
    source: 'سورة طه - آية 114',
    prophetOrNarrator: 'توجيه إلهي للنبي ﷺ',
    virtue: 'لم يأمر الله نبيه ﷺ بطلب الزيادة من شيء إلا من العلم النافع الذي يقرب العبد من ربه.',
    recommendedCount: 3,
    meaningEn: 'My Lord, increase me in knowledge.'
  },

  // Prophetic Duas (Sunnah)
  {
    id: 'duaa-sunnah-1',
    title: 'سيد الاستغفار وأعظم صيغ التوبة والمغفرة',
    text: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    type: 'sunnah',
    category: 'أدعية السنة النبوية',
    categorySlug: 'guidance',
    source: 'صحيح البخاري رقم 6306',
    prophetOrNarrator: 'النبي محمد ﷺ عن شداد بن أوس',
    virtue: 'من قالها موقناً بها حين يمسي فمات من ليلته دخل الجنة، ومن قالها حين يصبح فمات من يومه دخل الجنة.',
    recommendedCount: 1,
    meaningEn: 'O Allah, You are my Lord, none has the right to be worshiped but You created me and I am Your servant...'
  },
  {
    id: 'duaa-sunnah-2',
    title: 'دعاء تفريج الهم والحزن وقضاء الدين وغلبة الرجال',
    text: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
    type: 'sunnah',
    category: 'أدعية السنة النبوية',
    categorySlug: 'distress',
    source: 'صحيح البخاري رقم 2893',
    prophetOrNarrator: 'أنس بن مالك رضي الله عنه',
    virtue: 'دعاء نبوي عظيم علمه النبي ﷺ لأبي أمامة الأنصاري، ففرّج الله همه وقضى عنه دينه.',
    recommendedCount: 3,
    meaningEn: 'O Allah, I seek refuge in You from grief and sadness, from weakness and laziness, from miserliness and cowardice...'
  },
  {
    id: 'duaa-sunnah-3',
    title: 'دعاء الكرب الشديد والضيق وتفويض الأمر لله',
    text: 'لَا إِلَهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ',
    type: 'sunnah',
    category: 'أدعية السنة النبوية',
    categorySlug: 'distress',
    source: 'صحيح البخاري رقم 6346 وصحيح مسلم',
    prophetOrNarrator: 'عبد الله بن عباس رضي الله عنهما',
    virtue: 'كان النبي ﷺ يدعو بهذا الدعاء المبارك عند الشدائد والكربات لما فيه من توحيد خالص وتعظيم لرب العرش.',
    recommendedCount: 3,
    meaningEn: 'There is no god but Allah, the Great, the Tolerant. There is no god but Allah, Lord of the Magnificent Throne...'
  },
  {
    id: 'duaa-sunnah-4',
    title: 'دعاء الصباح والمساء للغوث وإصلاح الشأن كله',
    text: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
    type: 'sunnah',
    category: 'أدعية السنة النبوية',
    categorySlug: 'peace',
    source: 'رواه النسائي والحاكم وصححه الألباني',
    prophetOrNarrator: 'أنس بن مالك رضي الله عنه',
    virtue: 'وصية النبي ﷺ لابنته فاطمة رضي الله عنها أن تقولها صباحاً ومساءً للالتجاء إلى حفظ الله وتدبيره الدائم.',
    recommendedCount: 3,
    meaningEn: 'O Ever-Living, O Sustainer, by Your mercy I seek assistance; rectify for me all of my affairs...'
  },
  {
    id: 'duaa-sunnah-5',
    title: 'سؤال العلم النافع والرزق الطيب والعمل المتقبل',
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    type: 'sunnah',
    category: 'أدعية السنة النبوية',
    categorySlug: 'provision',
    source: 'رواه ابن ماجة رقم 925 وصححه الألباني',
    prophetOrNarrator: 'أم سلمة رضي الله عنها',
    virtue: 'كان النبي ﷺ يقوله إذا صلى الصبح حين يسلّم، استهلالاً ليومه بطلب أركان الفلاح الثلاثة.',
    recommendedCount: 1,
    meaningEn: 'O Allah, I ask You for beneficial knowledge, good provision, and acceptable deeds.'
  },
  {
    id: 'duaa-sunnah-6',
    title: 'دعاء العفو والمغفرة ليلة القدر وسائر الأيام',
    text: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    type: 'sunnah',
    category: 'أدعية السنة النبوية',
    categorySlug: 'guidance',
    source: 'رواه الترمذي رقم 3513 وصححه',
    prophetOrNarrator: 'عائشة رضي الله عنها',
    virtue: 'سألت عائشة النبي ﷺ: إن وافقت ليلة القدر ما أدعو؟ فقال: قولي: اللهم إنك عفو تحب العفو فاعف عني.',
    recommendedCount: 7,
    meaningEn: 'O Allah, You are forgiving and You love forgiveness, so forgive me.'
  },
  {
    id: 'duaa-sunnah-7',
    title: 'دعاء الاستعانة على ذكر الله وشكره وحسن عبادته',
    text: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
    type: 'sunnah',
    category: 'أدعية السنة النبوية',
    categorySlug: 'peace',
    source: 'رواه أبو داود رقم 1522 وصححه الألباني',
    prophetOrNarrator: 'معاذ بن جبل رضي الله عنه',
    virtue: 'أخذ النبي ﷺ بيد معاذ وقال: "يا معاذ والله إني لأحبك، أوصيك ألا تدعن في دبر كل صلاة أن تقول هذا الدعاء".',
    recommendedCount: 3,
    meaningEn: 'O Allah, help me to remember You, to give thanks to You, and to worship You well.'
  },
  {
    id: 'duaa-sunnah-8',
    title: 'دعاء الشفاء والرقية النبوية للمريض والوجع',
    text: 'اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَاسَ، اشْفِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا',
    type: 'sunnah',
    category: 'أدعية السنة النبوية',
    categorySlug: 'healing',
    source: 'صحيح البخاري رقم 5743 وصحيح مسلم',
    prophetOrNarrator: 'عائشة رضي الله عنها',
    virtue: 'كان النبي ﷺ إذا عاد مريضاً مسح بيده اليمنى ودعا له بهذا الدعاء الشريف لتمام الشفاء والعافية.',
    recommendedCount: 3,
    meaningEn: 'O Allah, Lord of the people, remove the hardship and heal, for You are the Healer...'
  },
  {
    id: 'duaa-sunnah-9',
    title: 'دعاء التحصين والحفظ من فجأة النقم وزوال النعمة',
    text: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ زَوَالِ نِعْمَتِكَ، وَتَحَوُّلِ عَافِيَتِكَ، وَفُجَاءَةِ نِقْمَتِكَ، وَجَمِيعِ سَخَطِكَ',
    type: 'sunnah',
    category: 'أدعية السنة النبوية',
    categorySlug: 'distress',
    source: 'صحيح مسلم رقم 2739',
    prophetOrNarrator: 'عبد الله بن عمر رضي الله عنهما',
    virtue: 'دعاء نبوي جامع للتحصن بدوام النعم البدنية والروحية والأمن من تقلب الأحوال إلى البلاء.',
    recommendedCount: 3,
    meaningEn: 'O Allah, I seek refuge in You from the withdrawal of Your blessing, the transformation of Your wellness...'
  },
  {
    id: 'duaa-sunnah-10',
    title: 'دعاء الثبات على الدين وتقلبات القلوب والأحوال',
    text: 'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ',
    type: 'sunnah',
    category: 'أدعية السنة النبوية',
    categorySlug: 'guidance',
    source: 'رواه الترمذي رقم 3522 وصححه',
    prophetOrNarrator: 'أم سلمة وعائشة رضي الله عنهما',
    virtue: 'كان أكثر دعاء النبي ﷺ، فقيل له: يا رسول الله إنك تكثر من هذا الدعاء، فقال: "إن قلوب بني آدم بين أصبعين من أصابع الرحمن يقلبها كيف يشاء".',
    recommendedCount: 7,
    meaningEn: 'O Turner of the hearts, make my heart firm upon Your religion.'
  },
  {
    id: 'duaa-sunnah-11',
    title: 'دعاء الاستخارة في سائر الأمور والمشاريع والقرارات',
    text: 'اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ وَتَعْلَمُ وَلَا أَعْلَمُ وَأَنْتَ عَلَّامُ الْغُيُوبِ',
    type: 'sunnah',
    category: 'أدعية السنة النبوية',
    categorySlug: 'provision',
    source: 'صحيح البخاري رقم 1162',
    prophetOrNarrator: 'جابر بن عبد الله رضي الله عنه',
    virtue: 'كان النبي ﷺ يعلم صحابته الاستخارة في الأمور كلها كما يعلمهم السورة من القرآن لطلب الخيرة والتوفيق الإلهي.',
    recommendedCount: 1,
    meaningEn: 'O Allah, I seek Your counsel by Your knowledge and by Your power I seek capability and I ask You from Your great favor...'
  },
  {
    id: 'duaa-sunnah-12',
    title: 'دعاء القنوت والهدى والعافية والبركة',
    text: 'اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ',
    type: 'sunnah',
    category: 'أدعية السنة النبوية',
    categorySlug: 'guidance',
    source: 'رواه أبو داود والترمذي وصححه الألباني',
    prophetOrNarrator: 'الحسن بن علي رضي الله عنهما',
    virtue: 'علمه النبي ﷺ لسبطه الحسن ليقوله في قنوت الوتر لطلب الولاية والبركة والحفظ التام.',
    recommendedCount: 1,
    meaningEn: 'O Allah, guide me among those You have guided, pardon me among those You have pardoned...'
  },
  {
    id: 'duaa-sunnah-13',
    title: 'دعاء الدخول والخروج والتحصن بالبسملة والتوكل',
    text: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    type: 'sunnah',
    category: 'أدعية السنة النبوية',
    categorySlug: 'distress',
    source: 'رواه أبو داود رقم 5095 والترمذي',
    prophetOrNarrator: 'أنس بن مالك رضي الله عنه',
    virtue: 'يقال للعبد حين يقولها عند خروجه من بيته: هُديتَ وكُفيتَ ووُقيتَ، وتنحى عنه الشيطان.',
    recommendedCount: 1,
    meaningEn: 'In the name of Allah, I trust in Allah, and there is no might nor power except with Allah.'
  },
  {
    id: 'duaa-sunnah-14',
    title: 'دعاء التماس العافية الشاملة في البدن والسمع والبصر',
    text: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ',
    type: 'sunnah',
    category: 'أدعية السنة النبوية',
    categorySlug: 'healing',
    source: 'رواه أبو داود وأحمد وصححه الألباني',
    prophetOrNarrator: 'أبو بكرة رضي الله عنه',
    virtue: 'من أذكار الصباح والمساء لحفظ الجوارح والصحة وتمام التوحيد.',
    recommendedCount: 3,
    meaningEn: 'O Allah, grant my body health, O Allah, grant my hearing health, O Allah, grant my sight health...'
  }
];

export const getBookmarkedDuaas = (): string[] => {
  try {
    const saved = localStorage.getItem('masoor_duaas_bookmarks');
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    return [];
  }
};

export const toggleBookmarkDuaa = (id: string): string[] => {
  try {
    const current = getBookmarkedDuaas();
    let updated: string[];
    if (current.includes(id)) {
      updated = current.filter(item => item !== id);
    } else {
      updated = [...current, id];
    }
    localStorage.setItem('masoor_duaas_bookmarks', JSON.stringify(updated));
    return updated;
  } catch (e) {
    return [];
  }
};

export const getPreferredDuaaReciter = (): string => {
  try {
    return localStorage.getItem('preferred_duaa_reciter') || 'mishary';
  } catch (e) {
    return 'mishary';
  }
};

export const setPreferredDuaaReciter = (reciterId: string): void => {
  try {
    localStorage.setItem('preferred_duaa_reciter', reciterId);
  } catch (e) {
    // ignore
  }
};
