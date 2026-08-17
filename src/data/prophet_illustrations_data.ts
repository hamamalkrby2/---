export interface ProphetSceneIllustration {
  id: string;
  partIndex: number;
  sceneIndex: number;
  title: string;
  text: string;
  quranAyah?: string;
  quranSurah?: string;
  imagePrompt: string;
  imageUrl: string;
  tags?: string[];
}

export interface ProphetStoryIllustratedProfile {
  prophetId: string;
  prophetName: string;
  title: string;
  summary: string;
  eraLocation: string;
  mainMiracle: string;
  scenesByPart: Record<number, ProphetSceneIllustration[]>;
}

const buildSceneImageUrl = (prompt: string, seed: number) => {
  const cleanPrompt = prompt.replace(/[^\w\s,.-]/gi, '').trim();
  const enhancedPrompt = `${cleanPrompt}, 4:3 landscape composition, spiritual islamic artistic heritage, dramatic celestial lighting, cinematic 8k, serene atmosphere, masterpiece oil painting`;
  return `https://image.pollinations.ai/p/${encodeURIComponent(enhancedPrompt)}?width=1024&height=768&nologo=true&enhance=true&seed=${seed}`;
};

export const PROPHET_ILLUSTRATED_STORIES: Record<string, ProphetStoryIllustratedProfile> = {
  adam: {
    prophetId: "adam",
    prophetName: "آدم عليه السلام",
    title: "أبو البشر وأول الأنبياء",
    summary: "خلق الله لآدم من طين، وتعليمه الأسماء كلها، وسجود الملائكة له، ونزوله إلى الأرض لإعمارها بالتوحيد.",
    eraLocation: "بداية الخليقة — الجنة ثم مهبط الأرض",
    mainMiracle: "الخلق المباشر بيدي الله وتعليم الأسماء كلها ونفخ الروح فيه",
    scenesByPart: {
      0: [
        {
          id: "adam-creation-soil",
          partIndex: 0,
          sceneIndex: 0,
          title: "خلق آدم من طين ونفخ الروح",
          text: "قبض الله قبضة من جميع الأرض، فجاء بنو آدم على قدر الأرض، فخلق الله جسد آدم من طين لازب ثم صلصال كالفخار، ونفخ فيه من روحه فدبت الحياة في بدنه المبارك.",
          quranAyah: "إِذْ قَالَ رَبُّكَ لِلْمَلَائِكَةِ إِنِّي خَالِقٌ بَشَرًا مِّن طِينٍ ۝ فَإِذَا سَوَّيْتُهُ وَنَفَخْتُ فِيهِ مِن رُّوحِي فَقَعُوا لَهُ سَاجِدِينَ",
          quranSurah: "سورة ص: 71-72",
          imagePrompt: "Spiritual artistic symbolic representation of divine creation from pristine clay, heavenly golden light beams breaking through primordial mist, sacred celestial atmosphere, no human face depicted",
          imageUrl: buildSceneImageUrl("Spiritual artistic symbolic representation of divine creation from pristine clay, heavenly golden light beams breaking through primordial mist, sacred celestial atmosphere", 101)
        },
        {
          id: "adam-names-teaching",
          partIndex: 0,
          sceneIndex: 1,
          title: "تعليم الأسماء كلها وعجز الملائكة",
          text: "علّم الله تعالى آدم أسماء كل المخلوقات والأشياء وأسرارها، ثم عرضهم على الملائكة الكرام فاعترفوا بعجزهم وقائلين: سبحانك لا علم لنا إلا ما علمتنا.",
          quranAyah: "وَعَلَّمَ آدَمَ الْأَسْمَاءَ كُلَّهَا ثُمَّ عَرَضَهُمْ عَلَى الْمَلَائِكَةِ فَقَالَ أَنبِئُونِي بِأَسْمَاءِ هَٰؤُلَاءِ إِن كُنتُمْ صَادِقِينَ",
          quranSurah: "سورة البقرة: 31",
          imagePrompt: "Celestial library of primordial divine knowledge, luminous glowing ancient scrolls and celestial constellations, majestic golden sacred light rays, peaceful divine wisdom ambience",
          imageUrl: buildSceneImageUrl("Celestial library of primordial divine knowledge, luminous glowing ancient scrolls, celestial constellations, majestic golden light rays", 102)
        }
      ],
      1: [
        {
          id: "adam-jannah-tree",
          partIndex: 1,
          sceneIndex: 0,
          title: "استقرار آدم وحواء في الجنة والنهي عن الشجرة",
          text: "أسكن الله آدم وزوجته حواء الجنة، ينعمان بخيراتها ويتمتعان بظلالها الوارفة، مع تحذير إلهي واضح من الاقتراب من شجرة محددة امتحاناً واختباراً لطاعتهما.",
          quranAyah: "وَقُلْنَا يَا آدَمُ اسْكُنْ أَنتَ وَزَوْجُكَ الْجَنَّةَ وَكُلَا مِنْهَا رَغَدًا حَيْثُ شِئْتُمَا وَلَا تَقْرَبَا هَٰذِهِ الشَّجَرَةَ",
          quranSurah: "سورة البقرة: 35",
          imagePrompt: "Paradise gardens with lush emerald green trees, crystal clear flowing streams of paradise water, ethereal glowing golden fruits, peaceful serene eternal garden",
          imageUrl: buildSceneImageUrl("Paradise gardens with lush emerald green trees, crystal clear flowing streams of water, ethereal glowing fruit tree in distance, peaceful serene paradise", 103)
        },
        {
          id: "adam-waswasah-repentance",
          partIndex: 1,
          sceneIndex: 1,
          title: "وسوسة إبليس وكلمات التوبة والاستغفار",
          text: "وسوس لهما الشيطان بالخلد والملك، فلما ذاقا الشجرة بدت لهما سوآتهما، فتلقى آدم من ربه كلمات فتاب عليه، فدعوا بندم: ربنا ظلمنا أنفسنا وإن لم تغفر لنا وترحمنا لنكونن من الخاسرين.",
          quranAyah: "فَتَلَقَّىٰ آدَمُ مِن رَّبِّهِ كَلِمَاتٍ فَتَابَ عَلَيْهِ ۚ إِنَّهُ هُوَ التَّوَّابُ الرَّحِيمُ",
          quranSurah: "سورة البقرة: 37",
          imagePrompt: "Dramatic golden sunrise piercing through high atmospheric clouds, symbolic hands of repentance reaching upwards to divine mercy, ethereal light casting long shadows on desert mountain",
          imageUrl: buildSceneImageUrl("Dramatic golden sunrise piercing through clouds, symbolic repentance reaching to divine mercy, ethereal light on ancient landscape", 104)
        }
      ],
      2: [
        {
          id: "adam-descent-earth",
          partIndex: 2,
          sceneIndex: 0,
          title: "الهبوط إلى الأرض واستخلاف ذرية آدم",
          text: "نزل آدم وحواء إلى الأرض لتبدأ رحلة الاستخلاف الإلهي، وعمارة الكون بالتوحيد والعمل الصالح، مع الوعد الإلهي بالهدى لمن اتبع سبيله.",
          quranAyah: "قُلْنَا اهْبِطُوا مِنْهَا جَمِيعًا ۖ فَإِمَّا يَأْتِيَنَّكُم مِّنِّي هُدًى فَمَن تَبِعَ هُدَايَ فَلَا خَوْفٌ عَلَيْهِمْ وَلَا هُمْ يَحْزَنُونَ",
          quranSurah: "سورة البقرة: 38",
          imagePrompt: "Vast ancient earth valleys at twilight, majestic mountain ranges under starry skies, first dawn of human civilization on earth with glowing horizon",
          imageUrl: buildSceneImageUrl("Vast ancient earth valleys at twilight, majestic mountain ranges under starry skies, first dawn of civilization with glowing horizon", 105)
        }
      ]
    }
  },

  nuh: {
    prophetId: "nuh",
    prophetName: "نوح عليه السلام",
    title: "شيخ المرسلين وصاحب الفلك العظيم",
    summary: "دعوة استمرت 950 عاماً بالصبر والموعظة، وصنع السفينة بوحي الله، ونجاة المؤمنين من الطوفان العظيم.",
    eraLocation: "العراق وبلاد ما بين النهرين — جبل الجودي",
    mainMiracle: "صناعة السفينة المعجزة على اليابسة وحمل أصناف المخلوقات ونجاتهم من الطوفان الذي غمر الأرض",
    scenesByPart: {
      0: [
        {
          id: "nuh-dawah-patience",
          partIndex: 0,
          sceneIndex: 0,
          title: "دعوة نوح لقومه ليلاً ونهاراً وسراً وجهاراً",
          text: "قام نوح عليه السلام في قومه يدعوهم إلى عبادة الله الواحد الأحد، وترك عبادة الأصنام (ود وسواع ويغوث ويعوق ونسر)، وصبر على استهزائهم قروناً طويلة.",
          quranAyah: "قَالَ رَبِّ إِنِّي دَعَوْتُ قَوْمِي لَيْلًا وَنَهَارًا ۝ فَلَمْ يَزِدْهُمْ دُعَائِي إِلَّا فِرَارًا",
          quranSurah: "سورة نوح: 5-6",
          imagePrompt: "Ancient Mesopotamian settlement under vast twilight skies, ancient mudbrick houses, symbolic glowing path of monotheistic light amidst pagan stone monuments",
          imageUrl: buildSceneImageUrl("Ancient Mesopotamian settlement under vast twilight skies, ancient mudbrick houses, symbolic glowing path of monotheistic light", 201)
        }
      ],
      1: [
        {
          id: "nuh-ark-building",
          partIndex: 1,
          sceneIndex: 0,
          title: "بناء الفلك العظيم بأعين الله ووحيه",
          text: "أوحى الله لنوح بصنع الفلك في الصحراء واليابسة، وكان ملأ قومه كلما مروا عليه سخروا منه، فيرد عليهم بيقين الواثق بنصر الله: إن تسخروا منا فإنا نسخر منكم كما تسخرون.",
          quranAyah: "وَاصْنَعِ الْفُلْكَ بِأَعْيُنِنَا وَوَحْيِنَا وَلَا تُخَاطِبْنِي فِي الَّذِينَ ظَلَمُوا ۚ إِنَّهُم مُّغْرَقُونَ",
          quranSurah: "سورة هود: 37",
          imagePrompt: "Grand colossal wooden ark being constructed from massive timber planks in vast desert plains, golden sunset lighting up the towering wooden ship structure, ancient craftsmanship",
          imageUrl: buildSceneImageUrl("Grand colossal wooden ark constructed from timber planks in vast plains, golden sunset lighting towering ship structure", 202)
        }
      ],
      2: [
        {
          id: "nuh-tannur-deluge",
          partIndex: 2,
          sceneIndex: 0,
          title: "فوران التنور وتدفق أمواج الطوفان كالجبال",
          text: "جاء أمر الله وفار التنور، فانفتحت أبواب السماء بماء منهمر، وتفجرت الأرض عيوناً، وركب المؤمنون في السفينة وهي تجري بهم في موج كالجبال الشاهقة.",
          quranAyah: "وَهِيَ تَجْرِي بِهِمْ فِي مَوْجٍ كَالْجِبَالِ وَنَادَىٰ نُوحٌ ابْنَهُ وَكَانَ فِي مَعْزِلٍ يَا بُنَيَّ ارْكَب مَّعَنَا",
          quranSurah: "سورة هود: 42",
          imagePrompt: "Dramatic stormy ocean with colossal towering waves like mountains, mighty wooden ark sailing safely guided by heavenly light, intense lightning storm and rain",
          imageUrl: buildSceneImageUrl("Dramatic stormy ocean with colossal waves like mountains, mighty wooden ark sailing guided by heavenly light, lightning storm", 203)
        },
        {
          id: "nuh-ark-judi-peace",
          partIndex: 2,
          sceneIndex: 1,
          title: "استواء السفينة على الجودي وبزوغ السلام",
          text: "قيل يا أرض ابلعي ماءك ويا سماء أقلعي وغيض الماء وقضي الأمر واستوت السفينة على جبل الجودي، ونزل نوح ومن معه بسلام وبركات من الله.",
          quranAyah: "وَقِيلَ يَا أَرْضُ ابْلَعِي مَاءَكِ وَيَا سَمَاءُ أَقْلِعِي وَغِيضَ الْمَاءُ وَقُضِيَ الْأَمْرُ وَاسْتَوَتْ عَلَى الْجُودِيِّ",
          quranSurah: "سورة هود: 44",
          imagePrompt: "Majestic wooden ark resting peacefully on the rocky summit of Mount Judi, glorious radiant double rainbow in clearing blue sky, golden morning sunlight illuminating the mountains",
          imageUrl: buildSceneImageUrl("Majestic wooden ark resting peacefully on rocky summit of Mount Judi, radiant rainbow in clearing sky, golden morning sunlight", 204)
        }
      ]
    }
  },

  ibrahim: {
    prophetId: "ibrahim",
    prophetName: "إبراهيم عليه السلام",
    title: "خليل الرحمن وإمام الحنفاء",
    summary: "محاججة قومه بالمنطق، والنجاة من النار العظيمة، وبناء الكعبة المشرفة مع إسماعيل عليهما السلام.",
    eraLocation: "العراق (بابل) — الشام — مكة المكرمة",
    mainMiracle: "تحول النار المستعرة إلى برد وسلام، وفداء الذبيح، وتفجر عين زمزم، وبناء البيت العتيق",
    scenesByPart: {
      0: [
        {
          id: "ibrahim-stars-reasoning",
          partIndex: 0,
          sceneIndex: 0,
          title: "تأمل الكواكب ومحاججة عبدة النجوم",
          text: "تأمل إبراهيم عليه السلام في ملكوت السماوات والأرض، فلما رأى الكوكب ثم القمر ثم الشمس بازغة أثبت بطلان ألوهيتها بأفولها، معلناً توحيده لخالق الكون.",
          quranAyah: "إِنِّي وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَاوَاتِ وَالْأَرْضَ حَنِيفًا ۖ وَمَا أَنَا مِنَ الْمُشْرِكِينَ",
          quranSurah: "سورة الأنعام: 79",
          imagePrompt: "Spectacular clear night sky filled with millions of bright stars, glowing celestial crescent moon and luminous constellations over serene ancient desert dunes",
          imageUrl: buildSceneImageUrl("Spectacular night sky filled with millions of bright stars, glowing crescent moon over serene ancient desert dunes, deep spiritual atmosphere", 301)
        }
      ],
      1: [
        {
          id: "ibrahim-fire-peace",
          partIndex: 1,
          sceneIndex: 0,
          title: "إلقاء إبراهيم في النار العظيمة ومعجزة البرد والسلام",
          text: "أوقد النمروذ وقومه ناراً هائلة وألقوا فيها إبراهيم بالمنجنيق، فقال: حسبي الله ونعم الوكيل، فأمر الله النار أن تكون برداً وسلاماً عليه، فخرج منها دون أن يمسه سوء.",
          quranAyah: "قُلْنَا يَا نَارُ كُونِي بَرْدًا وَسَلَامًا عَلَىٰ إِبْرَاهِيمَ ۝ وَأَرَادُوا بِهِ كَيْدًا فَجَعَلْنَاهُمُ الْأَخْسَرِينَ",
          quranSurah: "سورة الأنبياء: 69-70",
          imagePrompt: "Mystical spiritual safe haven glowing with emerald green flora inside a ring of fierce orange fire, ethereal calm radiant light in the center, divine cooling miracle symbol",
          imageUrl: buildSceneImageUrl("Mystical spiritual safe haven glowing with emerald green flora inside ring of fire, ethereal calm radiant light in center, divine miracle", 302)
        }
      ],
      2: [
        {
          id: "ibrahim-kaaba-building",
          partIndex: 2,
          sceneIndex: 0,
          title: "رفع قواعد الكعبة المشرفة في واد غير ذي زرع",
          text: "استجاب إبراهيم وإسماعيل لأمر الله ببناء البيت الحرام بمكة المكرمة، يرفعان القواعد ويدعوان بخشوع: ربنا تقبل منا إنك أنت السميع العليم.",
          quranAyah: "وَإِذْ يَرْفَعُ إِبْرَاهِيمُ الْقَوَاعِدَ مِنَ الْبَيْتِ وَإِسْمَاعِيلُ رَبَّنَا تَقَبَّلْ مِنَّا ۖ إِنَّكَ أَنتَ السَّمِيعُ الْعَلِيمُ",
          quranSurah: "سورة البقرة: 127",
          imagePrompt: "Ancient Mecca valley surrounded by rugged mountains, foundation stones of the holy Kaaba being elevated under golden dawn sky, spiritual serene aura of the sacred sanctuary",
          imageUrl: buildSceneImageUrl("Ancient Mecca valley surrounded by rugged mountains, foundation stones of holy Kaaba elevated under golden dawn sky, sacred sanctuary aura", 303)
        }
      ]
    }
  },

  yusuf: {
    prophetId: "yusuf",
    prophetName: "يوسف عليه السلام",
    title: "الصديق الجميل صاحب الرؤيا والتمكين",
    summary: "سيرة الصبر على كيد الإخوة والجب والفتنة والسجن، حتى مكن الله له في الأرض وأصبح عزيز مصر الحكيم.",
    eraLocation: "أرض كنعان (فلسطين) ثم أرض مصر",
    mainMiracle: "تأويل الأحاديث والرؤى الصادقة، ارتداد بصر أبيه بقميصه، والتمكين في خزائن الأرض",
    scenesByPart: {
      0: [
        {
          id: "yusuf-vision-eleven-stars",
          partIndex: 0,
          sceneIndex: 0,
          title: "رؤيا أحد عشر كوكباً والشمس والقمر ساجدين",
          text: "رأى يوسف الغلام في منامه رؤيا عجيبة: أحد عشر كوكباً والشمس والقمر رآهم له ساجدين، فبشره أبوه يعقوب عليه السلام بنعمة الاجتباء والنبوة.",
          quranAyah: "إِذْ قَالَ يُوسُفُ لِأَبِيهِ يَا أَبَتِ إِنِّي رَأَيْتُ أَحَدَ عَشَرَ كَوْكَبًا وَالشَّمْسَ وَالْقَمَرَ رَأَيْتُهُمْ لِي سَاجِدِينَ",
          quranSurah: "سورة يوسف: 4",
          imagePrompt: "Cosmic vision in deep indigo sky with eleven brilliant luminous glowing stars, bright radiant sun and glowing crescent moon bowing down in harmony, spiritual surrealism",
          imageUrl: buildSceneImageUrl("Cosmic vision in deep indigo sky with eleven brilliant luminous glowing stars, bright radiant sun and crescent moon in harmony, celestial beauty", 401)
        },
        {
          id: "yusuf-well-canaan",
          partIndex: 0,
          sceneIndex: 1,
          title: "إلقاء يوسف في غيابات الجب وتثبيت الوحي",
          text: "ألقاه إخوته حسداً في البئر المظلمة، فأوحى الله إليه مطمئناً قلبه أنه سينبئهم بأمرهم هذا وهم لا يشعرون، لتلتقطه سيارة من المسافرين نحو مصر.",
          quranAyah: "وَأَوْحَيْنَا إِلَيْهِ لَتُنَبِّئَنَّهُم بِأَمْرِهِمْ هَٰذَا وَهُمْ لَا يَشْعُرُونَ",
          quranSurah: "سورة يوسف: 15",
          imagePrompt: "Shaft of bright celestial golden sunlight illuminating the bottom of an ancient stone well in desert, peaceful reassurance in midst of adversity, dramatic contrast of light and darkness",
          imageUrl: buildSceneImageUrl("Shaft of bright celestial golden sunlight illuminating bottom of ancient stone well in desert, divine reassurance, dramatic light contrast", 402)
        }
      ],
      1: [
        {
          id: "yusuf-chastity-prison",
          partIndex: 1,
          sceneIndex: 0,
          title: "الاعتصام بالعفة وتفسير رؤى السجن",
          text: "امتنع يوسف عن الفاحشة مفضلاً السجن على معصية ربه، وهناك فسر رؤيا صاحبي السجن بدقة وبشر أحدهما بالنجاة، داعياً إلى التوحيد ونبذ الشركاء المتفرقين.",
          quranAyah: "قَالَ رَبِّ السِّجْنُ أَحَبُّ إِلَيَّ مِمَّا يَدْعُونَنِي إِلَيْهِ ۖ وَإِلَّا تَصْرِفْ عَنِّي كَيْدَهُنَّ أَصْبُ إِلَيْهِنَّ",
          quranSurah: "سورة يوسف: 33",
          imagePrompt: "Sunlight streaming through ancient historic palace stone arches, solemn serene meditation atmosphere with illuminated scrolls and ancient Egyptian hieroglyphic textures",
          imageUrl: buildSceneImageUrl("Sunlight streaming through ancient historic stone arches, serene meditation atmosphere with illuminated parchment scrolls, peaceful dignity", 403)
        }
      ],
      2: [
        {
          id: "yusuf-governor-egypt",
          partIndex: 2,
          sceneIndex: 0,
          title: "تأويل رؤيا الملك وتولي خزائن مصر والتمكين",
          text: "فسر يوسف رؤيا البقرات والسنبلات، ووضع خطة إنقاذ اقتصادية محكمة لسنوات الجفاف، فجعله الملك على خزائن الأرض، وتحققت رؤياه باجتماع أبويه وإخوته في سجود الشكر لله.",
          quranAyah: "قَالَ اجْعَلْنِي عَلَىٰ خَزَائِنِ الْأَرْضِ ۖ إِنِّي حَفِيظٌ عَلِيمٌ ۝ وَكَذَٰلِكَ مَكَّنَّا لِيُوسُفَ فِي الْأَرْضِ",
          quranSurah: "سورة يوسف: 55-56",
          imagePrompt: "Vast golden wheat fields along the majestic Nile River in ancient Egypt, magnificent storehouses filled with golden grains, sunbeams breaking through royal hall pillars",
          imageUrl: buildSceneImageUrl("Vast golden wheat fields along majestic Nile River in ancient Egypt, storehouses with golden grains, glorious sunbeams through palace pillars", 404)
        }
      ]
    }
  },

  musa: {
    prophetId: "musa",
    prophetName: "موسى عليه السلام",
    title: "كليم الله وقاهر الفراعنة",
    summary: "نجاته في التابوت، تكليم الله له في الوادي المقدس طوى، فلق البحر بعصاه، وإنقاذ بني إسرائيل.",
    eraLocation: "أرض مصر — وادي طوى بسيناء — البحر الأحمر",
    mainMiracle: "العصا التي انقلبت ثعباناً، اليد البيضاء من غير سوء، انفلاق البحر الأحمر، والمن والسلوى",
    scenesByPart: {
      0: [
        {
          id: "musa-basket-nile",
          partIndex: 0,
          sceneIndex: 0,
          title: "إلقاء التابوت في اليم ورعاية الله لموسى",
          text: "أوحى الله لأم موسى أن ترضعه فإذا خافت عليه تلقيه في اليم، فحمله تيار النيل إلى قصر فرعون، ليتربى في بيت عدوه بحفظ الله وعنايته.",
          quranAyah: "وَأَوْحَيْنَا إِلَىٰ أُمِّ مُوسَىٰ أَنْ أَرْضِعِيهِ ۖ فَإِذَا خِفْتِ عَلَيْهِ فَأَلْقِيهِ فِي الْيَمِّ وَلَا تَخَافِي وَلَا تَحْزَنِي",
          quranSurah: "سورة القصص: 7",
          imagePrompt: "Gentle blue Nile river waters with serene green papyrus reeds at dawn, a small wicker basket floating peacefully guided by celestial golden ripples",
          imageUrl: buildSceneImageUrl("Gentle Nile river waters with green papyrus reeds at dawn, small wicker basket floating peacefully guided by celestial golden ripples", 501)
        }
      ],
      1: [
        {
          id: "musa-burning-bush-tuwa",
          partIndex: 1,
          sceneIndex: 0,
          title: "تكليم الله لموسى في الوادي المقدس طوى",
          text: "آنس موسى ناراً بجانب الطور، فلما أتاها نودي من شاطئ الوادي الأيمن في البقعة المباركة من الشجرة: يا موسى إني أنا الله رب العالمين، وأعطاه معجزة العصا واليد البيضاء.",
          quranAyah: "إِنِّي أَنَا رَبُّكَ فَاخْلَعْ نَعْلَيْكَ ۖ إِنَّكَ بِالْوَادِ الْمُقَدَّسِ طُوًى",
          quranSurah: "سورة طه: 12",
          imagePrompt: "Sacred mountain valley of Sinai illuminated by a wondrous glowing tree radiating divine celestial light, rugged dark mountain cliffs contrasting with bright golden divine glow",
          imageUrl: buildSceneImageUrl("Sacred mountain valley of Sinai illuminated by wondrous glowing tree radiating celestial light, rugged mountain cliffs with golden divine glow", 502)
        }
      ],
      2: [
        {
          id: "musa-parting-red-sea",
          partIndex: 2,
          sceneIndex: 0,
          title: "ضرب البحر بالعصا وانفلاق المياه كالطود العظيم",
          text: "لما تراءى الجمعان وقال أصحاب موسى إنا لمدركون، قال كلا إن معي ربي سيهدين، فضرب البحر بعصاه فانفلق فكان كل فرق كالطود العظيم، ونجا المؤمنون وغرق فرعون وجنوده.",
          quranAyah: "فَأَوْحَيْنَا إِلَىٰ مُوسَىٰ أَنِ اضْرِب بِّعَصَاكَ الْبَحْرَ ۖ فَانفَلَقَ فَكَانَ كُلُّ فِرْقٍ كَالطَّوْدِ الْعَظِيمِ",
          quranSurah: "سورة الشعراء: 63",
          imagePrompt: "Epic cinematic parting of the deep blue sea, towering colossal walls of clear ocean water held back on both sides, dry illuminated sandy path on seabed with radiant light ahead",
          imageUrl: buildSceneImageUrl("Epic cinematic parting of deep sea, towering walls of clear ocean water held back, dry illuminated sandy path on seabed with radiant light", 503)
        }
      ]
    }
  },

  dawud: {
    prophetId: "dawud",
    prophetName: "داود عليه السلام",
    title: "نبي الملك وصاحب المزامير",
    summary: "قتل جالوت الطاغية، وتسبيح الجبال والطيور معه، وإلانة الحديد له، والحكم بين الناس بالعدل.",
    eraLocation: "بيت المقدس وأرض فلسطين",
    mainMiracle: "تسبيح الجبال والطير معه بترتيله، إلانة الحديد الصلب بيديه كالطين، والزبور",
    scenesByPart: {
      0: [
        {
          id: "dawud-goliath-victory",
          partIndex: 0,
          sceneIndex: 0,
          title: "مواجهة جالوت الجبار ونصر الفئة المؤمنة",
          text: "برز داود الفتى المؤمن لمواجهة جالوت المدجج بالسلاح بحصاة ومقلاع متوكلاً على الله، فهزمه وقتله، وآتاه الله الملك والحكمة وعلمه مما يشاء.",
          quranAyah: "فَهَزَمُوهُم بِإِذْنِ اللَّهِ وَقَتَلَ دَاوُودُ جَالُوتَ وَآتَاهُ اللَّهُ الْمُلْكَ وَالْحِكْمَةَ",
          quranSurah: "سورة البقرة: 251",
          imagePrompt: "Historic battlefield in ancient valley of Elah under dramatic sunbeams, ancient armor and banner symbols, triumphant golden glow of faithful victory over tyranny",
          imageUrl: buildSceneImageUrl("Historic battlefield in ancient valley under dramatic sunbeams, triumphant golden glow of faithful victory over tyranny", 601)
        }
      ],
      1: [
        {
          id: "dawud-mountains-birds-praise",
          partIndex: 1,
          sceneIndex: 0,
          title: "تسبيح الجبال والطيور مع مزامير داود",
          text: "كان داود عليه السلام إذا قرأ الزبور بصوته الشجي الرخيم، وقفت الطيور في الهواء وسبحت الجبال معه إجلالاً وتسبيحاً لله العلي القدير.",
          quranAyah: "يَا جِبَالُ أَوِّبِي مَعَهُ وَالطَّيْرَ ۖ وَأَلَنَّا لَهُ الْحَدِيدَ",
          quranSurah: "سورة سبأ: 10",
          imagePrompt: "Majestic rocky mountain peaks at sunrise with flocks of birds soaring in harmonious circles around glowing summit, ethereal sound waves of divine praise visual metaphor",
          imageUrl: buildSceneImageUrl("Majestic rocky mountain peaks at sunrise with flocks of birds soaring in circles around glowing summit, ethereal light of divine praise", 602)
        }
      ]
    }
  },

  sulayman: {
    prophetId: "sulayman",
    prophetName: "سليمان عليه السلام",
    title: "ملك الأنبياء وصاحب الريح والجن",
    summary: "تسخير الريح والجن وفهم منطق الطير والحيوان، وقصته مع النملة والهدهد وإسلام ملكة سبأ.",
    eraLocation: "مملكة فلسطين وبلاد اليمن",
    mainMiracle: "تسخير الريح تجري بأمره، فهم منطق الطير والحيوانات، تسخير الجن، وعين القطر (النحاس المذاب)",
    scenesByPart: {
      0: [
        {
          id: "sulayman-ant-valley",
          partIndex: 0,
          sceneIndex: 0,
          title: "سماع نداء النملة وتبسم سليمان شكراً لله",
          text: "مر سليمان بجيوشه على وادي النمل، فسمع نملة تحذر قومها، فتبسم ضاحكاً من قولها ودعا ربه: رب أوزعني أن أشكر نعمتك التي أنعمت علي وعلى والدي.",
          quranAyah: "فَتَبَسَّمَ ضَاحِكًا مِّن قَوْلِهَا وَقَالَ رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ",
          quranSurah: "سورة النمل: 19",
          imagePrompt: "Vibrant ancient lush green valley with macro nature beauty, sunlight dancing on wildflowers and pebbles, grand royal pavilions in distant mountains",
          imageUrl: buildSceneImageUrl("Vibrant ancient lush green valley with pristine nature, sunlight dancing on wildflowers, royal palace in distant mountains", 701)
        }
      ],
      1: [
        {
          id: "sulayman-hudhud-sheba",
          partIndex: 1,
          sceneIndex: 0,
          title: "خبر الهدهد وصرح بلقيس الممرد من قوارير",
          text: "أحضر الهدهد نبأ مملكة سبأ، فدعاهم سليمان بكتاب كريم (إنه من سليمان وإنه بسم الله الرحمن الرحيم)، وأحضر عرشها بفضل الذي عنده علم من الكتاب، فأسلمت بلقيس لله رب العالمين.",
          quranAyah: "قِيلَ لَهَا ادْخُلِي الصَّرْحَ ۖ فَلَمَّا رَأَتْهُ حَسِبَتْهُ لُجَّةً وَكَشَفَتْ عَن سَاقَيْهَا ۚ قَالَ إِنَّهُ صَرْحٌ مُّمَرَّدٌ مِّن قَوَارِيرَ",
          quranSurah: "سورة النمل: 44",
          imagePrompt: "Magnificent grand royal palace hall made of crystal glass floor over serene aquatic garden, golden pillars, ornate Islamic geometric architecture, sunbeams reflecting on polished glass",
          imageUrl: buildSceneImageUrl("Magnificent royal palace hall made of crystal glass floor over aquatic garden, golden pillars, ornate architecture, sunbeams reflecting", 702)
        }
      ]
    }
  },

  yunus: {
    prophetId: "yunus",
    prophetName: "يونس عليه السلام",
    title: "ذا النون وصاحب الحوت وشجرة اليقطين",
    summary: "الخروج مغاضباً، وركوب السفينة، والتقام الحوت له، وتسبيحه العظيم في الظلمات الثلاث ونجاته.",
    eraLocation: "نينوى (الموصل بالعراق) والبحر",
    mainMiracle: "البقاء حياً في بطن الحوت في أعماق البحر المظلم وشفائه تحت شجرة اليقطين",
    scenesByPart: {
      0: [
        {
          id: "yunus-whale-belly-tasbih",
          partIndex: 0,
          sceneIndex: 0,
          title: "دعاء يونس في ظلمات الحوت والبحر والليل",
          text: "التقمه الحوت وهو مليم، فنادى في الظلمات بيقين وتوحيد: لا إله إلا أنت سبحانك إني كنت من الظالمين، فاستجاب الله له ونجاه من الغم.",
          quranAyah: "فَنَادَىٰ فِي الظُّلُمَاتِ أَن لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ ۝ فَاسْتَجَبْنَا لَهُ وَنَجَّيْنَاهُ مِنَ الْغَمِّ",
          quranSurah: "سورة الأنبياء: 87-88",
          imagePrompt: "Deep oceanic mystical depths with glowing ethereal bioluminescent sea flora, a golden divine light aura illuminating the deep ocean sanctuary, tranquil spiritual deliverance",
          imageUrl: buildSceneImageUrl("Deep oceanic mystical depths with glowing bioluminescent sea flora, golden divine light aura illuminating deep ocean sanctuary", 801)
        }
      ],
      1: [
        {
          id: "yunus-shore-gourd-tree",
          partIndex: 1,
          sceneIndex: 0,
          title: "النبذ بالعراء والإنبات تحت شجرة اليقطين",
          text: "نبذه الحوت على الشاطئ وهو سقيم، فأنبت الله عليه شجرة من يقطين تظله وتشفيه، ثم أرسله إلى مائة ألف أو يزيدون فآمنوا فمتعهم إلى حين.",
          quranAyah: "فَنَبَذْنَاهُ بِالْعَرَاءِ وَهُوَ سَقِيمٌ ۝ وَأَنبَتْنَا عَلَيْهِ شَجَرَةً مِّن يَقْطِينٍ",
          quranSurah: "سورة الصافات: 145-146",
          imagePrompt: "Serene peaceful sandy beach at golden sunrise with large broad-leaved green gourd plant providing shade, gentle crystal clear waves washing upon pristine shore",
          imageUrl: buildSceneImageUrl("Serene sandy beach at golden sunrise with large broad-leaved green plant providing shade, gentle crystal clear waves upon shore", 802)
        }
      ]
    }
  },

  isa: {
    prophetId: "isa",
    prophetName: "عيسى عليه السلام",
    title: "المسيح وكلمة الله وروح منه",
    summary: "مولده المعجز من مريم العذراء، كلامه في المهد صبياً، إحياء الموتى وإبراء الأكمه بإذن الله، ورفعه إلى السماء.",
    eraLocation: "بيت لحم والناصرة والقدس بفلسطين",
    mainMiracle: "الكلام في المهد، خلق الطير من الطين، إبراء الأكمه والأبرص، إحياء الموتى بإذن الله، والمائدة من السماء",
    scenesByPart: {
      0: [
        {
          id: "isa-birth-maryam-palm",
          partIndex: 0,
          sceneIndex: 0,
          title: "بشارة مريم ومولد المسيح تحت النخلة",
          text: "أرسل الله جبريل لمريم العذراء مبشراً بغلام زكي دون أب، فلما جاءها المخاض عند جذع النخلة أطعمها الله رطباً جنياً وفجر تحتها سرياً.",
          quranAyah: "وَهُزِّي إِلَيْكِ بِجِذْعِ النَّخْلَةِ تُسَاقِطْ عَلَيْكِ رُطَبًا جَنِيًّا ۝ فَكُلِي وَاشْرَبِي وَقَرِّي عَيْنًا",
          quranSurah: "سورة مريم: 25-26",
          imagePrompt: "Ancient desert oasis with tall fruitful date palm tree heavy with golden dates, crystal stream of fresh mountain water flowing gently, tranquil peaceful sacred atmosphere",
          imageUrl: buildSceneImageUrl("Ancient desert oasis with tall fruitful date palm tree with golden dates, crystal stream flowing gently, tranquil sacred atmosphere", 901)
        }
      ],
      1: [
        {
          id: "isa-cradle-miracles",
          partIndex: 1,
          sceneIndex: 0,
          title: "كلامه في المهد وتأييده بروح القدس والمعجزات",
          text: "تكلم عيسى في المهد: إني عبد الله آتاني الكتاب وجعلني نبياً، ثم أيده الله بمعجزات شفاء المرضى وإحياء الموتى بإذن الله ونزول المائدة من السماء.",
          quranAyah: "قَالَ إِنِّي عَبْدُ اللَّهِ آتَانِيَ الْكِتَابَ وَجَعَلَنِي نَبِيًّا ۝ وَجَعَلَنِي مُبَارَكًا أَيْنَ مَا كُنتُ",
          quranSurah: "سورة مريم: 30-31",
          imagePrompt: "Luminous white dove of peace descending with bright heavenly light rays, ancient stone courtyard in Jerusalem filled with olive trees and peaceful spiritual aura",
          imageUrl: buildSceneImageUrl("Luminous white dove of peace descending with bright heavenly light rays, ancient courtyard with olive trees and spiritual aura", 902)
        }
      ]
    }
  },

  muhammad: {
    prophetId: "muhammad",
    prophetName: "محمد صلى الله عليه وسلم",
    title: "خاتم الأنبياء والمرسلين ورحمة للعالمين",
    summary: "مولده الشريف، نزول الوحي في غار حراء، الإسراء والمعراج، الهجرة، وفتح مكة وإتمام الرسالة الخالدة.",
    eraLocation: "مكة المكرمة — المدينة المنورة",
    mainMiracle: "القرآن الكريم الخالد، الإسراء والمعراج، انشقاق القمر، ونبع الماء من بين أصابعه الشريفة",
    scenesByPart: {
      0: [
        {
          id: "muhammad-cave-hira-iqra",
          partIndex: 0,
          sceneIndex: 0,
          title: "نزول جبريل بالوحي في غار حراء وبداية اقرأ",
          text: "كان صلى الله عليه وسلم يتحنث في غار حراء بجبل النور، فنزل عليه جبريل عليه السلام وقال: اقرأ، فكانت بداية النور والرسالة الخاتمة للعالمين.",
          quranAyah: "اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ ۝ خَلَقَ الْإِنسَانَ مِنْ عَلَقٍ ۝ اقْرَأْ وَرَبُّكَ الْأَكْرَمُ",
          quranSurah: "سورة العلق: 1-3",
          imagePrompt: "Majestic rocky summit of Mount Hira in Mecca at twilight, overlooking vast serene desert valleys, entrance of sacred cave aglow with radiant divine heavenly light",
          imageUrl: buildSceneImageUrl("Majestic rocky summit of Mount Hira in Mecca at twilight, overlooking desert valleys, entrance of cave aglow with radiant divine heavenly light", 1001)
        }
      ],
      1: [
        {
          id: "muhammad-isra-miraj",
          partIndex: 1,
          sceneIndex: 0,
          title: "الإسراء والمعراج إلى سدرة المنتهى والسماوات العلا",
          text: "أسرى الله بنبيه ليلاً من المسجد الحرام إلى المسجد الأقصى، ثم عرج به إلى السماوات السبع حتى سدرة المنتهى، حيث فرضت الصلاة ورأى من آيات ربه الكبرى.",
          quranAyah: "سُبْحَانَ الَّذِي أَسْرَىٰ بِعَبْدِهِ لَيْلًا مِّنَ الْمَسْجِدِ الْحَرَامِ إِلَى الْمَسْجِدِ الْأَقْصَى الَّذِي بَارَكْنَا حَوْلَهُ",
          quranSurah: "سورة الإسراء: 1",
          imagePrompt: "Glorious celestial tree of Sidrat al-Muntaha radiating divine emerald and golden light in the highest celestial spheres, majestic cosmic spiritual transcendence",
          imageUrl: buildSceneImageUrl("Glorious celestial tree of Sidrat al-Muntaha radiating divine emerald and golden light in highest celestial spheres, majestic spiritual transcendence", 1002)
        }
      ],
      2: [
        {
          id: "muhammad-madinah-hijrah",
          partIndex: 2,
          sceneIndex: 0,
          title: "الهجرة المباركة وبناء المسجد النبوي الشريف",
          text: "هاجر صلى الله عليه وسلم مع الصديق إلى يثرب، فاستقبلته الأنصار بالأناشيد والمحبة، وأسس أول دولة إسلامية قائمة على المؤاخاة والعدل وبنى مسجده النبوي الشريف.",
          quranAyah: "إِلَّا تَنصُرُوهُ فَقَدْ نَصَرَهُ اللَّهُ إِذْ أَخْرَجَهُ الَّذِينَ كَفَرُوا ثَانِيَ اثْنَيْنِ إِذْ هُمَا فِي الْغَارِ",
          quranSurah: "سورة التوبة: 40",
          imagePrompt: "Lush green palm groves of ancient Madinah at golden hour, simple beautiful stone and date palm mosque structure under peaceful radiant sky",
          imageUrl: buildSceneImageUrl("Lush green palm groves of ancient Madinah at golden hour, simple beautiful stone and date palm mosque structure under peaceful sky", 1003)
        },
        {
          id: "muhammad-fath-makkah",
          partIndex: 2,
          sceneIndex: 1,
          title: "فتح مكة ودخول الناس في دين الله أفواجاً",
          text: "دخل النبي صلى الله عليه وسلم مكة فاتحاً متواضعاً يطأطئ رأسه شكراً لله، وعفى عن أهل مكة (اذهبوا فأنتم الطلقاء)، وطهر الكعبة من الأصنام، وتمت الرسالة ونعمة الإسلام.",
          quranAyah: "إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ ۝ وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا",
          quranSurah: "سورة النصر: 1-2",
          imagePrompt: "Holy Kaaba in Mecca illuminated with pure divine golden sunlight, clear azure sky with gentle rays, serene symbol of peace, monotheism and eternal universal mercy",
          imageUrl: buildSceneImageUrl("Holy Kaaba in Mecca illuminated with pure divine golden sunlight, clear azure sky with gentle rays, serene symbol of monotheism and peace", 1004)
        }
      ]
    }
  }
};

export function getIllustratedScenesForProphet(prophetId: string, partIndex?: number): ProphetSceneIllustration[] {
  const profile = PROPHET_ILLUSTRATED_STORIES[prophetId];
  if (!profile) return [];
  if (typeof partIndex === 'number') {
    return profile.scenesByPart[partIndex] || [];
  }
  // Return all scenes across all parts
  const allScenes: ProphetSceneIllustration[] = [];
  Object.values(profile.scenesByPart).forEach(scenes => {
    allScenes.push(...scenes);
  });
  return allScenes;
}
