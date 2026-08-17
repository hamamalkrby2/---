import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sun, Moon, BookOpen, Volume2, VolumeX, Copy, Check, 
  RotateCcw, Share2, ChevronRight, ShieldCheck, 
  Search, CheckCircle2, Clock, Feather, Sparkles, CheckCheck,
  Plus, Vibrate, Zap, Award, Flame, RefreshCw, Layers
} from 'lucide-react';
import { OfficialLogoIcon } from './OfficialAppLogo';

export interface AdhkarItem {
  id: string;
  title?: string;
  text: string;
  countNeeded: number;
  virtue: string;
  source: string;
  category: 'morning' | 'evening' | 'sleep' | 'post_prayer' | 'daily_teachings';
}

export const DHIKR_PRESETS = [
  { id: 'subhanallah', title: 'سُبْحَانَ اللَّهِ', virtue: 'تغرِس لك نخلة في الجنة وتغفر الخطايا' },
  { id: 'alhamdulillah', title: 'الْحَمْدُ لِلَّهِ', virtue: 'تملأ الميزان بالخيرات والحسنات' },
  { id: 'allahuakbar', title: 'اللَّهُ أَكْبَرُ', virtue: 'أحب الكلام إلى الله وعظَمة وتكبير' },
  { id: 'lahawla', title: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', virtue: 'كنز من كنوز الجنة ودواء من تسعة وتسعين داء' },
  { id: 'la_ilaha_illallah', title: 'لَا إِلَٰهَ إِلَّا اللَّهُ', virtue: 'أفضل الذكر وأعظم كلمة في الوجود' },
  { id: 'astaghfirullah', title: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', virtue: 'تستر العيوب وتجلب الرزق وتفرج الهموم' },
  { id: 'salawat', title: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', virtue: 'من صلى عليَّ صلاةً صلى الله عليه بها عشراً' },
  { id: 'subhanallah_bihamdihi', title: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ', virtue: 'كلمتان خفيفتان على اللسان ثقيلتان في الميزان' }
];

export const ALL_ADHKAR: AdhkarItem[] = [
  // ==========================================
  // MORNING ADHKAR (أذكار الصباح الكاملة)
  // ==========================================
  {
    id: 'm-1',
    category: 'morning',
    title: 'آيَةُ الْكُرْسِيِّ',
    text: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ\n﴿اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ﴾.',
    countNeeded: 1,
    virtue: 'من قالها حين يصبح أُجير من الجن حتى يمسي.',
    source: 'رواه النسائي وصححه الألباني'
  },
  {
    id: 'm-2-ikhlas',
    category: 'morning',
    title: 'سُورَةُ الإِخْلَاصِ',
    text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n﴿قُلْ هُوَ اللَّهُ أَحَدٌ ۞ اللَّهُ الصَّمَدُ ۞ لَمْ يَلِدْ وَلَمْ يُولَدْ ۞ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ﴾',
    countNeeded: 3,
    virtue: 'قراءة سورة الإخلاص ثلاث مرات حين يصبح تكفيك من كل شيء وتعدل ثلث القرآن الكريم.',
    source: 'رواه أبو داود والترمذي وصححه الألباني'
  },
  {
    id: 'm-2-falaq',
    category: 'morning',
    title: 'سُورَةُ الْفَلَقِ',
    text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n﴿قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۞ مِن شَرِّ مَا خَلَقَ ۞ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۞ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۞ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ﴾',
    countNeeded: 3,
    virtue: 'التحصين النبوي بسورة الفلق ثلاث مرات من كل شر وشر ما خلق والحسد والسحر.',
    source: 'رواه أبو داود والترمذي'
  },
  {
    id: 'm-2-nas',
    category: 'morning',
    title: 'سُورَةُ النَّاسِ',
    text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n﴿قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۞ مَلِكِ النَّاسِ ۞ إِلَٰهِ النَّاسِ ۞ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۞ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۞ مِنَ الْجِنَّةِ وَالنَّاسِ﴾',
    countNeeded: 3,
    virtue: 'التحصين الشامل بسورة الناس ثلاث مرات للحفظ الوقائي التام من وسواس الشياطين وهواجس الصدور.',
    source: 'رواه أبو داود والترمذي'
  },
  {
    id: 'm-3',
    category: 'morning',
    text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ.',
    countNeeded: 1,
    virtue: 'افتتاح اليوم بالتوحيد وسؤال خير اليوم واستعاذة من شره.',
    source: 'صحيح مسلم'
  },
  {
    id: 'm-4',
    category: 'morning',
    text: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ.',
    countNeeded: 1,
    virtue: 'إقرار بالعبودية لله وتفويض التدبير لرب العالمين.',
    source: 'رواه الترمذي وصححه الألباني'
  },
  {
    id: 'm-5',
    category: 'morning',
    text: 'اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ.',
    countNeeded: 1,
    virtue: 'سيد الاستغفار: من قالها موقناً بها حين يصبح فمات من يومه دخل الجنة.',
    source: 'صحيح البخاري'
  },
  {
    id: 'm-6',
    category: 'morning',
    text: 'اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلاَئِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لاَ إِلَهَ إِلاَّ أَنْتَ وَحْدَكَ لاَ شَرِيكَ لَهُ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ.',
    countNeeded: 4,
    virtue: 'من قالها أربع مرات حين يصبح أعتقه الله من النار.',
    source: 'رواه أبو داود'
  },
  {
    id: 'm-7',
    category: 'morning',
    text: 'اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لاَ شَرِيكَ لَهُ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ.',
    countNeeded: 1,
    virtue: 'من قالها حين يصبح فقد أدى شكر يومه.',
    source: 'رواه أبو داود'
  },
  {
    id: 'm-8',
    category: 'morning',
    text: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لاَ إِلَهَ إِلاَّ أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ، وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لاَ إِلَهَ إِلاَّ أَنْتَ.',
    countNeeded: 3,
    virtue: 'سؤال العافية التامة في البدن والحواس والنجاة من الفقر والعذاب.',
    source: 'رواه أبو داود وصححه الألباني'
  },
  {
    id: 'm-9',
    category: 'morning',
    text: 'حَسْبِيَ اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.',
    countNeeded: 7,
    virtue: 'من قالها سبع مرات كفاه الله ما أهمه من أمر الدنيا والآخرة.',
    source: 'رواه أبو داود'
  },
  {
    id: 'm-10',
    category: 'morning',
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي.',
    countNeeded: 1,
    virtue: 'دعاء الحفظ الشامل والسلامة في الدين والدنيا والأهل والمال.',
    source: 'رواه أبو داود وابن ماجه'
  },
  {
    id: 'm-11',
    category: 'morning',
    text: 'اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا، أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ.',
    countNeeded: 1,
    virtue: 'التحصين الإلهي من شر النفس والفتن والشيطان.',
    source: 'رواه الترمذي وأبو داود'
  },
  {
    id: 'm-12',
    category: 'morning',
    text: 'بِسْمِ اللَّهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلاَ فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.',
    countNeeded: 3,
    virtue: 'من قالها ثلاثاً لم يضره شيء حتى يمسي.',
    source: 'رواه الترمذي وصححه الألباني'
  },
  {
    id: 'm-13',
    category: 'morning',
    text: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالإِسْلاَمِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا.',
    countNeeded: 3,
    virtue: 'من قالها ثلاثاً كان حقاً على الله أن يرضيه يوم القيامة.',
    source: 'رواه أحمد والترمذي'
  },
  {
    id: 'm-14',
    category: 'morning',
    text: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلاَ تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.',
    countNeeded: 1,
    virtue: 'استغاثة برحمة الحي القيوم وتفويض أسباب الفرج والهداية.',
    source: 'رواه الحاكم وصححه الألباني'
  },
  {
    id: 'm-15',
    category: 'morning',
    text: 'أَصْبَحْنَا عَلَى فِطْرَةِ الإِسْلاَمِ، وَعَلَى كَلِمَةِ الإِخْلاَصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ.',
    countNeeded: 1,
    virtue: 'التأكيد على الفطرة والثبات على دلالات التوحيد.',
    source: 'رواه أحمد والنسائي'
  },
  {
    id: 'm-16',
    category: 'morning',
    text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ: عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ.',
    countNeeded: 3,
    virtue: 'تزن في أجرها وأثرها ساعات من الذكر المتواصل.',
    source: 'صحيح مسلم'
  },
  {
    id: 'm-17',
    category: 'morning',
    text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.',
    countNeeded: 100,
    virtue: 'حطت خطاياه وإن كانت مثل زبد البحر ولم يأتِ أحد يوم القيامة بأفضل مما جاء به.',
    source: 'صحيح مسلم'
  },
  {
    id: 'm-18',
    category: 'morning',
    text: 'لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.',
    countNeeded: 10,
    virtue: 'كانت له عدل عشر رقاب، وكتبت له مائة حسنة ومحيت عنه مائة سيئة.',
    source: 'متفق عليه'
  },
  {
    id: 'm-19',
    category: 'morning',
    text: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ.',
    countNeeded: 100,
    virtue: 'الاستغفار المسنون يومياً لتطهير الصحائف وشرح الصدور.',
    source: 'صحيح البخاري ومسلم'
  },
  {
    id: 'm-20',
    category: 'morning',
    text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ.',
    countNeeded: 10,
    virtue: 'من صلى عليّ حين يصبح عشراً وحين يمسي عشراً أدركته شفاعتي يوم القيامة.',
    source: 'رواه الطبراني بإسناد حسن'
  },

  // ==========================================
  // EVENING ADHKAR (أذكار المساء الكاملة)
  // ==========================================
  {
    id: 'e-1',
    category: 'evening',
    title: 'آيَةُ الْكُرْسِيِّ',
    text: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ\n﴿اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ﴾.',
    countNeeded: 1,
    virtue: 'من قالها حين يمسي أُجير من الجن حتى يصبح.',
    source: 'رواه النسائي وصححه الألباني'
  },
  {
    id: 'e-2-ikhlas',
    category: 'evening',
    title: 'سُورَةُ الإِخْلَاصِ',
    text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n﴿قُلْ هُوَ اللَّهُ أَحَدٌ ۞ اللَّهُ الصَّمَدُ ۞ لَمْ يَلِدْ وَلَمْ يُولَدْ ۞ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ﴾',
    countNeeded: 3,
    virtue: 'قراءة سورة الإخلاص ثلاث مرات حين يمسي تكفيك من كل شيء في ليلتك وتعدل ثلث القرآن.',
    source: 'رواه أبو داود والترمذي وصححه الألباني'
  },
  {
    id: 'e-2-falaq',
    category: 'evening',
    title: 'سُورَةُ الْفَلَقِ',
    text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n﴿قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۞ مِن شَرِّ مَا خَلَقَ ۞ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۞ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۞ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ﴾',
    countNeeded: 3,
    virtue: 'التحصين المسائي بسورة الفلق ثلاث مرات للوقاية من غاسق إذا وقب والحسد والشرور.',
    source: 'رواه أبو داود والترمذي'
  },
  {
    id: 'e-2-nas',
    category: 'evening',
    title: 'سُورَةُ النَّاسِ',
    text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n﴿قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۞ مَلِكِ النَّاسِ ۞ إِلَٰهِ النَّاسِ ۞ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۞ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۞ مِنَ الْجِنَّةِ وَالنَّاسِ﴾',
    countNeeded: 3,
    virtue: 'التحصين المسائي بسورة الناس ثلاث مرات لحماية الليل والقلب من وسواس الخناس.',
    source: 'رواه أبو داود والترمذي'
  },
  {
    id: 'e-3',
    category: 'evening',
    text: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ.',
    countNeeded: 1,
    virtue: 'افتتاح المساء والليل بالثناء والتعوذ من فتن الليل.',
    source: 'صحيح مسلم'
  },
  {
    id: 'e-4',
    category: 'evening',
    text: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ.',
    countNeeded: 1,
    virtue: 'إقرار بالعبودية لله في الليل واستحضار المصير إليه.',
    source: 'رواه الترمذي وصححه الألباني'
  },
  {
    id: 'e-5',
    category: 'evening',
    text: 'اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ.',
    countNeeded: 1,
    virtue: 'سيد الاستغفار: من قالها موقناً بها حين يمسي فمات من ليلته دخل الجنة.',
    source: 'صحيح البخاري'
  },
  {
    id: 'e-6',
    category: 'evening',
    text: 'اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلاَئِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لاَ إِلَهَ إِلاَّ أَنْتَ وَحْدَكَ لاَ شَرِيكَ لَهُ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ.',
    countNeeded: 4,
    virtue: 'من قالها أربع مرات حين يمسي أعتقه الله من النار.',
    source: 'رواه أبو داود'
  },
  {
    id: 'e-7',
    category: 'evening',
    text: 'اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لاَ شَرِيكَ لَهُ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ.',
    countNeeded: 1,
    virtue: 'أداء شكر ليلة المسلم واستحضار أفضال الله ونعمه.',
    source: 'رواه أبو داود'
  },
  {
    id: 'e-8',
    category: 'evening',
    text: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لاَ إِلَهَ إِلاَّ أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ، وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لاَ إِلَهَ إِلاَّ أَنْتَ.',
    countNeeded: 3,
    virtue: 'سؤال العافية التامة والوقاية في المساء.',
    source: 'رواه أبو داود وصححه الألباني'
  },
  {
    id: 'e-9',
    category: 'evening',
    text: 'حَسْبِيَ اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.',
    countNeeded: 7,
    virtue: 'كفاية الله لعبده في أمور الدنيا والآخرة.',
    source: 'رواه أبو داود'
  },
  {
    id: 'e-10',
    category: 'evening',
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي.',
    countNeeded: 1,
    virtue: 'حصن متين لحفظ النفس والمال والأهل والستر.',
    source: 'رواه أبو داود وابن ماجه'
  },
  {
    id: 'e-11',
    category: 'evening',
    text: 'اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا، أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ.',
    countNeeded: 1,
    virtue: 'حفظ العبد من وسواس الشياطين وشرور النفس.',
    source: 'رواه الترمذي وأبو داود'
  },
  {
    id: 'e-12',
    category: 'evening',
    text: 'بِسْمِ اللَّهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلاَ فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.',
    countNeeded: 3,
    virtue: 'من قالها ثلاثاً لم تصبه فجأة بلاء حتى يصبح.',
    source: 'رواه الترمذي وصححه الألباني'
  },
  {
    id: 'e-13',
    category: 'evening',
    text: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالإِسْلاَمِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا.',
    countNeeded: 3,
    virtue: 'من قالها حين يمسي كان حقاً على الله أن يرضيه يوم القيامة.',
    source: 'رواه أحمد والترمذي'
  },
  {
    id: 'e-14',
    category: 'evening',
    text: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلاَ تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.',
    countNeeded: 1,
    virtue: 'سؤال الله الفرج وتصليح جميع الأمور.',
    source: 'رواه الحاكم وصححه الألباني'
  },
  {
    id: 'e-15',
    category: 'evening',
    text: 'أَمْسَيْنَا عَلَى فِطْرَةِ الإِسْلاَمِ، وَعَلَى كَلِمَةِ الإِخْلاَصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ.',
    countNeeded: 1,
    virtue: 'تجديد العهد على التوحيد والسنة والإسلام.',
    source: 'رواه أحمد والنسائي'
  },
  {
    id: 'e-16',
    category: 'evening',
    text: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.',
    countNeeded: 3,
    virtue: 'من قالها ثلاث مرات حين يمسي لم تضره حمة أو لدغة سامة في تلك الليلة.',
    source: 'صحيح مسلم'
  },
  {
    id: 'e-17',
    category: 'evening',
    text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.',
    countNeeded: 100,
    virtue: 'حطت خطاياه وإن كانت مثل زبد البحر.',
    source: 'صحيح مسلم'
  },
  {
    id: 'e-18',
    category: 'evening',
    text: 'لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.',
    countNeeded: 10,
    virtue: 'كتبت له مائة حسنة ومحيت عنه مائة سيئة وكانت له حرزاً من الشيطان.',
    source: 'متفق عليه'
  },
  {
    id: 'e-19',
    category: 'evening',
    text: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ.',
    countNeeded: 100,
    virtue: 'من الاستغفار المسنون لطهارة القلوب في المساء.',
    source: 'صحيح البخاري ومسلم'
  },
  {
    id: 'e-20',
    category: 'evening',
    text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ.',
    countNeeded: 10,
    virtue: 'نيل الشفاعة النبوية وإجابة الدعوات.',
    source: 'رواه الطبراني بإسناد حسن'
  },

  // ==========================================
  // SLEEP ADHKAR (أذكار النوم)
  // ==========================================
  {
    id: 's-1',
    category: 'sleep',
    text: 'آيَةُ الْكُرْسِيِّ: ﴿اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ﴾.',
    countNeeded: 1,
    virtue: 'لا يزال عليك من الله حافظ ولا يقربك شيطان حتى تصبح.',
    source: 'صحيح البخاري'
  },
  {
    id: 's-2',
    category: 'sleep',
    text: 'خَوَاتِيمُ سُورَةِ الْبَقَرَةِ: ﴿آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِّن رُّسُلِهِ ۚ وَقَالُوا سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ ۞ لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنتَ مَوْلَانَا فَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ﴾.',
    countNeeded: 1,
    virtue: 'من قرأهما في ليلة كفتاه من كل سوء والشرور.',
    source: 'متفق عليه'
  },
  {
    id: 's-3',
    category: 'sleep',
    text: 'بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، فَإِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ.',
    countNeeded: 1,
    virtue: 'استيداع النفس والروح لله قبل النوم مع طلب الرحمة والحفظ.',
    source: 'صحيح البخاري ومسلم'
  },
  {
    id: 's-4',
    category: 'sleep',
    text: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ.',
    countNeeded: 3,
    virtue: 'كان النبي ﷺ يضع يده اليمنى تحت خده الشريف ويقولها ثلاثاً عند النوم.',
    source: 'رواه أبو داود والترمذي'
  },
  {
    id: 's-5',
    category: 'sleep',
    text: 'سُبْحَانَ اللَّهِ (33 مرة)، الْحَمْدُ لِلَّهِ (33 مرة)، اللَّهُ أَكْبَرُ (34 مرة).',
    countNeeded: 1,
    virtue: 'خير للعبد من خادم، يمنح النشاط والقوة والبركة عند الاستيقاظ.',
    source: 'صحيح البخاري ومسلم'
  },
  {
    id: 's-6',
    category: 'sleep',
    text: 'اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَوَجَّهْتُ وَجْهِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ، رَغْبَةً وَرَهْبَةً إِلَيْكَ، لاَ مَلْجَأَ وَلاَ مَنْجَا مِنْكَ إِلاَّ إِلَيْكَ، آمَنْتُ بِكِتَابِكَ الَّذِي أَنْزَلْتَ، وَبِنَبِيِّكَ الَّذِي أَرْسَلْتَ.',
    countNeeded: 1,
    virtue: 'فإن مت من ليلتك مت على الفطرة وسالم الاعتقاد.',
    source: 'صحيح البخاري ومسلم'
  },

  // ==========================================
  // POST PRAYER ADHKAR (أذكار بعد الصلاة)
  // ==========================================
  {
    id: 'p-1',
    category: 'post_prayer',
    text: 'أَسْتَغْفِرُ اللَّهَ (ثَلاَثًا)، اللَّهُمَّ أَنْتَ السَّلاَمُ وَمِنْكَ السَّلاَمُ، تَبَارَكْتَ يَا ذَا الْجَلاَلِ وَالإِكْرَامِ.',
    countNeeded: 1,
    virtue: 'أول ما يقوله المصلي عقب السلام من الصلاة المكتوبة.',
    source: 'صحيح مسلم'
  },
  {
    id: 'p-2',
    category: 'post_prayer',
    text: 'لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لاَ مَانِعَ لِمَا أَعْطَيْتَ، وَلاَ مُعْطِيَ لِمَا مَنَعْتَ، وَلاَ يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ.',
    countNeeded: 1,
    virtue: 'التهليل المأثور دبر كل صلاة مكتوبة.',
    source: 'صحيح البخاري ومسلم'
  },
  {
    id: 'p-3',
    category: 'post_prayer',
    text: 'لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ، لاَ نَعْبُدُ إِلاَّ إِيَّاهُ، لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ.',
    countNeeded: 1,
    virtue: 'الثناء الكامل والتسليم لله عقب الصلوات.',
    source: 'صحيح مسلم'
  },
  {
    id: 'p-4',
    category: 'post_prayer',
    text: 'التَّسْبِيحُ وَالتَّحْمِيدُ وَالتَّكْبِيرُ: سُبْحَانَ اللَّهِ (33 مرة)، الْحَمْدُ لِلَّهِ (33 مرة)، اللَّهُ أَكْبَرُ (33 مرة)، وَتَمَامُ الْمِائَةِ: لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.',
    countNeeded: 1,
    virtue: 'غُفرت خطاياه وإن كانت مثل زبد البحر.',
    source: 'صحيح مسلم'
  },
  {
    id: 'p-5',
    category: 'post_prayer',
    title: 'آيَةُ الْكُرْسِيِّ',
    text: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ\n﴿اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ﴾',
    countNeeded: 1,
    virtue: 'من قرأ آية الكرسي دبر كل صلاة مكتوبة لم يمنعه من دخول الجنة إلا أن يموت.',
    source: 'رواه النسائي وصححه الألباني'
  },
  {
    id: 'p-6-ikhlas',
    category: 'post_prayer',
    title: 'سُورَةُ الإِخْلَاصِ',
    text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n﴿قُلْ هُوَ اللَّهُ أَحَدٌ ۞ اللَّهُ الصَّمَدُ ۞ لَمْ يَلِدْ وَلَمْ يُولَدْ ۞ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ﴾',
    countNeeded: 1,
    virtue: 'قراءة سورة الإخلاص دبر كل صلاة مكتوبة (وتكرر ثلاثاً بعد صلاتي الفجر والمغرب).',
    source: 'رواه أبو داود والترمذي وصححه الألباني'
  },
  {
    id: 'p-6-falaq',
    category: 'post_prayer',
    title: 'سُورَةُ الْفَلَقِ',
    text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n﴿قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۞ مِن شَرِّ مَا خَلَقَ ۞ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۞ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۞ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ﴾',
    countNeeded: 1,
    virtue: 'قراءة سورة الفلق دبر كل صلاة مكتوبة (وتكرر ثلاثاً بعد صلاتي الفجر والمغرب).',
    source: 'رواه أبو داود والترمذي'
  },
  {
    id: 'p-6-nas',
    category: 'post_prayer',
    title: 'سُورَةُ النَّاسِ',
    text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n﴿قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۞ مَلِكِ النَّاسِ ۞ إِلَٰهِ النَّاسِ ۞ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۞ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۞ مِنَ الْجِنَّةِ وَالنَّاسِ﴾',
    countNeeded: 1,
    virtue: 'قراءة سورة الناس دبر كل صلاة مكتوبة (وتكرر ثلاثاً بعد صلاتي الفجر والمغرب).',
    source: 'رواه أبو داود والترمذي'
  },

  // ==========================================
  // DAILY TEACHINGS (الوصايا والتعاليم النبوية)
  // ==========================================
  {
    id: 't-1',
    category: 'daily_teachings',
    text: 'قال رسول الله ﷺ: «احْفَظِ اللَّهَ يَحْفَظْكَ، احْفَظِ اللَّهَ تَجِدْهُ تُجَاهَكَ، إِذَا سَأَلْتَ فَاسْأَلِ اللَّهَ، وَإِذَا اسْتَعَنْتَ فَاسْتَعِنْ بِاللَّهِ».',
    countNeeded: 1,
    virtue: 'الوصية النبوية العظمى: حفظ أوامر الله يثمر الرعاية والوقاية الإلهية في الشدائد والرخاء.',
    source: 'جامع الترمذي - حديث حسن صحيح'
  },
  {
    id: 't-2',
    category: 'daily_teachings',
    text: 'قال رسول الله ﷺ: «إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى».',
    countNeeded: 1,
    virtue: 'مدار الطاعات وقبول الأعمال: تجديد الإخلاص والنية الصالحة لله في كل عمل وحركة.',
    source: 'متفق عليه (البخاري ومسلم)'
  },
  {
    id: 't-3',
    category: 'daily_teachings',
    text: 'قال رسول الله ﷺ: «اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ، وَأَتْبِعِ السَّيِّئَةَ الْحَسَنَةَ تَمْحُهَا، وَخَالِقِ النَّاسَ بِخُلُقٍ حَسَنٍ».',
    countNeeded: 1,
    virtue: 'المنهج الشامل للإسلام: تقوى الله في السر والعلن، المسارعة للتوبة، وحسن التعامل مع الخلق.',
    source: 'رواه الترمذي وصححه'
  },
  {
    id: 't-4',
    category: 'daily_teachings',
    text: 'قال رسول الله ﷺ: «المُسْلِمُ مَنْ سَلِمَ المَسْلَمُونَ مِنْ لِسَانِهِ وَيَدِهِ».',
    countNeeded: 1,
    virtue: 'سلامة الصدر والجوارح من إيذاء الناس عنوان كمال الإيمان ورفعة الدرجات.',
    source: 'صحيح البخاري'
  },
  {
    id: 't-5',
    category: 'daily_teachings',
    text: 'قال رسول الله ﷺ: «مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ».',
    countNeeded: 1,
    virtue: 'ضبط اللسان والتثبت في القول حماية للعبد من حسرات الدنيا والآخرة.',
    source: 'متفق عليه (البخاري ومسلم)'
  },
  {
    id: 't-6',
    category: 'daily_teachings',
    text: 'قال رسول الله ﷺ: «لاَ تَغْضَبْ، وَلَكَ الْجَنَّةُ».',
    countNeeded: 1,
    virtue: 'كظم الغيظ والحلم وقت الانفعال يورث الحكمة وسلامة القلوب ودخول الجنات.',
    source: 'صحيح الجامع'
  },
  {
    id: 't-7',
    category: 'daily_teachings',
    text: 'قال رسول الله ﷺ: «مَنْ صَلَّى عَلَيَّ صَلاَةً صَلَّى اللَّهُ عَلَيْهِ بِهَا عَشْرًا».',
    countNeeded: 1,
    virtue: 'مضاعفة الحسنات ورفع الدرجات بالصلاة والسلام على صاحب الحوض المورود.',
    source: 'صحيح مسلم'
  }
];

export interface MorningEveningAdhkarViewProps {
  onClose: () => void;
  onReadAloud?: (text: string, id: string) => void;
  onStopAudio?: () => void;
  playingAudioId?: string | null;
  playingId?: string | null;
}

export const MorningEveningAdhkarView: React.FC<MorningEveningAdhkarViewProps> = ({ 
  onClose,
  onReadAloud,
  onStopAudio,
  playingAudioId,
  playingId: propPlayingId
}) => {
  const [localPlayingId, setLocalPlayingId] = useState<string | null>(null);
  const currentPlayingId = propPlayingId ?? playingAudioId ?? localPlayingId ?? null;
  const [activeTab, setActiveTab] = useState<'morning' | 'evening' | 'sleep' | 'post_prayer' | 'daily_teachings' | 'tasbih'>('morning');
  
  // Persistent counters state per day
  const [counts, setCounts] = useState<Record<string, number>>(() => {
    try {
      const todayKey = `adhkar_progress_${new Date().toISOString().slice(0,10)}`;
      const saved = localStorage.getItem(todayKey);
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  // Digital Tasbih Counter State with localStorage persistence
  const [tasbihCount, setTasbihCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('tasbih_digital_count');
      return saved !== null ? parseInt(saved, 10) || 0 : 0;
    } catch (e) {
      return 0;
    }
  });

  const [selectedDhikr, setSelectedDhikr] = useState<string>(() => {
    try {
      return localStorage.getItem('tasbih_selected_dhikr') || 'سُبْحَانَ اللَّهِ';
    } catch (e) {
      return 'سُبْحَانَ اللَّهِ';
    }
  });

  const [targetGoal, setTargetGoal] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('tasbih_target_goal');
      return saved !== null ? parseInt(saved, 10) : 33;
    } catch (e) {
      return 33;
    }
  });

  const [totalSessionCount, setTotalSessionCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('tasbih_total_session');
      return saved !== null ? parseInt(saved, 10) || 0 : 0;
    } catch (e) {
      return 0;
    }
  });

  const [vibrationEnabled, setVibrationEnabled] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [customDhikrInput, setCustomDhikrInput] = useState<string>('');
  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showToast, setShowToast] = useState<string | null>(null);

  // Save Adhkar counts to localStorage
  useEffect(() => {
    try {
      const todayKey = `adhkar_progress_${new Date().toISOString().slice(0,10)}`;
      localStorage.setItem(todayKey, JSON.stringify(counts));
    } catch (e) {
      // ignore
    }
  }, [counts]);

  // Save Tasbih state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('tasbih_digital_count', tasbihCount.toString());
      localStorage.setItem('tasbih_selected_dhikr', selectedDhikr);
      localStorage.setItem('tasbih_target_goal', targetGoal.toString());
      localStorage.setItem('tasbih_total_session', totalSessionCount.toString());
    } catch (e) {
      // ignore
    }
  }, [tasbihCount, selectedDhikr, targetGoal, totalSessionCount]);

  // Tasbih Counter increment handler
  const handleTasbihIncrement = () => {
    const nextCount = tasbihCount + 1;
    setTasbihCount(nextCount);
    setTotalSessionCount(prev => prev + 1);

    // Haptic vibration feedback
    if (vibrationEnabled && navigator.vibrate) {
      navigator.vibrate(targetGoal > 0 && nextCount % targetGoal === 0 ? [60, 60, 60] : 20);
    }

    // Play chime sound and alert on hitting target
    if (targetGoal > 0 && nextCount % targetGoal === 0) {
      if (soundEnabled) {
        playCompletionChime();
      }
      const roundNum = Math.floor(nextCount / targetGoal);
      setShowToast(`أتممت الدورة ${roundNum} (${nextCount} تسبيحة) بنجاح! تقبل الله منك ✨`);
      setTimeout(() => setShowToast(null), 2500);
    }
  };

  // Reset Tasbih Count to 0
  const handleTasbihReset = () => {
    setTasbihCount(0);
    if (vibrationEnabled && navigator.vibrate) {
      navigator.vibrate([30, 30]);
    }
    setShowToast('تمت إعادة تعيين عداد التسبيح إلى 0 ↺');
    setTimeout(() => setShowToast(null), 2000);
  };

  // Reset Total Session Count
  const handleResetSessionTotal = () => {
    setTotalSessionCount(0);
    setTasbihCount(0);
    setShowToast('تمت إعادة ضبط إجمالي التسبيحات كاملاً');
    setTimeout(() => setShowToast(null), 2000);
  };

  // Audio completion chime sound effect
  const playCompletionChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const audioCtx = new AudioCtx();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch (e) {
      // ignore
    }
  };

  // Online AI Audio Narrator toggle
  const isItemPlaying = (id: string) => currentPlayingId === id || currentPlayingId === `adhkar-item-${id}`;

  const handleAudioToggle = (item: AdhkarItem) => {
    if (isItemPlaying(item.id)) {
      if (onStopAudio) onStopAudio();
      setLocalPlayingId(null);
      return;
    }
    
    if (onReadAloud) {
      const cleanText = item.text.replace(/۞|﴿|﴾/g, '');
      const speechText = `${item.title ? item.title + '. ' : ''}${cleanText}. ${item.virtue || ''}`;
      onReadAloud(speechText, `adhkar-item-${item.id}`);
      setLocalPlayingId(item.id);
    }
  };

  const incrementCount = (item: AdhkarItem) => {
    const current = counts[item.id] || 0;
    if (current < item.countNeeded) {
      const next = current + 1;
      setCounts(prev => ({ ...prev, [item.id]: next }));
      
      if (next === item.countNeeded) {
        playCompletionChime();
      }

      // Haptic feedback
      if (navigator.vibrate) {
        navigator.vibrate(next === item.countNeeded ? [40, 40, 40] : 25);
      }
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setShowToast('تم نسخ نص الذكر إلى الحافظة بنجاح');
    setTimeout(() => {
      setCopiedId(null);
      setShowToast(null);
    }, 2000);
  };

  const resetCurrentTab = () => {
    const itemsInTab = ALL_ADHKAR.filter(item => item.category === activeTab);
    setCounts(prev => {
      const copy = { ...prev };
      itemsInTab.forEach(it => delete copy[it.id]);
      return copy;
    });
    setShowToast('تمت إعادة ضبط عداد هذا القسم');
    setTimeout(() => setShowToast(null), 2000);
  };

  const completeCurrentTab = () => {
    const itemsInTab = ALL_ADHKAR.filter(item => item.category === activeTab);
    setCounts(prev => {
      const copy = { ...prev };
      itemsInTab.forEach(it => {
        copy[it.id] = it.countNeeded;
      });
      return copy;
    });
    playCompletionChime();
    setShowToast('تم إكمال جميع أذكار هذا القسم بنجاح 🎉');
    setTimeout(() => setShowToast(null), 2500);
  };

  // Filtered items
  const itemsInTab = ALL_ADHKAR.filter(item => item.category === activeTab);
  const filteredItems = itemsInTab.filter(item => 
    !searchQuery.trim() || 
    item.text.includes(searchQuery) || 
    item.virtue.includes(searchQuery) ||
    item.source.includes(searchQuery)
  );

  // Tab completion stats
  const totalInTab = itemsInTab.length;
  const completedInTab = itemsInTab.filter(item => (counts[item.id] || 0) >= item.countNeeded).length;
  const progressPercent = totalInTab > 0 ? Math.round((completedInTab / totalInTab) * 100) : 0;

  // Helper function to get completion counts per tab
  const getTabStats = (cat: string) => {
    if (cat === 'tasbih') {
      return { done: tasbihCount, total: targetGoal > 0 ? targetGoal : '∞' };
    }
    const catItems = ALL_ADHKAR.filter(i => i.category === cat);
    const catDone = catItems.filter(i => (counts[i.id] || 0) >= i.countNeeded).length;
    return { done: catDone, total: catItems.length };
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 15 }}
      className="w-full max-w-5xl mx-auto px-3 sm:px-4 py-6 text-right font-['Tajawal'] text-[#FCF7E8] min-h-screen flex flex-col pb-28 select-none"
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            key="adhkar-toast-msg"
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[150] bg-[#18362B] border-2 border-[#CBA135] text-[#E6C27A] px-5 py-2.5 rounded-2xl shadow-2xl font-bold text-xs flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#CBA135]" />
            <span>{showToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between border-b border-[#CBA135]/30 pb-4 mb-6">
        <button
          onClick={onClose}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#18362B] border border-[#CBA135]/40 text-[#E6C27A] text-xs font-bold hover:bg-[#CBA135]/20 cursor-pointer transition-all shadow-md"
        >
          <ChevronRight className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </button>

        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-[#CBA135]" />
          <h1 className="text-lg sm:text-2xl font-bold text-[#E6C27A] font-['Amiri']">
            أذكار الصباح والمساء والسبحة الرقمية
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'tasbih' ? (
            <button
              onClick={handleTasbihReset}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-[#0D2723] border border-[#CBA135]/30 text-[#A2ADA7] hover:text-[#E6C27A] hover:border-[#CBA135] cursor-pointer transition-all text-xs font-bold flex items-center gap-1"
              title="إعادة تعيين العداد"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#CBA135]" />
              <span className="hidden sm:inline">إعادة تعيين</span>
            </button>
          ) : (
            <button
              onClick={resetCurrentTab}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-[#0D2723] border border-[#CBA135]/30 text-[#A2ADA7] hover:text-[#E6C27A] hover:border-[#CBA135] cursor-pointer transition-all text-xs font-bold flex items-center gap-1"
              title="إعادة ضبط القسم الحالي"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#CBA135]" />
              <span className="hidden sm:inline">إعادة ضبط</span>
            </button>
          )}
        </div>
      </div>

      {/* Hero Banner Header */}
      <div className="bg-gradient-to-r from-[#0D2723] via-[#18362B] to-[#0D2723] border-2 border-[#CBA135]/50 rounded-3xl p-5 sm:p-6 mb-6 shadow-2xl relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#CBA135]/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-2 z-10 text-right">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#CBA135] text-[#091A16] font-bold text-[10px] tracking-wide shadow-sm">
              {activeTab === 'tasbih' ? 'السبحة الرقمية الذكية 📿' : 'حصن المسلم اليومي الكامل ☀️🌙'}
            </span>
            <span className="text-xs text-[#A2ADA7]">مُشَكَّلة وموثوقة بالمصادر</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#E6C27A] font-['Amiri']">
            {activeTab === 'tasbih' ? '«وَسَبِّحْ بِحَمْدِ رَبِّكَ قَبْلَ طُلُوعِ الشَّمْسِ وَقَبْلَ الْغُرُوبِ»' : '«أَلا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ»'}
          </h2>
          <p className="text-xs text-[#A2ADA7] leading-relaxed max-w-xl">
            {activeTab === 'tasbih' 
              ? 'عداد تسبيح رقمي متطور يتيح لك التسبيح والذكر بسهولة مع حفظ تلقائي لعدد التسبيحات وتخصيص الأهداف وتحديد الأذكار المفضلة.'
              : 'أذكار الصباح والمساء الكاملة المأثورة عن النبي ﷺ مع الترتيل الصوتي، التشكيل التام، والمصادر المعتمدة من السنة المطهرة.'}
          </p>
        </div>

        {/* Progress / Quick Tasbih Stats Card */}
        {activeTab === 'tasbih' ? (
          <div className="bg-[#091A16]/90 border border-[#CBA135]/40 p-4 rounded-2xl shrink-0 min-w-[210px] text-center z-10 space-y-2 shadow-inner">
            <div className="text-xs text-[#A2ADA7] font-bold flex items-center justify-center gap-1.5">
              <span>إجمالي العداد الحالي</span>
            </div>
            <div className="text-3xl font-black text-[#E6C27A] font-mono">
              {tasbihCount}
            </div>
            <div className="text-[10px] text-[#CBA135] font-bold">
              إجمالي اليوم: {totalSessionCount} تسبيحة
            </div>
            <button
              onClick={handleTasbihReset}
              className="w-full py-1 px-2 bg-[#CBA135]/20 hover:bg-[#CBA135]/30 border border-[#CBA135]/40 rounded-xl text-[10.5px] font-bold text-[#E6C27A] transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 text-[#CBA135]" />
              <span>إعادة تعيين (0)</span>
            </button>
          </div>
        ) : (
          <div className="bg-[#091A16]/90 border border-[#CBA135]/40 p-4 rounded-2xl shrink-0 min-w-[210px] text-center z-10 space-y-2.5 shadow-inner">
            <div className="text-xs text-[#A2ADA7] font-bold flex items-center justify-center gap-1.5">
              <span>نسبة الإكمال</span>
              <span className="text-[#CBA135]">({progressPercent}%)</span>
            </div>
            <div className="text-2xl font-black text-[#E6C27A] font-mono">
              {completedInTab} / {totalInTab} <span className="text-xs text-[#A2ADA7]">أذكار</span>
            </div>
            <div className="w-full h-2.5 bg-[#071311] rounded-full overflow-hidden border border-[#CBA135]/30">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                className="h-full bg-gradient-to-r from-[#D4AF37] to-[#F3E5AB] rounded-full shadow-[0_0_10px_rgba(212,175,55,0.5)]" 
              />
            </div>

            <button
              onClick={completeCurrentTab}
              disabled={completedInTab === totalInTab}
              className="w-full py-1.5 px-2 bg-[#CBA135]/20 hover:bg-[#CBA135]/30 disabled:opacity-50 border border-[#CBA135]/40 rounded-xl text-[10.5px] font-bold text-[#E6C27A] transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5 text-[#CBA135]" />
              <span>تحديد الكل كمكتمل</span>
            </button>
          </div>
        )}
      </div>

      {/* Category Tabs Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-6">
        {[
          { id: 'morning', label: 'أذكار الصباح', icon: <Sun className="w-4 h-4 text-amber-400" /> },
          { id: 'evening', label: 'أذكار المساء', icon: <Moon className="w-4 h-4 text-indigo-300" /> },
          { id: 'sleep', label: 'أذكار النوم', icon: <Feather className="w-4 h-4 text-emerald-400" /> },
          { id: 'post_prayer', label: 'أذكار الصلاة', icon: <Clock className="w-4 h-4 text-[#CBA135]" /> },
          { id: 'daily_teachings', label: 'الوصايا النبوية', icon: <BookOpen className="w-4 h-4 text-rose-400" /> },
          { id: 'tasbih', label: 'السبحة الرقمية', icon: <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" /> }
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          const stats = getTabStats(tab.id);

          return (
            <button
              key={`tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id as any)}
              className={`p-3 rounded-2xl border text-xs sm:text-sm font-bold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                isActive
                  ? 'bg-[#18362B] border-[#CBA135] text-[#E6C27A] shadow-[0_0_15px_rgba(203,161,53,0.3)] scale-[1.02]'
                  : 'bg-[#0D2723]/70 border-[#CBA135]/20 text-[#A2ADA7] hover:border-[#CBA135]/50 hover:text-[#FCF7E8]'
              }`}
            >
              <div className="flex items-center gap-1.5">
                {tab.icon}
                <span>{tab.label}</span>
              </div>
              <span className={`text-[10px] font-mono ${tab.id !== 'tasbih' && stats.done === stats.total ? 'text-emerald-400 font-bold' : 'text-[#8d9894]'}`}>
                {stats.done} / {stats.total}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Tab Content View */}
      {activeTab === 'tasbih' ? (
        <div className="space-y-6">
          {/* Dhikr Presets Selector Bar */}
          <div className="bg-[#0D2723] border border-[#CBA135]/40 rounded-3xl p-4 sm:p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#CBA135]" />
                <span className="text-xs font-bold text-[#E6C27A]">اختر الذكر المفضل للتسبيح:</span>
              </div>
              <button
                onClick={() => setShowCustomModal(true)}
                className="text-[11px] font-bold text-[#CBA135] hover:underline flex items-center gap-1 cursor-pointer bg-[#18362B] border border-[#CBA135]/30 px-3 py-1 rounded-xl"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة ذكر خاص</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {DHIKR_PRESETS.map((preset, pIdx) => (
                <button
                  key={`dhikr-preset-${preset.id}-${pIdx}`}
                  onClick={() => {
                    setSelectedDhikr(preset.title);
                    if (vibrationEnabled && navigator.vibrate) navigator.vibrate(15);
                  }}
                  className={`p-2.5 rounded-2xl border text-xs font-bold transition-all text-center flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    selectedDhikr === preset.title
                      ? 'bg-[#18362B] border-[#CBA135] text-[#E6C27A] shadow-[0_0_12px_rgba(203,161,53,0.3)] scale-[1.02]'
                      : 'bg-[#091A16]/70 border-[#CBA135]/20 text-[#A2ADA7] hover:border-[#CBA135]/50 hover:text-[#FCF7E8]'
                  }`}
                >
                  <span className="font-['Amiri'] text-sm leading-tight">{preset.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Selected Dhikr Card Display */}
          <div className="bg-gradient-to-r from-[#18362B] via-[#0D2723] to-[#18362B] border-2 border-[#CBA135]/60 rounded-3xl p-5 text-center shadow-2xl relative overflow-hidden space-y-2">
            <div className="inline-block px-4 py-1 rounded-full bg-[#091A16] border border-[#CBA135]/40 text-[#CBA135] text-[11px] font-bold">
              الذكر الحالي
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#E6C27A] font-['Amiri'] leading-relaxed">
              {selectedDhikr}
            </h2>
            {DHIKR_PRESETS.find(p => p.title === selectedDhikr)?.virtue && (
              <p className="text-xs text-[#A2ADA7] font-medium max-w-lg mx-auto">
                ✨ {DHIKR_PRESETS.find(p => p.title === selectedDhikr)?.virtue}
              </p>
            )}
          </div>

          {/* Main Counter Screen & Interactive Big Button Card */}
          <div className="bg-[#0D2723] border-2 border-[#CBA135]/50 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center justify-center space-y-6 relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-[#CBA135]/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-[#18362B]/50 rounded-full blur-3xl pointer-events-none" />

            {/* Target Goals Pills Bar */}
            <div className="flex items-center gap-2 bg-[#091A16] p-1.5 rounded-2xl border border-[#CBA135]/30">
              <span className="text-[11px] font-bold text-[#A2ADA7] px-2">الهدف:</span>
              {[33, 100, 1000, 0].map((goal) => (
                <button
                  key={`goal-${goal}`}
                  onClick={() => {
                    setTargetGoal(goal);
                    if (vibrationEnabled && navigator.vibrate) navigator.vibrate(15);
                  }}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    targetGoal === goal
                      ? 'bg-[#CBA135] text-[#091A16] font-extrabold shadow-md'
                      : 'text-[#A2ADA7] hover:text-[#E6C27A]'
                  }`}
                >
                  {goal === 0 ? 'مفتوح ∞' : `${goal}`}
                </button>
              ))}
            </div>

            {/* Digital LED Display Screen */}
            <div className="w-full max-w-sm bg-[#071311] border-2 border-[#CBA135]/70 rounded-3xl p-6 text-center shadow-[inset_0_2px_15px_rgba(0,0,0,0.8)] relative space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#A2ADA7] border-b border-[#CBA135]/20 pb-2">
                <span>الدورة: <strong className="text-[#E6C27A] font-mono text-xs">{targetGoal > 0 ? Math.floor(tasbihCount / targetGoal) + 1 : 1}</strong></span>
                <span>المتبقي للهدف: <strong className="text-[#CBA135] font-mono text-xs">{targetGoal > 0 ? targetGoal - (tasbihCount % targetGoal) : '∞'}</strong></span>
              </div>

              {/* Giant Glowing Number */}
              <div className="text-6xl sm:text-7xl font-mono font-black text-[#E6C27A] tracking-wider py-2 drop-shadow-[0_0_20px_rgba(230,194,122,0.4)]">
                {tasbihCount.toString().padStart(2, '0')}
              </div>

              {/* Progress Bar inside LED */}
              {targetGoal > 0 && (
                <div className="w-full h-2 bg-[#18362B] rounded-full overflow-hidden border border-[#CBA135]/20">
                  <motion.div
                    animate={{ width: `${Math.min(100, ((tasbihCount % targetGoal) / targetGoal) * 100)}%` }}
                    className="h-full bg-gradient-to-r from-[#CBA135] to-[#F3E5AB] rounded-full shadow-[0_0_10px_rgba(203,161,53,0.8)]"
                  />
                </div>
              )}
            </div>

            {/* Main Big Interactive Tap Button & Reset Button Controls */}
            <div className="flex flex-col items-center space-y-5 pt-2">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.92 }}
                onClick={handleTasbihIncrement}
                className="w-52 h-52 sm:w-60 sm:h-60 rounded-full bg-gradient-to-br from-[#18362B] via-[#234c3d] to-[#0D2723] border-4 border-[#CBA135] text-[#E6C27A] shadow-[0_0_40px_rgba(203,161,53,0.35)] hover:shadow-[0_0_60px_rgba(203,161,53,0.55)] cursor-pointer flex flex-col items-center justify-center gap-2 relative overflow-hidden group select-none"
              >
                {/* Subtle Ring Background Glow */}
                <div className="absolute inset-2 rounded-full border-2 border-dashed border-[#CBA135]/30 group-hover:border-[#CBA135]/70 transition-all animate-spin-slow" />
                
                <Sparkles className="w-8 h-8 text-[#CBA135] group-hover:scale-125 transition-transform duration-300" />
                <span className="text-xl sm:text-2xl font-black font-['Amiri'] text-[#FCF7E8]">
                  اضغط للتسبيح
                </span>
                <span className="text-xs text-[#CBA135] font-bold font-mono bg-[#091A16]/80 px-3 py-1 rounded-full border border-[#CBA135]/40">
                  +{tasbihCount}
                </span>
              </motion.button>

              {/* Action Controls Bar: Reset Button & Sound/Vibration Toggles */}
              <div className="flex items-center justify-center gap-3 w-full max-w-xs pt-2">
                {/* Reset Button */}
                <button
                  onClick={handleTasbihReset}
                  className="flex-1 py-3 px-4 rounded-2xl bg-[#18362B] border-2 border-[#CBA135]/60 hover:border-[#CBA135] text-[#E6C27A] text-xs font-bold transition-all shadow-md hover:bg-[#CBA135]/20 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  title="إعادة تعيين العداد الحالي إلى 0"
                >
                  <RotateCcw className="w-4 h-4 text-[#CBA135]" />
                  <span>إعادة التعيين (Reset)</span>
                </button>

                {/* Sound Toggle */}
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                    soundEnabled
                      ? 'bg-[#18362B] border-[#CBA135] text-[#E6C27A]'
                      : 'bg-[#091A16] border-[#CBA135]/20 text-[#A2ADA7]'
                  }`}
                  title={soundEnabled ? 'كتم الصوت عند الإكمال' : 'تفعيل صوت النغمة'}
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4 text-[#CBA135]" /> : <VolumeX className="w-4 h-4" />}
                </button>

                {/* Vibration Toggle */}
                <button
                  onClick={() => setVibrationEnabled(!vibrationEnabled)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                    vibrationEnabled
                      ? 'bg-[#18362B] border-[#CBA135] text-[#E6C27A]'
                      : 'bg-[#091A16] border-[#CBA135]/20 text-[#A2ADA7]'
                  }`}
                  title={vibrationEnabled ? 'إيقاف الاهتزاز' : 'تفعيل الاهتزاز'}
                >
                  <Vibrate className={`w-4 h-4 ${vibrationEnabled ? 'text-[#CBA135]' : ''}`} />
                </button>
              </div>
            </div>

            {/* Session Total Statistics Box */}
            <div className="w-full max-w-md bg-[#091A16]/90 border border-[#CBA135]/30 rounded-2xl p-4 flex items-center justify-between text-xs shadow-inner">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#CBA135]" />
                <div>
                  <div className="font-bold text-[#E6C27A]">إجمالي التسبيحات اليوم:</div>
                  <div className="text-[11px] text-[#A2ADA7]">مجموع الضغطات المسجلة في العداد</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xl font-black text-[#E6C27A] font-mono bg-[#0D2723] px-3 py-1 rounded-xl border border-[#CBA135]/30">
                  {totalSessionCount}
                </span>
                <button
                  onClick={handleResetSessionTotal}
                  className="text-[10px] text-rose-300 hover:text-rose-200 underline font-bold cursor-pointer"
                  title="تصفير الإجمالي الكلي"
                >
                  تصفير الكلي
                </button>
              </div>
            </div>
          </div>

          {/* Custom Dhikr Modal */}
          <AnimatePresence>
            {showCustomModal && (
              <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="w-full max-w-md bg-[#0D2723] border-2 border-[#CBA135] rounded-3xl p-6 shadow-2xl text-right space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#CBA135]/30 pb-3">
                    <h3 className="text-base font-bold text-[#E6C27A] font-['Amiri'] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#CBA135]" />
                      إضافة ذكر أو دعاء مخصص
                    </h3>
                    <button
                      onClick={() => setShowCustomModal(false)}
                      className="text-[#A2ADA7] hover:text-[#FCF7E8] text-sm font-bold cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <p className="text-xs text-[#A2ADA7] leading-relaxed">
                    اكتب الذكر أو الاستغفار أو الدعاء الذي ترغب في تكراره عبر السبحة الرقمية:
                  </p>

                  <input
                    type="text"
                    value={customDhikrInput}
                    onChange={(e) => setCustomDhikrInput(e.target.value)}
                    placeholder="مثال: أستغفر الله العظيم وأتوب إليه..."
                    className="w-full bg-[#091A16] border border-[#CBA135]/50 rounded-2xl p-3 text-sm text-[#FCF7E8] placeholder-[#8d9894] outline-none focus:border-[#CBA135]"
                  />

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      onClick={() => setShowCustomModal(false)}
                      className="px-4 py-2 rounded-xl bg-[#18362B] text-[#A2ADA7] text-xs font-bold cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      onClick={() => {
                        if (customDhikrInput.trim()) {
                          setSelectedDhikr(customDhikrInput.trim());
                          setCustomDhikrInput('');
                          setShowCustomModal(false);
                          setShowToast('تم تعيين الذكر المخصص بنجاح ✨');
                          setTimeout(() => setShowToast(null), 2000);
                        }
                      }}
                      className="px-5 py-2 rounded-xl bg-[#CBA135] text-[#091A16] font-bold text-xs shadow-md cursor-pointer"
                    >
                      تأكيد واعتماد
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <>
          {/* Search Input */}
          <div className="relative mb-6">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في نص الذكر أو الفضل أو المصدر..."
              className="w-full bg-[#0D2723] border border-[#CBA135]/30 rounded-2xl py-3 pr-10 pl-4 text-xs text-[#E6C27A] placeholder-[#8d9894] outline-none focus:border-[#CBA135] transition-all"
            />
            <Search className="w-4 h-4 text-[#CBA135] absolute top-3.5 right-3.5 pointer-events-none" />
          </div>

          {/* Adhkar Cards List */}
          <div className="space-y-4">
            {filteredItems.map((item, idx) => {
              const count = counts[item.id] || 0;
              const isDone = count >= item.countNeeded;

              return (
                <motion.div
                  key={`adhkar-card-${item.id}-${idx}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.02 }}
                  className={`p-5 sm:p-6 rounded-3xl border transition-all duration-300 relative overflow-hidden text-right space-y-4 shadow-xl ${
                    isDone 
                      ? 'bg-[#18362B]/90 border-emerald-500/60 shadow-[0_0_20px_rgba(16,185,129,0.15)]' 
                      : 'bg-[#0D2723] border-[#CBA135]/30 hover:border-[#CBA135]/70'
                  }`}
                >
                  {/* Header Bar */}
                  <div className="flex items-center justify-between border-b border-[#CBA135]/20 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#091A16] text-[#CBA135] border border-[#CBA135]/30 font-mono">
                        التكرار المطلوب: {item.countNeeded === 1 ? 'مرة واحدة' : `${item.countNeeded} مرات`}
                      </span>
                      {isDone && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>مكتمل</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Audio Online Narrator Button */}
                      <button
                        onClick={() => handleAudioToggle(item)}
                        className={`p-2 rounded-xl border transition-all cursor-pointer ${
                          isItemPlaying(item.id)
                            ? 'bg-[#CBA135] text-[#091A16] border-[#CBA135] animate-pulse' 
                            : 'bg-[#091A16] border-[#CBA135]/30 text-[#E6C27A] hover:bg-[#18362B]'
                        }`}
                        title="الاستماع الصوتي للذكر"
                      >
                        {isItemPlaying(item.id) ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>

                      {/* Copy Button */}
                      <button
                        onClick={() => handleCopy(item.id, item.text)}
                        className="p-2 rounded-xl bg-[#091A16] border border-[#CBA135]/30 text-[#E6C27A] hover:bg-[#18362B] transition-all cursor-pointer"
                        title="نسخ الذكر"
                      >
                        {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Surah / Item Title Banner if available */}
                  {item.title && (
                    <div className="flex items-center justify-center pt-2 pb-1">
                      <div className="bg-gradient-to-r from-[#18362B] via-[#CBA135]/25 to-[#18362B] border border-[#CBA135]/50 px-5 py-1.5 rounded-full shadow-md flex items-center gap-2.5">
                        <Sparkles className="w-4 h-4 text-[#CBA135]" />
                        <span className="text-[#E6C27A] font-bold text-base sm:text-lg font-['Amiri'] tracking-wide">
                          {item.title}
                        </span>
                        <Sparkles className="w-4 h-4 text-[#CBA135]" />
                      </div>
                    </div>
                  )}

                  {/* Main Arabic Text & Basmalah rendering */}
                  {item.text.includes('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ') ? (
                    <div className="text-center space-y-3 py-1">
                      <div className="inline-block px-5 py-1.5 rounded-2xl bg-[#091A16] border border-[#CBA135]/50 text-[#E6C27A] font-['Amiri'] font-bold text-lg sm:text-xl shadow-md">
                        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                      </div>
                      <p className="text-lg sm:text-2xl text-[#FCF7E8] font-['Amiri'] leading-[2.3] font-medium text-center px-2 sm:px-4 select-text">
                        {item.text.replace(/^بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n?/, '').replace(/^بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ:\s*/, '')}
                      </p>
                    </div>
                  ) : (
                    <p className="text-base sm:text-xl text-[#FCF7E8] font-['Amiri'] leading-[2.2] font-medium pt-1 select-text whitespace-pre-line">
                      {item.text}
                    </p>
                  )}

                  {/* Virtue & Source Box */}
                  <div className="bg-[#091A16]/80 p-3.5 rounded-2xl border border-[#CBA135]/20 text-xs space-y-1.5">
                    <div className="text-[#E6C27A] font-bold flex items-center gap-1.5">
                      <OfficialLogoIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>فضل هذا الذكر:</span>
                      <span className="text-[#A2ADA7] font-normal">{item.virtue}</span>
                    </div>
                    <div className="text-[10px] text-[#CBA135]/80 font-mono text-left">
                      المصدر: {item.source}
                    </div>
                  </div>

                  {/* Interactive Counter Button */}
                  <div className="pt-2 flex justify-center">
                    <button
                      onClick={() => incrementCount(item)}
                      disabled={isDone}
                      className={`w-full sm:w-auto px-8 py-3 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-3 shadow-lg cursor-pointer ${
                        isDone
                          ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/50 cursor-default'
                          : 'bg-gradient-to-r from-[#CBA135] to-[#E6C27A] hover:from-[#e0b43d] hover:to-[#f5d58f] text-[#091A16] shadow-[0_4px_20px_rgba(203,161,53,0.3)] hover:scale-[1.02] active:scale-95'
                      }`}
                    >
                      <span className="text-base font-black font-mono">
                        {count} / {item.countNeeded}
                      </span>
                      <span>{isDone ? 'أتممت هذا الذكر بنجاح ✓' : 'اضغط للعد والتكرار'}</span>
                    </button>
                  </div>
                </motion.div>
              );
            })}

            {filteredItems.length === 0 && (
              <div className="text-center py-12 text-[#A2ADA7] space-y-2">
                <Search className="w-8 h-8 text-[#CBA135] mx-auto opacity-50" />
                <p>لم يتم العثور على أذكار تطابق بحثك.</p>
              </div>
            )}
          </div>
        </>
      )}
    </motion.div>
  );
};
