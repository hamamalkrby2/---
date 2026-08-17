import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll } from 'motion/react';
import { Search, BookOpen, ChevronLeft, ScrollText, Star, Info, Bookmark, BookmarkCheck, Heart, Type, AlignLeft, AlignRight, AlignCenter, Download, Minus, Plus, Copy, Share2, Check, RotateCcw, Languages, ChevronRight, ShieldCheck, Sunrise, Compass, Scroll, X, Lightbulb, Volume2, Loader2, MessageCircle, Send, QrCode, Moon, Sun, Monitor, User, SlidersHorizontal, ArrowUpDown, Eye, EyeOff, MessageSquare, LayoutGrid, Quote, Crown, Award, Smartphone, Layers, Bell, Headphones, FileText, RefreshCw, Database, Mic, MicOff, Palette, Trophy, Square, Home, Users, MoreHorizontal, Wand2, Maximize2, Flame, Play } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import Markdown from 'react-markdown';
import Fuse from 'fuse.js';
import { PROPHETS, STORYLINES, QURAN_STORIES, QURAN_VERSES, type Prophet, type Storyline, type QuranStory, type QuranVerse } from './constants';
import { cn, haptic } from './lib/utils';
import TimelineView from './components/TimelineView';
import TasbihView from './components/TasbihView';
import ProphetQuizzesView from './components/ProphetQuizzesView';
import { HomeDashboardView } from './components/HomeDashboardView';
import { OfficialAppLogo, OfficialLogoIcon } from './components/OfficialAppLogo';
import { DailyReminderModal } from './components/DailyReminderModal';
import { DailyReminderBanner } from './components/DailyReminderBanner';
import { AudioVoiceSettingsModal, GEMINI_HISTORICAL_VOICES } from './components/AudioVoiceSettingsModal';
import { MorningEveningAdhkarView } from './components/MorningEveningAdhkarView';
import { AuthenticDuaasView } from './components/AuthenticDuaasView';
import { DailyDuaaModal } from './components/DailyDuaaModal';
import { DailyVerseModal } from './components/DailyVerseModal';
import { FaithJourneyModal } from './components/FaithJourneyModal';
import { ScientificDocumentationModal } from './components/ScientificDocumentationModal';
import { StoryPartsNavBar } from './components/StoryPartsNavBar';
import { SmartGuideView } from './components/SmartGuideView';
import { StoryIllustrationModal } from './components/StoryIllustrationModal';
import { StoryLessonsAndWisdomView } from './components/StoryLessonsAndWisdomView';
import { OnlineHistoricalAudioPlayer, type ActiveAudioQueue } from './components/OnlineHistoricalAudioPlayer';
import { ElderlyPortalView } from './components/ElderlyPortalView';
import { HistoricalNarratorStudioModal } from './components/HistoricalNarratorStudioModal';
import { getIllustratedScenesForProphet, PROPHET_ILLUSTRATED_STORIES, type ProphetSceneIllustration } from './data/prophet_illustrations_data';
import { TRANSLATIONS, getTranslatedProphet, getTranslatedStory, getTranslatedStoryline, getTranslatedVerse } from './translations_data';
import { jsPDF } from "jspdf";
import { toPng } from 'html-to-image';
import html2canvas from 'html2canvas';
import { db, auth } from './firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  doc, 
  setDoc,
  orderBy, 
  serverTimestamp 
} from 'firebase/firestore';
import { 
  signInAnonymously, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';


enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}


const generateContentAPI = async (payload: any) => {
  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || "عذراً، تعذر معالجة الطلب حالياً.");
    }
    const data = await res.json();
    const resultText = data.result || "";
    return {
      text: resultText,
      candidates: data.candidates || [{ content: { parts: [{ text: resultText, inlineData: { data: resultText } }] } }]
    };
  } catch (err: any) {
    if (err?.message === 'Failed to fetch' || (err instanceof TypeError && err.message?.includes('fetch'))) {
      throw new Error("عذراً، فشل الاتصال بالشبكة. يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى.");
    }
    throw err;
  }
};

const stringToHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
};

const VERSE_CATEGORIES: Record<string, string> = {
  "ayat-alkursi": "العظمة والتحصين",
  "al-asr": "الوقت والعمل",
  "al-baqarah-286": "اليسر والرحمة",
  "ash-sharh-5": "الأمل واليسر",
  "az-zumar-53": "المغفرة والرحمة",
  "al-baqarah-155": "الصبر والبشرى",
  "ar-rad-28": "الطمأنينة والذكر",
  "at-talaq-2": "التقوى والمخرج",
  "ad-duha": "العناية والجبر",
  "qaf-16": "المراقبة والقرب",
  "al-baqarah-186": "الدعاء والقرب",
  "al-baqarah-152": "الذكر والشكر",
  "al-imran-173": "اليقين والتوكل",
  "al-anbya-87": "الفرج والمناجاة",
  "at-tawbah-128": "الرحمة والمدد",
  "al-fatihah": "فاتحة الكتاب ورقية القلوب",
  "al-ikhlas": "التوحيد والإخلاص",
  "an-nur-35": "النور والهدى",
  "ash-sharh": "انشراح الصدر والسكينة",
  "ar-rum-21": "المودة والرحمة الزوجية",
  "yusuf-86": "الصبر الجميل والمناجاة",
  "al-baqarah-285-286": "الكفاية والأمان",
  "al-baqarah-285": "الإيمان والتسليم"
};

const VERSE_TRANSLATIONS_EN: Record<string, string> = {
  "ayat-alkursi": "Allah! There is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth...",
  "al-asr": "By time, indeed, mankind is in loss, except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience.",
  "al-baqarah-286": "Allah does not charge a soul except [with that within] its capacity. It will have [the consequence of] what [good] it has gained, and it will bear [the consequence of] what [evil] it has earned...",
  "ash-sharh-5": "For indeed, with hardship [will be] ease. Indeed, with hardship [will be] ease.",
  "az-zumar-53": "Say, 'O My servants who have transgressed against themselves [by sinning], do not despair of the mercy of Allah. Indeed, Allah forgives all sins. Indeed, it is He who is the Forgiving, the Merciful.'",
  "al-baqarah-155": "And We will surely test you with something of fear and hunger and a loss of wealth and lives and fruits, but give good tidings to the patient, who, when disaster strikes them, say, 'Indeed we belong to Allah, and indeed to Him we will return.'",
  "ar-rad-28": "Those who have believed and whose hearts are assured by the remembrance of Allah. Unquestionably, by the remembrance of Allah hearts are assured.",
  "at-talaq-2": "And whoever fears Allah - He will make for him a way out, and will provide for him from where he does not expect. And whoever relies upon Allah - then He is sufficient for him. Indeed, Allah will accomplish His purpose...",
  "ad-duha": "By the morning brightness, and by the night when it covers with darkness, your Lord has not taken leave of you, [O Muhammad], nor has He detested [you]. And the Hereafter is better for you than the first [life]. And your Lord is going to give you, and you will be satisfied.",
  "qaf-16": "And We have already created man and know what his soul whispers to him, and We are closer to him than [his] jugular vein.",
  "al-baqarah-186": "And when My servants ask you, [O Muhammad], concerning Me - indeed I am near. I respond to the invocation of the [one who] calls upon Me when he calls upon Me.",
  "al-baqarah-285-286": "The Messenger has believed in what was revealed to him from his Lord, and [so have] the believers. All of them have believed in Allah and His angels and His books and His messengers...",
  "al-ikhlas": "Say, 'He is Allah, [who is] One, Allah, the Eternal Refuge. He neither begets nor is born, nor is there to Him any equivalent.'",
  "al-fatihah": "In the name of Allah, the Entirely Merciful, the Especially Merciful. [All] praise is [due] to Allah, Lord of the worlds - The Entirely Merciful, the Especially Merciful, Sovereign of the Day of Recompense...",
  "an-nur-35": "Allah is the Light of the heavens and the earth. The example of His light is like a niche within which is a lamp, the lamp is within glass, the glass as if it were a pearly [white] star...",
  "ash-sharh": "Did We not expand for you, [O Muhammad], your breast? And We removed from you your burden which weighed upon your back, and raised high for you your repute. For indeed, with hardship [will be] ease...",
  "ar-rum-21": "And of His signs is that He created for you from yourselves mates that you may find tranquility in them; and He placed between you affection and mercy. Indeed in that are signs for a people who give thought.",
  "yusuf-86": "He said, 'I only complain of my suffering and my grief to Allah, and I know from Allah that which you do not know.'",
  "al-imran-173": "Those to whom hypocrites said, 'Indeed, the people have gathered against you, so fear them.' But it [merely] increased them in faith, and they said, 'Sufficient for us is Allah, and [He is] the best Disposer of affairs.'",
  "al-anbya-87": "And [mention] the man of the fish, when he went off in anger and thought that We would not decree [anything] upon him. And he called out within the darknesses, 'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.'",
  "at-tawbah-128": "There has certainly come to you a Messenger from among yourselves. Grievous to him is what you suffer; [he is] concerned over you and to the believers is kind and merciful.",
  "al-baqarah-285": "The Messenger has believed in what was revealed to him from his Lord, and [so have] the believers. All of them have believed in Allah and His angels and His books and His messengers...",
  "al-baqarah-152": "So remember Me; I will remember you. And be grateful to Me and do not deny Me."
};

const HEART_SERMONS: Record<string, string> = {
  "ayat-alkursi": "إذا كان الله هو الحي القيوم السميع العليم الحافظ لكل هذا الكون الفسيح، فكيف تقلق على رزقك أو تخاف من كيد البشر؟ نم قرير العين متوكلاً عليه.",
  "al-asr": "العمر لحظات تفر سريعاً، فلا تضع أوقاتك في لهو يورث الندم، بل عمّر دنياك بعمل صالح واصحَب الصادقين لتفوز بالنجاة.",
  "al-baqarah-286": "ربك الرحيم لا يحمّلك فوق طاقتك؛ كل بلاء تراه شاقاً قد صُنع بقدر محتمل لنفسك، فاطمئن وارفع رأسك مستغفراً بقلب واثق.",
  "ash-sharh-5": "خلف كل ضيق متراكم فرج عظيم يلوح في الأفق. ثق بوعد ربك، فاليسر يتربص بالعسر ليجلو غمامته وينير دربك.",
  "az-zumar-53": "مهما بلغت ذنوبك عنان السماء وسجدت نادماً منكسراً، يضمك عفو الله الصادق في لحظة توبة صادقة؛ فلا تقنط أبداً من عظيم رحمته.",
  "al-baqarah-155": "تأتي المحن كالغيث لتطهير القلوب، فإذا أصابك خوف أو نقص فقل حامداً: 'إنا لله وإنا إليه راجعون' لترقى في معارج المهتدين الصابرين.",
  "ar-rad-28": "عندما تتلاطم أمواج القلق والاضطراب في صدرك، افرر إلى سجادتك وأطلق لسانك بذكر مولاك، لتنزل السكينة الربانية على فؤادك المجهد.",
  "at-talaq-2": "حين توصد الأبواب في وجهك وتضيق المخارج، فإن تقوى الله تنبت لك مخرجاً عجيباً لا يخطر على بال ومن حيث لا ترتجي.",
  "ad-duha": "لم يودعك ربك ولم يتركك وحيداً؛ حتى اللحظات التي تشعر فيها بجفاف روحي هي ترويض لنفسك لتشتاق ويهبك الرضا الذي يغمر قلبك.",
  "qaf-16": "ربك القريب يسمع دقات قلبك ونبضات عروقك ويعلم وسوسة صدرك قبل أن تنطق بها؛ تلمّس قربه الودود في كل سجدة ومناجاة.",
  "al-baqarah-186": "الله جل جلاله لم يضع بينه وبين العبد داعٍ أو حاجب، فحذف كلمة 'قل' خلافاً لباقي آيات الأسئلة ليدل على شدة قرب الله المباشر من قلب الداعي. يا من ضاقت بك السبل وأرهقتك هموم المعيشة، باب الله مفتوح على مصراعيه؛ انحنِ في ظلمات السحر ونادِهِ بكسر قلبك يغيثك.",
  "al-baqarah-152": "اذكر مولاك بشوق العبد يحفظك بجلال الإله؛ واشكره على عظيم مننه ونعمه يزدك من فضله ويعصم قلبك من الجحود.",
  "al-imran-173": "إذا تجمعت عواصف الهموم والإشاعات ضدك وردد الملأ من حولك المخاوف، فردد بملء فيك: 'حسبنا الله ونعم الوكيل' لتنقلب بنعمة وفضل.",
  "al-anbya-87": "حتى لو كنت في ظلمة اليأس والحزن كظلمات بطن الحوت، اهتف بذل وتوحيد من أعماق فؤادك: 'لا إله إلا أنت سبحانك إني كنت من الظالمين' لتنجو في الحال.",
  "at-tawbah-128": "نبيك الرؤوف الرحيم يشعر بآلامك وأوجاعك ويتحرق شوقاً لسلامتك وسعادتك؛ فصلِّ عليه وتأمل في سنته تظفر بصحبته ورحمته.",
  "al-fatihah": "ابدأ كل خطوة في يومك بالفاتحة، متوجهاً بحمد الله مستعيناً بحبله المتين، طالباً منه الهدى والسكينة والصراط المستقيم المهتدى.",
  "al-ikhlas": "وحّد ربك بقلب مخلص واعلم أنه الأحد الصمد المفزع عند الحوائج، لا شريك له في ملكه ولا شبيه؛ عُد إليه تكفيك عظمته كل المخاوف."
};

interface StoryPart {
  content: string;
  takeaway: string;
  isFinal?: boolean;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface StoryBookmark {
  id: string;
  prophetId: string;
  prophetName: string;
  text: string;
  timestamp: number;
}

const globalAudioCache: Record<string, AudioBuffer> = {};

const openAudioCacheDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('SidratAlMuntahaAudioCache', 1);
    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('audio')) {
        db.createObjectStore('audio', { keyPath: 'cacheKey' });
      }
    };
    request.onsuccess = (event: any) => {
      resolve(event.target.result);
    };
    request.onerror = (event: any) => {
      reject(event.target.error);
    };
  });
};

const getCachedAudio = async (cacheKey: string): Promise<string | null> => {
  try {
    const db = await openAudioCacheDB();
    return new Promise((resolve) => {
      const transaction = db.transaction('audio', 'readonly');
      const store = transaction.objectStore('audio');
      const request = store.get(cacheKey);
      request.onsuccess = () => {
        resolve(request.result ? request.result.base64 : null);
      };
      request.onerror = () => {
        resolve(null);
      };
    });
  } catch (e) {
    console.warn("IndexedDB get failure:", e);
    return null;
  }
};

const setCachedAudio = async (cacheKey: string, base64: string): Promise<void> => {
  try {
    const db = await openAudioCacheDB();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction('audio', 'readwrite');
      const store = transaction.objectStore('audio');
      const request = store.put({ cacheKey, base64 });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.warn("IndexedDB set failure:", e);
  }
};

const Highlight = ({ text, matches, field }: { text: string, matches?: any[], field: string }) => {
  if (!matches || matches.length === 0) return <>{text}</>;
  
  const match = matches.find(m => m.key === field);
  if (!match) return <>{text}</>;

  const indices = match.indices;
  const result: React.ReactNode[] = [];
  let lastIndex = 0;

  indices.forEach(([start, end], i) => {
    // Add non-matching part
    if (start > lastIndex) {
      result.push(
        <span key={`text-before-${field}-${i}-${lastIndex}`}>
          {text.substring(lastIndex, start)}
        </span>
      );
    }
    // Add matching part
    result.push(
      <span key={`highlight-${field}-${start}-${end}-${i}`} className="bg-emerald-100 text-emerald-900 rounded-sm px-0.5 font-bold">
        {text.substring(start, end + 1)}
      </span>
    );
    lastIndex = end + 1;
  });

  // Add remaining part
  if (lastIndex < text.length) {
    result.push(
      <span key={`text-end-${field}-${lastIndex}`}>
        {text.substring(lastIndex)}
      </span>
    );
  }

  return <>{result}</>;
};

const MiracleCarousel = ({ miracles, onSelect, theme, isQuranStory }: { miracles: { name: string; detail: string }[], onSelect: (m: { name: string; detail: string }) => void, theme: string, isQuranStory?: boolean }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const next = () => {
    haptic('light');
    setCurrentIndex((prev) => (prev + 1) % miracles.length);
  };

  const prev = () => {
    haptic('light');
    setCurrentIndex((prev) => (prev - 1 + miracles.length) % miracles.length);
  };

  return (
    <div className="relative group/carousel mb-12 font-['Tajawal']">
      <div className="overflow-hidden rounded-3xl bg-[#0D2723] border border-[#CBA135]/30 shadow-2xl">
        <div className="relative h-64 sm:h-80">
          <AnimatePresence mode="wait">
            <motion.div
              key={`miracle-carousel-slide-${currentIndex}`}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center"
            >
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg bg-[#18362B] text-[#CBA135] border border-[#CBA135]/30">
                <OfficialLogoIcon className="w-8 h-8" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold mb-4 text-[#E6C27A] font-['Amiri']">
                {miracles[currentIndex]?.name}
              </h3>
              <p className="text-[#A2ADA7] max-w-md mb-8 text-sm sm:text-base leading-relaxed">
                {isQuranStory ? 'اضغط للتفاصيل حول صورة التمكين الإلهي العظيمة وكيف أيد الله بها عباده.' : 'اضغط للتفاصيل حول هذه المعجزة العظيمة وكيف أيد الله بها نبيه.'}
              </p>
              <button
                onClick={() => {
                  haptic('medium');
                  if (miracles[currentIndex]) {
                    onSelect(miracles[currentIndex]);
                  }
                }}
                className="px-8 py-3 rounded-xl font-bold text-[#091A16] bg-[#CBA135] hover:bg-[#E6C27A] transition-all hover:scale-105 active:scale-95 shadow-lg shadow-[#CBA135]/20 font-['Tajawal']"
              >
                اكتشف التفاصيل
              </button>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {miracles.map((_, i) => (
            <button
              key={`miracle-indicator-${i}`}
              onClick={() => {
                haptic('light');
                setCurrentIndex(i);
              }}
              className={cn(
                "w-2 h-2 rounded-full transition-all",
                i === currentIndex ? `w-6 bg-${theme}-600` : "bg-stone-200"
              )}
            />
          ))}
        </div>
      </div>

      {/* Navigation */}
      <button
        onClick={prev}
        className={cn(
          "absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/80 backdrop-blur-md shadow-lg border border-stone-100 text-stone-600 hover:text-emerald-600 transition-all opacity-0 group-hover/carousel:opacity-100 -translate-x-4 group-hover/carousel:translate-x-0",
          `hover:text-${theme}-600`
        )}
      >
        <ChevronRight className="w-6 h-6" />
      </button>
      <button
        onClick={next}
        className={cn(
          "absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/80 backdrop-blur-md shadow-lg border border-stone-100 text-stone-600 hover:text-emerald-600 transition-all opacity-0 group-hover/carousel:opacity-100 translate-x-4 group-hover/carousel:translate-x-0",
          `hover:text-${theme}-600`
        )}
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
    </div>
  );
};

const QuranBookOpenIcon = ({ className = "w-5 h-5", strokeWidth = 1.6 }: { className?: string, strokeWidth?: number }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth={strokeWidth} 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    {/* Wooden Rehal Stand supporting the Quran */}
    <path d="M4 21l16-10" stroke="currentColor" strokeWidth={strokeWidth * 0.8} />
    <path d="M20 21L4 9" stroke="currentColor" strokeWidth={strokeWidth * 0.8} />
    {/* Opened book's curved double page layers */}
    <path 
      d="M12 6c-2.2-2.2-5.5-2.2-8.5 0v9c3-2.2 6.5-2.2 8.5 0 2-2.2 5.5-2.2 8.5 0V6c-3-2.2-6.5-2.2-8.5 0z" 
      fill="currentColor" 
      fillOpacity="0.25" 
      stroke="currentColor" 
      strokeWidth={strokeWidth * 1.1} 
    />
    {/* Main central spine dividing the pages */}
    <path d="M12 6v9" stroke="currentColor" strokeWidth={strokeWidth * 1.2} />
    {/* Elegant Quranic pages details/lines representing noble verses text */}
    <path d="M5.5 8h2.5M5 10.5h3.5M5.5 13h2.5" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.75" />
    <path d="M16 8h2.5M15.5 10.5h3.5M16 13h2.5" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.75" />
    {/* Radiant decorative arching details in the margins */}
    <circle cx="12" cy="3.5" r="1.1" fill="currentColor" stroke="none" />
    <path d="M12 15l1 1.8-1 1.2-1-1.2z" fill="currentColor" stroke="none" />
  </svg>
);

const AppOfficialLogo = ({ className = "w-12 h-12", showText = false, showBorder = true }: { className?: string, showText?: boolean, showBorder?: boolean }) => {
  return (
    <div className={cn("relative flex flex-col items-center justify-center shrink-0", className)}>
      <OfficialAppLogo className="w-full h-full" showBorder={showBorder} />
      {showText && (
        <span className="text-[#CBA135] font-['Amiri'] font-bold text-xs mt-1 whitespace-nowrap self-center drop-shadow-sm">
          سِدرَة المنتهَى
        </span>
      )}
    </div>
  );
};

const createNoiseBuffer = (ctx: AudioContext, type: 'white' | 'pink' | 'brown') => {
  const bufferSize = ctx.sampleRate * 4; // 4 seconds of noise
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0; // pink noise state variables
  let lastOut = 0.0; // brown noise state variable
  
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    if (type === 'white') {
      data[i] = white;
    } else if (type === 'pink') {
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      data[i] *= 0.11; // rescue clipping
      b6 = white * 0.115926;
    } else if (type === 'brown') {
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; // restore audible warm gain
    }
  }
  return buffer;
};

const startWind = (ctx: AudioContext, output: AudioNode) => {
  const noiseBuf = createNoiseBuffer(ctx, 'brown');
  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuf;
  noiseSource.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = 3.0;
  filter.frequency.value = 350;

  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07; // slow breathing wind gusts
  
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 180;
  
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  
  noiseSource.connect(filter);
  filter.connect(output);
  
  noiseSource.start(0);
  lfo.start(0);

  return {
    stop: () => {
      try { noiseSource.stop(); } catch(e){}
      try { lfo.stop(); } catch(e){}
    }
  };
};

const startWater = (ctx: AudioContext, output: AudioNode) => {
  const noiseBuf = createNoiseBuffer(ctx, 'pink');
  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuf;
  noiseSource.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.8;
  filter.frequency.value = 1100;

  const lfo1 = ctx.createOscillator();
  lfo1.frequency.value = 0.28;
  const lfoGain1 = ctx.createGain();
  lfoGain1.gain.value = 450;
  lfo1.connect(lfoGain1);
  lfoGain1.connect(filter.frequency);

  const lfo2 = ctx.createOscillator();
  lfo2.frequency.value = 0.04;
  const lfoGain2 = ctx.createGain();
  lfoGain2.gain.value = 250;
  lfo2.connect(lfoGain2);
  lfoGain2.connect(filter.frequency);

  noiseSource.connect(filter);
  filter.connect(output);

  const swellOsc = ctx.createOscillator();
  swellOsc.type = 'sine';
  swellOsc.frequency.value = 65;
  const swellGain = ctx.createGain();
  swellGain.gain.value = 0.14;
  swellOsc.connect(swellGain);
  swellGain.connect(output);

  noiseSource.start(0);
  lfo1.start(0);
  lfo2.start(0);
  swellOsc.start(0);

  return {
    stop: () => {
      try { noiseSource.stop(); } catch(e){}
      try { lfo1.stop(); } catch(e){}
      try { lfo2.stop(); } catch(e){}
      try { swellOsc.stop(); } catch(e){}
    }
  };
};

const startNature = (ctx: AudioContext, output: AudioNode) => {
  const noiseBuf = createNoiseBuffer(ctx, 'white');
  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuf;
  noiseSource.loop = true;

  const breezeFilter = ctx.createBiquadFilter();
  breezeFilter.type = 'lowpass';
  breezeFilter.frequency.value = 800;

  noiseSource.connect(breezeFilter);
  breezeFilter.connect(output);
  noiseSource.start(0);

  let timeoutId: any = null;

  const playSingleChirp = () => {
    if (ctx.state === 'closed') return;
    const chirpOsc = ctx.createOscillator();
    const chirpGain = ctx.createGain();
    
    chirpOsc.type = 'sine';
    
    const startFreq = 1800 + Math.random() * 800;
    const endFreq = 2800 + Math.random() * 1000;
    const duration = 0.08 + Math.random() * 0.07;
    
    chirpOsc.frequency.setValueAtTime(startFreq, ctx.currentTime);
    chirpOsc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + duration);
    
    chirpGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    chirpGain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 0.02);
    chirpGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    
    chirpOsc.connect(chirpGain);
    chirpGain.connect(output);
    
    chirpOsc.start();
    chirpOsc.stop(ctx.currentTime + duration + 0.05);
  };

  const scheduleNextChirpGroup = () => {
    const delay = 3500 + Math.random() * 5500;
    timeoutId = setTimeout(() => {
      const count = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        setTimeout(playSingleChirp, i * 160);
      }
      scheduleNextChirpGroup();
    }, delay);
  };

  scheduleNextChirpGroup();

  return {
    stop: () => {
      try { noiseSource.stop(); } catch(e){}
      if (timeoutId) clearTimeout(timeoutId);
    }
  };
};

const getContextAmbianceMode = (prophet: Prophet | QuranStory | null): 'wind' | 'water' | 'nature' | 'none' => {
  if (!prophet) return 'none';
  const id = prophet.id.toLowerCase();
  
  if (id.includes('nuh') || id.includes('noah') || id.includes('younis') || id.includes('yunus') || id.includes('musa') || id.includes('mousa') || id.includes('sabt')) {
    return 'water';
  }
  if (id.includes('salih') || id.includes('saleh') || id.includes('hud') || id.includes('shuaib') || id.includes('ibrahim') || id.includes('muhammad') || id.includes('ashab-al-kahf') || id.includes('dhul-qarnayn') || id.includes('baqarat')) {
    return 'wind';
  }
  if (id.includes('adam') || id.includes('yusuf') || id.includes('joseph') || id.includes('sulaiman') || id.includes('solomon') || id.includes('dawud') || id.includes('david') || id.includes('luqman') || id.includes('isa') || id.includes('jesus')) {
    return 'nature';
  }
  return 'wind';
};

const LANGUAGES = [
  { code: 'ar', name: 'العربية', promptTarget: 'العربية' },
  { code: 'en', name: 'English', promptTarget: 'English' },
  { code: 'fa', name: 'فارسی', promptTarget: 'الفارسية (Persian)' },
  { code: 'ur', name: 'اردو', promptTarget: 'الأردية (Urdu/Pakistani)' },
  { code: 'ps', name: 'پښتو', promptTarget: 'البشتوية (Pashto/Afghan)' },
  { code: 'id', name: 'Indonesia', promptTarget: 'الإندونيسية (Indonesian)' },
];

export default function App() {
  const { scrollYProgress } = useScroll();
  const [appLanguage, setAppLanguage] = useState<string>('ar');
  const [appThemeColor, setAppThemeColor] = useState<'emerald' | 'amber' | 'indigo' | 'crimson' | 'charcoal' | 'turquoise' | 'gold'>(() => {
    return (localStorage.getItem('app_theme_color') as any) || 'emerald';
  });

  const getThemeClass = (type: 'text' | 'bg' | 'border' | 'accent' | 'bg-hover' | 'text-dark' | 'focus-ring' | 'accent-name'): string => {
    if (appThemeColor === 'amber') {
      if (type === 'text') return 'text-amber-600 dark:text-amber-400';
      if (type === 'text-dark') return 'text-amber-700 dark:text-amber-450';
      if (type === 'bg') return 'bg-amber-600 dark:bg-amber-700';
      if (type === 'bg-hover') return 'hover:bg-amber-700 dark:hover:bg-amber-800';
      if (type === 'border') return 'border-amber-500/30 dark:border-amber-700/30';
      if (type === 'focus-ring') return 'focus:ring-amber-500 dark:focus:ring-amber-600';
      if (type === 'accent-name') return 'amber';
    } else if (appThemeColor === 'indigo') {
      if (type === 'text') return 'text-indigo-600 dark:text-indigo-400';
      if (type === 'text-dark') return 'text-indigo-700 dark:text-indigo-455';
      if (type === 'bg') return 'bg-indigo-600 dark:bg-indigo-700';
      if (type === 'bg-hover') return 'hover:bg-indigo-700 dark:hover:bg-indigo-800';
      if (type === 'border') return 'border-indigo-500/30 dark:border-indigo-700/30';
      if (type === 'focus-ring') return 'focus:ring-indigo-500 dark:focus:ring-indigo-600';
      if (type === 'accent-name') return 'indigo';
    } else if (appThemeColor === 'crimson') {
      if (type === 'text') return 'text-rose-600 dark:text-rose-400';
      if (type === 'text-dark') return 'text-rose-700 dark:text-rose-455';
      if (type === 'bg') return 'bg-rose-600 dark:bg-rose-700';
      if (type === 'bg-hover') return 'hover:bg-rose-700 dark:hover:bg-rose-800';
      if (type === 'border') return 'border-rose-500/30 dark:border-rose-700/30';
      if (type === 'focus-ring') return 'focus:ring-rose-500 dark:focus:ring-rose-600';
      if (type === 'accent-name') return 'rose';
    } else if (appThemeColor === 'charcoal') {
      if (type === 'text') return 'text-stone-600 dark:text-stone-400';
      if (type === 'text-dark') return 'text-stone-750 dark:text-stone-300';
      if (type === 'bg') return 'bg-stone-600 dark:bg-stone-700';
      if (type === 'bg-hover') return 'hover:bg-stone-700 dark:hover:bg-stone-800';
      if (type === 'border') return 'border-stone-500/30 dark:border-stone-700/30';
      if (type === 'focus-ring') return 'focus:ring-stone-500 dark:focus:ring-stone-600';
      if (type === 'accent-name') return 'stone';
    } else if (appThemeColor === 'turquoise') {
      if (type === 'text') return 'text-cyan-600 dark:text-cyan-400';
      if (type === 'text-dark') return 'text-cyan-700 dark:text-cyan-450';
      if (type === 'bg') return 'bg-cyan-600 dark:bg-cyan-700';
      if (type === 'bg-hover') return 'hover:bg-cyan-700 dark:hover:bg-cyan-800';
      if (type === 'border') return 'border-cyan-500/30 dark:border-cyan-700/30';
      if (type === 'focus-ring') return 'focus:ring-cyan-500 dark:focus:ring-cyan-600';
      if (type === 'accent-name') return 'cyan';
    } else if (appThemeColor === 'gold') {
      if (type === 'text') return 'text-[#c29d38] dark:text-[#ebd59a]';
      if (type === 'text-dark') return 'text-[#a68023] dark:text-[#ebd59a]';
      if (type === 'bg') return 'bg-[#d4af37] dark:bg-[#ebd59a]';
      if (type === 'bg-hover') return 'hover:bg-[#bfa232] dark:hover:bg-[#dfc480]';
      if (type === 'border') return 'border-[#ebd59a]/30 dark:border-[#ebd59a]/20';
      if (type === 'focus-ring') return 'focus:ring-amber-500 dark:focus:ring-amber-600';
      if (type === 'accent-name') return 'amber';
    }
    // Default: 'emerald'
    if (type === 'text') return 'text-emerald-700 dark:text-emerald-400';
    if (type === 'text-dark') return 'text-emerald-800 dark:text-emerald-400';
    if (type === 'bg') return 'bg-emerald-600 dark:bg-emerald-700';
    if (type === 'bg-hover') return 'hover:bg-emerald-700 dark:hover:bg-emerald-800';
    if (type === 'border') return 'border-emerald-500/30 dark:border-emerald-700/30';
    if (type === 'focus-ring') return 'focus:ring-emerald-500 dark:focus:ring-emerald-600';
    if (type === 'accent-name') return 'emerald';
    return '';
  };

  useEffect(() => {
    localStorage.setItem('app_theme_color', appThemeColor);
  }, [appThemeColor]);

  const t = (key: string): string => {
    const langDic = TRANSLATIONS[appLanguage] || TRANSLATIONS['ar'];
    return langDic[key] || TRANSLATIONS['ar'][key] || key;
  };
  const [originalSelectedProphet, setOriginalSelectedProphet] = useState<Prophet | QuranStory | null>(null);
  const selectedProphet = useMemo(() => {
    if (!originalSelectedProphet) return null;
    if ('isQuranStory' in originalSelectedProphet) {
      return getTranslatedStory(originalSelectedProphet, appLanguage);
    }
    return getTranslatedProphet(originalSelectedProphet, appLanguage);
  }, [originalSelectedProphet, appLanguage]);

  const setSelectedProphet = (val: Prophet | QuranStory | null) => {
    setOriginalSelectedProphet(val);
    if (val) {
      try {
        localStorage.setItem('stories_last_read_id', val.id);
        const currentMapStr = localStorage.getItem('stories_reading_progress');
        let currentMap: any = {};
        if (currentMapStr) {
          try { currentMap = JSON.parse(currentMapStr); } catch(e){}
        }
        currentMap[val.id] = {
          prophetId: val.id,
          name: val.name,
          timestamp: Date.now(),
          storyParts: currentMap[val.id]?.storyParts || []
        };
        localStorage.setItem('stories_reading_progress', JSON.stringify(currentMap));
      } catch (e) {
        console.log(e);
      }
      setTimeout(() => { checkRecentProgress(); }, 50);
    }
  };

  const [ambientEnabled, setAmbientEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('ambient_enabled');
    return saved === 'true'; // Keep default off so it doesn't autoplay unexpectedly on first open
  });
  const [ambientVolume, setAmbientVolume] = useState<number>(() => {
    const saved = localStorage.getItem('ambient_volume');
    return saved ? parseFloat(saved) : 0.45;
  });
  const [ambientType, setAmbientType] = useState<'wind' | 'water' | 'nature' | 'auto'>(() => {
    const saved = localStorage.getItem('ambient_type');
    return (saved as 'wind' | 'water' | 'nature' | 'auto') || 'auto';
  });

  const ambientAudioRef = useRef<{
    context: AudioContext | null;
    gainNode: GainNode | null;
    activeType: 'wind' | 'water' | 'nature' | 'none';
    currentStop: (() => void) | null;
  } | null>(null);

  useEffect(() => {
    localStorage.setItem('ambient_enabled', ambientEnabled ? 'true' : 'false');
  }, [ambientEnabled]);

  useEffect(() => {
    localStorage.setItem('ambient_volume', ambientVolume.toString());
  }, [ambientVolume]);

  useEffect(() => {
    localStorage.setItem('ambient_type', ambientType);
  }, [ambientType]);

  const updateAmbientSound = () => {
    if (!ambientEnabled || !selectedProphet) {
      if (ambientAudioRef.current && ambientAudioRef.current.currentStop) {
        try { ambientAudioRef.current.currentStop(); } catch(e){}
        ambientAudioRef.current.currentStop = null;
        ambientAudioRef.current.activeType = 'none';
      }
      return;
    }

    const targetType = ambientType === 'auto' ? getContextAmbianceMode(selectedProphet) : ambientType;

    if (ambientAudioRef.current && ambientAudioRef.current.activeType === targetType && ambientAudioRef.current.currentStop) {
      if (ambientAudioRef.current.gainNode) {
        ambientAudioRef.current.gainNode.gain.setValueAtTime(ambientVolume * 0.12, ambientAudioRef.current.context?.currentTime || 0);
      }
      return;
    }

    if (ambientAudioRef.current && ambientAudioRef.current.currentStop) {
      try { ambientAudioRef.current.currentStop(); } catch(e){}
      ambientAudioRef.current.currentStop = null;
      ambientAudioRef.current.activeType = 'none';
    }

    let ctx = audioContextRef.current;
    if (!ctx) {
      ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = ctx;
    }

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const backgroundGain = ctx.createGain();
    backgroundGain.gain.setValueAtTime(ambientVolume * 0.12, ctx.currentTime);
    backgroundGain.connect(ctx.destination);

    let activeStop: (() => void) | null = null;
    try {
      if (targetType === 'wind') {
        activeStop = startWind(ctx, backgroundGain).stop;
      } else if (targetType === 'water') {
        activeStop = startWater(ctx, backgroundGain).stop;
      } else if (targetType === 'nature') {
        activeStop = startNature(ctx, backgroundGain).stop;
      }
    } catch (e) {
      console.log("Failed to start soundscape synthesis:", e);
    }

    ambientAudioRef.current = {
      context: ctx,
      gainNode: backgroundGain,
      activeType: targetType,
      currentStop: activeStop
    };
  };

  useEffect(() => {
    updateAmbientSound();
    return () => {
      if (ambientAudioRef.current && ambientAudioRef.current.currentStop) {
        try { ambientAudioRef.current.currentStop(); } catch(e){}
        ambientAudioRef.current.currentStop = null;
        ambientAudioRef.current.activeType = 'none';
      }
    };
  }, [selectedProphet, ambientEnabled, ambientVolume, ambientType]);

  const [mainTab, setMainTab] = useState<'home' | 'prophets' | 'quran' | 'verses' | 'timeline' | 'quizzes' | 'bookmarks'>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategoryFilter, setSearchCategoryFilter] = useState<'all' | 'prophets' | 'quran' | 'miracles' | 'lessons' | 'verses'>('all');
  const [isAppHydrated, setIsAppHydrated] = useState(false);

  useEffect(() => {
    // Fast hydration signal for instant initial load
    setIsAppHydrated(true);
  }, []);
  const [storyParts, setStoryParts] = useState<StoryPart[]>([]);
  const [activeReadingPart, setActiveReadingPart] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingNextPart, setIsGeneratingNextPart] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    const saved = localStorage.getItem('prophet_bookmarks');
    return saved ? JSON.parse(saved) : [];
  });
  const [storyBookmarks, setStoryBookmarks] = useState<StoryBookmark[]>(() => {
    const saved = localStorage.getItem('story_bookmarks');
    return saved ? JSON.parse(saved) : [];
  });
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
  const [showStoryBookmarks, setShowStoryBookmarks] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [isScientificDocOpen, setIsScientificDocOpen] = useState(false);
  const [scientificDocPartIndex, setScientificDocPartIndex] = useState(0);
  const [scientificDocSnippet, setScientificDocSnippet] = useState('');
  const [showIntroOverlay, setShowIntroOverlay] = useState<boolean>(() => {
    return !localStorage.getItem('has_seen_sidrah_intro_v2');
  });

  // Daily Reminder Notification State
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('daily_reminder_enabled');
    return saved === null ? true : saved === 'true';
  });
  const [reminderTime, setReminderTime] = useState<string>(() => {
    return localStorage.getItem('daily_reminder_time') || '20:00';
  });
  const [reminderSound, setReminderSound] = useState<boolean>(() => {
    return localStorage.getItem('daily_reminder_sound') !== 'false';
  });
  const [reminderFocus, setReminderFocus] = useState<'prophet' | 'verse' | 'duaa'>(() => {
    return (localStorage.getItem('daily_reminder_focus') as any) || 'prophet';
  });
  const [lastNotifiedDate, setLastNotifiedDate] = useState<string>(() => {
    return localStorage.getItem('daily_reminder_last_notified') || '';
  });
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [reminderBanner, setReminderBanner] = useState<{
    isVisible: boolean;
    title: string;
    body: string;
    quote?: string;
    prophetId?: string;
  }>({
    isVisible: false,
    title: '',
    body: '',
  });

  // Persistence Effects for Daily Reminder
  useEffect(() => {
    localStorage.setItem('daily_reminder_enabled', reminderEnabled ? 'true' : 'false');
  }, [reminderEnabled]);

  useEffect(() => {
    localStorage.setItem('daily_reminder_time', reminderTime);
  }, [reminderTime]);

  useEffect(() => {
    localStorage.setItem('daily_reminder_sound', reminderSound ? 'true' : 'false');
  }, [reminderSound]);

  useEffect(() => {
    localStorage.setItem('daily_reminder_focus', reminderFocus);
  }, [reminderFocus]);

  useEffect(() => {
    if (lastNotifiedDate) {
      localStorage.setItem('daily_reminder_last_notified', lastNotifiedDate);
    }
  }, [lastNotifiedDate]);

  // Handler to trigger a daily reminder notification & in-app banner
  const fireDailyNotification = (customTitle?: string, customBody?: string, customQuote?: string) => {
    const randomProphet = PROPHETS[Math.floor(Math.random() * PROPHETS.length)];
    const title = customTitle || `ورد اليوم: قصة ${randomProphet.name} عليه السلام 🍃`;
    const body = customBody || `حان موعد وردك اليومي للتدبر وقراءة سير الأنبياء والعبر الإيمانية.`;
    const quote = customQuote || randomProphet.description || randomProphet.title || `«رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي»`;

    // Audio chime
    if (reminderSound) {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
        osc.frequency.exponentialRampToValueAtTime(659.25, audioCtx.currentTime + 0.3); // E5
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.8);
      } catch (e) {}
    }

    haptic('heavy');

    // Web Browser Native Notification
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body: `${body}\n${quote}`,
          icon: '/favicon.ico',
          tag: 'daily-prophet-reminder',
        });
      } catch (err) {
        console.warn('Native notification failed:', err);
      }
    }

    // In-App Banner
    setReminderBanner({
      isVisible: true,
      title,
      body,
      quote,
      prophetId: randomProphet.id,
    });

    showToast("🔔 حان موعد ورد اليوم! تم تفعيل التنبيه بنجاح", "success");
  };

  // Test Notification Trigger
  const handleTestNotification = () => {
    fireDailyNotification(
      "اختبار التنبيه اليومي 🔔",
      "هذا إشعار تجريبي لتأكيد عمل التنبيهات اليومية لقصص الأنبياء بنجاح!",
      "«رَبِّ زِدْنِي عِلْمًا» - دعاء مبارك من القران الكريم"
    );
  };

  // Background timer checking current time every 30 seconds
  useEffect(() => {
    if (!reminderEnabled) return;

    const checkTimeInterval = setInterval(() => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const currentTimeStr = `${hours}:${minutes}`;
      const todayDateStr = now.toISOString().split('T')[0];

      if (currentTimeStr === reminderTime && lastNotifiedDate !== todayDateStr) {
        setLastNotifiedDate(todayDateStr);
        fireDailyNotification();
      }
    }, 30000);

    return () => clearInterval(checkTimeInterval);
  }, [reminderEnabled, reminderTime, lastNotifiedDate, reminderSound, reminderFocus]);

  const IntroServicesOverlay = () => {
    const servicesLeft = [
      {
        title: "قصص الأنبياء والمرسلين",
        desc: "عرض مبسط ومشوق لسير الأنبياء والرسل العطرة",
        icon: BookOpen,
        color: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-405 border-emerald-300/30"
      },
      {
        title: "تفسير إشارات الحكيم",
        desc: "تفسير موضوعي لإشارات وتوجيهات القرآن الكريم في القصص",
        icon: Compass,
        color: "bg-amber-500/10 text-amber-700 dark:text-amber-405 border-amber-300/30"
      },
      {
        title: "التعامل والدروس العملية",
        desc: "دروس وعبر وتطبيقات عملية واقعية مستفادة من سير الأنبياء",
        icon: Heart,
        color: "bg-rose-500/10 text-rose-700 dark:text-rose-405 border-rose-300/30"
      },
      {
        title: "تجميع شامل لجميع القصص",
        desc: "سدر وتجميع كامل ومتكامل وحصري لكل القصص في مكان واحد",
        icon: Layers,
        color: "bg-blue-500/10 text-blue-700 dark:text-blue-405 border-blue-300/30"
      },
      {
        title: "سرد قصص القرآن الكريم",
        desc: "عرض رصين لقصص الأنبياء والقرى كما وردت نصاً في القرآن الكريم",
        icon: ScrollText,
        color: "bg-teal-500/10 text-teal-700 dark:text-teal-405 border-teal-300/30"
      },
      {
        title: "سرد وسدر معجزات الأنبياء",
        desc: "تفاصيل شاملة لمعجزات الأنبياء ودلائلها الباهرة وأثرها",
        icon: OfficialLogoIcon,
        color: "bg-purple-500/10 text-purple-700 dark:text-purple-405 border-purple-300/30"
      },
      {
        title: "سرد التمكين الإلهي",
        desc: "قصص التمكين الإلهي والنصر وعاقبة ومكافأة الصابرين",
        icon: Crown,
        color: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-450 border-yellow-300/30"
      },
      {
        title: "تعاليم ودروس لجميع القصص",
        desc: "دروس إيمانية وتربوية وأخلاقية مستخلصة بدقة لتزكية النفس",
        icon: Award,
        color: "bg-orange-500/10 text-orange-700 dark:text-orange-405 border-orange-300/30"
      },
      {
        title: "مراجع تاريخية موثقة",
        desc: "مصادر معتمدة وتوثيقات دقيقة لكل أحداث وروايات القصص",
        icon: BookmarkCheck,
        color: "bg-stone-500/10 text-stone-700 dark:text-stone-405 border-stone-300/30"
      }
    ];

    const servicesRight = [
      {
        title: "واجهة إسلامية أنيقة",
        desc: "واجهة إسلامية أنيقة وسهلة الاستخدام وتفاعلية بالكامل",
        icon: Smartphone,
        color: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-405 border-emerald-250"
      },
      {
        title: "بحث ذكي وسريع",
        desc: "البحث الذكي الفوري في كافة القصص، العبر والآيات والمحتويات",
        icon: Search,
        color: "bg-teal-500/10 text-teal-700 dark:text-teal-455 border-teal-250"
      },
      {
        title: "حفظ المفضلة والمقتبسات",
        desc: "حفظ القصص والمقتبسات المفضلة والوصول إليها بلمسة سريعة",
        icon: Bookmark,
        color: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-405 border-indigo-250"
      },
      {
        title: "وضع القراءة المريح",
        desc: "وضع قرائي هادئ لعينيك مع تخصيص أحجام الخطوط ونوعها",
        icon: Eye,
        color: "bg-pink-500/10 text-pink-700 dark:text-pink-405 border-pink-250"
      },
      {
        title: "إشعارات دورية متجددة",
        desc: "التنبيهات الدورية الإرشادية والتدبرية لأحدث الروائع والمواعظ",
        icon: Bell,
        color: "bg-amber-500/10 text-amber-700 dark:text-amber-405 border-amber-250"
      },
      {
        title: "محتوى صوتي وسلس",
        desc: "استماع وقرائي صوتي في أي وقت وبمؤثرات صوتية هادئة",
        icon: Headphones,
        color: "bg-violet-500/10 text-violet-700 dark:text-violet-405 border-violet-250"
      },
      {
        title: "محتوى تفاعلي واختبارات",
        desc: "اختبارات ذكية ممتعة لتثبيت الفهم والتدبر بعد كل قصة",
        icon: MessageSquare,
        color: "bg-sky-500/10 text-sky-700 dark:text-sky-455 border-sky-250"
      },
      {
        title: "مشاركة سهلة ومباركة",
        desc: "إمكانية مشاركة الفوائد والبطاقات المصممة بيسر مع الأهل والأحباب",
        icon: Share2,
        color: "bg-rose-500/10 text-rose-700 dark:text-rose-405 border-rose-250"
      },
      {
        title: "تحديثات مستمرة وبناءة",
        desc: "إضافة متواصلة لدروس، معجزات، وقصص قرآنية قيمة ومفيدة",
        icon: RefreshCw,
        color: "bg-cyan-500/10 text-cyan-705 dark:text-cyan-405 border-cyan-250"
      }
    ];

    const bottomStats = [
      { title: "مناسب لجميع الأعمار", desc: "قصص مهيأة ومصاغة بأسلوب يناسب العائلة" },
      { title: "احفظ ما تحب للعودة لاحقاً", desc: "نظام حفظ تقدمك وملاحظاتك الشخصية" },
      { title: "تصميم عصري وسهل الاستخدام", desc: "تجربة بصرية مريحة مع تفاعلات لمسية ذكية" },
      { title: "محتوى دقيق وموثق", desc: "سرد مستلخص من أمهات الكتب والتفسير الموثوق" }
    ];

    const [dontShowAgain, setDontShowAgain] = useState(false);

    useEffect(() => {
      // Prevent body scrolling while showing intro overlay
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }, []);

    const handleClose = () => {
      haptic('medium');
      if (dontShowAgain) {
        localStorage.setItem('has_seen_sidrah_intro_v2', 'true');
      }
      setShowIntroOverlay(false);
    };

    return (
      <div className="fixed inset-0 z-[200] w-full h-full min-h-screen bg-[#091A16] text-[#E6C27A] flex flex-col overflow-hidden leading-relaxed font-['Tajawal'] text-right">
        {/* Ornamental Islamic background motif pattern overlay inside modal */}
        <div className="absolute inset-0 bg-islamic-pattern opacity-[0.06] dark:opacity-[0.04] pointer-events-none" />
        
        {/* Dynamic Background glowing radial circles */}
        <div className="absolute top-[-10%] right-[-10%] w-[350px] h-[350px] bg-emerald-500/5 rounded-full filter blur-[80px] pointer-events-none" />
        <div className="absolute bottom-[-15%] left-[-10%] w-[350px] h-[350px] bg-[#d4af37]/5 rounded-full filter blur-[80px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          className="relative w-full h-full max-w-5xl mx-auto flex flex-col overflow-hidden"
        >
          {/* Close button at top-left corner */}
          <button
            onClick={handleClose}
            className="absolute top-4 left-4 z-50 p-2 text-stone-400 dark:text-stone-500 hover:text-stone-700 dark:hover:text-stone-300 bg-white/40 dark:bg-stone-800/40 hover:bg-white/80 dark:hover:bg-stone-800/80 rounded-full border border-stone-200/50 dark:border-stone-700/50 transition-colors shadow-sm cursor-pointer"
            title="إغلاق والدخول للتطبيق"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Modal Header containing Tree Logo and application full title */}
          <div className="pt-8 pb-4 px-6 flex flex-col items-center text-center border-b border-stone-250/50 dark:border-stone-800/60 relative shrink-0">
            <AppOfficialLogo className="w-20 h-20 sm:w-24 sm:h-24" showBorder={true} />
            
            <h2 className="text-3xl sm:text-4xl font-black text-emerald-900 dark:text-[#ebd59a] font-sans tracking-tight mt-1 leading-none">
              سدرة المنتهى
            </h2>
            <div className="text-stone-500 dark:text-amber-400/90 text-xs sm:text-sm font-extrabold flex items-center gap-1.5 justify-center mt-2">
              <span>✦</span>
              <span>رواد سِيَرِ وقِصَصِ الأَنْبِيَاءِ وَالمُرْسَلِينَ</span>
              <span>✦</span>
            </div>
            
            <p className="mt-2 text-xs sm:text-sm text-stone-600 dark:text-stone-300 max-w-2xl leading-relaxed font-semibold">
              نرحب بكم في <span className="text-emerald-700 dark:text-emerald-400 font-bold">بوابة سدرة المنتهى الإيمانية</span>. نضع في أيديكم دليلاً متكاملاً لأسمى الميزات والخدمات الروحية والتقنية المبتكرة المضمنة بداخل تطبيقنا، المصممة خصيصاً لتعميق الوعي واستقاء العبر بطرق عصرية تفاعلية.
            </p>
          </div>

          {/* Main scrollable body containing Left & Right column features inside a responsive layout */}
          <div className="flex-1 p-5 sm:p-8 overflow-y-auto custom-scroll relative z-10 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Right Side Column: المزايا التقنية والتفاعلية الأرقى */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-emerald-600/10 dark:border-emerald-500/20">
                  <div className="p-1.5 bg-emerald-600/10 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 rounded-lg">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-emerald-900 dark:text-emerald-400">
                    ميزات وخدمات سدرة المنتهى 🍃
                  </h3>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {servicesLeft.map((service, idx) => (
                    <div
                      key={`service-left-${service.title}-${idx}`}
                      className="p-3.5 bg-white/60 dark:bg-stone-850/40 hover:bg-white dark:hover:bg-stone-850 rounded-2xl border border-stone-200/50 dark:border-stone-800/80 transition-all flex gap-3 text-right group shadow-sm hover:shadow"
                    >
                      <div className={cn("p-2 rounded-xl shrink-0 h-fit border flex items-center justify-center transition-transform group-hover:scale-105", service.color)}>
                        <service.icon className="w-4.5 h-4.5" />
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="font-bold text-xs text-stone-850 dark:text-stone-100 group-hover:text-emerald-800 dark:group-hover:text-emerald-400 transition-colors font-sans">
                          {service.title}
                        </h4>
                        <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-tight">
                          {service.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Left Side Column: باقة الخدمات الإسلامية والقرآنية */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-amber-600/15 dark:border-amber-500/20">
                  <div className="p-1.5 bg-amber-600/10 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 rounded-lg">
                    <Compass className="w-4 h-4" />
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-amber-900 dark:text-[#ebd59a]">
                    مزايا ومواصفات المنصّة الرقمية ⚙️
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {servicesRight.map((service, idx) => (
                    <div
                      key={`service-right-${service.title}-${idx}`}
                      className="p-3.5 bg-white/60 dark:bg-stone-850/40 hover:bg-white dark:hover:bg-stone-850 rounded-2xl border border-stone-200/50 dark:border-stone-800/80 transition-all flex gap-3 text-right group shadow-sm hover:shadow"
                    >
                      <div className={cn("p-2 rounded-xl shrink-0 h-fit border flex items-center justify-center transition-transform group-hover:scale-105", service.color)}>
                        <service.icon className="w-4.5 h-4.5" />
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="font-bold text-xs text-stone-850 dark:text-stone-100 group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors font-sans">
                          {service.title}
                        </h4>
                        <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-tight">
                          {service.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Bottom 4 cards summarizing exact values from the original design */}
            <div className="space-y-3 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {bottomStats.map((stat, idx) => (
                  <div
                    key={`bottom-stat-${stat.title}-${idx}`}
                    className="p-3.5 rounded-2xl bg-gradient-to-br from-white/70 to-[#FCF9F5]/40 dark:from-stone-850/60 dark:to-stone-900/40 border border-[#d4af37]/20 text-center space-y-1 shadow-sm"
                  >
                    <div className="inline-block px-2.5 py-1 bg-emerald-50 text-emerald-800 dark:bg-stone-800 dark:text-emerald-300 text-[10px] font-black rounded-lg border border-emerald-100 dark:border-stone-700 select-none leading-none">
                      {idx === 0 ? "مناسب للجميع 👨‍👩‍👧" : idx === 1 ? "حفظ ذاتي 💾" : idx === 2 ? "عصري وسهل 📱" : "دقة وموثوقية 📚"}
                    </div>
                    <h5 className="font-bold text-xs text-stone-800 dark:text-stone-200 mt-1">{stat.title}</h5>
                    <p className="text-[10px] text-stone-400 dark:text-stone-500 leading-tight">{stat.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Modal Footer containing Master Start toggle checkbox, Entry button, and Supervisor Banner */}
          <div className="p-5 sm:p-6 bg-stone-100 dark:bg-stone-950 border-t border-stone-250/50 dark:border-stone-800/80 flex flex-col gap-4 shrink-0 relative z-20">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors">
                <input
                  type="checkbox"
                  checked={dontShowAgain}
                  onChange={(e) => {
                    haptic('light');
                    setDontShowAgain(e.target.checked);
                  }}
                  className="w-4.5 h-4.5 bg-white dark:bg-stone-800 rounded border-stone-300 dark:border-stone-700 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <span className="font-bold font-sans">تخطي وعدم عرض ميزات سدرة المنتهى تلقائياً عند التشغيل مستقبلاً ⚙️</span>
              </label>
              
              <button
                onClick={handleClose}
                className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-emerald-600 via-emerald-750 to-teal-700 text-white font-extrabold rounded-2xl transition shadow-lg shadow-emerald-600/10 text-sm flex items-center justify-center gap-2 cursor-pointer hover:brightness-105 hover:scale-[1.02] active:scale-95 duration-200"
              >
                <span>دخول واكتشاف تطبيق سدرة المنتهى 🌿</span>
                <ChevronLeft className="w-4.5 h-4.5 text-white" />
              </button>
            </div>

            <div className="text-center text-xs sm:text-sm font-black text-emerald-800 dark:text-[#ebd59a] bg-stone-200/50 dark:bg-stone-900/40 py-2 px-4 rounded-xl border border-stone-300/30 dark:border-stone-850 mt-1 select-all font-sans">
              تطبيق سدرة المنتهى تحت إشراف: همام الكربي
            </div>
          </div>

        </motion.div>
      </div>
    );
  };
  const [hasSupported, setHasSupported] = useState(false);
  const [expandedVerseId, setExpandedVerseId] = useState<string | null>(null);
  const [verseBookmarks, setVerseBookmarks] = useState<string[]>(() => {
    const saved = localStorage.getItem('verse_bookmarks');
    return saved ? JSON.parse(saved) : [];
  });

  const toggleVerseBookmark = (verseId: string) => {
    const updated = verseBookmarks.includes(verseId)
      ? verseBookmarks.filter(id => id !== verseId)
      : [...verseBookmarks, verseId];
    setVerseBookmarks(updated);
    localStorage.setItem('verse_bookmarks', JSON.stringify(updated));
    haptic('medium');
  };
  const [selectedMiracle, setSelectedMiracle] = useState<string | null>(null);
  const [miracleDetail, setMiracleDetail] = useState<string | null>(null);
  const [isMiracleLoading, setIsMiracleLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [miraclesExplanation, setMiraclesExplanation] = useState<string | null>(null);
  const [isMiraclesLoading, setIsMiraclesLoading] = useState(false);
  const [activeTab, setActiveTab ] = useState<'story' | 'miracles' | 'lessons' | 'authenticity' | 'quiz' | 'voice_assistant'>('story');
  const [exploreMode, setExploreMode] = useState<'text' | 'slideshow'>('text');
  const [activeSlideshowPartIndex, setActiveSlideshowPartIndex] = useState(0);
  const [storyPartSlides, setStoryPartSlides] = useState<Record<number, Array<{ title: string; text: string; imagePrompt: string; imageUrl?: string; quranAyah?: string; quranSurah?: string }>>>({});
  const [partSlidesLoading, setPartSlidesLoading] = useState<Record<number, boolean>>({});
  const [activeLightboxIllustration, setActiveLightboxIllustration] = useState<{
    title: string;
    text: string;
    imageUrl: string;
    quranAyah?: string;
    quranSurah?: string;
    prophetName?: string;
    partIndex?: number;
    sceneIndex?: number;
  } | null>(null);
  const [globalToast, setGlobalToast] = useState<{ message: string; type: 'success' | 'error' | 'loading' } | null>(null);

  // State for Custom Scene Manual Prompt Generator
  const [showCustomSceneModal, setShowCustomSceneModal] = useState(false);
  const [customScenePrompt, setCustomScenePrompt] = useState("");
  const [customSceneStyle, setCustomSceneStyle] = useState("لوحة زيتية إسلامية فاخرة");
  const [customSceneAtmosphere, setCustomSceneAtmosphere] = useState("ضياء وشروق إلهي مبارك");
  const [isGeneratingCustomScene, setIsGeneratingCustomScene] = useState(false);
  const [generatedCustomScene, setGeneratedCustomScene] = useState<{
    title: string;
    prompt: string;
    expandedPrompt: string;
    imageUrl: string;
    createdAt: string;
  } | null>(null);

  const handleGenerateCustomScene = async () => {
    if (!customScenePrompt || customScenePrompt.trim().length < 4) {
      showToast("يرجى إدخال وصف يدوي واضح للمشهد أولاً", "error");
      return;
    }

    haptic('heavy');
    setIsGeneratingCustomScene(true);
    showToast("جاري تحليل الوصف اليدوي ورسم المشهد بدقة عالية 4/3...", "loading");

    try {
      const prophetName = selectedProphet?.name || "الأنبياء";
      
      const response = await generateContentAPI({
        model: "gemini-3.7-flash",
        contents: `أنت مخرج فني ورسام إسلامي خبير وعالمي في تصوير الأحداث التاريخية والإيمانية لقصص الأنبياء.
قام المستخدم بتوفير وصف يدوي تفصيلي لمشهد يريد توليده ورسمه.
المطلوب منك تحويل هذا الوصف بالكامل وإبراز كل مفردة وتفصيل ذكرها المستخدم بدقة متناهية ودون إغفال أو نقصان أي عنصر (دون نقصان) مع ترجمتها وتوسيعها باللغة الإنجليزية إلى موجه رسم احترافي.

الوصف اليدوي للمستخدم: "${customScenePrompt}"
سياق القصة: سيدنا ${prophetName} عليه السلام
الأسلوب الفني المختار: "${customSceneStyle}"
الجو العام والإضاءة: "${customSceneAtmosphere}"

قواعد التصميم الهامة:
1. عدم إظهار ملامح أو تجسيد لوجه النبي احتراماً ومراعاةً للمقام الشريف، بل الاعتماد على الضياء الروحي أو المشاهد الطبيعية والهندسية والرموز التاريخية المشرقة.
2. استخدام لغة وصفية إنجليزية ثرية وغنية جداً بالرموز والتفاصيل.

يرجى إرجاع JSON بالصيغة التالية:
{
  "title": "عنوان قصير جذاب للمشهد باللغة العربية",
  "expandedPrompt": "A highly detailed masterpiece prompt in English, including: 4:3 horizontal aspect ratio landscape composition, masterpiece, 8k resolution, highly detailed, vivid illumination, spiritual islamic art style, plus all details specified in user description"
}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              title: { type: "STRING" },
              expandedPrompt: { type: "STRING" }
            },
            required: ["title", "expandedPrompt"]
          }
        }
      });

      const parsed = JSON.parse(response.text || "{}");
      const title = parsed.title || "مشهد مخصص بالوصف اليدوي";
      const expandedPrompt = parsed.expandedPrompt || `${customScenePrompt}, 4:3 horizontal aspect ratio landscape composition, masterpiece, 8k resolution, highly detailed, vivid illumination, spiritual islamic art heritage`;
      
      const cleanPrompt = expandedPrompt.replace(/[^\w\s,.-]/gi, '').trim();
      const randomSeed = Math.floor(Math.random() * 1000000) + 1;
      const imageUrl = `https://image.pollinations.ai/p/${encodeURIComponent(cleanPrompt)}?width=1024&height=768&nologo=true&enhance=true&seed=${randomSeed}`;

      const newScene = {
        title,
        prompt: customScenePrompt,
        expandedPrompt: cleanPrompt,
        imageUrl,
        createdAt: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
      };

      setGeneratedCustomScene(newScene);

      // Automatically append this custom generated scene to the current active story part slides
      if (storyPartSlides[activeSlideshowPartIndex]) {
        setStoryPartSlides(prev => {
          const currentList = prev[activeSlideshowPartIndex] || [];
          return {
            ...prev,
            [activeSlideshowPartIndex]: [
              ...currentList,
              {
                title: `🎨 ${title}`,
                text: customScenePrompt,
                imagePrompt: cleanPrompt,
                imageUrl
              }
            ]
          };
        });
      }

      showToast("تم توليد المشهد بنجاح بدقة 4/3 وبناءً على الوصف اليدوي!", "success");
    } catch (err) {
      console.warn("Failed to generate custom scene via Gemini, using direct fallback:", err);
      const randomSeed = Math.floor(Math.random() * 1000000) + 1;
      const cleanPrompt = `${customScenePrompt}, 4:3 horizontal aspect ratio landscape composition, masterpiece, 8k resolution, highly detailed art, vivid illumination, spiritual islamic art style`;
      const imageUrl = `https://image.pollinations.ai/p/${encodeURIComponent(cleanPrompt)}?width=1024&height=768&nologo=true&enhance=true&seed=${randomSeed}`;
      
      const fallbackScene = {
        title: "مشهد مخصص بالوصف اليدوي",
        prompt: customScenePrompt,
        expandedPrompt: cleanPrompt,
        imageUrl,
        createdAt: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
      };

      setGeneratedCustomScene(fallbackScene);
      showToast("تم توليد المشهد بنجاح بدقة 4/3 مع الوصف المباشر!", "success");
    } finally {
      setIsGeneratingCustomScene(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'loading' = 'success', duration = 3000) => {
    setGlobalToast({ message, type });
    if (type !== 'loading') {
      setTimeout(() => {
        setGlobalToast(prev => prev?.message === message ? null : prev);
      }, duration);
    }
  };

  const [downloadingUrl, setDownloadingUrl] = useState<string | null>(null);

  const downloadIllustration = async (url: string, filename: string) => {
    if (!url) return;
    haptic('heavy');
    setDownloadingUrl(url);
    showToast("جاري تجهيز الصورة بجودة عالية للتحميل...", "loading");
    
    try {
      const response = await fetch(url, {
        method: "GET",
        mode: "cors"
      });
      
      if (!response.ok) throw new Error("CORS/Network error");
      
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 150);
      
      showToast("تم تحميل الصورة بنجاح بجودة عالية وبدون علامة مائية!", "success");
    } catch (error) {
      console.warn("Direct blob download failed, trying new tab fallback:", error);
      try {
        const link = document.createElement('a');
        link.href = url;
        link.target = "_blank";
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast("جاري فتح الصورة في نافذة جديدة للحفظ المباشر", "success");
      } catch (err) {
        window.open(url, '_blank');
        showToast("برجاء الضغط المطول على الصورة لحفظها بهاتفك", "success");
      }
    } finally {
      setDownloadingUrl(null);
    }
  };

  const [isSlidesLoading, setIsSlidesLoading] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [slideImagesLoaded, setSlideImagesLoaded] = useState<Record<string, boolean>>({});
  const [passedQuizProphetIds, setPassedQuizProphetIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('sidrat_passed_quiz_prophets');
    return saved ? JSON.parse(saved) : [];
  });
  const [prophetVoiceChatLogs, setProphetVoiceChatLogs] = useState<Record<string, Array<{ sender: 'user' | 'assistant'; text: string; timestamp: number; id?: string }>>>({});
  const [prophetVoiceInput, setProphetVoiceInput] = useState('');
  const [isProphetVoiceListening, setIsProphetVoiceListening] = useState(false);
  const [isProphetVoiceLoading, setIsProphetVoiceLoading] = useState(false);
  const [prophetVoiceError, setProphetVoiceError] = useState('');
  const prophetRecognitionRef = useRef<any>(null);
  const [authenticityText, setAuthenticityText] = useState('');
  const [isAuthenticityLoading, setIsAuthenticityLoading] = useState(false);
  const [lessonsQuery, setLessonsQuery] = useState('');
  const [lessonsAdvice, setLessonsAdvice] = useState<string | null>(null);
  const [isLessonsAdviceLoading, setIsLessonsAdviceLoading] = useState(false);

  // Quiz interactive elements state
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [isQuizLoading, setIsQuizLoading] = useState(false);
  const [quizEvaluation, setQuizEvaluation] = useState<string | null>(null);

  // Progressive reading history tracker
  const [recentProgress, setRecentProgress] = useState<{ id: string; name: string; partsCount: number } | null>(null);
  const [allReadingProgress, setAllReadingProgress] = useState<Array<{ id: string; name: string; partsCount: number; timestamp: number }>>([]);

  // Modern Interactive Services & Widgets States
  const [activeService, setActiveService] = useState<string | null>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);

  // Daily Reflection Feature States
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dailyReflections, setDailyReflections] = useState<any[]>(() => {
    const saved = localStorage.getItem('sidrat_daily_reflections');
    return saved ? JSON.parse(saved) : [];
  });
  const [reflectionInput, setReflectionInput] = useState('');
  const [gratitudeInput, setGratitudeInput] = useState('');
  const [reflectionMood, setReflectionMood] = useState('سكينة');
  const [gdriveToken, setGdriveToken] = useState<string | null>(null);
  const [isBackingUp, setIsBackingUp] = useState<boolean>(false);
  const [isRestoring, setIsRestoring] = useState<boolean>(false);
  const [isSubmittingReflection, setIsSubmittingReflection] = useState(false);
  const [editingReflectionId, setEditingReflectionId] = useState<string | null>(null);

  // Auto-trigger slide/image generation for all sections and scenes of the story on load
  useEffect(() => {
    if (storyParts.length > 0) {
      storyParts.forEach((_, pIdx) => {
        if (!storyPartSlides[pIdx] && !partSlidesLoading[pIdx]) {
          generateSlidesForPart(pIdx);
        }
      });
    }
  }, [storyParts]);

  // Observer to track currently viewed story part on scroll
  useEffect(() => {
    if (!selectedProphet || activeTab !== 'story' || storyParts.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            if (id && id.startsWith('story-part-')) {
              const partIdx = parseInt(id.replace('story-part-', ''), 10);
              if (!isNaN(partIdx)) {
                setActiveReadingPart(partIdx);
              }
            }
          }
        });
      },
      { threshold: 0.25 }
    );

    storyParts.forEach((_, idx) => {
      const el = document.getElementById(`story-part-${idx}`);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [selectedProphet, activeTab, storyParts.length]);

  // Auth & Cloud synchronizer listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      
      if (currentUser) {
        try {
          let querySnapshot;
          try {
            const q = query(
              collection(db, 'reflections'),
              where('userId', '==', currentUser.uid),
              orderBy('createdAt', 'desc')
            );
            querySnapshot = await getDocs(q);
          } catch (indexErr) {
            console.warn("Compound index missing/loading or query failed, attempting un-ordered query:", indexErr);
            const qSimple = query(
              collection(db, 'reflections'),
              where('userId', '==', currentUser.uid)
            );
            querySnapshot = await getDocs(qSimple);
          }
          
          const loaded: any[] = [];
          querySnapshot.forEach((docSnap) => {
            const data = docSnap.data();
            loaded.push({
              id: docSnap.id,
              ...data,
              createdAt: data.createdAt?.seconds ? data.createdAt.seconds * 1000 : Date.now(),
              updatedAt: data.updatedAt?.seconds ? data.updatedAt.seconds * 1000 : Date.now(),
            });
          });
          
          // Sort client-side to guarantee ordering if database index is still generating
          loaded.sort((a, b) => b.createdAt - a.createdAt);
          
          setDailyReflections(loaded);
          localStorage.setItem('sidrat_daily_reflections', JSON.stringify(loaded));
        } catch (err) {
          console.error("Error synchronizing reflections from firestore:", err);
          handleFirestoreError(err, OperationType.LIST, 'reflections');
        }
      }
    });
    return () => unsubscribe();
  }, []);

  
  // Custom Journal / Notes state
  const [diaryNotes, setDiaryNotes] = useState<Array<{ id: string; title: string; content: string; tag: string; timestamp: number }>>(() => {
    const saved = localStorage.getItem('sidrat_private_diary');
    return saved ? JSON.parse(saved) : [
      { id: '1', title: 'تأمل في صبر يونس عليه السلام', content: 'سبحان مغير الأحوال، دعاء يونس في ظلمات الحوت "لا إله إلا أنت سبحانك إني كنت من الظالمين" هو مفتاح الفرج لكل كرب وضيق في الدنيا، وهو دعاء عظيم يبعث السكينة والطمأنينة في القلوب عند اشتداد البلاء.', tag: 'دعاء وتضرع', timestamp: Date.now() - 86400000 },
      { id: '2', title: 'الهجرة النبوية المباركة عبرة للتاريخ', content: 'أعظم درس مستفاد من حادثة الغار والهجرة هو المعية الإلهية لقول النبي عليه أفضل الصلاة والسلام لصاحبه الصديق: "لا تحزن إن الله معنا". السكينة تتنزل في الشدائد عندما يمتلئ القلب يقيناً برب العباد.', tag: 'عبر وسير', timestamp: Date.now() - 172800000 }
    ];
  });

  const [diaryTitle, setDiaryTitle] = useState('');
  const [diaryContent, setDiaryContent] = useState('');
  const [diaryTag, setDiaryTag] = useState('تدبّر آية');

  // Track completed story IDs to calculate actual achievements progress
  const [completedStoryIds, setCompletedStoryIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('sidrat_completed_stories');
    return saved ? JSON.parse(saved) : ['adam', 'yusuf-story']; // Seed some progress for better starting feel
  });

  // Smart Guide Chat Logs State
  const [chatLogs, setChatLogs] = useState<Array<{ sender: 'user' | 'assistant'; text: string; timestamp: number }>>([
    { sender: 'assistant', text: '«السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ». مرحباً بك في مجلس العلم والتدبر الرقمي المطور.\n\nأنا رفيقك الذكي في رحلة استكشاف مدرسة الأنبياء ومعجزاتهم، وقصص العبر الربانية البليغة. كيف يمكنني مساندتك وتنوير فؤادك اليوم بالهدي والسير العطرة؟', timestamp: Date.now() }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Quote Card Creator Config State
  const [cardText, setCardText] = useState('«أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ»');
  const [cardSource, setCardSource] = useState('سورة الرعد - الآية ٢٨');
  const [cardTheme, setCardTheme] = useState<'emerald' | 'parchment' | 'twilight' | 'darkgold' | 'royal_burgundy' | 'midnight_sapphire' | 'pearl_marble' | 'sunset_amber'>('emerald');
  const [cardFont, setCardFont] = useState<'amiri' | 'tajawal' | 'bold'>('amiri');
  const [cardFontSize, setCardFontSize] = useState(24);
  const [cardAlign, setCardAlign] = useState<'center' | 'right' | 'left'>('center');
  const [isGeneratingCard, setIsGeneratingCard] = useState(false);
  const [cardWatermark, setCardWatermark] = useState('سدرة المنتهى 🍃');
  const [cardFrameStyle, setCardFrameStyle] = useState<'classic' | 'modern' | 'gold_ornament' | 'mihrab_arch' | 'andantian_border' | 'geometric_star' | 'oriental_floral' | 'royal_seal' | 'minimal'>('classic');
  const [cardDecorIcon, setCardDecorIcon] = useState<'scroll' | 'compass' | 'star' | 'book' | 'mihrab' | 'crescent' | 'lantern' | 'basmala' | 'kaaba' | 'palm' | 'rosary' | 'none'>('scroll');
  const [cardAspectRatio, setCardAspectRatio] = useState<'square' | 'story' | 'landscape'>('square');
  const [showCardLivePreviewModal, setShowCardLivePreviewModal] = useState(false);

  // Search & Filter States for custom diary
  const [diarySearchQuery, setDiarySearchQuery] = useState('');
  const [diarySelectedTagFilter, setDiarySelectedTagFilter] = useState('الكل');

  // Smart Voice Command Assistant States
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const [voiceCommandFeedback, setVoiceCommandFeedback] = useState('');
  const recognitionRef = useRef<any>(null);
  const [savedCards, setSavedCards] = useState<string[]>(() => {
    const saved = localStorage.getItem('sidrat_saved_cards');
    return saved ? JSON.parse(saved) : [];
  });

  // Video Library Config state
  const [selectedVideo, setSelectedVideo] = useState<{ id: string; title: string; subtitle: string; length: string; text?: string } | null>(null);
  const [isPlayVideo, setIsPlayVideo] = useState(false);
  const [videoTimestamp, setVideoTimestamp] = useState(0);

  // Custom Audio player overlay tracking
  const [playerProgress, setPlayerProgress] = useState(45); // simulated active progress

  // Active playing audio queue state
  const [activeQueueState, setActiveQueueState] = useState<ActiveAudioQueue | null>(null);
  const [isAudioLoading, setIsAudioLoading] = useState<boolean>(false);

  const activeQueueRef = React.useRef<ActiveAudioQueue>({
    id: '',
    title: undefined,
    subtitle: undefined,
    playIndex: 0,
    chunks: [],
    isPlaying: false,
    isPaused: false,
    audioBuffers: {},
    fetchInProgress: {},
    sourceNodes: []
  });

  const [priorityFilter, setPriorityFilter] = useState<'all' | 'ulu' | 'miracles' | 'lessons' | 'read' | 'unread' | 'saved'>('all');
  const [selectedVerse, setSelectedVerse] = useState<QuranVerse | null>(null);
  const [verseReflectionInput, setVerseReflectionInput] = useState('');
  const [reflections, setReflections] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('quran_verse_reflections');
    return saved ? JSON.parse(saved) : {};
  });

  const [isVerseAiLoading, setIsVerseAiLoading] = useState(false);
  const [verseAiResponse, setVerseAiResponse] = useState<string | null>(null);

  const getLangPrompt = () => appLanguage === 'ar' ? '' : `\n\n(IMPORTANT: The response MUST be generated entirely in ${LANGUAGES.find(l => l.code === appLanguage)?.promptTarget}. This is very important. Keep the profound spiritual and literary tone but translate everything to ${LANGUAGES.find(l => l.code === appLanguage)?.promptTarget}.)`;

  const fetchVerseGuidance = async (verse: QuranVerse) => {
    setIsVerseAiLoading(true);
    setVerseAiResponse(null);
    try {
      const response = await generateContentAPI({
        model: "gemini-3.7-flash",
        contents: `أنت مفسّر وأخصائي نفسي وتربوي إسلامي بليغ. يود المستخدم تدبّر الآية الكريمة التالية لمواجهة صعوبات الحياة والشعور بالسكينة:
"${verse.text}" (${verse.surah} - آية ${verse.verseNumber})

تفسير الآية: "${verse.explanation}"
أهداف الآية وتعاليمها: ${verse.goals.join('، ')}

المستخدم كتب في مذكرته الشخصية الخاطرة/التدبر التالي حول الآية:
"${reflections[verse.id] || "أريد فقط تدبّر الآية والتعرف على كيفية تطبيقها في حياتي اليومية"}"

اكتب له رسالة روحية وتوجيهاً عملياً دافئاً وبليغاً للغاية، يلمس قلبه ويبين له كيف تعينه هذه الآية الكريمة على سكينة النفس، وقوة الإرادة والتغلب على مصاعب الحياة. ركز على تطبيقات واقعية معاصرة ومباشرة ونقاط عملية محددة.` + getLangPrompt()
      });
      setVerseAiResponse(response.text || "عذراً، لم نتمكن من جلب التدبر حالياً.");
    } catch (error: any) {
      console.log(error);
      setVerseAiResponse(error?.message || "حدث خطأ أثناء كتابة التدبّر الرباني. يرجى إعادة المحاولة.");
    } finally {
      setIsVerseAiLoading(false);
    }
  };

  const saveReflection = (verseId: string, text: string) => {
    const updated = { ...reflections, [verseId]: text };
    setReflections(updated);
    localStorage.setItem('quran_verse_reflections', JSON.stringify(updated));
    haptic('medium');
  };
  const [sortBy, setSortBy] = useState<'chronological' | 'alphabetical' | 'miraclesCount'>('chronological');
  const readingTheme: string = 'default';
  const setReadingTheme = (_val: any) => {};

  const [storyLevel, setStoryLevel] = useState<'children' | 'teen' | 'adult'>(() => {
    return (localStorage.getItem('reader_story_level') as any) || 'adult';
  });

  const [narrativePace, setNarrativePace] = useState<'detailed' | 'summary'>(() => {
    return (localStorage.getItem('reader_narrative_pace') as any) || 'detailed';
  });

  useEffect(() => {
    localStorage.setItem('reader_story_level', storyLevel);
  }, [storyLevel]);

  useEffect(() => {
    localStorage.setItem('reader_narrative_pace', narrativePace);
  }, [narrativePace]);

  const fetchLessonsAdvice = async (customQuestion?: string) => {
    if (!selectedProphet) return;
    setIsLessonsAdviceLoading(true);
    setLessonsAdvice(null);
    const question = customQuestion || lessonsQuery;
    const arabicName = originalSelectedProphet?.name || selectedProphet.name;
    const arabicLessons = (originalSelectedProphet || selectedProphet).lessons;
    try {
      const response = await generateContentAPI({
        model: "gemini-3.7-flash",
        contents: `أنت مرشد روحي وحكيم إسلامي بليغ. يود المستخدم معرفة كيف يمكنه تطبيق تعاليم وعبر وقيم سيدنا ${arabicName} (مثل: ${arabicLessons.join('، ')}) لمواجهة التحدي أو الموقف التالي في حياته اليومية:
"${question}"

اكتب له توجيهاً روحياً ونصيحة عملية دافئة بليغة ومؤثرة للغاية، تربط بين القصة التاريخية للرسول وبين هذا الموقف بأسلوب يبعث الطمأنينة والأمل والدافع الأخلاقي، واقسم النصيحة إلى نقاط عملية واضحة (Actionable advice) مستعيناً بهدي القرآن الكريم والآيات الدالة.` + getLangPrompt()
      });
      setLessonsAdvice(response.text || "عذراً، لم نتمكن من جلب هذه الخاطرة حالياً.");
    } catch (error: any) {
      console.log("Error fetching lessons guidance:", error);
      setLessonsAdvice(error?.message || "حدث خطأ أثناء الاتصال بالمرشد الروحي. يرجى إعادة المحاولة.");
    } finally {
      setIsLessonsAdviceLoading(false);
    }
  };

  const [selectedStoryline, setSelectedStoryline] = useState<Storyline | null>(null);

  const nextProphetInStoryline = useMemo(() => {
    if (!selectedStoryline || !selectedProphet) return null;
    const currentIndex = selectedStoryline.prophetIds.indexOf(selectedProphet.id);
    if (currentIndex === -1 || currentIndex === selectedStoryline.prophetIds.length - 1) return null;
    const nextId = selectedStoryline.prophetIds[currentIndex + 1];
    return PROPHETS.find(p => p.id === nextId) || null;
  }, [selectedStoryline, selectedProphet]);
  
  // Readability settings
  const [focusMode, setFocusMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('selected_focus_mode');
    return saved === 'true';
  });

  useEffect(() => {
    localStorage.setItem('selected_focus_mode', focusMode ? 'true' : 'false');
  }, [focusMode]);

  const [fontSize, setFontSize] = useState(() => {
    const saved = localStorage.getItem('reader_font_size');
    return saved ? parseInt(saved) : 24; // Default 24px for Amiri
  });
  const [lineHeight, setLineHeight] = useState(() => {
    const saved = localStorage.getItem('reader_line_height');
    return saved ? parseFloat(saved) : 1.8;
  });
  const [fontFamily, setFontFamily] = useState(() => {
    const saved = localStorage.getItem('reader_font_family');
    return saved || 'sans-serif';
  });

  const getFontFamilyStyle = (font: string) => {
    if (font === 'serif') return 'Amiri, serif';
    if (font === 'tajawal') return 'Tajawal, sans-serif';
    if (font === 'scheherazade') return '"Scheherazade New", serif';
    return 'inherit';
  };
  const [factCheckResults, setFactCheckResults] = useState<Record<string, { result: string, isLoading: boolean }>>({});
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(() => {
    const saved = localStorage.getItem('playback_speed');
    return saved ? parseFloat(saved) : 1.25;
  });
  const [selectedVoice, setSelectedVoice] = useState<string>(() => localStorage.getItem('selected_thematic_voice') || 'Charon');
  const [selectedDialect, setSelectedDialect] = useState<string>(() => localStorage.getItem('selected_thematic_dialect') || 'fusha');
  const [selectedPitch, setSelectedPitch] = useState<string>(() => localStorage.getItem('selected_thematic_pitch') || 'low');
  const [quranMelodyLevel, setQuranMelodyLevel] = useState<string>(() => localStorage.getItem('quran_melody_level') || 'high');
  const [showAudioSettingsModal, setShowAudioSettingsModal] = useState<boolean>(false);
  const [showStudioModal, setShowStudioModal] = useState<boolean>(false);
  const [soundProximity, setSoundProximity] = useState<string>('medium');
  const [selectedAcousticSpace, setSelectedAcousticSpace] = useState<string>('mosque');

  const [dictionaryWord, setDictionaryWord] = useState<string | null>(null);
  const [dictionaryData, setDictionaryData] = useState<{ word: string, linguistic: string, rhetorical: string } | null>(null);
  const [isDictionaryLoading, setIsDictionaryLoading] = useState(false);
  const [dictionaryError, setDictionaryError] = useState<string | null>(null);

  const handleWordInteraction = async (word: string) => {
    const cleanWord = word.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'«»]/g, "").trim();
    if (!cleanWord || cleanWord.length <= 1) return;

    haptic('medium');
    setDictionaryWord(cleanWord);
    setIsDictionaryLoading(true);
    setDictionaryError(null);
    setDictionaryData(null);

    const STATIC_DICT: Record<string, Record<string, { linguistic: string, rhetorical: string }>> = {
      "سدرة": {
        ar: { linguistic: "شجرة نبق عظيمة تقع في أقصى الجنة سميت بذلك لبلوغ علم الخلائق منتهاها عندها.", rhetorical: "ترمز إلى منتهى المعارف والهدى والحدود الملكوتية التي تلاقت عندها الأنوار الربانية في الإسراء والمعراج." },
        en: { linguistic: "A majestic Lote tree located at the utmost boundary of the heavens beyond which none can pass.", rhetorical: "It symbolizes the ultimate horizon of celestial knowledge, spiritual purity, and divine proximity." }
      },
      "اليم": {
        ar: { linguistic: "البحر العظيم الواسع لجي المياه وهو الذي أُلقي فيه موسى رضيعاً وعبره تالياً.", rhetorical: "تحول الماء المغرق الماحق إلى معبر نجاة آمن لأولياء الله وهلاك منتقم لمستكبري الأرض بإذن بارئهم." },
        en: { linguistic: "The deep sea or vast flowing body of water, into which baby Moses was cast.", rhetorical: "It transforms from a drowning, terrifying abyss into an avenue of absolute divine safety for believers." }
      },
      "طوفان": {
        ar: { linguistic: "البشائر المائية الطاغية والغارقة لجميع الجهات والأسطح بقوة دفع سماوية وأرضية مهيبة.", rhetorical: "يمثل أبلغ آيات التطهير الكوني للأرض من الفساد المستحكم، وإرساء لبنات سفينة التوحيد لتبدأ سلالة مؤمنة جديدة." },
        en: { linguistic: "A massive, sweeping deluge of water that submerged all plains and mounts during Noah's era.", rhetorical: "It represents cosmic purification of the earth from corruption, launching the Ark of faith." }
      },
      "تأصيل": {
        ar: { linguistic: "ربط المرويات والقصص والآيات بمصادرها الشرعية الثابتة من سند ومتن صحيح.", rhetorical: "يمنح السرد حصانة ويقينية ويبعده عن شوائب الإسرائيليات ليكون خالصاً نقياً ومطمئناً." },
        en: { linguistic: "Verifying and anchoring narratives to their authentic Islamic sources and chains.", rhetorical: "It shields spiritual education from historical interpolations, ensuring pure divine wisdom." }
      }
    };

    const lowercaseWord = cleanWord.toLowerCase();
    let foundEntry = null;

    for (const key of Object.keys(STATIC_DICT)) {
      if (lowercaseWord.includes(key) || key.includes(lowercaseWord)) {
        foundEntry = STATIC_DICT[key];
        break;
      }
    }

    if (foundEntry) {
      const langEntry = foundEntry[appLanguage] || foundEntry['ar'] || foundEntry['en'];
      setDictionaryData({
        word: cleanWord,
        linguistic: langEntry.linguistic,
        rhetorical: langEntry.rhetorical
      });
      setIsDictionaryLoading(false);
      return;
    }

    try {
      const systemInstruction = `You are an elite Islamic scholar and linguistic lexicographer specializing in eloquence, Quranic vocabulary, and classical prophetic histories.
Explain the word "${cleanWord}" in the context of the Holy Quran & biographies of the Prophets.
Generate the response entirely in the requested language: ${appLanguage || 'ar'}.
Provide the response as raw, valid JSON only, using this exact schema:
{
  "word": "${cleanWord}",
  "linguistic": "Linguistic definition, context, and root, written in an elegant, clear, literary way in ${appLanguage}",
  "rhetorical": "The rhetorical significance, divine wisdom, and spiritual lessons of this word in scriptures and prophetic history in ${appLanguage}"
}
Do not output any markdown formatting block, just return the raw JSON string.`;

      const res = await generateContentAPI({
        model: "gemini-3.7-flash",
        contents: [{ parts: [{ text: `الكلمة هي: "${cleanWord}"` }] }],
        config: {
          systemInstruction,
          responseMimeType: "application/json"
        }
      });

      const rawText = res.text;
      if (!rawText) {
        throw new Error("No text");
      }

      const parsed = JSON.parse(rawText.trim());
      setDictionaryData({
        word: cleanWord,
        linguistic: parsed.linguistic || "تعريف لغوي بليغ.",
        rhetorical: parsed.rhetorical || "بيان بلاغي يلامس روح الكلمة وسياقها."
      });
    } catch (err) {
      console.error("[Dictionary Error]", err);
      setDictionaryData({
        word: cleanWord,
        linguistic: appLanguage === 'ar' ? "التعريف متوفر حالياً بالتدبر الذاتي للفظ الإيماني." : "Definition available via spiritual self-reflection.",
        rhetorical: appLanguage === 'ar' ? "تحمل الكلمة عمقاً بلاغياً في سياق العبودية والقصص القرآني." : "The word holds profound theological weight inside this holy story."
      });
    } finally {
      setIsDictionaryLoading(false);
    }
  };

  const WordWrapper = ({ word, children }: { word: string, children: React.ReactNode }) => {
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const touchStartRef = useRef<boolean>(false);

    const handlePressStart = (e: React.MouseEvent | React.TouchEvent) => {
      if (e.type === 'touchstart') {
        touchStartRef.current = true;
      } else if (e.type === 'mousedown' && touchStartRef.current) {
        return;
      }

      timerRef.current = setTimeout(() => {
        handleWordInteraction(word);
        timerRef.current = null;
      }, 550);
    };

    const handlePressEnd = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    return (
      <span
        onMouseDown={handlePressStart}
        onMouseUp={handlePressEnd}
        onMouseLeave={handlePressEnd}
        onTouchStart={handlePressStart}
        onTouchEnd={handlePressEnd}
        onTouchMove={handlePressEnd}
        className="cursor-pointer font-medium hover:text-emerald-650 dark:hover:text-emerald-400 border-b border-dotted border-stone-300 dark:border-stone-700 hover:border-emerald-500/65 select-text transition px-[1.5px] rounded-sm active:bg-emerald-50 dark:active:bg-stone-800"
        title="اضغط مطولاً للتفسير البلاغي"
      >
        {children}
      </span>
    );
  };

  const InteractiveText = ({ text }: { text: string }) => {
    if (!text) return null;
    const parts = text.split(/(\s+)/);

    return (
      <>
        {parts.map((part, index) => {
          const isWord = /[^\s\d\p{P}]+/u.test(part);
          if (!isWord) {
            return <span key={`text-part-${index}`}>{part}</span>;
          }

          const cleanWord = part.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'«»]/g, "");

          return (
            <WordWrapper key={`word-wrapper-${index}`} word={cleanWord}>
              {part}
            </WordWrapper>
          );
        })}
      </>
    );
  };
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [isLocalSpeechFallback, setIsLocalSpeechFallback] = useState<boolean>(false);
  const [randomVerse, setRandomVerse] = useState<any>(() => {
    try {
      if (QURAN_VERSES && QURAN_VERSES.length > 0) {
        const idx = Math.floor(Math.random() * QURAN_VERSES.length);
        return QURAN_VERSES[idx] || QURAN_VERSES[0];
      }
    } catch (e) {
      console.error(e);
    }
    return {
      id: "ash-sharh-5",
      surah: "الشرح",
      verseNumber: 5,
      text: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا (5) إِنَّ مَعَ الْعُسْرِ يُسْرًا (6)"
    };
  });

  const formattedVerseText = useMemo(() => {
    if (!randomVerse || !randomVerse.text) return '';
    let cleaned = randomVerse.text
      .replace(/\s*[\(\[（]?\d+[\)\]）]?\s*/g, ' * ')
      .replace(/\s*\*\s*\*/g, ' * ')
      .trim();
    if (cleaned.endsWith('*')) cleaned = cleaned.slice(0, -1).trim();
    if (cleaned.startsWith('*')) cleaned = cleaned.slice(1).trim();
    return cleaned;
  }, [randomVerse]);
  const audioContextRef = React.useRef<AudioContext | null>(null);
  const audioSourceRef = React.useRef<AudioBufferSourceNode | null>(null);

  // Audio active player simulation trigger inside TTS chunk callbacks
  useEffect(() => {
    let interval: any;
    if (playingId) {
      interval = setInterval(() => {
        setPlayerProgress(prev => {
          if (prev >= 100) return 0;
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [playingId]);

  useEffect(() => {
    localStorage.setItem('playback_speed', playbackSpeed.toString());
    // Instantly update active audio sources with new playback speed
    const queue = activeQueueRef.current;
    if (queue && queue.isPlaying && queue.sourceNodes) {
      queue.sourceNodes.forEach(node => {
        try {
          node.playbackRate.value = playbackSpeed;
        } catch (e) {
          console.warn("Could not dynamically update playback speed on audio node:", e);
        }
      });
    }
  }, [playbackSpeed]);

  useEffect(() => {
    localStorage.setItem('selected_thematic_voice', selectedVoice);
  }, [selectedVoice]);

  useEffect(() => {
    localStorage.setItem('selected_thematic_dialect', selectedDialect);
  }, [selectedDialect]);

  useEffect(() => {
    localStorage.setItem('selected_thematic_pitch', selectedPitch);
  }, [selectedPitch]);

  useEffect(() => {
    localStorage.setItem('quran_melody_level', quranMelodyLevel);
  }, [quranMelodyLevel]);

  useEffect(() => {
    localStorage.setItem('selected_sound_proximity', soundProximity);
  }, [soundProximity]);

  useEffect(() => {
    localStorage.setItem('selected_acoustic_space', selectedAcousticSpace);
  }, [selectedAcousticSpace]);

  type ThemeMode = 'light' | 'dark' | 'auto';
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('themeMode');
    return (saved as ThemeMode) || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('themeMode', 'dark');
    const applyTheme = () => {
      document.documentElement.classList.add('dark');
    };

    applyTheme();
  }, []);

  const stopAudio = () => {
    // Stop standard single sound playing
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch (e) {}
      audioSourceRef.current = null;
    }
    
    // Stop Web Speech
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    
    setIsLocalSpeechFallback(false);
    setIsAudioLoading(false);
    
    // Stop queue playing
    const queue = activeQueueRef.current;
    queue.isPlaying = false;
    queue.isPaused = false;
    queue.sourceNodes.forEach(node => {
      try {
        node.stop();
      } catch (e) {}
    });
    queue.sourceNodes = [];
    queue.audioBuffers = {};
    queue.fetchInProgress = {};
    queue.chunks = [];
    queue.id = '';
    queue.title = undefined;
    queue.subtitle = undefined;
    
    setActiveQueueState(null);
    setPlayingId(null);
  };

  const handlePlayPauseAudio = async () => {
    haptic('medium');
    const queue = activeQueueRef.current;
    if (!queue.id || queue.chunks.length === 0) return;

    if (queue.isPlaying && !queue.isPaused) {
      // Pause
      queue.isPaused = true;
      queue.sourceNodes.forEach(node => {
        try { node.stop(); } catch (e) {}
      });
      queue.sourceNodes = [];
      setActiveQueueState({ ...queue });
    } else {
      // Resume
      queue.isPlaying = true;
      queue.isPaused = false;
      setActiveQueueState({ ...queue });
      setPlayingId(queue.id);
      fetchAndPlayQueueItem(queue.playIndex, queue.id);
    }
  };

  const handleNextAudioChunk = () => {
    haptic('light');
    const queue = activeQueueRef.current;
    if (!queue.id || queue.chunks.length === 0) return;
    if (queue.playIndex < queue.chunks.length - 1) {
      queue.sourceNodes.forEach(node => {
        try { node.stop(); } catch (e) {}
      });
      queue.sourceNodes = [];
      queue.playIndex += 1;
      queue.isPlaying = true;
      queue.isPaused = false;
      setActiveQueueState({ ...queue });
      fetchAndPlayQueueItem(queue.playIndex, queue.id);
    }
  };

  const handlePrevAudioChunk = () => {
    haptic('light');
    const queue = activeQueueRef.current;
    if (!queue.id || queue.chunks.length === 0) return;
    if (queue.playIndex > 0) {
      queue.sourceNodes.forEach(node => {
        try { node.stop(); } catch (e) {}
      });
      queue.sourceNodes = [];
      queue.playIndex -= 1;
      queue.isPlaying = true;
      queue.isPaused = false;
      setActiveQueueState({ ...queue });
      fetchAndPlayQueueItem(queue.playIndex, queue.id);
    }
  };

  const handleJumpToAudioChunk = (targetIndex: number) => {
    haptic('light');
    const queue = activeQueueRef.current;
    if (!queue.id || targetIndex < 0 || targetIndex >= queue.chunks.length) return;
    queue.sourceNodes.forEach(node => {
      try { node.stop(); } catch (e) {}
    });
    queue.sourceNodes = [];
    queue.playIndex = targetIndex;
    queue.isPlaying = true;
    queue.isPaused = false;
    setActiveQueueState({ ...queue });
    fetchAndPlayQueueItem(targetIndex, queue.id);
  };

  const handleSpeedChangeLive = (speed: number) => {
    setPlaybackSpeed(speed);
    localStorage.setItem('audio_playback_speed', String(speed));
    const queue = activeQueueRef.current;
    queue.sourceNodes.forEach(node => {
      try {
        node.playbackRate.value = speed;
      } catch (e) {}
    });
  };

  const handleSpaceChangeLive = (space: string) => {
    setSelectedAcousticSpace(space);
    localStorage.setItem('audio_acoustic_space', space);
  };

  const handleVoiceCommand = (rawText: string) => {
    const text = rawText.trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"");
    console.log("Recognized Voice Command:", text);
    haptic('medium');

    const lowerText = text.toLowerCase();

    // 1. Navigation Commands: Next or Previous
    if (lowerText.includes('التالي') || lowerText.includes('التاليه') || lowerText.includes('اللي بعده') || lowerText.includes('بعده')) {
      setVoiceCommandFeedback('تم الانتقال إلى الجزء أو النبي التالي');
      if (originalSelectedProphet) {
        const prodIndex = PROPHETS.findIndex(p => p.id === originalSelectedProphet.id);
        if (prodIndex !== -1 && prodIndex < PROPHETS.length - 1) {
          setSelectedProphet(PROPHETS[prodIndex + 1]);
        } else {
          const storyIndex = QURAN_STORIES.findIndex(p => p.id === originalSelectedProphet.id);
          if (storyIndex !== -1 && storyIndex < QURAN_STORIES.length - 1) {
            setSelectedProphet(QURAN_STORIES[storyIndex + 1]);
          }
        }
      } else {
        setCarouselIndex(prev => (prev + 1) % 3);
      }
      return;
    }

    if (lowerText.includes('السابق') || lowerText.includes('الماضي') || lowerText.includes('اللي قبله') || lowerText.includes('قبله')) {
      setVoiceCommandFeedback('تم الانتقال إلى الجزء أو النبي السابق');
      if (originalSelectedProphet) {
        const prodIndex = PROPHETS.findIndex(p => p.id === originalSelectedProphet.id);
        if (prodIndex !== -1 && prodIndex > 0) {
          setSelectedProphet(PROPHETS[prodIndex - 1]);
        } else {
          const storyIndex = QURAN_STORIES.findIndex(p => p.id === originalSelectedProphet.id);
          if (storyIndex !== -1 && storyIndex > 0) {
            setSelectedProphet(QURAN_STORIES[storyIndex - 1]);
          }
        }
      } else {
        setCarouselIndex(prev => (prev === 0 ? 2 : prev - 1));
      }
      return;
    }

    // 2. Play or Stop Narration Commands
    if (lowerText.includes('تشغيل') || lowerText.includes('اقرأ') || lowerText.includes('القراءة') || lowerText.includes('قلاءه') || lowerText.includes('اسمع') || lowerText.includes('شغل')) {
      if (originalSelectedProphet) {
        setVoiceCommandFeedback('تم تشغيل القراءة الصوتية للقصة');
        const fullText = storyParts.map(p => p.content).join('\n\n') || originalSelectedProphet.description;
        readAloud(fullText, 'full-story');
      } else {
        setVoiceCommandFeedback('يرجى اختيار قصة نبي أو قصة أولاً لتشغيل القاص الصوتي.');
      }
      return;
    }

    if (lowerText.includes('إيقاف') || lowerText.includes('ايقاف') || lowerText.includes('اسكت') || lowerText.includes('أوقف') || lowerText.includes('اوقف') || lowerText.includes('صمت')) {
      stopAudio();
      setVoiceCommandFeedback('تم إيقاف القراءة الصوتية بسلام');
      return;
    }

    // 3. Tab & portal change commands
    if (lowerText.includes('الرئيسية') || lowerText.includes('الرئيسيه') || lowerText.includes('اغلق') || lowerText.includes('إغلاق') || lowerText.includes('العودة') || lowerText.includes('رجوع') || lowerText.includes('خروج')) {
      setSelectedProphet(null);
      setActiveService(null);
      setVoiceCommandFeedback('تمت العودة إلى الباقة الرئيسية للقرآن والسيرة');
      return;
    }

    if (lowerText.includes('الآيات') || lowerText.includes('ايات') || lowerText.includes('الايات')) {
      setMainTab('verses');
      setSelectedProphet(null);
      setActiveService(null);
      setVoiceCommandFeedback('تم فتح تبويب الآيات والتعاليم');
      return;
    }

    if (lowerText.includes('المخطط') || lowerText.includes('الزمني') || lowerText.includes('التاريخي')) {
      setMainTab('timeline');
      setSelectedProphet(null);
      setActiveService(null);
      setVoiceCommandFeedback('تم فتح المخطط الزمني للبعثات والأنبياء');
      return;
    }

    // 4. Match Prophet name or Story
    let matchedProphet = PROPHETS.find(p => lowerText.includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(lowerText));
    if (!matchedProphet) {
      const cleanWord = lowerText.replace('سيدنا', '').replace('النبي', '').replace('قصة', '').trim();
      if (cleanWord.length >= 3) {
        matchedProphet = PROPHETS.find(p => p.name.toLowerCase().includes(cleanWord) || cleanWord.includes(p.name.toLowerCase()));
      }
    }

    let matchedStory = QURAN_STORIES.find(s => lowerText.includes(s.title.toLowerCase()) || s.title.toLowerCase().includes(lowerText));
    if (!matchedStory && !matchedProphet) {
      const cleanWord = lowerText.replace('قصة', '').replace('سورة', '').trim();
      if (cleanWord.length >= 3) {
        matchedStory = QURAN_STORIES.find(s => s.title.toLowerCase().includes(cleanWord) || cleanWord.includes(s.title.toLowerCase()));
      }
    }

    if (matchedProphet) {
      setSelectedProphet(matchedProphet);
      setActiveService(null);
      setVoiceCommandFeedback(`تم فتح تفاصيل قصة سيدنا ${matchedProphet.name} عليه السلام`);
    } else if (matchedStory) {
      setSelectedProphet(matchedStory);
      setActiveService(null);
      setVoiceCommandFeedback(`تم فتح قصة ${matchedStory.title}`);
    } else {
      setSearchQuery(rawText);
      setVoiceCommandFeedback(`جاري البحث عن: "${rawText}"`);
    }
  };

  const toggleVoiceAssistant = () => {
    haptic('medium');
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError('ميزة التعرف على الصوت غير مدعومة في متصفحك الحالي. يرجى تصفح التطبيق عبر جوجل كروم أو سفاري.');
      return;
    }

    try {
      if (isListeningVoice) {
        if (recognitionRef.current) {
          recognitionRef.current.stop();
        }
        setIsListeningVoice(false);
      } else {
        setVoiceError('');
        setVoiceTranscript('');
        setVoiceCommandFeedback('جاري تهيئة الميكروفون المساعد للتحكم بالصوت...');

        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = false;
        rec.lang = 'ar-SA';

        rec.onstart = () => {
          setIsListeningVoice(true);
          setVoiceCommandFeedback('جاري الاستماع الآن للتحكم الصوتي... قل نبيًا أو أمرًا إيمانيًا.');
        };

        rec.onresult = (event: any) => {
          const resultsLen = event.results.length;
          const speechToText = event.results[resultsLen - 1][0].transcript;
          setVoiceTranscript(speechToText);
          handleVoiceCommand(speechToText);
        };

        rec.onerror = (event: any) => {
          console.error('[Voice Assistant Error]', event);
          if (event.error === 'not-allowed') {
            setVoiceError('الوصول للميكروفون مرفوض. يرجى تفعيل صلاحية الميكروفون للتحكم بالأوامر الصوتية.');
          } else if (event.error === 'no-speech') {
            setVoiceCommandFeedback('لم يتم التقاط صوت واضح، تفضل بالحديث ببطء.');
          } else {
            setVoiceError(`حدث عارض أثناء الاستماع: ${event.error}`);
          }
          setIsListeningVoice(false);
        };

        rec.onend = () => {
          setIsListeningVoice(false);
        };

        recognitionRef.current = rec;
        rec.start();
      }
    } catch (err: any) {
      console.error(err);
      setVoiceError('فشل تشغيل ميكروفون الأوامر الصوتية: ' + (err.message || 'خطأ عارض'));
      setIsListeningVoice(false);
    }
  };

  const cleanTextForGeminiTTS = (text: string): string => {
    if (!text) return "";
    return text
      .replace(/#{1,6}\s*/g, '')
      .replace(/\*{1,3}([^*]+)\*{1,3}/g, '$1')
      .replace(/_{1,3}([^_]+)_{1,3}/g, '$1')
      .replace(/`{1,3}([^`]+)`{1,3}/g, '$1')
      .replace(/^\s*[-•*]\s+/gm, '')
      .replace(/---+/g, '، ')
      .replace(/[«"“]([^»"”]+)[»"”]/g, '﴿ $1 ﴾')
      .replace(/\[\d+\]|\(\d+\)/g, '')
      .replace(/\n{2,}/g, '... ')
      .replace(/\n/g, '، ')
      .trim();
  };

  const fetchAudioBufferForText = async (chunkTextRaw: string, id: string = ''): Promise<AudioBuffer> => {
    const chunkText = cleanTextForGeminiTTS(chunkTextRaw);
    const detectContext = (): 'quran' | 'story' | 'guide' | 'meditative-recitation' | 'general' => {
      const lid = id.toLowerCase();
      if (lid.includes('meditative-recitation')) {
        return 'meditative-recitation';
      }
      if (lid.includes('verse') || lid.includes('ayat') || chunkText.includes('﴿') || chunkText.includes('﴾') || chunkText.includes('سورة') || chunkText.includes('آية')) {
        return 'quran';
      }
      if (lid.includes('chat') || lid.includes('prophetvoice') || lid.includes('smartchat')) {
        return 'guide';
      }
      if (lid.includes('story') || lid.includes('prophet') || lid.includes('miracle') || lid.includes('takeaway') || lid.includes('lesson') || lid.includes('video')) {
        return 'story';
      }
      return 'general';
    };
    
    const contextType = detectContext();
    const cacheKey = `v6_sidrat_historical_${selectedVoice}_${selectedDialect}_${selectedPitch}_${quranMelodyLevel}_${contextType}_${chunkText}`;
    
    if (globalAudioCache[cacheKey]) {
      return globalAudioCache[cacheKey];
    }

    // 1. Try to load from IndexedDB
    let base64Audio = await getCachedAudio(cacheKey);

    if (!base64Audio) {
      console.log(`[Audio Generation] Generating Sidrat Al-Muntaha Gemini 3.1 Historical TTS audio (${contextType}) for: "${chunkText.substring(0, 30)}..."`);
      
      let dialectInstruction = "باللغة العربية الفصحى التراثية الرصينة البليغة، ببيان ناصع وفصاحة مخارج حروف تامة بالغة الدقة والجمال والبيان العالي.";
      if (selectedDialect === 'gulf') {
        dialectInstruction = "بلهجة خليجية عربية وقورة للغاية ذات هيبة وأصالة بدوية مهيبة، تبرز جزالة الكلمات وتفاصيل السرد السلس الواضح بمخارج حروف دقيقة ومطمئنة.";
      } else if (selectedDialect === 'egyptian') {
        dialectInstruction = "بلهجة مصرية وقورة، بليغة، أصيلة وهادئة، تناسب مجالس الحكماء ورواة التاريخ برنين جذاب ومخارج مسترسلة ومفهومة خالية من التكلف تماماً.";
      } else if (selectedDialect === 'levantine') {
        dialectInstruction = "بلهجة شامية دافئة، عذبة اللحن ورصينة الإلقاء، تجسد جلال السير والقصص التاريخية بانسساب ورقة بالغة ومخارج واضحة ومحببة للأسماع.";
      }

      let pitchInstruction = "بطبقة صوت جهورة ناضجة وعميقة (Deep Classical Bass) تجمع بين هيبة السرد وعظمة التاريخ بلسان عربي مبين يلامس القلوب بوقار جليل.";
      if (selectedPitch === 'low') {
        pitchInstruction = "بطبقة صوت عميقة وفخمة جداً (Deep Masculine Bass) ذات بحّة وقورة تجمع بين الهيبة والسكينة وتمنح الكلمات وزناً تاريخياً عظيماً.";
      } else if (selectedPitch === 'high') {
        pitchInstruction = "بطبقة صوت رنانة، مشرقة، واضحة البيان وعالية الوضوح والنقاء، تناسب سرد المعجزات بجاذبية وحيوية وسلاسة تامة.";
      }

      let quranMelodyInstruction = "بلحن ترتيلي شجي ومحبر يفيض بالسكينة والخشوع التام، مع إعطاء كل حرف حقه ومستحقه من التجويد والمدود الشجية والمقامات القرآنية.";
      if (quranMelodyLevel === 'medium') {
        quranMelodyInstruction = "بترتيل خاشع ومتزن، مع إخراج الحروف من مخارجها الأصيلة وتطبيق أحكام التجويد والسكينة.";
      } else if (quranMelodyLevel === 'standard') {
        quranMelodyInstruction = "بقراءة مرتلة هادئة وبسيطة مفعمة بالاطمئنان والوضوح.";
      }

      const apiVoiceName = selectedVoice === 'Charon-Enhanced' ? 'Charon' : (selectedVoice || 'Charon');

      let systemPrompt = "";
      if (contextType === 'meditative-recitation') {
        systemPrompt = `أنت القارئ والراوي الخاشع المرتل لآيات الذكر الحكيم في منصة (سدرة المنتهى). المطلوب الآن "تلاوة خاشعة وتأملية" (Meditative Recitation).
اقرأ النص بترتيل شجي جداً وبطيء نسبياً، يبعث على التأمل العميق والسكينة التامة. استخدم مقامات قرآنية مؤثرة وتجويداً دقيقاً مع مدود مشبعة، بلسان عربي مبين وصوت جليل.
لا تذكر أي تعليمات صوتية أو إخراجية، وابدأ التلاوة فوراً بخشوع وتأمل.`;
      } else if (contextType === 'quran' || chunkText.includes('﴿')) {
        systemPrompt = `أنت القارئ والراوي الخاشع المرتل لآيات الذكر الحكيم في منصة (سدرة المنتهى)، ترتل القرآن الكريم بلسان عربي مبين، وصوت شجي جليل يبعث السكينة والخشوع التام في الأفئدة.
اقرأ النص المقروء بالكامل ${dialectInstruction} و ${pitchInstruction}
رتل النص ${quranMelodyInstruction}
راعِ مراعاة كاملة أحكام التجويد والمدود والترتيل وإخراج الحروف من مخارجها الأصيلة بدقة متناهية. لا تذكر أي تعليمات صوتية أو إخراجية، وإنما طبق هذا الأداء الموصوف على النص مباشرة.`;
      } else if (contextType === 'guide') {
        systemPrompt = `أنت المرشد والحكيم المخلص لمنصة (سدرة المنتهى)، ناطق بصوت وقور، هادئ، حنون ومطمئن، يفيض بالحكمة والرحمة والسكينة النبوية الشريفة وعطر السير العظيمة.
اقرأ النص بالكامل ${dialectInstruction} و ${pitchInstruction}
ألقِ النص بنبرة الأب المعلم الناصح برفق وتؤدة وبلاغة فصيحة تلامس الوجدان وتورث الطمأنينة الكاملة. وعند ذكر أي آيات قرآنية، اقرأها بترتيل خشوع شجي ووقار جليل. لا تذكر أي تعليمات إخراجية أو صوتية، وتكلم بالوقار والسكينة مباشرة.`;
      } else {
        // 'story', 'timeline', 'general'
        systemPrompt = `أنت الراوي التاريخي البليغ الرسمي لمنصة (سدرة المنتهى) - بصوت ونبرة تحكي عبق الماضي والتاريخ الأصيل وسراديب القرون الأولى. تمتلك حنجرة جهورة فخمة، ذات هيبة ورصانة وثائقية أسطورية، تسرد السير النبوية الشريفة والقصص التاريخية العظيمة كراوٍ وثائقي درامي جليل ومهيب.
اقرأ النص المُرسل إليك باللغة العربية الفصحى التراثية الناصعة بالكامل ${dialectInstruction} و ${pitchInstruction}
ابدأ السرد بنطق بليغ مرتّل ومتزن، ومخارج حروف ناصعة ومضبوطة بالشكل والبيان دون أدنى تكلف أو استعجال. أضف على صوتك عمق العصور التاريخية الغابرة وجلال العبر والوصايا الإلهية. وعند المرور بآية قرآنية كـ ﴿...﴾ أو "قال تعالى"، تحول بسلاسة وسكينة إلى لحن ترتيلي خاشع ومحبر (${quranMelodyInstruction}) يعكس جلال الآية الشريفة. لا تذكر أي تعليمات صوتية أو إخراجية على الإطلاق وإنما طبّق كافة نبرات الوقار والجهير والتجسيد التاريخي الموصوفة مباشرة في نطقك للنص.`;
      }

      const response = await generateContentAPI({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: chunkText }] }],
        config: {
          responseModalities: ['AUDIO'],
          systemInstruction: systemPrompt,
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: apiVoiceName },
            },
          },
        },
      });

      base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) throw new Error("No audio returned from API");

      // 2. Persist to IndexedDB
      await setCachedAudio(cacheKey, base64Audio);
    } else {
      console.log(`[Audio Cache Hit] Loaded TTS audio from local IndexedDB for: "${chunkText.substring(0, 30)}..."`);
    }

    const binaryString = atob(base64Audio);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    
    let decodedBuffer: AudioBuffer;
    try {
      decodedBuffer = await audioContextRef.current.decodeAudioData(bytes.buffer.slice(0));
    } catch (decodeError) {
      const byteLen = bytes.buffer.byteLength;
      const safeBuffer = byteLen % 2 === 0 ? bytes.buffer : bytes.buffer.slice(0, byteLen - 1);
      const pcmData = new Int16Array(safeBuffer);
      const floatData = new Float32Array(pcmData.length);
      for (let i = 0; i < pcmData.length; i++) {
        floatData[i] = pcmData[i] / 32768.0;
      }
      const audioBuffer = audioContextRef.current.createBuffer(1, floatData.length, 24000);
      audioBuffer.getChannelData(0).set(floatData);
      decodedBuffer = audioBuffer;
    }

    globalAudioCache[cacheKey] = decodedBuffer;
    return decodedBuffer;
  };

  const routeAudioWithEffects = (sourceNode: AudioBufferSourceNode, ctx: AudioContext, proximity: string) => {
    const masterGain = ctx.createGain();
    masterGain.gain.value = 1.0;

    // Determine target space - default to selectedAcousticSpace
    const activeSpace = selectedAcousticSpace || 'mosque';

    if (activeSpace === 'studio') {
      // 1. Crystal-clear near voice Studio
      const proximityWarmth = ctx.createBiquadFilter();
      proximityWarmth.type = "peaking";
      proximityWarmth.frequency.value = 120;
      proximityWarmth.Q.value = 1.0;
      proximityWarmth.gain.value = 3.0;

      const hdClarity = ctx.createBiquadFilter();
      hdClarity.type = "peaking";
      hdClarity.frequency.value = 4500;
      hdClarity.Q.value = 1.2;
      hdClarity.gain.value = 4.5;

      const dryGain = ctx.createGain();
      dryGain.gain.value = 1.0;

      const delayLine = ctx.createDelay(1.0);
      delayLine.delayTime.value = 0.020; // 20ms micro space

      const feedback = ctx.createGain();
      feedback.gain.value = 0.05;

      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.06;

      sourceNode.connect(proximityWarmth);
      proximityWarmth.connect(hdClarity);

      // Path 1: Pure Voice
      hdClarity.connect(dryGain);
      dryGain.connect(masterGain);

      // Path 2: Micro Reflection
      hdClarity.connect(delayLine);
      delayLine.connect(feedback);
      feedback.connect(delayLine);
      delayLine.connect(wetGain);
      wetGain.connect(masterGain);

      masterGain.connect(ctx.destination);
    } else if (activeSpace === 'mountain') {
      // 2. Vast Mountain Open Air Reflection
      const lowCut = ctx.createBiquadFilter();
      lowCut.type = "highpass";
      lowCut.frequency.value = 130; // cut boomy bass

      const presence = ctx.createBiquadFilter();
      presence.type = "peaking";
      presence.frequency.value = 3800;
      presence.Q.value = 1.0;
      presence.gain.value = 3.0;

      const dryGain = ctx.createGain();
      dryGain.gain.value = 0.70;

      // Primary Echo
      const delay1 = ctx.createDelay(2.0);
      delay1.delayTime.value = 0.350; // 350ms primary mountain bounce
      const feedback1 = ctx.createGain();
      feedback1.gain.value = 0.35;
      const wet1 = ctx.createGain();
      wet1.gain.value = 0.22;

      // Secondary Echo
      const delay2 = ctx.createDelay(1.0);
      delay2.delayTime.value = 0.180; // 180ms secondary bounce
      const feedback2 = ctx.createGain();
      feedback2.gain.value = 0.15;
      const wet2 = ctx.createGain();
      wet2.gain.value = 0.12;

      sourceNode.connect(lowCut);
      lowCut.connect(presence);

      // Dry Signal
      presence.connect(dryGain);
      dryGain.connect(masterGain);

      // Echo 1
      presence.connect(delay1);
      delay1.connect(feedback1);
      feedback1.connect(delay1);
      delay1.connect(wet1);
      wet1.connect(masterGain);

      // Echo 2
      presence.connect(delay2);
      delay2.connect(feedback2);
      feedback2.connect(delay2);
      delay2.connect(wet2);
      wet2.connect(masterGain);

      masterGain.connect(ctx.destination);
    } else {
      // 3. 'mosque' or default (Grand Mosque Majestic Dome Reverb)
      const lowWarmth = ctx.createBiquadFilter();
      lowWarmth.type = "peaking";
      lowWarmth.frequency.value = 140; // Warm chest resonance
      lowWarmth.Q.value = 0.8;
      lowWarmth.gain.value = 4.5;

      const highClarity = ctx.createBiquadFilter();
      highClarity.type = "peaking";
      highClarity.frequency.value = 3500; // Presence frequency
      highClarity.Q.value = 1.0;
      highClarity.gain.value = 2.5;

      const dryBranch = ctx.createGain();
      dryBranch.gain.value = 0.80;

      const delayLine = ctx.createDelay(1.0);
      delayLine.delayTime.value = 0.220; // 220ms dome reflection

      const feedback = ctx.createGain();
      feedback.gain.value = 0.26; // long cathedral decay

      const wetBranch = ctx.createGain();
      wetBranch.gain.value = 0.25; // 25% wet mix for highly spiritual floating feel

      sourceNode.connect(lowWarmth);
      lowWarmth.connect(highClarity);

      // Path 1: Dry output
      highClarity.connect(dryBranch);
      dryBranch.connect(masterGain);

      // Path 2: Majestic Reverb output
      highClarity.connect(delayLine);
      delayLine.connect(feedback);
      feedback.connect(delayLine);
      delayLine.connect(wetBranch);
      wetBranch.connect(masterGain);

      masterGain.connect(ctx.destination);
    }
  };

  const prefetchQueueIndex = async (index: number, queueId: string) => {
    const queue = activeQueueRef.current;
    if (!queue.isPlaying || queue.id !== queueId || index >= queue.chunks.length) return;
    if (queue.audioBuffers[index] || queue.fetchInProgress[index]) return;

    queue.fetchInProgress[index] = true;
    try {
      const buffer = await fetchAudioBufferForText(queue.chunks[index], queueId);
      queue.audioBuffers[index] = buffer;
    } catch (e: any) {
      console.log("Prefetch failed for index", index, e);
    } finally {
      queue.fetchInProgress[index] = false;
    }
  };

  const fetchAndPlayQueueItem = async (index: number, queueId: string) => {
    const queue = activeQueueRef.current;
    if (!queue.isPlaying || queue.isPaused || queue.id !== queueId) return;

    if (index >= queue.chunks.length) {
      setPlayingId(null);
      queue.isPlaying = false;
      queue.isPaused = false;
      setActiveQueueState(null);
      return;
    }

    queue.playIndex = index;
    setActiveQueueState({ ...queue });

    let buffer = queue.audioBuffers[index];
    if (!buffer) {
      setIsAudioLoading(true);
      try {
        const fetchPromise = fetchAudioBufferForText(queue.chunks[index], queueId);
        const timeoutPromise = new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error("Timeout waiting for AI TTS")), 7000)
        );
        buffer = await Promise.race([fetchPromise, timeoutPromise]);
        queue.audioBuffers[index] = buffer;
      } catch (e: any) {
        console.log("Failed to load chunk audio from AI service:", e);
        setIsAudioLoading(false);
        if (index + 1 < queue.chunks.length) {
          fetchAndPlayQueueItem(index + 1, queueId);
        } else {
          setPlayingId(null);
          queue.isPlaying = false;
          setActiveQueueState(null);
        }
        return;
      } finally {
        setIsAudioLoading(false);
      }
    }

    if (!queue.isPlaying || queue.isPaused || queue.id !== queueId) return;

    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    if (audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume();
    }

    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = playbackSpeed;
    if (source.detune) {
      if (selectedPitch === 'low') {
        source.detune.value = -250;
      } else if (selectedPitch === 'high') {
        source.detune.value = 150;
      } else {
        source.detune.value = 0;
      }
    }
    routeAudioWithEffects(source, audioContextRef.current, soundProximity);
    
    queue.sourceNodes.push(source);
    queue.playIndex = index;
    setActiveQueueState({ ...queue });

    source.onended = () => {
      queue.sourceNodes = queue.sourceNodes.filter(n => n !== source);
      if (queue.isPlaying && !queue.isPaused && queue.id === queueId) {
        fetchAndPlayQueueItem(index + 1, queueId);
      }
    };

    source.start();

    // Speculate next background elements
    prefetchQueueIndex(index + 1, queueId);
    prefetchQueueIndex(index + 2, queueId);
  };

  const splitTextIntoSpeechChunks = (textToSplit: string): string[] => {
    // Strip Markdown formatting elements to keep vocal readability pure and continuous
    const cleanText = cleanTextForGeminiTTS(textToSplit);

    const paragraphs = cleanText.split(/[\n\r]+/).map(p => p.trim()).filter(Boolean);
    const chunks: string[] = [];

    for (const paragraph of paragraphs) {
      if (paragraph.length <= 240) {
        chunks.push(paragraph);
      } else {
        // Split by traditional sentence boundaries to maintain flow
        const sentences = paragraph.split(/([.،؛؟!:]+)/).filter(Boolean);
        let currentChunk = "";
        
        for (let i = 0; i < sentences.length; i++) {
          const part = sentences[i];
          if (currentChunk.length + part.length > 240) {
            if (currentChunk.trim()) {
              chunks.push(currentChunk.trim());
            }
            currentChunk = part;
          } else {
            currentChunk += part;
          }
        }
        if (currentChunk.trim()) {
          chunks.push(currentChunk.trim());
        }
      }
    }
    return chunks.filter(c => c.length > 2);
  };

  const readAloud = async (text: string, id: string, customTitle?: string, customSubtitle?: string) => {
    haptic('light');
    if (playingId === id && activeQueueRef.current.isPlaying && !activeQueueRef.current.isPaused) {
      stopAudio();
      return;
    }

    stopAudio();
    setIsLocalSpeechFallback(false);
    setPlayingId(id);

    // If previously saved voice was local, migrate to Charon
    if (selectedVoice === 'local') {
      setSelectedVoice('Charon');
    }

    // Determine smart title if not provided
    let title = customTitle;
    let subtitle = customSubtitle;
    if (!title) {
      if (id.startsWith('verse-')) {
        title = 'تلاوة الآية الكريمة والتدبر المبارك';
      } else if (id.startsWith('duaa-')) {
        title = 'الدعاء المأثور والتضرع المستجاب';
      } else if (id.startsWith('adhkar-')) {
        title = 'الأذكار والتحصينات النبوية';
      } else if (id.startsWith('lesson-')) {
        title = 'العبر والدروس الإيمانية المستنبطة';
      } else if (id.startsWith('timeline-')) {
        title = 'السرد التاريخي للمحطة النبوية';
      } else if (selectedProphet) {
        title = `سيرة ${selectedProphet.name}`;
      } else {
        title = 'السرد الصوتي المطور';
      }
    }

    const cleanChunks = splitTextIntoSpeechChunks(text);
    if (cleanChunks.length === 0) {
      setPlayingId(null);
      return;
    }

    const newQueue: ActiveAudioQueue = {
      id,
      title,
      subtitle,
      playIndex: 0,
      chunks: cleanChunks,
      isPlaying: true,
      isPaused: false,
      audioBuffers: {},
      fetchInProgress: {},
      sourceNodes: []
    };

    activeQueueRef.current = newQueue;
    setActiveQueueState({ ...newQueue });

    fetchAndPlayQueueItem(0, id);
  };

  const filteredItems = useMemo(() => {
    let baseList: (Prophet | QuranStory)[] = [];

    if (searchCategoryFilter === 'quran') {
      baseList = QURAN_STORIES.map(q => getTranslatedStory(q, appLanguage));
    } else if (searchCategoryFilter === 'prophets') {
      baseList = PROPHETS.map(p => getTranslatedProphet(p, appLanguage));
    } else if (searchCategoryFilter === 'miracles') {
      const pList = PROPHETS.map(p => getTranslatedProphet(p, appLanguage));
      const qList = QURAN_STORIES.map(q => getTranslatedStory(q, appLanguage));
      baseList = [...pList, ...qList].filter(item => item.miracles && item.miracles.length > 0);
    } else if (searchCategoryFilter === 'lessons') {
      const pList = PROPHETS.map(p => getTranslatedProphet(p, appLanguage));
      const qList = QURAN_STORIES.map(q => getTranslatedStory(q, appLanguage));
      baseList = [...pList, ...qList].filter(item => item.lessons && item.lessons.length > 0);
    } else if (searchCategoryFilter === 'all') {
      if (searchQuery.trim()) {
        const pList = PROPHETS.map(p => getTranslatedProphet(p, appLanguage));
        const qList = QURAN_STORIES.map(q => getTranslatedStory(q, appLanguage));
        baseList = [...pList, ...qList];
      } else {
        baseList = mainTab === 'quran' 
          ? QURAN_STORIES.map(q => getTranslatedStory(q, appLanguage))
          : PROPHETS.map(p => getTranslatedProphet(p, appLanguage));
      }
    } else {
      baseList = mainTab === 'quran' 
        ? QURAN_STORIES.map(q => getTranslatedStory(q, appLanguage))
        : PROPHETS.map(p => getTranslatedProphet(p, appLanguage));
    }

    // 1. Filter by Bookmarks
    if (showBookmarksOnly) {
      baseList = baseList.filter(item => bookmarks.includes(item.id));
    }

    // 2. Filter by priorityFilter (all / ulu / miracles / lessons / read / unread)
    if (priorityFilter === 'ulu') {
      baseList = baseList.filter(item => 'isUluAlAzm' in item && item.isUluAlAzm);
    } else if (priorityFilter === 'saved') {
      baseList = baseList.filter(item => bookmarks.includes(item.id));
    } else if (priorityFilter === 'miracles') {
      baseList = baseList.filter(item => item.miracles && item.miracles.length > 0);
    } else if (priorityFilter === 'lessons') {
      baseList = baseList.filter(item => item.lessons && item.lessons.length > 0);
    } else if (priorityFilter === 'read') {
      baseList = baseList.filter(item => completedStoryIds.includes(item.id));
    } else if (priorityFilter === 'unread') {
      baseList = baseList.filter(item => !completedStoryIds.includes(item.id));
    }

    // 3. Sort by sortBy
    if (sortBy === 'alphabetical') {
      baseList = [...baseList].sort((a, b) => a.name.localeCompare(b.name, appLanguage === 'ar' ? 'ar' : 'en'));
    } else if (sortBy === 'miraclesCount') {
      baseList = [...baseList].sort((a, b) => (b.miracles?.length || 0) - (a.miracles?.length || 0));
    }

    // 4. Filter by searchQuery using expanded Fuse index including lessons learned
    if (searchQuery.trim()) {
      const fuse = new Fuse(baseList, {
        keys: [
          { name: 'name', weight: 0.35 },
          { name: 'title', weight: 0.25 },
          { name: 'lessons', weight: 0.3 }, // الدروس والفوائد والعبر المستفادة
          { name: 'miracles.name', weight: 0.25 },
          { name: 'miracles.detail', weight: 0.2 },
          { name: 'description', weight: 0.15 },
          { name: 'longDescription', weight: 0.1 },
          { name: 'people', weight: 0.1 },
          { name: 'tags', weight: 0.1 }
        ],
        threshold: 0.35,
        includeMatches: true
      });
      return fuse.search(searchQuery).map(r => ({
        item: r.item,
        matches: r.matches
      }));
    }

    return baseList.map(item => ({ item, matches: [] }));
  }, [mainTab, searchCategoryFilter, appLanguage, showBookmarksOnly, bookmarks, priorityFilter, sortBy, searchQuery, completedStoryIds]);

  const filteredVerses = useMemo(() => {
    const baseList = QURAN_VERSES.map(v => getTranslatedVerse(v, appLanguage));

    if (searchQuery.trim()) {
      const fuse = new Fuse(baseList, {
        keys: [
          { name: 'surah', weight: 0.25 },
          { name: 'text', weight: 0.35 },
          { name: 'explanation', weight: 0.25 }, // التفسير والدروس الحكيمة
          { name: 'goals', weight: 0.25 }, // المقاصد والعبر والدروس
          { name: 'rewards', weight: 0.15 }
        ],
        threshold: 0.35,
        includeMatches: true
      });
      return fuse.search(searchQuery).map(r => ({
        item: r.item,
        matches: r.matches
      }));
    }

    return baseList.map(item => ({ item, matches: [] }));
  }, [appLanguage, searchQuery]);

  const StoryBookmarksView = () => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600">
            <Bookmark className="w-6 h-6 fill-current" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-stone-800">اقتباساتك وحواشيك</h2>
            <p className="text-xs text-stone-400 mt-1">المقاطع والدروس التي استوقفتك في رحلة التدبر</p>
          </div>
        </div>
      </div>

      {storyBookmarks.length === 0 ? (
        <div className="bg-white rounded-[2rem] border border-stone-100 p-12 text-center max-w-sm mx-auto shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-stone-50 text-stone-400 flex items-center justify-center mx-auto mb-4 border border-dashed border-stone-200">
            <Bookmark className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-stone-700 text-base mb-1">لا توجد اقتباسات حالياً</h3>
          <p className="text-xs text-stone-400 leading-relaxed">أثناء تصفحك وتدبرك لقصص الأنبياء، اضغط على زر الحفظ لتسجيل العبر والفوائد التي استوقفتك هنا.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {storyBookmarks.map((bookmark, index) => (
            <motion.div
              key={`story-bm-${bookmark.id}-${index}`}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm hover:shadow-md transition-all group relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">
                      {bookmark.prophetName ? bookmark.prophetName[0] : 'ق'}
                    </div>
                    <span className="font-bold text-stone-800 text-sm">{bookmark.prophetName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const isProphetItem = PROPHETS.some(ps => ps.id === bookmark.prophetId);
                        const p = PROPHETS.find(ps => ps.id === bookmark.prophetId) || QURAN_STORIES.find(ps => ps.id === bookmark.prophetId);
                        if (p) {
                          setSelectedProphet(p);
                          setMainTab(isProphetItem ? 'prophets' : 'quran');
                        }
                      }}
                      className="p-1.5 text-stone-400 hover:text-emerald-600 hover:bg-stone-50 rounded-xl transition-colors"
                      title="تصفح القصة"
                    >
                      <BookOpen className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setStoryBookmarks(prev => prev.filter(b => b.id !== bookmark.id))}
                      className="p-1.5 text-stone-400 hover:text-rose-500 hover:bg-stone-50 rounded-xl transition-colors"
                      title="حذف الاقتباس"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-stone-600 text-sm leading-relaxed font-serif text-right line-clamp-3">
                  {bookmark.text}
                </p>
              </div>
              <div className="flex items-center justify-between mt-4 border-t border-stone-50 pt-3 text-[10px] text-stone-400">
                <span>{new Date(bookmark.timestamp).toLocaleDateString(appLanguage === 'ar' ? 'ar-EG' : 'en-US')}</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(bookmark.text);
                    haptic('light');
                  }}
                  className="flex items-center gap-1 hover:text-emerald-600 transition-colors"
                  title="نسخ الاقتباس"
                >
                  <Copy className="w-3 h-3" />
                  <span>نسخ</span>
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );

  const BookmarksDashboardView = () => {
    const [subTab, setSubTab] = useState<'stories' | 'quotes' | 'verses'>('stories');
    
    const savedStories = useMemo(() => {
      const all = [
        ...PROPHETS.map(p => getTranslatedProphet(p, appLanguage)),
        ...QURAN_STORIES.map(q => getTranslatedStory(q, appLanguage))
      ];
      return all.filter(item => bookmarks.includes(item.id));
    }, [bookmarks, appLanguage]);

    const savedVerses = useMemo(() => {
      return QURAN_VERSES.map(v => getTranslatedVerse(v, appLanguage)).filter(v => verseBookmarks.includes(v.id));
    }, [verseBookmarks, appLanguage]);

    return (
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 text-right"
      >
        {/* Banner header */}
        <div className="bg-[#0D2723] p-6 sm:p-8 rounded-[2.5rem] border border-[#CBA135]/40 text-right space-y-2 relative overflow-hidden shadow-xl">
          <div className="absolute top-0 left-0 w-32 h-32 rounded-full bg-[#CBA135]/5 blur-2xl" />
          <div className="absolute bottom-0 right-0 w-32 h-32 rounded-full bg-[#E6C27A]/5 blur-2xl" />
          
          <div className="flex items-center gap-3">
            <div className="bg-[#CBA135]/15 p-2 rounded-xl text-[#CBA135]">
              <Heart className="w-6 h-6 fill-current" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[#E6C27A] font-sans leading-tight">بوابة المحفوظات والمفضلة 💫</h2>
              <p className="text-xs text-[#A2ADA7] font-sans mt-0.5">تضمين آمن لكافة القصص، الاقتباسات، والآيات التي استوقفتك ورغبت في العودة إليها</p>
            </div>
          </div>
        </div>

        {/* Sub tabs selector */}
        <div className="flex items-center justify-center bg-[#071311] p-1 rounded-2xl w-full sm:w-auto max-w-md mx-auto border border-[#CBA135]/25">
          {[
            { id: 'stories', label: `القصص (${savedStories.length})`, icon: BookOpen },
            { id: 'quotes', label: `الاقتباسات (${storyBookmarks.length})`, icon: Bookmark },
            { id: 'verses', label: `الآيات (${savedVerses.length})`, icon: Star }
          ].map((tab, tIdx) => {
            const Icon = tab.icon;
            return (
              <button
                key={`saved-subtab-${tab.id}-${tIdx}`}
                onClick={() => {
                  haptic('light');
                  setSubTab(tab.id as any);
                }}
                className={cn(
                  "flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all flex-1 justify-center font-sans cursor-pointer",
                  subTab === tab.id
                    ? "bg-[#18362B] text-[#E6C27A] border border-[#CBA135]/30 shadow-inner"
                    : "text-[#A2ADA7] hover:text-[#E6C27A]"
                )}
              >
                <Icon className={cn("w-3.5 h-3.5", subTab === tab.id ? "text-[#CBA135] fill-current" : "text-[#A2ADA7]")} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Workspace Display */}
        <div className="mt-6">
          {subTab === 'stories' && (
            savedStories.length === 0 ? (
              <div className="bg-[#0D2723]/60 rounded-[2rem] border border-[#CBA135]/25 p-12 text-center max-w-sm mx-auto shadow-md">
                <div className="w-16 h-16 rounded-2xl bg-[#CBA135]/10 text-[#CBA135] flex items-center justify-center mx-auto mb-4 border border-dashed border-[#CBA135]/30">
                  <Heart className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-[#E6C27A] text-base mb-1">لا توجد قصص مفضلة حالياً</h3>
                <p className="text-xs text-[#A2ADA7] leading-relaxed">
                  أنر فؤادك بالقراءة، واضغط على أيقونة القلب على أي قصة لإضافتها في مفضلتك هنا للرجوع السريع.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                {savedStories.map((story, index) => {
                  const isCompleted = completedStoryIds.includes(story.id);
                  return (
                    <motion.div
                      key={`saved-story-${story.id}-${index}`}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.04 }}
                      whileHover={{ y: -4 }}
                      onClick={() => handleSelectProphet(story)}
                      className="group cursor-pointer bg-[#0D2723]/60 border border-[#CBA135]/25 rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-xl hover:border-[#CBA135]/50 transition-all relative overflow-hidden flex flex-col h-full islamic-border-box islamic-corners"
                    >
                      <div className={cn("absolute top-0 left-0 w-1.5 h-full bg-[#CBA135]")} />
                      
                      <div className="flex justify-between items-start mb-4">
                        <div className={cn("px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold border border-[#CBA135]/30 bg-[#071311] text-[#E6C27A]")}>
                          <span>{story.title}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {/* Share button on story card */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              shareStory(e, story);
                            }}
                            className="p-1.5 sm:p-2 rounded-lg bg-[#091A16] text-[#A2ADA7] hover:text-[#E6C27A] h-8 w-8 flex items-center justify-center cursor-pointer transition-all border border-[#CBA135]/20"
                            title="مشاركة القصة"
                          >
                            {copiedId === `share-${story.id}` ? (
                              <Check className="w-3.5 h-3.5 text-[#CBA135] stroke-[2.5px]" />
                            ) : (
                              <Share2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              haptic('medium');
                              setCompletedStoryIds(prev => {
                                const next = isCompleted ? prev.filter(pId => pId !== story.id) : [...prev, story.id];
                                localStorage.setItem('sidrat_completed_stories', JSON.stringify(next));
                                return next;
                              });
                            }}
                            className={cn(
                              "p-1.5 sm:p-2 rounded-lg transition-all h-8 w-8 flex items-center justify-center cursor-pointer border",
                              isCompleted
                                ? "bg-[#18362B] text-[#CBA135] border-[#CBA135]/40"
                                : "bg-[#091A16] text-[#A2ADA7] hover:text-[#E6C27A] border-[#CBA135]/20"
                            )}
                            title={isCompleted ? "علامة كمقروءة" : "تحديد كمقروءة"}
                          >
                            <Check className={cn("w-3.5 h-3.5", isCompleted && "stroke-[3px]")} />
                          </button>
                          
                          <button
                            onClick={(e) => toggleBookmark(e, story.id)}
                            className="p-1.5 sm:p-2 rounded-lg bg-[#CBA135]/10 text-[#CBA135] border border-[#CBA135]/20 h-8 w-8 flex items-center justify-center cursor-pointer transition-all"
                          >
                            <Heart className="w-3.5 h-3.5 fill-current" />
                          </button>
                        </div>
                      </div>

                      <h3 className="text-base font-black text-[#E6C27A] font-sans mb-1 mt-1 leading-snug">{story.name}</h3>
                      <p className="text-xs text-[#A2ADA7] leading-relaxed line-clamp-2 mb-4 text-justify flex-1">{story.description}</p>
                      
                      <div className="flex items-center gap-1.5 border-t border-[#CBA135]/20 pt-3 mt-auto">
                        <BookOpen className="w-3.5 h-3.5 text-[#CBA135]" />
                        <span className="text-[10px] font-bold text-[#A2ADA7] uppercase block font-sans">تصفح وقراءة كامل التفاصيل والأحداث</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )
          )}

          {subTab === 'quotes' && (
            <StoryBookmarksView />
          )}

          {subTab === 'verses' && (
            savedVerses.length === 0 ? (
              <div className="bg-white dark:bg-stone-850 rounded-[2rem] border border-stone-200/40 dark:border-stone-800 p-12 text-center max-w-sm mx-auto shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/5 text-amber-500 flex items-center justify-center mx-auto mb-4 border border-dashed border-amber-200/30">
                  <Star className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-stone-700 dark:text-stone-300 text-base mb-1">لا توجد آيات محفوظة حالياً</h3>
                <p className="text-xs text-stone-400 dark:text-stone-505 leading-relaxed">
                  احفظ الآيات التي تلامس قلبك أثناء تصفح "الآيات والتعاليم" للرجوع الفوري لبث الطمأنينة والتدبر في حياتك اليومية.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-6 sm:gap-8 max-w-2xl mx-auto py-2 w-full">
                {savedVerses.map((verse, index) => {
                  const categoryText = VERSE_CATEGORIES[verse.id] || "توجيه رباني";
                  return (
                    <motion.div
                      key={`saved-verse-${verse.id}-${index}`}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.04 }}
                      onClick={() => {
                        haptic('light');
                        setExpandedVerseId(expandedVerseId === verse.id ? null : verse.id);
                      }}
                      className="group bg-[#1c1c1a] border border-stone-850 text-right p-6 sm:p-8 rounded-[2rem] shadow-xl relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:border-stone-800 cursor-pointer"
                    >
                      <div className="flex justify-between items-center mb-6">
                        <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-4 py-1.5 rounded-full text-xs font-black font-sans">
                          {categoryText}
                        </div>
                        <div className="flex items-center gap-2.5">
                          {/* Share button on verse card */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              shareVerse(e, verse);
                            }}
                            className="p-2 bg-stone-900 border border-stone-800 text-stone-400 hover:text-emerald-400 hover:bg-stone-850 rounded-xl transition-all cursor-pointer h-8 w-8 flex items-center justify-center"
                            title="مشاركة الآية"
                          >
                            {copiedId === `share-${verse.id}` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[2.5px]" />
                            ) : (
                              <Share2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleVerseBookmark(verse.id);
                            }}
                            className="p-2 bg-stone-900 border border-stone-800 text-rose-500 hover:text-rose-450 bg-rose-500/10 rounded-xl transition-all cursor-pointer h-8 w-8 flex items-center justify-center"
                            title="إزالة من المحفوظات"
                          >
                            <Star className="w-3.5 h-3.5 fill-current text-rose-500" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <p className="text-xl sm:text-2xl font-bold font-serif text-white leading-loose text-center py-2 pr-2 pl-2">
                          {verse.text}
                        </p>
                        <div className="flex items-center gap-1.5 justify-center text-xs text-amber-500/80 font-bold font-sans">
                          <span>سورة {verse.surah}</span>
                          <span>•</span>
                          <span>الآية {verse.verseNumber}</span>
                        </div>
                        <p className="text-stone-300 text-xs sm:text-sm leading-relaxed text-justify mt-2 pt-2 border-t border-stone-850">
                          <span className="text-[#cca744] font-black block mb-1">البيان والتوجيه:</span>
                          {verse.explanation}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )
          )}
        </div>
      </motion.div>
    );
  };

  const fetchStory = async (prophet: Prophet | QuranStory, isNextPart = false, isFinalPart = false) => {
    setIsLoading(true);
    if (isNextPart) {
      setIsGeneratingNextPart(true);
    } else if (!isFinalPart) {
      setStoryParts([]);
    }

    try {
      const originalProphet = PROPHETS.find(p => p.id === prophet.id) || QURAN_STORIES.find(p => p.id === prophet.id) || prophet;
      const prophetName = originalProphet.name;
      const prophetTitle = originalProphet.title;
      const currentPartNumber = isNextPart ? storyParts.length + 1 : 1;

      // Extract context of previous parts to enforce zero-repetition and chronological continuity
      let previousSummary = "";
      let lastParagraph = "";
      if ((isNextPart || isFinalPart) && storyParts.length > 0) {
        previousSummary = storyParts.map((p, idx) => {
          const cleanText = p.content.replace(/#+/g, '').replace(/[\r\n]+/g, ' ').trim();
          return `• [موجز الجزء ${idx + 1} السابق]: ${cleanText.substring(0, 250)}...`;
        }).join('\n');

        const lastPartContent = storyParts[storyParts.length - 1].content;
        const lines = lastPartContent.trim().split('\n').map(l => l.trim()).filter(l => l.length > 0);
        lastParagraph = lines[lines.length - 1] || lines[0] || "";
      }

      let lengthPrompt = "";
      let stylePrompt = "";
      let ageGuideline = "";
      if (storyLevel === 'children') {
        lengthPrompt = narrativePace === 'summary'
          ? "بين 150 إلى 220 كلمة مروية تلخص القصة والأحداث الأساسية بأسلوب موجز وسريع ومبسط للأطفال"
          : "بين 280 إلى 450 كلمة مروية تفيض باللطف واليسر وبأسلوب ممتع سريع يناسب الأطفال";
        stylePrompt = "أنت معلم ومربٍّ إسلامي رحيم ومؤرخ قصصي للأطفال ذو أسلوب مشوق وجذاب وبسيط للغاية.";
        ageGuideline = `[مستوى الأطفال صغار السن]:
- استخدم كلمات سهلة النطق ومفردات بسيطة جداً خالية من أي معقدات لغوية.
- احكِ القصة بأسلوب تربوي دافئ ومليء بالحنان والرحمة.
- ركز على محبة الله للأنبياء وللأخيار وحب الخير والأخلاق الطيبة الكريمة.`;
      } else if (storyLevel === 'teen') {
        lengthPrompt = narrativePace === 'summary'
        ? "بين 200 إلى 320 كلمة مروية موجزة وسريعة الوتيرة تركز على النقاط والركائز الجوهرية لليافعين"
        : "بين 450 إلى 650 كلمة مروية تفيض بالحماسة والتشويق والقيم الإيمانية والأخلاقية بأسلوب بليغ وسريع";
        stylePrompt = "أنت كاتب روائي ومؤرخ إسلامي بليغ يمتلك أسلوباً مشوقاً يلامس وجدان اليافعين والشباب.";
        ageGuideline = `[مستوى اليافعين والشباب]:
- ركز على معاني الهمة، العزيمة الصادقة، الشجاعة الأدبية، القيادة الإيمانية، اتخاذ القرار الصائب، والصبر.
- تناول مواجهة التحديات بذكاء وحكمة وحس قيادي رصين.
- استخدم لغة معتدلة رصينة تنمي مهاراتهم اللغوية وتحرك مشاعرهم بشكل إيجابي.`;
      } else {
        lengthPrompt = narrativePace === 'summary'
          ? "بين 250 إلى 400 كلمة مروية موجزة ومركزة جداً تعطي زبدة الأحداث والعظات للبالغين بسرعة وإيجاز"
          : "بين 550 إلى 850 كلمة مروية مسهبة ذات نَفَس روائي جذاب وتفاصيل كاملة غير مختصرة بأسلوب بليغ";
        stylePrompt = "أنت أديب ومؤرخ إسلامي بليغ ومفكر قدير ذو قلم ساحر وبليغ جداً، وتخاطب عقول الكبار والبالغين.";
        ageGuideline = `[مستوى البالغين]:
- أسهب بالوصف والتحليلات التاريخية الدقيقة والجغرافيا والبيئة الاجتماعية وسياق نزول الآيات وتفسيرها.
- استخدم لغة أدبية راقية ورصينة جداً تفيض بالهيبة والوقار والجلال البلاغي.
- تفرغ لشرح دلالات ومضامين الآيات والدروس السلوكية والفكرية العميقة التي تهم المسلم في حياته المعاصرة.`;
      }

      let paceGuideline = "";
      if (narrativePace === 'summary') {
        paceGuideline = `[نمط السرد الملخص الموجز]:
- صياغة السرد بأسلوب ملخص ومكثف يركز على المحطات والركائز الجوهرية للقصة فقط دون الاستطراد في التفاصيل الثانوية.
- تقديم زبدة القصة والأحداث المحورية والعبر الأساسية بعبارات واضحة وسريعة القراءة.`;
      } else {
        paceGuideline = `[نمط السرد التفصيلي الروائي]:
- صياغة السرد بأسلوب تفصيلي ممتد وشفاف، غني بالوصف والمشاهد والحوارات الموثقة من كتب السير، وتتبع التفاصيل الدقيقة للأحداث.`;
      }

      const strictIslamicSourcesRule = `
[المصادر والمراجع الإسلامية المعتمدة]:
- الالتزام التام والحصري بالحقائق الواردة في القرآن الكريم، الأحاديث النبوية الصحيحة (في البخاري ومسلم والسنن)، البداية والنهاية لابن كثير، تاريخ الطبري، وتفاسير المفسرين الأعلام (ابن كثير، الطبري، القرطبي، البغوي).
- يُحظر تماماً ذكر الإسرائيليات الضعيفة أو الروايات المفتعلة غير المسندة.`;

      const strictNonRepetitionRule = `
[قانون منع التكرار والالتزام بالخط الزمني والمكاني (قانون صارم)]:
1. ممنوع منعاً باتاً قاطعاً إعادة سرد، أو تكرار، أو ملخص، أو استرجاع أي حدث أو حوار أو معجزة أو موقف ورد في الأجزاء السابقة.
${lastParagraph ? `2. النص الأخير الذي انتهى عنده الجزء السابق هو: "${lastParagraph.substring(0, 200)}..."
   ابدأ فوراً وبشكل مباشر من اللحظة والخطوة التالية لهذا النص دون مقدمات أو تكرار.` : '2. ابدأ مباشرة بالبداية التاريخية والزمنية الأولى للقصة.'}
3. التسلسل التاريخي والجغرافي المتبع بحسب رقم الجزء الحالي (الجزء ${currentPartNumber}):
   - الجزء 1: النسب الشريف، البيئة الجغرافية والزمانية، النشأة المبكرة، والتمهيد الإلهي وبداية البعثة والنبوة.
   - الجزء 2: الجهر بالدعوة، الاستجابة الأولى، وبداية ظهور المعارضة والمواجهة مع القوم أو الطاغية.
   - الجزء 3: اشتداد الابتلاءات والمحاججة بالحق، الرد على الشبهات، والجدال بالحسنى والبرهان.
   - الجزء 4: المعجزات الكبرى الشاهدة، الأحداث الفاصلة، الترحال أو الهجرة إلى البيئة الجديدة.
   - الجزء 5 فما فوق (إلى الأجزاء 6، 7، 8، 9، 10...): تمكين الحق، النصر والفتح، إرساء قواعد التوحيد، العهد الجديد، إتمام الرسالة، الخاتمة المباركة أو الانتقال إلى الرفيق الأعلى.
4. إذا كانت أحداث القصة تنتهي تماماً وتكتمل تاريخياً في هذا الجزء، أتم القصة بختام راقٍ وضع "isFinal": true في الاستجابة.`;

      let promptText = "";
      if (prophet.id === "fitrah-insan") {
        if (isFinalPart) {
          promptText = `${stylePrompt}
يرجى كتابة "الفصل الختامي والتاجي" لتعريف "نشأة وفطرة الإنسان مع الإسلام منذُ بداية الخلق إلى الآن".
${previousSummary ? `الأجزاء السابقة غطت الأحداث التالية:\n${previousSummary}` : ''}
صغ السرد الختامي الذي يصف مسك الختام والمنهج الروحي السلوكي لهذا النور المتصل من آدم إلى يومنا هذا، مع تركيز خاص على المسجد النبوي الشريف، واستمرارية مسيرة التوحيد وثباتها.
${ageGuideline}
${paceGuideline}
${strictIslamicSourcesRule}
${strictNonRepetitionRule}
المطلوب: (${lengthPrompt}). اكتب النص بتنسيق Markdown مع عناوين فرعية منسقة، واستخلص خاطرة إيمانية عميقة كبرى في النهاية.` + getLangPrompt();
        } else {
          promptText = `${stylePrompt}
اكتب الجزء رقم ${currentPartNumber} من "نشأة وفطرة الإنسان مع الإسلام منذُ بداية الخلق إلى الآن" (${lengthPrompt}).
${previousSummary ? `الأجزاء السابقة غطت الأحداث التالية:\n${previousSummary}` : ''}
${ageGuideline}
${paceGuideline}
${strictIslamicSourcesRule}
${strictNonRepetitionRule}
اكتب النص بتنسيق Markdown مع عناوين فرعية منسقة وجذابة، واستخلص خاطرة إيمانية عميقة تشكل درساً سلوكياً يناسب هذا الجزء.` + getLangPrompt();
        }
      } else if (isFinalPart) {
        promptText = `${stylePrompt}
يرجى كتابة "الجزء الختامي والنهائي المتمم" لقصة ${prophetName}.
${previousSummary ? `الأجزاء السابقة غطت الأحداث التالية:\n${previousSummary}` : ''}
هذا الجزء هو الفصل الختامي لرسالته الشريفة، صياغة السرد الختامي الذي يصف وفاة النبي أو ختام القصة ونصر الله ورسالته الخالدة وتأثيرها الممتد دون إعادة ذكر قصة حياته من البداية.
${ageGuideline}
${paceGuideline}
${strictIslamicSourcesRule}
${strictNonRepetitionRule}
المطلوب: (${lengthPrompt}). صغ النص بتنسيق Markdown مع عناوين فرعية راقية، واستخلص خاطرة إيمانية عميقة كبرى تجسد العبرة العظمى من حياته.` + getLangPrompt();
      } else {
        const miraclesInfo = 'miracles' in prophet && Array.isArray(prophet.miracles)
          ? prophet.miracles.map(m => `${m.name} (${m.detail})`).join('، ')
          : "";
        const peopleInfo = 'people' in prophet ? prophet.people : "";

        promptText = `${stylePrompt}
أخبرني الجزء رقم ${currentPartNumber} من قصة ${prophetName} (${lengthPrompt}).
${previousSummary ? `الأجزاء السابقة غطت المحطات التالية:\n${previousSummary}` : ''}
${peopleInfo ? `القوم والبيئة: ${peopleInfo}.` : ''}
${miraclesInfo ? `المعجزات الشاهدة: ${miraclesInfo}.` : ''}
${ageGuideline}
${paceGuideline}
${strictIslamicSourcesRule}
${strictNonRepetitionRule}
اكتب النص بتنسيق Markdown مع عناوين فرعية منسقة وتأثيرات بصرية تبرز الآيات والكلمات الجوهرية.
ضع "isFinal": true في JSON إذا اكتملت القصة تماماً تاريخياً في هذا الجزء، وإلا false.
استخلص "خاطرة إيمانية عميقة" تلمس قلب القارئ مباشرة وتلائم هذا الجزء.` + getLangPrompt();
      }

      const response = await generateContentAPI({
        model: "gemini-3.7-flash",
        contents: promptText,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              content: {
                type: "STRING",
                description: "محتوى القصة المكتوبة بتنسيق Markdown"
              },
              takeaway: {
                type: "STRING",
                description: "الخاطرة الإيمانية والدرس المستفاد من هذا الجزء"
              },
              isFinal: {
                type: "BOOLEAN",
                description: "ضع true إذا اكتملت القصة تاريخياً وانتهت أحداثها بالكامل في هذا الجزء، وإلا false"
              }
            },
            required: ["content", "takeaway", "isFinal"]
          }
        }
      });

      let parsedData: any = {};
      try {
        parsedData = JSON.parse(response.text || "{}");
      } catch (pErr) {
        console.error("Failed to parse story response JSON:", pErr);
      }

      const contentText = parsedData.content || response.text || "عذراً، لم نتمكن من جلب هذا الجزء حالياً.";
      const takeawayText = parsedData.takeaway || "التدبر والتفكر في سير أنبياء الله وآياته نور يضيء للمؤمن طريقه.";
      const isFinalResult = isFinalPart || Boolean(parsedData.isFinal);

      const newPart: StoryPart = {
        content: contentText,
        takeaway: takeawayText,
        isFinal: isFinalResult
      };

      setStoryParts(prev => [...prev, newPart]);
    } catch (error: any) {
      console.log("Error fetching story:", error);
      if (!isNextPart && !isFinalPart) setStoryParts([{ content: error?.message || "حدث خطأ أثناء جلب القصة. يرجى المحاولة مرة أخرى.", takeaway: "" }]);
    } finally {
      setIsLoading(false);
      setIsGeneratingNextPart(false);
    }
  };

  const generateLocalFallbackSlides = (content: string, prophetName: string) => {
    if (!content || content.trim().length < 15) {
      return [
        {
          title: `سير الحياة المباركة لـ ${prophetName}`,
          text: `تفاصيل وعبر جليلة في سيرة ${prophetName} عليه السلام، ممتدة من عهد النبوة والرسالة والتمكين الحكيم.`,
          imagePrompt: `A beautiful oil painting of ancient historic landscape in Middle East, warm sunset, highly detailed islamic style symbolic representation`
        }
      ];
    }

    // Attempt to split content by headings (e.g. ### or ## or #)
    let sections = content.split(/(?=### |## |# )/g).filter(s => s.trim().length > 0);
    
    // If no headings, try to split by list items or bullet points
    if (sections.length < 2) {
      sections = content.split(/(?=\d+\. |\* |\- )/g).filter(s => s.trim().length > 0);
    }
    
    // If still no headings, split by paragraphs
    if (sections.length < 2) {
      sections = content.split(/\n\s*\n/).filter(s => s.trim().length > 30);
    }

    let slides: Array<{ title: string; text: string; imagePrompt: string }> = [];

    sections.forEach((section, idx) => {
      const lines = section.trim().split("\n");
      // Pick first line as title or construct one
      let title = lines[0]
        .replace(/[#*_\-\d+\.]/g, "")
        .trim();
      
      if (!title || title.length > 60 || title.length < 3) {
        title = `اللوحة الإيمانية ${idx + 1}`;
      }

      // Rest of lines joined as text
      let textBody = lines.slice(1).join("\n").replace(/[#*_\-]/g, "").trim();
      if (!textBody) {
        textBody = lines[idx === 0 ? 0 : idx - 1].replace(/[#*_\-]/g, "").trim();
      }

      // Limit characters to about 180 chars and add ...
      if (textBody.length > 180) {
        textBody = textBody.substring(0, 180) + "...";
      }

      if (textBody.length < 10) return;

      // Clean non-printable characters or heavy markdown
      textBody = textBody.replace(/\s+/g, " ");

      // Dynamic English description matching the theme of the title/text
      const textSample = textBody.slice(0, 50);
      const isMiracle = textSample.includes("معجزة") || textSample.includes("آية") || textSample.includes("قدرة");
      const isDesert = textSample.includes("صحراء") || textSample.includes("مكة") || textSample.includes("رمل");
      const isWater = textSample.includes("بحر") || textSample.includes("ماء") || textSample.includes("نهر") || textSample.includes("سفينة");
      const isFire = textSample.includes("نار") || textSample.includes("لهب");

      let themeDescription = "glowing ancient spiritual landscape";
      if (isMiracle) themeDescription = "glowing miraculous heavenly aura surrounding a mountain, warm light";
      else if (isDesert) themeDescription = "majestic golden hour middle eastern desert sand dunes, ancient ruins";
      else if (isWater) themeDescription = "serene river in a beautiful ancient valley under starry skies";
      else if (isFire) themeDescription = "glowing bright warm symbolic fireplace, spiritual artistic representation";

      const imagePrompt = `Spiritual symbolic oil painting, ${themeDescription}, masterfully lit, islamic background, golden hour, highly detailed masterpiece, non-representative majestic art`;

      slides.push({
        title,
        text: textBody,
        imagePrompt
      });
    });

    // Fallback if we couldn't parse properly
    if (slides.length === 0) {
      slides.push({
        title: `حياة سيدنا ${prophetName}`,
        text: content.replace(/[#*_\-]/g, "").substring(0, 200) + "...",
        imagePrompt: `A beautiful oil painting of ancient islamic architectural arch, glorious light coming through`
      });
    }

    return slides.slice(0, 6);
  };

  const generateSlidesForPart = async (partIndex: number) => {
    if (storyPartSlides[partIndex]) {
      setCurrentSlideIndex(0);
      return;
    }
    
    // Check if curated high-definition scene illustrations exist for this prophet and part
    if (selectedProphet) {
      const curatedScenes = getIllustratedScenesForProphet(selectedProphet.id, partIndex);
      if (curatedScenes && curatedScenes.length > 0) {
        setStoryPartSlides(prev => ({
          ...prev,
          [partIndex]: curatedScenes.map(s => ({
            title: s.title,
            text: s.text,
            imagePrompt: s.imagePrompt,
            imageUrl: s.imageUrl,
            quranAyah: s.quranAyah,
            quranSurah: s.quranSurah
          }))
        }));
        setCurrentSlideIndex(0);
        return;
      }
    }
    
    setIsSlidesLoading(true);
    setPartSlidesLoading(prev => ({ ...prev, [partIndex]: true }));
    try {
      const partContent = storyParts[partIndex]?.content || "";
      const prophetName = selectedProphet?.name || "";
      
      const response = await generateContentAPI({
        model: "gemini-3.7-flash",
        contents: `أنت راوي مبدع ومخرج فني لقصص الأنبياء. قم بتقسيم وتكثيف قصة سيدنا ${prophetName} المذكورة في النص الأدناه إلى 4-6 شرائح بصرية مشوقة متسلسلة لعرض شرائح تفاعلي ساحر للمستخدم.
لمنع التكرار وجعل العرض دقيقاً، استخلص العناوين والأفكار والفقرات الأساسية بالتسلسل.
لكل شريحة، حدد:
1. عنوان قصير ومُعبّر للشريحة (title).
2. نص بليغ ومختصر جداً ومؤثر (text) بمثابة السرد المكثف للحدث (لا يزيد عن 30 كلمة ليكون مناسباً لبطاقات الشرائح البصرية).
3. وصف دقيق ومليء بالرموز باللغة الإنجليزية لتوليد صورة تمثيلية (imagePrompt) تناسب الأسلوب الفني الإسلامي والروحاني التاريخي (مثلاً: "An oil painting of... detailed history, spiritually evocative, masterfully lit, islamic background, symbolic art, golden hour" - وبدون إظهار ملامح وجه النبي أو تجسيده إطلاقاً احتراماً للمقام الشريف، بل اتبع تصويراً رمزياً أو منظراً طبيعياً أو ضياء مشرقاً أو رموزاً قوية).

النص المراد تقسيمه إلى شرائح:
"${partContent}"

يرجى إرجاع مصفوفة JSON تحتوي على هذه الشرائح في خاصية "slides".` + getLangPrompt(),
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              slides: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    title: { type: "STRING" },
                    text: { type: "STRING" },
                    imagePrompt: { type: "STRING" }
                  },
                  required: ["title", "text", "imagePrompt"]
                }
              }
            },
            required: ["slides"]
          }
        }
      });

      const parsed = JSON.parse(response.text || "{}");
      const slidesList = parsed.slides || [];
      
      const processedSlides = slidesList.map((slide: any, sIdx: number) => {
        const cleanPrompt = slide.imagePrompt
          .replace(/[^\w\s,.-]/gi, '')
          .trim();
        const enhancedPrompt = `${cleanPrompt}, 4:3 horizontal aspect ratio landscape composition, masterpiece, 8k resolution, highly detailed, vivid illumination, spiritual islamic art heritage`;
        const imageUrl = `https://image.pollinations.ai/p/${encodeURIComponent(enhancedPrompt)}?width=1024&height=768&nologo=true&enhance=true&seed=${(partIndex + 1) * 1000 + sIdx * 111}`;
        return {
          ...slide,
          imageUrl
        };
      });

      setStoryPartSlides(prev => ({
        ...prev,
        [partIndex]: processedSlides
      }));
      setCurrentSlideIndex(0);
    } catch (error) {
      console.warn("Failed to generate slides with Gemini API, invoking fallback generator:", error);
      try {
        const partContent = storyParts[partIndex]?.content || "";
        const prophetName = selectedProphet?.name || "";
        
        const fallbackSlides = generateLocalFallbackSlides(partContent, prophetName);
        const processedSlides = fallbackSlides.map((slide: any, sIdx: number) => {
          const cleanPrompt = slide.imagePrompt
            .replace(/[^\w\s,.-]/gi, '')
            .trim();
          const enhancedPrompt = `${cleanPrompt}, 4:3 horizontal aspect ratio landscape composition, masterpiece, 8k resolution, highly detailed, vivid illumination, spiritual islamic art heritage`;
          const imageUrl = `https://image.pollinations.ai/p/${encodeURIComponent(enhancedPrompt)}?width=1024&height=768&nologo=true&enhance=true&seed=${(partIndex + 1) * 1000 + sIdx * 111}`;
          return {
            ...slide,
            imageUrl
          };
        });

        setStoryPartSlides(prev => ({
          ...prev,
          [partIndex]: processedSlides
        }));
        setCurrentSlideIndex(0);
      } catch (innerErr) {
        console.error("Fatal error inside slides fallback:", innerErr);
      }
    } finally {
      setIsSlidesLoading(false);
      setPartSlidesLoading(prev => ({ ...prev, [partIndex]: false }));
    }
  };

  const fetchMiracleDetail = async (miracle: { name: string; detail: string }) => {
    setSelectedMiracle(miracle.name);
    setIsMiracleLoading(true);
    setMiracleDetail(null);
    try {
      const response = await generateContentAPI({
        model: "gemini-3.7-flash",
        contents: selectedProphet && 'isQuranStory' in selectedProphet
          ? `أخبرني بالتفصيل عن صورة التمكين الإلهي "${miracle.name}" في قصة ${selectedProphet.name}.
إليك معلومات إضافية للتوضيح: ${miracle.detail}
اشرح السياق وكيف تجلت قدرة الله، وما كان أثرها.
اجعل الأسلوب أدبياً وشيقاً ومختصراً (حوالي 150-200 كلمة).
استخدم تنسيق Markdown.` + getLangPrompt()
          : `أخبرني تفاصيل معجزة "${miracle.name}" التي أيد الله بها نبيه ${selectedProphet?.name}. 
إليك معلومات إضافية عن المعجزة: ${miracle.detail}
اشرح سياق المعجزة، وكيف حدثت، وما كان أثرها على القوم.
اجعل الأسلوب أدبياً وشيقاً ومختصراً (حوالي 150-200 كلمة).
استخدم تنسيق Markdown.` + getLangPrompt(),
      });
      setMiracleDetail(response.text || "عذراً، لم نتمكن من جلب تفاصيل المعجزة حالياً.");
    } catch (error: any) {
      console.log("Error fetching miracle detail:", error);
      setMiracleDetail(error?.message || "حدث خطأ أثناء جلب التفاصيل. يرجى المحاولة مرة أخرى.");
    } finally {
      setIsMiracleLoading(false);
    }
  };

  const fetchMiraclesExplanation = async (prophet: Prophet | QuranStory) => {
    if (!('miracles' in prophet)) return;
    setIsMiraclesLoading(true);
    setMiraclesExplanation(null);
    try {
      const response = await generateContentAPI({
        model: "gemini-3.7-flash",
        contents: prophet && 'isQuranStory' in prophet 
          ? `أخبرني بالتفصيل عن الدلالات الإيمانية لصور التمكين الإلهي في قصة ${prophet.name}.
لكل صورة، اذكر:
1. السياق (لماذا حدثت؟).
2. تفاصيل حدوثها.
3. أهميتها ودلالتها.
استخدم تنسيق Markdown مع عناوين واضحة.
اجعل الأسلوب أدبياً وبليغاً.` + getLangPrompt()
          : `أخبرني بالتفصيل عن الدلالات الإعجازية لمعجزات ${prophet.name}.
لكل معجزة، اذكر:
1. سياق المعجزة (لماذا حدثت؟).
2. تفاصيل حدوثها.
3. أهميتها ودلالتها.
استخدم تنسيق Markdown مع عناوين واضحة لكل معجزة.
اجعل الأسلوب أدبياً وبليغاً.` + getLangPrompt(),
      });
      setMiraclesExplanation(response.text || "عذراً، لم نتمكن من جلب تفاصيل المعجزات حالياً.");
    } catch (error: any) {
      console.log("Error fetching miracles explanation:", error);
      setMiraclesExplanation(error?.message || "حدث خطأ أثناء جلب تفاصيل المعجزات. يرجى المحاولة مرة أخرى.");
    } finally {
      setIsMiraclesLoading(false);
    }
  };

  const fetchAuthenticity = async (story: Prophet | QuranStory) => {
    setIsAuthenticityLoading(true);
    setAuthenticityText('');
    try {
      const response = await generateContentAPI({
        model: "gemini-3.7-flash",
        contents: `قم بالتحقق من صحة قصة ${story.name} واذكر مراجعها ومصادرها الموثوقة من القرآن الكريم، والسنة النبوية الصحيحة، أو كتب السيرة والتاريخ الإسلامي المعتمدة.
وضح ما هو ثابت وصحيح منها، وما هو من الإسرائيليات أو القصص الضعيفة التي لا أصل لها. استخدم تنسيق Markdown بأسلوب علمي منهجي وواضح.` + getLangPrompt(),
      });
      setAuthenticityText(response.text || "عذراً، لم نتمكن من جلب تفاصيل التوثيق حالياً.");
    } catch (error: any) {
      console.log("Error fetching authenticity:", error);
      setAuthenticityText(error?.message || "حدث خطأ أثناء جلب التفاصيل. يرجى المحاولة مرة أخرى.");
    } finally {
      setIsAuthenticityLoading(false);
    }
  };

  // Check the stored progress across all stories
  const checkRecentProgress = () => {
    const saved = localStorage.getItem('stories_reading_progress');
    const list: Array<{ id: string; name: string; partsCount: number; timestamp: number }> = [];
    let absoluteRecent = null;
    if (saved) {
      try {
        const progressMap = JSON.parse(saved);
        const entries = Object.entries(progressMap) as [string, any][];
        if (entries.length > 0) {
          // Sort by timestamp desc to find the most recent
          entries.sort((a, b) => b[1].timestamp - a[1].timestamp);
          
          const latestEntry = entries[0];
          const [id, value] = latestEntry;
          const item = PROPHETS.find(p => p.id === id) || QURAN_STORIES.find(p => p.id === id);
          if (item) {
            absoluteRecent = {
              id,
              name: item.name,
              partsCount: value.storyParts ? value.storyParts.length : 0,
              timestamp: value.timestamp
            };
            list.push(absoluteRecent);
            
            // Clean up all other stories' progress in localStorage to satisfy 'delete history for all other stories'
            if (entries.length > 1) {
              const cleanedMap = {
                [id]: value
              };
              localStorage.setItem('stories_reading_progress', JSON.stringify(cleanedMap));
            }
          }
        }
      } catch (e) {
        console.log(e);
      }
    }

    if (!absoluteRecent) {
      const lastId = localStorage.getItem('stories_last_read_id');
      if (lastId) {
        const item = PROPHETS.find(p => p.id === lastId) || QURAN_STORIES.find(p => p.id === lastId);
        if (item) {
          absoluteRecent = {
            id: item.id,
            name: item.name,
            partsCount: 1,
            timestamp: Date.now()
          };
          list.push(absoluteRecent);
        }
      }
    }

    setAllReadingProgress(list);
    setRecentProgress(absoluteRecent);
  };

  // Restore active reading progress
  const resumeRecentProgress = (prophetId: string) => {
    const item = PROPHETS.find(p => p.id === prophetId) || QURAN_STORIES.find(p => p.id === prophetId);
    if (item) {
      setSelectedProphet(item);
      setActiveTab('story');
      setQuizQuestions([]);
      setSelectedAnswers({});
      setQuizSubmitted(false);
      
      const saved = localStorage.getItem('stories_reading_progress');
      if (saved) {
        try {
          const progressMap = JSON.parse(saved);
          const progress = progressMap[prophetId];
          if (progress && progress.storyParts && progress.storyParts.length > 0) {
            setStoryParts(progress.storyParts);
            fetchMiraclesExplanation(item);
            fetchAuthenticity(item);
            return;
          }
        } catch (e) {
          console.log(e);
        }
      }
      
      // Fallback
      fetchStory(item);
      fetchMiraclesExplanation(item);
      fetchAuthenticity(item);
    }
  };

  // Delete saved reading session
  const clearRecentProgress = (prophetId: string) => {
    localStorage.removeItem('stories_reading_progress');
    localStorage.removeItem('stories_last_read_id');
    setRecentProgress(null);
    setAllReadingProgress([]);
  };

  // Auto-save progress whenever storyParts updates
  useEffect(() => {
    if (selectedProphet && storyParts.length > 0) {
      // Do not auto-save if is has empty error content
      if (storyParts.length === 1 && storyParts[0].content.startsWith("حدث خطأ")) return;
      
      try {
        const progressMap = {
          [selectedProphet.id]: {
            prophetId: selectedProphet.id,
            storyParts,
            timestamp: Date.now()
          }
        };
        localStorage.setItem('stories_reading_progress', JSON.stringify(progressMap));
      } catch (e) {
        console.log("Failed to auto-save story progress", e);
      }
    }
    checkRecentProgress();
  }, [storyParts, selectedProphet]);

  // Initial reading history check on mount
  useEffect(() => {
    checkRecentProgress();
  }, []);

  // Safe, instant fallback quiz generator with rich 5-question prophet-tailored quizzes
  const getFallbackQuiz = (prophet: any): QuizQuestion[] => {
    if (!prophet) return [];
    
    const pName = prophet.name || "النبي المبارك";
    const pTitle = prophet.title || "نبي الله ورسوله";
    const pPeople = prophet.people || "قومه ودعوته المباركة";
    const miracle1 = prophet.miracles?.[0] ? `${prophet.miracles[0].name}: ${prophet.miracles[0].detail}` : "المعجزات والآيات الربانية الشاهدة بالحق";
    const miracle2 = prophet.miracles?.[1] ? `${prophet.miracles[1].name}: ${prophet.miracles[1].detail}` : "التأييد والسكينة والنصر الإلهي المبارك";
    const lesson1 = prophet.lessons?.[0] || "التوكل المطلق على الله عز وجل والصبر العظيم على الشدائد";
    const lesson2 = prophet.lessons?.[1] || "الثبات السامي على المبادئ الإصلاحية والعمل الصالح";

    return [
      {
        question: `ما هو اللقب الأبرز والصفة الشريفة التي اقترنت بسيدنا ${pName} في سياق رسالته وسيرته؟`,
        options: [
          `${pTitle}`,
          "طلب السلطان والمتاع الدنيوي المجرد",
          "العزلة الكاملة وترك هداية العباد",
          "الاستسلام لليأس عند حدوث العقبات"
        ],
        correctIndex: 0,
        explanation: `لقد حظي سيدنا ${pName} بمكانة رفيعة وعالية، واقترن به عنوان (${pTitle}) دلالةً على شرفه واصطفاء الله تعالى له في هداية البشرية.`
      },
      {
        question: `إلى أي القوم أو البيئات أرسل الله سبحانه وتعالى سيدنا ${pName} ليبلغهم البينات وكلمة التوحيد؟`,
        options: [
          `${pPeople}`,
          "أمم يأجوج ومأجوج",
          "مجتمعات مادية بلا تاريخ بالكتب السماوية",
          "أقوام لم يتلقوا أي بلاغ إلهي"
        ],
        correctIndex: 0,
        explanation: `أرسل الله تعالى سيدنا ${pName} إلى (${pPeople}) داعياً إياهم لإخلاص العبادة لله وحده ونبذ الشرك والتمسك بالعدل والقيم السامية.`
      },
      {
        question: `ما هي أبرز المعجزات أو الدلائل الإلهية التي أيّد الله بها سيدنا ${pName} لتثبيت صدق نبوته؟`,
        options: [
          `${miracle1}`,
          "السعي وراء المفاخر المادية الدنيوية",
          "القهر المادي القسري بلا آية أو بينة",
          "الانسحاب والتخلي عن أمانة الدعوة"
        ],
        correctIndex: 0,
        explanation: `أيّد الله جل وعلا سيدنا ${pName} بالمعجزات البينات الشاهدة على قدرته الربانية، ومنها: ${miracle1}.`
      },
      {
        question: `ما هي أسمى الدروس والعبر المستفادة من سيرة ومسيرة سيدنا ${pName}؟`,
        options: [
          `${lesson1}`,
          "طلب الانتقام العاجل والتسرع بالحكم",
          "التنافس الدنيوي لجمع المتاع الزائل",
          "إهمال حقوق الضعفاء والمحتاجين"
        ],
        correctIndex: 0,
        explanation: `تتجلى أسمى العبر والدروس من سيرة سيدنا ${pName} في: ${lesson1} و${lesson2}.`
      },
      {
        question: `ما المغزى التربوي والأخلاقي الأعمق المستفاد من ختام قصة سيدنا ${pName}؟`,
        options: [
          "أن العاقبة للمتقين وأن اليقين والتوكل يثمران السكينة والتمكين الإلهي المبارك",
          "أن الغلبة الدائمة تكون للكثرة المادية الظالمة",
          "أن الصبر ليس له أثر في تغيير أحوال الأمم",
          "أن الدعوة رسالة محدودة لا تمتد عبر الأجيال"
        ],
        correctIndex: 0,
        explanation: `تؤكد سيرة سيدنا ${pName} أن الثبات على التوحيد والتمسك بمكارم الأخلاق يورث الفوز والرضا الإلهي والتمكين المبارك في الدنيا والآخرة.`
      }
    ];
  };

  // Translate active visible dynamic elements on-the-fly to selected non-Arabic language
  const [isTranslating, setIsTranslating] = useState(false);

  const translateActiveContent = async () => {
    if (appLanguage === 'ar') {
      alert("التطبيق باللغة العربية؛ وتعمل الترجمة الفورية بالذكاء المطور عند تبديل اللغة للغات الأخرى كالإنجليزية أو الإندونيسية أو الأردية! ✨");
      return;
    }

    haptic('medium');
    setIsTranslating(true);
    const targetLangName = LANGUAGES.find(l => l.code === appLanguage)?.name || appLanguage;

    try {
      // 1. Translate storyParts
      if (storyParts.length > 0) {
        const translatedParts = await Promise.all(
          storyParts.map(async (part) => {
            if (!part.content) return part;
            try {
              const res = await generateContentAPI({
                model: 'gemini-3.7-flash',
                contents: `Translate the following narrative about an Islamic prophet's biography exactly into ${targetLangName}. Keep the translation extremely respectful, elegant, literary, and faithful. Return ONLY the translated text, with no preamble, comments, or extra notes:
                
                ${part.content}`
              });
              const textOutput = res.text;
              
              let translatedTakeaway = part.takeaway;
              if (part.takeaway) {
                const tkRes = await generateContentAPI({
                  model: 'gemini-3.7-flash',
                  contents: `Translate this brief lesson/takeaway from a prophet's story into ${targetLangName}. Retain the direct spiritual value and wisdom. Return ONLY the translated sentence:
                  
                  ${part.takeaway}`
                });
                translatedTakeaway = tkRes.text || part.takeaway;
              }
              
              return {
                ...part,
                content: textOutput || part.content,
                takeaway: translatedTakeaway
              };
            } catch (err) {
              console.error("Story part single translation error:", err);
              return part;
            }
          })
        );
        setStoryParts(translatedParts);
      }

      // 2. Translate lessonsAdvice
      if (lessonsAdvice) {
        try {
          const res = await generateContentAPI({
            model: 'gemini-3.7-flash',
            contents: `Translate this spiritual and personal guiding advice exactly into ${targetLangName}. Keep the wording deeply empathetic and faithful. Return ONLY the translation:
            
            ${lessonsAdvice}`
          });
          if (res.text) setLessonsAdvice(res.text);
        } catch (err) {
          console.error("lessonsAdvice translation error:", err);
        }
      }

      // 3. Translate chatLogs (messages)
      if (chatLogs.length > 1) { // Skip default first message or update everything
        const translatedChats = await Promise.all(
          chatLogs.map(async (msg) => {
            if (msg.sender === 'user') return msg;
            try {
              const res = await generateContentAPI({
                model: 'gemini-3.7-flash',
                contents: `Translate this spiritual counselor AI response from Arabic into ${targetLangName} accurately, maintaining its high-fidelity Islamic respect and phrasing. Return ONLY the translated message:
                
                ${msg.text}`
              });
              return {
                ...msg,
                text: res.text || msg.text
              };
            } catch (err) {
              return msg;
            }
          })
        );
        setChatLogs(translatedChats);
      }

      // 4. Translate quizQuestions
      if (quizQuestions.length > 0) {
        const translatedQuiz = await Promise.all(
          quizQuestions.map(async (q) => {
            try {
              const res = await generateContentAPI({
                model: 'gemini-3.7-flash',
                contents: `Translate the following quiz question structure into ${targetLangName}.
                Original:
                Question: ${q.question}
                Options: ${q.options.join(" | ")}
                Explanation: ${q.explanation}

                You must return exactly a valid JSON object matching the input structure, with no markdown code blocks around it:
                {
                  "question": "translated question",
                  "options": ["translated opt 1", "translated opt 2", "translated opt 3", "translated opt 4"],
                  "explanation": "translated explanation text"
                }`
              });
              
              const cleanedText = res.text.replace(/```json/i, "").replace(/```/g, "").trim();
              const parsed = JSON.parse(cleanedText);
              return {
                ...q,
                question: parsed.question || q.question,
                options: parsed.options || q.options,
                explanation: parsed.explanation || q.explanation
              };
            } catch (err) {
              console.error("Quiz translation error:", err);
              return q;
            }
          })
        );
        setQuizQuestions(translatedQuiz);
      }

    } catch (err) {
      console.error("Global translation error:", err);
    } finally {
      setIsTranslating(false);
    }
  };

  // Generate highly personalized interactive quizzes with zero initial lag
  const generateQuizForProphet = async () => {
    if (!selectedProphet) return;
    
    // Instantly load rich questions so the quiz opens in 0ms!
    const instantQuestions = getFallbackQuiz(selectedProphet);
    setQuizQuestions(instantQuestions);
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setQuizEvaluation(null);
    setIsQuizLoading(false); // Instantly ready!

    try {
      const response = await generateContentAPI({
        model: "gemini-3.7-flash", // Super fast model
        contents: selectedProphet && 'isQuranStory' in selectedProphet
          ? `أنت معلم وأكاديمي وباحث روحي إسلامي بليغ. يرجى توليد اختبار تفاعلي فكري وممتع يتكون من 5 أسئلة متعددة الخيارات حول تفاصيل وصور التمكين الإلهي والدروس المستفادة والآيات المتعلقة بقصة ${selectedProphet.name}.
تأكد من أن الأسئلة ممتعة، تغذي روح التدبر وتتطرق للتفاصيل الرفيعة والأثر الأخلاقي لتلك القصة المباركة.
لكل سؤال، قم بابتداع 4 خيارات واضحة باللغة العربية الفصحى البليغة، مع تحديد مؤشر الإجابة الصحيحة (رقم صحيح من 0 إلى 3)، بالإضافة إلى كتابة شرح تفصيلي رائع وبليغ لتثبييت معلومة الجواب لدى القارئ بأسلوب تربوي بليغ ممتع.
يجب أن ترجع النتيجة ككائن JSON ملتزم تماماً بالبنية والخصائص المحددة في المخطط (Response Schema).` + getLangPrompt()
          : `أنت معلم وأكاديمي وباحث روحي إسلامي بليغ. يرجى توليد اختبار تفاعلي فكري وممتع يتكون من 5 أسئلة متعددة الخيارات حول سيرة وتفاصيل قصص ومعجزات والدروس المستفادة والآيات المتعلقة بسيدنا ${selectedProphet.name}.
تأكد من أن الأسئلة ممتعة، تغذي روح التدبر وتتطرق للتفاصيل الرفيعة والمعجزات والأثر الأخلاقي لحياته المباركة.
لكل سؤال، قم بابتداع 4 خيارات واضحة باللغة العربية الفصحى البليغة، مع تحديد مؤشر الإجابة الصحيحة (رقم صحيح من 0 إلى 3)، بالإضافة إلى كتابة شرح تفصيلي رائع وبليغ لتثبييت معلومة الجواب لدى القارئ بأسلوب تربوي بليغ ممتع.
يجب أن ترجع النتيجة ككائن JSON ملتزم تماماً بالبنية والخصائص المحددة في المخطط (Response Schema).` + getLangPrompt(),
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              questions: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    question: { type: "STRING", description: "نص السؤال بأسلوب شيق ومحفز للذكاء" },
                    options: {
                      type: "ARRAY",
                      items: { type: "STRING" },
                      description: "4 خيارات متباينة للإجابة ومنسقة"
                    },
                    correctIndex: { type: "INTEGER", description: "مؤشر الخيار الصحيح من 0 إلى 3" },
                    explanation: { type: "STRING", description: "شرح تدبري معاصر رائع ومفصل لتعليم القارئ وتثبيت الفهم لديه" }
                  },
                  required: ["question", "options", "correctIndex", "explanation"]
                }
              }
            },
            required: ["questions"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      if (data.questions && Array.isArray(data.questions) && data.questions.length > 0) {
        setQuizQuestions(data.questions);
      }
    } catch (error) {
      console.log("Quiz background refresh handled, retaining instant questions");
    }
  };

  const handleSelectProphet = (prophet: Prophet | QuranStory) => {
    haptic('medium');
    stopAudio();
    setSelectedProphet(prophet);
    setActiveTab('story');
    setExploreMode('text');
    setActiveSlideshowPartIndex(0);
    setStoryPartSlides({});
    setCurrentSlideIndex(0);
    setQuizQuestions([]);
    setSelectedAnswers({});
    setQuizSubmitted(false);
    
    // Auto-restore reading progress if it is present
    const saved = localStorage.getItem('stories_reading_progress');
    let hasLoadedSaved = false;
    if (saved) {
      try {
        const progressMap = JSON.parse(saved);
        const progress = progressMap[prophet.id];
        if (progress && progress.storyParts && progress.storyParts.length > 0) {
          setStoryParts(progress.storyParts);
          hasLoadedSaved = true;
        }
      } catch (e) {
        console.log(e);
      }
    }

    if (!hasLoadedSaved) {
      fetchStory(prophet);
    }
    
    fetchMiraclesExplanation(prophet);
    fetchAuthenticity(prophet);
  };

  const shareStory = (e: React.MouseEvent | null, story: any) => {
    if (e) e.stopPropagation();
    haptic('light');
    const appUrl = window.location.origin + window.location.pathname;
    const textToShare = `📖 قصة ${story.name} (${story.title || 'من قصص سدرة المنتهى'})\n\n${story.description}\n\nتابع القصة كاملة وتدبر آياتها وعبرها العظيمة عبر تطبيق سدرة المنتهى:\n${appUrl}`;
    
    if (navigator.share) {
      navigator.share({
        title: `سدرة المنتهى - قصة ${story.name}`,
        text: textToShare,
        url: appUrl
      }).catch(() => {
        navigator.clipboard.writeText(textToShare).catch(() => {});
        setCopiedId(`share-${story.id}`);
        setTimeout(() => setCopiedId(null), 2000);
      });
    } else {
      navigator.clipboard.writeText(textToShare).catch(() => {});
      setCopiedId(`share-${story.id}`);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const shareVerse = (e: React.MouseEvent | null, verse: any) => {
    if (e) e.stopPropagation();
    haptic('light');
    const appUrl = window.location.origin + window.location.pathname;
    const textToShare = `✨ { ${verse.text} } [سورة ${verse.surah} - آية ${verse.verseNumber}]\n\nالبيان والتفسير:\n${verse.explanation}\n\nتأمل الآيات والدروس عبر تطبيق سدرة المنتهى:\n${appUrl}`;
    
    if (navigator.share) {
      navigator.share({
        title: `سدرة المنتهى - آية من الذكر الحكيم`,
        text: textToShare,
        url: appUrl
      }).catch(() => {
        navigator.clipboard.writeText(textToShare).catch(() => {});
        setCopiedId(`share-${verse.id}`);
        setTimeout(() => setCopiedId(null), 2000);
      });
    } else {
      navigator.clipboard.writeText(textToShare).catch(() => {});
      setCopiedId(`share-${verse.id}`);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  // Synchronizers for Bookmarks & Story Bookmarks
  useEffect(() => {
    localStorage.setItem('prophet_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('story_bookmarks', JSON.stringify(storyBookmarks));
  }, [storyBookmarks]);

  const toggleStoryBookmark = (text: string) => {
    if (!selectedProphet) return;
    haptic('light');
    
    const existingIndex = storyBookmarks.findIndex(b => b.text === text && b.prophetId === selectedProphet.id);
    if (existingIndex !== -1) {
      setStoryBookmarks(prev => prev.filter((_, i) => i !== existingIndex));
    } else {
      const newBookmark: StoryBookmark = {
        id: Math.random().toString(36).substr(2, 9),
        prophetId: selectedProphet.id,
        prophetName: selectedProphet.name,
        text,
        timestamp: Date.now()
      };
      setStoryBookmarks(prev => [newBookmark, ...prev]);
    }
  };

  const toggleBookmark = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    haptic('light');
    setBookmarks(prev => 
      prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]
    );
  };

  const handleBack = () => {
    haptic('light');
    stopAudio();
    setSelectedProphet(null);
    setStoryParts([]);
    setMiraclesExplanation(null);
    setActiveTab('story');
    setActiveService(null);
    setSelectedStoryline(null);
    setShowStoryBookmarks(false);
  };

  const ShareModal = () => {
    const url = window.location.href;
    const title = selectedProphet 
      ? `اقرأ قصة ${selectedProphet.name} على تطبيق سدرة المنتهى`
      : "تطبيق سدرة المنتهى - رحلة في سير المرسلين وقصص القرآن";

    const shareOptions = [
      {
        name: 'واتساب',
        icon: <MessageCircle className="w-5 h-5" />,
        color: 'bg-[#25D366]',
        action: () => window.open(`https://wa.me/?text=${encodeURIComponent(title + " " + url)}`, '_blank')
      },
      {
        name: 'تيليجرام',
        icon: <Send className="w-5 h-5" />,
        color: 'bg-[#0088cc]',
        action: () => window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, '_blank')
      },
      {
        name: 'نسخ الرابط',
        icon: copiedId === 'modal-link' ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />,
        color: 'bg-stone-800',
        action: () => {
          navigator.clipboard.writeText(url);
          setCopiedId('modal-link');
          setTimeout(() => setCopiedId(null), 2000);
        }
      }
    ];

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm"
        onClick={() => setShowShareModal(false)}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="bg-white w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          <div className="p-8 text-center">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-stone-800">مشاركة التطبيق</h3>
              <button 
                onClick={() => setShowShareModal(false)}
                className="p-2 hover:bg-stone-100 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-stone-400" />
              </button>
            </div>

            <div className="bg-stone-50 p-6 rounded-3xl mb-8 flex flex-col items-center gap-4 border border-stone-100">
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100">
                <QRCodeSVG value={url} size={150} />
              </div>
              <p className="text-stone-500 text-sm font-medium flex items-center gap-2">
                <QrCode className="w-4 h-4" />
                امسح الكود للمشاركة السريعة
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {shareOptions.map((option, i) => (
                <button
                  key={`share-option-${option.name || i}-${i}`}
                  onClick={() => {
                    haptic('light');
                    option.action();
                  }}
                  className="flex flex-col items-center gap-2 group"
                >
                  <div className={cn(
                    "w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg transition-all group-hover:scale-110 group-active:scale-95",
                    option.color
                  )}>
                    {option.icon}
                  </div>
                  <span className="text-xs font-bold text-stone-600">{option.name}</span>
                </button>
              ))}
            </div>
          </div>
          
          <div className="bg-stone-50 p-6 text-center border-t border-stone-100">
            <p className="text-stone-400 text-xs leading-relaxed">
              "الدال على الخير كفاعله" <br />
              ساهم في نشر قصص الأنبياء لتعم الفائدة
            </p>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  const copyToClipboard = async (text: string, id: string) => {
    haptic('light');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.log('Failed to copy:', err);
    }
  };

  const shareContent = async (text: string) => {
    haptic('light');
    if (navigator.share) {
      try {
        await navigator.share({
          title: `سدرة المنتهى - ${selectedProphet?.name}`,
          text: text,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      copyToClipboard(text, 'share-fallback');
    }
  };

  const factCheckStoryPart = async (text: string) => {
    haptic('medium');
    if (factCheckResults[text]) {
      setFactCheckResults(prev => {
        const next = { ...prev };
        delete next[text];
        return next;
      });
      return;
    }

    setFactCheckResults(prev => ({ ...prev, [text]: { result: '', isLoading: true } }));

    try {
      const response = await generateContentAPI({
        model: "gemini-3.7-flash",
        contents: `قم بمراجعة وتدقيق النص التالي من قصة ${selectedProphet?.name} من الناحية التاريخية والدينية (وفقاً للمصادر الإسلامية المعتبرة).
النص: "${text}"

المطلوب:
1. تأكيد صحة المعلومات الواردة.
2. ذكر المصادر أو السياق التاريخي/الديني الداعم.
3. تصحيح أي التباس إن وجد.

اجعل الرد موجزاً ومركزاً ومفيداً (حوالي 100-150 كلمة).
استخدم تنسيق Markdown.` + getLangPrompt(),
      });

      setFactCheckResults(prev => ({
        ...prev,
        [text]: { result: response.text || "تعذر الحصول على نتيجة التدقيق.", isLoading: false }
      }));
    } catch (error: any) {
      console.log("Error fact checking:", error);
      setFactCheckResults(prev => ({
        ...prev,
        [text]: { result: error?.message || "حدث خطأ أثناء محاولة التدقيق. يرجى المحاولة مرة أخرى.", isLoading: false }
      }));
    }
  };

  const extractText = (children: any): string => {
    if (typeof children === 'string') return children;
    if (Array.isArray(children)) return children.map(extractText).join('');
    if (children?.props?.children) return extractText(children.props.children);
    return '';
  };

  const getStorylineIcon = (iconName: string) => {
    switch (iconName) {
      case 'Star': return <Star className="w-5 h-5" />;
      case 'Sunrise': return <Sunrise className="w-5 h-5" />;
      case 'Compass': return <Compass className="w-5 h-5" />;
      case 'Heart': return <Heart className="w-5 h-5" />;
      case 'Scroll': return <Scroll className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  const handleSendProphetVoiceMessage = async (speechToText?: string) => {
    const textToSend = speechToText || prophetVoiceInput;
    if (!textToSend.trim() || !selectedProphet) return;

    haptic('medium');
    const pId = selectedProphet.id;
    const userMessage = {
      sender: 'user' as const,
      text: textToSend,
      timestamp: Date.now()
    };

    setProphetVoiceChatLogs(prev => ({
      ...prev,
      [pId]: [...(prev[pId] || []), userMessage]
    }));
    setProphetVoiceInput('');
    setIsProphetVoiceLoading(true);

    try {
      const isQuranStory = 'isQuranStory' in selectedProphet;
      const prophetName = selectedProphet.name;
      const systemInstruction = isQuranStory
        ? `أنت تمثل شخصية مرشد ومعلم روحاني وباحث إسلامي يعلم قصة وصور التمكين الإلهي والدروس الإيمانية لقصة "${prophetName}". أجب بوقار وطمأنينة وعلم شرعي مستنداً إلى القرآن والسيرة بلغة عربية فصيحة بليغة وميسرة.`
        : `أنت تمثل شخصية مرشد ومعلم روحاني وباحث إسلامي يعلم سيرة وقصص ومعجزات والدروس المستفادة والآيات المتعلقة بسيدنا "${prophetName}". أجب بوقار وطمأنينة وعلم شرعي مستنداً إلى القرآن والسيرة بلغة عربية فصيحة بليغة وميسرة.`;

      const history = (prophetVoiceChatLogs[pId] || []).map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));

      const res = await generateContentAPI({
        model: "gemini-3.7-flash",
        contents: [
          ...history,
          { parts: [{ text: textToSend }] }
        ],
        config: {
          systemInstruction
        }
      });

      const assistantText = res.text || "عذراً، لم أستطع استيعاب ذلك الإرشاد الروحاني حالياً.";

      const assistantMessage = {
        sender: 'assistant' as const,
        text: assistantText,
        timestamp: Date.now()
      };

      setProphetVoiceChatLogs(prev => ({
        ...prev,
        [pId]: [...(prev[pId] || []), assistantMessage]
      }));

      readAloud(assistantText, `prophetvoice-${pId}-${Date.now()}`);

    } catch (err) {
      console.error(err);
      const errorMessage = {
        sender: 'assistant' as const,
        text: "حدث خطأ أثناء محاولة الاتصال بمجلس المعرفة والتدبر. يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى.",
        timestamp: Date.now()
      };
      setProphetVoiceChatLogs(prev => ({
        ...prev,
        [pId]: [...(prev[pId] || []), errorMessage]
      }));
    } finally {
      setIsProphetVoiceLoading(false);
    }
  };

  const handleSendSmartChatMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt || chatInput;
    if (!textToSend.trim()) return;

    haptic('medium');
    const userMessage = {
      sender: 'user' as const,
      text: textToSend,
      timestamp: Date.now()
    };

    setChatLogs(prev => [...prev, userMessage]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const systemInstruction = `أنت تمثل "مجلس العلم" - الرفيق والموجه الروحي الذكي والباحث الإسلامي المتخصص في سيرة وتفاصيل قصص ومعجزات الأنبياء، والآيات المتعلقة بها. أجب بوقار وطمأنينة وعلم شرعي مستنداً إلى القرآن والسيرة بلغة عربية فصيحة بليغة وميسرة لتوجيه وتدبر السائل في أمور دينه وحث همته وتوثيق إيمانه بالوصايا النبوية.`;

      const history = chatLogs.slice(-10).map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));

      const res = await generateContentAPI({
        model: "gemini-3.7-flash",
        contents: [
          ...history,
          { parts: [{ text: textToSend }] }
        ],
        config: {
          systemInstruction
        }
      });

      const assistantText = res.text || "عذراً، لم أستطع صياغة التوجيه والتدبر حالياً. يرجى إعادة توجيه سؤالك.";

      const assistantMessage = {
        sender: 'assistant' as const,
        text: assistantText,
        timestamp: Date.now()
      };

      setChatLogs(prev => [...prev, assistantMessage]);
      readAloud(assistantText, `smartchat-${Date.now()}`);

    } catch (err) {
      console.error(err);
      const errorMessage = {
        sender: 'assistant' as const,
        text: "حدث خطأ أثناء الاتصال بمجلس المعرفة الذكي. يرجى محاولة السؤال مرة أخرى لاحقاً.",
        timestamp: Date.now()
      };
      setChatLogs(prev => [...prev, errorMessage]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleSaveDiaryNote = () => {
    if (!diaryTitle.trim() || !diaryContent.trim()) return;

    haptic('medium');
    const newNote = {
      id: Date.now().toString(),
      title: diaryTitle.trim(),
      content: diaryContent.trim(),
      tag: diaryTag,
      timestamp: Date.now()
    };

    const updatedNotes = [newNote, ...diaryNotes];
    setDiaryNotes(updatedNotes);
    localStorage.setItem('sidrat_private_diary', JSON.stringify(updatedNotes));

    setDiaryTitle('');
    setDiaryContent('');
    alert("تم حفظ وتثبيت الخاطرة الإيمانية بنجاح في مفكرتك الخاصة!");
  };

  const handleDeleteDiaryNote = (id: string) => {
    haptic('light');
    const updatedNotes = diaryNotes.filter(note => note.id !== id);
    setDiaryNotes(updatedNotes);
    localStorage.setItem('sidrat_private_diary', JSON.stringify(updatedNotes));
  };

  const toggleProphetVoiceAssistant = () => {
    haptic('medium');
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setProphetVoiceError('ميزة التعرف على الصوت غير مدعومة في متصفحك الحالي. يرجى تصفح التطبيق عبر جوجل كروم أو سفاري.');
      return;
    }

    try {
      if (isProphetVoiceListening) {
        if (prophetRecognitionRef.current) {
          prophetRecognitionRef.current.stop();
        }
        setIsProphetVoiceListening(false);
      } else {
        setProphetVoiceError('');
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = 'ar-SA';

        rec.onstart = () => {
          setIsProphetVoiceListening(true);
        };

        rec.onresult = (event: any) => {
          const speechToText = event.results[0][0].transcript;
          setProphetVoiceInput(speechToText);
          handleSendProphetVoiceMessage(speechToText);
        };

        rec.onerror = (event: any) => {
          console.error('[Prophet Voice Assistant Error]', event);
          if (event.error === 'not-allowed') {
            setProphetVoiceError('الوصول للميكروفون مرفوض. يرجى تفعيل صلاحية الميكروفون لتمكين المحاورة الصوتية.');
          } else {
            setProphetVoiceError(`حدث خطأ أثناء الاستماع: ${event.error}`);
          }
          setIsProphetVoiceListening(false);
        };

        rec.onend = () => {
          setIsProphetVoiceListening(false);
        };

        prophetRecognitionRef.current = rec;
        rec.start();
      }
    } catch (err: any) {
      console.error(err);
      setIsProphetVoiceListening(false);
    }
  };

  const CardCreatorView = () => {
    const themeMap = {
      emerald: {
        name: 'رياض الزمرد 🍃',
        background: 'linear-gradient(135deg, #0A221C 0%, #123C32 100%)',
        color: '#E6C27A',
        borderColor: '#CBA135',
        accentColor: '#CBA135',
        watermarkColor: '#8d9894',
        previewDot: 'bg-emerald-900 border-amber-400'
      },
      parchment: {
        name: 'الصحيفة العتيقة 📜',
        background: 'linear-gradient(135deg, #F5F2EB 0%, #E8E2D2 100%)',
        color: '#2C251C',
        borderColor: '#8C7A5E',
        accentColor: '#B09774',
        watermarkColor: '#8C7A5E',
        previewDot: 'bg-amber-100 border-amber-700'
      },
      twilight: {
        name: 'سكون الغسق 🌌',
        background: 'linear-gradient(135deg, #090B10 0%, #141A29 100%)',
        color: '#E2E8F0',
        borderColor: '#4A5568',
        accentColor: '#38BDF8',
        watermarkColor: '#64748B',
        previewDot: 'bg-slate-900 border-sky-400'
      },
      darkgold: {
        name: 'التبر والذهب ⚜️',
        background: 'linear-gradient(135deg, #1C170C 0%, #2D2513 100%)',
        color: '#F3E5AB',
        borderColor: '#D4AF37',
        accentColor: '#FFDF00',
        watermarkColor: '#B09774',
        previewDot: 'bg-[#1C170C] border-yellow-400'
      },
      royal_burgundy: {
        name: 'المحمل الملكي 🍷',
        background: 'linear-gradient(135deg, #1F070B 0%, #3B0D15 100%)',
        color: '#F7D070',
        borderColor: '#D4AF37',
        accentColor: '#E6C27A',
        watermarkColor: '#B09774',
        previewDot: 'bg-rose-950 border-amber-400'
      },
      midnight_sapphire: {
        name: 'ياقوت الليل 💎',
        background: 'linear-gradient(135deg, #050E1E 0%, #0F2546 100%)',
        color: '#E2E8F0',
        borderColor: '#94A3B8',
        accentColor: '#38BDF8',
        watermarkColor: '#64748B',
        previewDot: 'bg-blue-950 border-sky-300'
      },
      pearl_marble: {
        name: 'الرخام الناصع 🕊️',
        background: 'linear-gradient(135deg, #FAF8F5 0%, #EFECE6 100%)',
        color: '#1C1917',
        borderColor: '#B45309',
        accentColor: '#D97706',
        watermarkColor: '#78350F',
        previewDot: 'bg-stone-100 border-amber-600'
      },
      sunset_amber: {
        name: 'شفق الكهرمان 🌅',
        background: 'linear-gradient(135deg, #1C0A00 0%, #3D1C06 100%)',
        color: '#FED7AA',
        borderColor: '#F97316',
        accentColor: '#F59E0B',
        watermarkColor: '#D97706',
        previewDot: 'bg-orange-950 border-amber-500'
      }
    };

    const sanitizeDataUrl = (url: string): string => {
      if (!url) return url;
      return url.replace(/^data:image\/([a-zA-Z0-9+-]+);.*?(base64,)/i, 'data:image/$1;$2');
    };

    const drawFallbackCanvas = (): string => {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 1200;
      const ctx = canvas.getContext('2d');
      if (!ctx) return '';

      // Background Gradient
      const grad = ctx.createLinearGradient(0, 0, 1200, 1200);
      grad.addColorStop(0, '#0A221C');
      grad.addColorStop(1, '#123C32');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1200, 1200);

      // Outer Gold Border
      ctx.strokeStyle = '#CBA135';
      ctx.lineWidth = 10;
      ctx.strokeRect(30, 30, 1140, 1140);

      // Inner Gold Border
      ctx.strokeStyle = 'rgba(203, 161, 53, 0.4)';
      ctx.lineWidth = 2;
      ctx.strokeRect(45, 45, 1110, 1110);

      // Header Title
      ctx.fillStyle = '#E6C27A';
      ctx.font = 'bold 28px Tajawal, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('بطاقة مباركة للذكر والتدبر', 1110, 100);

      ctx.textAlign = 'left';
      ctx.fillText(cardWatermark || 'سدرة المنتهى 🍃', 90, 100);

      // Divider line
      ctx.strokeStyle = 'rgba(203, 161, 53, 0.2)';
      ctx.beginPath();
      ctx.moveTo(90, 125);
      ctx.lineTo(1110, 125);
      ctx.stroke();

      // Main Text
      ctx.fillStyle = '#E6C27A';
      ctx.font = `${Math.max(30, cardFontSize * 1.5)}px Amiri, serif`;
      ctx.textAlign = 'center';

      const text = cardText || '«أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ»';
      const words = text.split(' ');
      let line = '';
      let y = 480;
      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > 900 && n > 0) {
          ctx.fillText(line, 600, y);
          line = words[n] + ' ';
          y += 75;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, 600, y);

      // Source
      ctx.fillStyle = '#CBA135';
      ctx.font = 'bold 28px Tajawal, sans-serif';
      ctx.fillText(`— ${cardSource || 'سدرة المنتهى'}`, 600, y + 110);

      // Footer divider
      ctx.strokeStyle = 'rgba(203, 161, 53, 0.2)';
      ctx.beginPath();
      ctx.moveTo(90, 1080);
      ctx.lineTo(1110, 1080);
      ctx.stroke();

      // Footer branding
      ctx.fillStyle = '#A2ADA7';
      ctx.font = 'bold 22px Tajawal, sans-serif';
      ctx.fillText('صُمّمت في تطبيق "سدرة المنتهى" للأثر والهدى 🍃', 600, 1120);

      return canvas.toDataURL('image/png', 1.0);
    };

    const captureCardImage = async (elementId: string = 'printable-quote-card'): Promise<string> => {
      const cardElement = document.getElementById(elementId);

      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch (_) {}
      }

      await new Promise((r) => setTimeout(r, 120));

      let rawUrl = '';

      if (cardElement) {
        // Primary engine: html2canvas with 3x scale
        try {
          const canvas = await html2canvas(cardElement, {
            scale: 3, // Ultra HD 3x resolution
            useCORS: true,
            allowTaint: true,
            backgroundColor: null,
            logging: false,
            scrollX: 0,
            scrollY: 0,
            onclone: (clonedDoc) => {
              const clonedCard = clonedDoc.getElementById(elementId);
              if (clonedCard) {
                clonedCard.style.transform = 'none';
                clonedCard.style.boxShadow = 'none';
                clonedCard.style.margin = '0 auto';
                const paras = clonedCard.querySelectorAll('p');
                paras.forEach((p) => {
                  p.style.maxHeight = 'none';
                  p.style.overflow = 'visible';
                });
              }
            },
          });
          rawUrl = canvas.toDataURL('image/png', 1.0);
        } catch (err) {
          console.warn("html2canvas capture warning, falling back to html-to-image:", err);
        }

        if (!rawUrl || rawUrl.length < 2000) {
          try {
            // Fallback engine: html-to-image toPng
            rawUrl = await toPng(cardElement, {
              quality: 1.0,
              pixelRatio: 3,
              cacheBust: true,
              includeQueryParams: true,
              style: {
                transform: 'none',
                boxShadow: 'none',
              },
            });
          } catch (err2) {
            console.warn("html-to-image fallback error:", err2);
          }
        }
      }

      // Safe 2D Canvas fallback if DOM capture yields invalid string
      if (!rawUrl || rawUrl.length < 2000) {
        rawUrl = drawFallbackCanvas();
      }

      return sanitizeDataUrl(rawUrl);
    };

    const generateAndDownloadHD = async (targetId: string | unknown = 'printable-quote-card') => {
      try {
        haptic('medium');
        setIsGeneratingCard(true);
        const id = typeof targetId === 'string' ? targetId : 'printable-quote-card';
        const dataUrl = await captureCardImage(id);

        if (!dataUrl) {
          throw new Error("فشل إنشاء صورة البطاقة");
        }

        // Convert base64 data URL to Blob for reliable cross-browser / iframe download
        let blob: Blob;
        if (dataUrl.startsWith('data:')) {
          const res = await fetch(dataUrl);
          blob = await res.blob();
        } else {
          blob = new Blob([dataUrl], { type: 'image/png' });
        }

        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `sidrat_al_muntaha_hd_card_${Date.now()}.png`;
        link.href = objectUrl;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setTimeout(() => URL.revokeObjectURL(objectUrl), 3000);
      } catch (error) {
        console.error("Error generating quote card image:", error);
        alert("حدث خطأ أثناء تنزيل صورة البطاقة، يرجى إعادة المحاولة.");
      } finally {
        setIsGeneratingCard(false);
      }
    };

    const generateAndDownloadPDF = async (targetId: string | unknown = 'printable-quote-card') => {
      try {
        haptic('medium');
        setIsGeneratingCard(true);
        const id = typeof targetId === 'string' ? targetId : 'printable-quote-card';
        const rawDataUrl = await captureCardImage(id);
        const dataUrl = sanitizeDataUrl(rawDataUrl);

        // Load into HTML Image element to safely extract dimensions and ensure valid image render
        const img = new Image();
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error("Failed to load image for PDF"));
          img.src = dataUrl;
        });

        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const imgWidth = img.naturalWidth || 800;
        const imgHeight = img.naturalHeight || 800;
        const pdfHeight = (imgHeight * pdfWidth) / imgWidth;
        const xOffset = 0;
        const yOffset = Math.max(0, (pdf.internal.pageSize.getHeight() - pdfHeight) / 2);

        // Pass clean image format to avoid UNKNOWN type error in jsPDF
        const format = dataUrl.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
        pdf.addImage(dataUrl, format, xOffset, yOffset, pdfWidth, pdfHeight);
        pdf.save(`sidrat_al_muntaha_card_${Date.now()}.pdf`);
      } catch (error) {
        console.error("Error generating quote card PDF:", error);
        alert("حدث خطأ أثناء إنشاء ملف PDF، يرجى إعادة المحاولة.");
      } finally {
        setIsGeneratingCard(false);
      }
    };

    const theme = themeMap[cardTheme] || themeMap.emerald;

    const renderDecorIcon = () => {
      switch (cardDecorIcon) {
        case 'scroll':
          return <ScrollText className="w-5 h-5" />;
        case 'compass':
          return <Compass className="w-5 h-5" />;
        case 'star':
          return <OfficialLogoIcon className="w-5 h-5" />;
        case 'book':
          return <BookOpen className="w-5 h-5" />;
        case 'mihrab':
          return (
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current" strokeWidth="1.5">
              <path d="M4 21V10C4 5.5 7.5 2 12 2C16.5 2 20 5.5 20 10V21" />
              <path d="M8 21V12C8 9.8 9.8 8 12 8C14.2 8 16 9.8 16 12V21" />
              <path d="M12 2V5" />
            </svg>
          );
        case 'crescent':
          return (
            <div className="flex items-center gap-1">
              <Moon className="w-5 h-5" />
              <Star className="w-3 h-3 fill-current" />
            </div>
          );
        case 'lantern':
          return (
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current" strokeWidth="1.5">
              <path d="M12 2V5" />
              <path d="M7 8L12 5L17 8L18 15L12 19L6 15L7 8Z" />
              <path d="M12 19V22" />
              <circle cx="12" cy="12" r="2" fill="currentColor" />
            </svg>
          );
        case 'basmala':
          return <span className="font-['Amiri'] font-black text-lg tracking-wider">﷽</span>;
        case 'kaaba':
          return (
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current" strokeWidth="1.5">
              <rect x="4" y="5" width="16" height="15" rx="2" />
              <line x1="4" y1="9" x2="20" y2="9" strokeWidth="2" />
              <rect x="9" y="13" width="6" height="7" fill="currentColor" opacity="0.3" />
            </svg>
          );
        case 'palm':
          return (
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current" strokeWidth="1.5">
              <path d="M12 22V10" strokeWidth="2" />
              <path d="M12 10C9 6 4 7 2 9C5 11 9 11 12 10Z" />
              <path d="M12 10C15 6 20 7 22 9C19 11 15 11 12 10Z" />
              <path d="M12 10C10 4 6 2 4 2C5 5 8 8 12 10Z" />
              <path d="M12 10C14 4 18 2 20 2C19 5 16 8 12 10Z" />
            </svg>
          );
        case 'rosary':
          return (
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current" strokeWidth="1.5">
              <circle cx="12" cy="7" r="5" strokeDasharray="2,2" />
              <path d="M12 12V18" />
              <circle cx="12" cy="19" r="1.5" fill="currentColor" />
            </svg>
          );
        default:
          return null;
      }
    };

    const renderFrameOverlays = () => {
      switch (cardFrameStyle) {
        case 'classic':
          return (
            <>
              <div className="absolute inset-4 border pointer-events-none" style={{ borderColor: theme.borderColor, opacity: 0.25, borderRadius: '16px' }} />
              <div className="absolute top-3.5 right-3.5 w-6 h-6 border-t border-r pointer-events-none" style={{ borderColor: theme.accentColor, opacity: 0.4 }} />
              <div className="absolute top-3.5 left-3.5 w-6 h-6 border-t border-l pointer-events-none" style={{ borderColor: theme.accentColor, opacity: 0.4 }} />
              <div className="absolute bottom-3.5 right-3.5 w-6 h-6 border-b border-r pointer-events-none" style={{ borderColor: theme.accentColor, opacity: 0.4 }} />
              <div className="absolute bottom-3.5 left-3.5 w-6 h-6 border-b border-l pointer-events-none" style={{ borderColor: theme.accentColor, opacity: 0.4 }} />
            </>
          );
        case 'modern':
          return <div className="absolute inset-4 border-2 border-dashed pointer-events-none" style={{ borderColor: theme.borderColor, opacity: 0.3, borderRadius: '16px' }} />;
        case 'gold_ornament':
          return (
            <>
              <div className="absolute inset-5 border pointer-events-none" style={{ borderColor: theme.borderColor, opacity: 0.25, borderRadius: '8px' }} />
              <div className="absolute inset-3 border-2 border-double pointer-events-none" style={{ borderColor: theme.borderColor, opacity: 0.45, borderRadius: '20px' }} />
              <div className="absolute top-4 right-4 w-5 h-5 border-t-2 border-r-2 rounded-tr pointer-events-none" style={{ borderColor: theme.accentColor, opacity: 0.7 }} />
              <div className="absolute top-4 left-4 w-5 h-5 border-t-2 border-l-2 rounded-tl pointer-events-none" style={{ borderColor: theme.accentColor, opacity: 0.7 }} />
              <div className="absolute bottom-4 right-4 w-5 h-5 border-b-2 border-r-2 rounded-br pointer-events-none" style={{ borderColor: theme.accentColor, opacity: 0.7 }} />
              <div className="absolute bottom-4 left-4 w-5 h-5 border-b-2 border-l-2 rounded-bl pointer-events-none" style={{ borderColor: theme.accentColor, opacity: 0.7 }} />
            </>
          );
        case 'mihrab_arch':
          return (
            <>
              <div className="absolute inset-3 border pointer-events-none" style={{ borderColor: theme.borderColor, opacity: 0.25, borderRadius: '16px' }} />
              <svg className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] pointer-events-none opacity-40" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M 5,22 L 5,95 L 95,95 L 95,22 C 95,22 95,5 50,2 C 5,5 5,22 5,22 Z" fill="none" stroke={theme.accentColor} strokeWidth="1.2" />
                <path d="M 9,25 L 9,92 L 91,92 L 91,25 C 91,25 91,10 50,7 C 9,10 9,25 9,25 Z" fill="none" stroke={theme.accentColor} strokeWidth="0.6" strokeDasharray="1.5,1.5" />
              </svg>
            </>
          );
        case 'andantian_border':
          return (
            <>
              <div className="absolute inset-3 border-2 pointer-events-none" style={{ borderColor: theme.borderColor, opacity: 0.35, borderRadius: '12px' }} />
              <div className="absolute inset-5 border pointer-events-none" style={{ borderColor: theme.accentColor, opacity: 0.25, borderRadius: '8px' }} />
              {['top-2 right-2', 'top-2 left-2', 'bottom-2 right-2', 'bottom-2 left-2'].map((pos, idx) => (
                <div key={`ornament-1-${pos}-${idx}`} className={`absolute ${pos} w-6 h-6 flex items-center justify-center pointer-events-none`} style={{ color: theme.accentColor, opacity: 0.75 }}>
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                    <path d="M12 2L14.5 7L19.5 4.5 L17 9.5 L22 12 L17 14.5 L19.5 19.5 L14.5 17 L12 22 L9.5 17 L4.5 19.5 L7 14.5 L2 12 L7 9.5 L4.5 4.5 L9.5 7 Z" />
                  </svg>
                </div>
              ))}
            </>
          );
        case 'geometric_star':
          return (
            <>
              <div className="absolute inset-4 border-2 border-double pointer-events-none" style={{ borderColor: theme.borderColor, opacity: 0.5, borderRadius: '14px' }} />
              {['top-2.5 right-2.5', 'top-2.5 left-2.5', 'bottom-2.5 right-2.5', 'bottom-2.5 left-2.5'].map((pos, idx) => (
                <div key={`ornament-2-${pos}-${idx}`} className={`absolute ${pos} w-6 h-6 flex items-center justify-center pointer-events-none`} style={{ color: theme.accentColor, opacity: 0.85 }}>
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                    <rect x="5" y="5" width="14" height="14" rx="1" transform="rotate(45 12 12)" opacity="0.6" />
                    <rect x="5" y="5" width="14" height="14" rx="1" />
                    <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </div>
              ))}
            </>
          );
        case 'oriental_floral':
          return (
            <>
              <div className="absolute inset-3 border pointer-events-none" style={{ borderColor: theme.borderColor, opacity: 0.3, borderRadius: '16px' }} />
              <svg className="absolute top-2 right-2 w-10 h-10 pointer-events-none opacity-60" viewBox="0 0 50 50" fill="none" stroke={theme.accentColor} strokeWidth="1.5">
                <path d="M 45,5 C 25,5 5,25 5,45 M 45,15 C 30,15 15,30 15,45 M 35,5 C 35,20 20,35 5,35" />
                <circle cx="25" cy="25" r="3" fill={theme.accentColor} />
              </svg>
              <svg className="absolute top-2 left-2 w-10 h-10 pointer-events-none opacity-60 transform scale-x-[-1]" viewBox="0 0 50 50" fill="none" stroke={theme.accentColor} strokeWidth="1.5">
                <path d="M 45,5 C 25,5 5,25 5,45 M 45,15 C 30,15 15,30 15,45 M 35,5 C 35,20 20,35 5,35" />
                <circle cx="25" cy="25" r="3" fill={theme.accentColor} />
              </svg>
              <svg className="absolute bottom-2 right-2 w-10 h-10 pointer-events-none opacity-60 transform scale-y-[-1]" viewBox="0 0 50 50" fill="none" stroke={theme.accentColor} strokeWidth="1.5">
                <path d="M 45,5 C 25,5 5,25 5,45 M 45,15 C 30,15 15,30 15,45 M 35,5 C 35,20 20,35 5,35" />
                <circle cx="25" cy="25" r="3" fill={theme.accentColor} />
              </svg>
              <svg className="absolute bottom-2 left-2 w-10 h-10 pointer-events-none opacity-60 transform scale-x-[-1] scale-y-[-1]" viewBox="0 0 50 50" fill="none" stroke={theme.accentColor} strokeWidth="1.5">
                <path d="M 45,5 C 25,5 5,25 5,45 M 45,15 C 30,15 15,30 15,45 M 35,5 C 35,20 20,35 5,35" />
                <circle cx="25" cy="25" r="3" fill={theme.accentColor} />
              </svg>
            </>
          );
        case 'royal_seal':
          return (
            <>
              <div className="absolute inset-2 border-2 pointer-events-none" style={{ borderColor: theme.borderColor, opacity: 0.4, borderRadius: '18px' }} />
              <div className="absolute inset-4 border pointer-events-none" style={{ borderColor: theme.accentColor, opacity: 0.25, borderRadius: '12px' }} />
              <div className="absolute top-1 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full border text-[8px] font-bold pointer-events-none" style={{ borderColor: theme.accentColor, color: theme.accentColor, backgroundColor: 'rgba(0,0,0,0.2)', opacity: 0.85 }}>
                ✦ سِدرَةُ المُنْتَهَى ✦
              </div>
            </>
          );
        default:
          return null;
      }
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8 bg-[#0D2723] p-6 sm:p-8 rounded-[2rem] border border-[#CBA135]/40 font-['Tajawal'] shadow-2xl"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#CBA135]/20 pb-5">
          <div className="flex items-center gap-3">
            <div className="bg-amber-100 dark:bg-[#18362B] border border-[#CBA135]/30 p-2.5 rounded-xl text-amber-900 dark:text-[#CBA135] shadow-[0_0_15px_rgba(203,161,53,0.15)]">
              <OfficialLogoIcon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-amber-950 dark:text-[#E6C27A] font-['Amiri']">صانع البطاقات الإيمانية والاقتباسات</h2>
              <p className="text-xs text-stone-600 dark:text-[#A2ADA7] mt-1">صمم بطاقات إيمانية فاخرة مزخرفة بالأطر والرموز الإسلامية لمشاركتها كصدقة جارية</p>
            </div>
          </div>
          <button
            onClick={() => setActiveService(null)}
            className="px-5 py-2 bg-[#091A16] hover:bg-[#18362B] text-[#A2ADA7] hover:text-[#E6C27A] rounded-xl transition text-sm font-bold border border-[#CBA135]/30 self-start sm:self-auto flex items-center gap-1.5 h-10 shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Card Customization Panel */}
          <div className="lg:col-span-6 space-y-6 bg-stone-50 dark:bg-[#071311]/50 border border-[#CBA135]/20 p-6 rounded-2xl shadow-inner text-right">
            <h4 className="font-bold text-amber-950 dark:text-[#E6C27A] border-b border-[#CBA135]/10 pb-2 text-sm flex items-center gap-1.5 justify-end">
              <span>تخصيص وتحرير محتوى البطاقة</span>
              <OfficialLogoIcon className="w-4 h-4" />
            </h4>

            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-stone-500 dark:text-[#8d9894]">متن المقولة أو الحكمة أو الآية الكريمة</span>
                <textarea
                  value={cardText}
                  onChange={(e) => setCardText(e.target.value)}
                  placeholder="اكتب الآية، الحديث، أو العبارة الإيمانية التي تريد..."
                  rows={4}
                  className="w-full text-sm p-3 border border-[#CBA135]/30 rounded-xl bg-white dark:bg-[#091A16] text-stone-800 dark:text-[#E6C27A] placeholder-stone-400 dark:placeholder-[#8d9894] focus:outline-none focus:ring-1 focus:ring-[#CBA135]/60 transition-all leading-relaxed text-justify font-['Tajawal']"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-stone-500 dark:text-[#8d9894]">مصدر الاقتباس أو الآية</span>
                <input
                  type="text"
                  value={cardSource}
                  onChange={(e) => setCardSource(e.target.value)}
                  placeholder="سورة كذا - الآية كذا، أو اسم القائل..."
                  className="w-full text-sm p-3 border border-[#CBA135]/30 rounded-xl bg-white dark:bg-[#091A16] text-stone-800 dark:text-[#E6C27A] placeholder-stone-400 dark:placeholder-[#8d9894] focus:outline-none focus:ring-1 focus:ring-[#CBA135]/60 transition-all font-['Tajawal']"
                />
              </div>

              {/* Theme Selector */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-stone-500 dark:text-[#8d9894]">طابع ولون البطاقة ({Object.keys(themeMap).length} ثيمات فاخرة)</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {Object.entries(themeMap).map(([key, item], idx) => (
                    <button
                      key={`theme-opt-${key}-${idx}`}
                      onClick={() => { haptic('light'); setCardTheme(key as any); }}
                      className={cn(
                        "p-2 rounded-xl text-xs font-bold border transition-all text-right flex items-center justify-between gap-1",
                        cardTheme === key
                          ? "bg-[#18362B] text-[#E6C27A] border-[#CBA135] shadow-[0_0_10px_rgba(203,161,53,0.2)]"
                          : "bg-white dark:bg-[#091A16] text-stone-700 dark:text-[#A2ADA7] border-[#CBA135]/20 hover:border-[#CBA135]/50"
                      )}
                    >
                      <span className="truncate">{item.name}</span>
                      <span className={`w-3 h-3 rounded-full border ${item.previewDot} shrink-0`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Islamic Frame Selector */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-stone-500 dark:text-[#8d9894]">قالب الإطار والزخرفة الإسلامية</span>
                <select
                  value={cardFrameStyle}
                  onChange={(e) => setCardFrameStyle(e.target.value as any)}
                  className="w-full text-sm p-3 border border-[#CBA135]/30 rounded-xl bg-white dark:bg-[#091A16] text-stone-855 dark:text-[#E6C27A] focus:outline-none focus:ring-1 focus:ring-[#CBA135]/60 transition-all cursor-pointer appearance-none text-right font-['Tajawal']"
                >
                  <option value="classic">🏛️ إطار كلاسيكي مزخرف</option>
                  <option value="modern">✨ نمط عصري بسيط</option>
                  <option value="gold_ornament">⚜️ زخرفة ذهبية فاخرة</option>
                  <option value="mihrab_arch">🕌 قوس المحراب الإسلامي</option>
                  <option value="andantian_border">🏛️ إطار الأندلس المذهب</option>
                  <option value="geometric_star">🔯 النجمة الثمانية المعمارية</option>
                  <option value="oriental_floral">🌿 الزخرفة النباتية الإسلامية</option>
                  <option value="royal_seal">🛡️ إطار الختم الملكي</option>
                  <option value="minimal">▫️ بدون إطار (بسيط)</option>
                </select>
              </div>

              {/* Decorative Icons Selector */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-bold text-stone-500 dark:text-[#8d9894]">الرمز المزخرف المركزي</span>
                  <select
                    value={cardDecorIcon}
                    onChange={(e) => setCardDecorIcon(e.target.value as any)}
                    className="w-full text-sm p-3 border border-[#CBA135]/30 rounded-xl bg-white dark:bg-[#091A16] text-stone-855 dark:text-[#E6C27A] focus:outline-none focus:ring-1 focus:ring-[#CBA135]/60 transition-all cursor-pointer appearance-none text-right font-['Tajawal']"
                  >
                    <option value="scroll">📜 مخطوطة</option>
                    <option value="compass">🧭 بوصلة الهداية</option>
                    <option value="star">✨ شعلة النور</option>
                    <option value="book">📖 الكتاب المفتوح</option>
                    <option value="mihrab">🕌 المحراب الشريف</option>
                    <option value="crescent">🌙 الهلال والنجمة</option>
                    <option value="lantern">🏮 القنديل الإيماني</option>
                    <option value="basmala">﷽ البسملة المباركة</option>
                    <option value="kaaba">🕋 الكعبة المشرفة</option>
                    <option value="palm">🌴 النخلة المباركة</option>
                    <option value="rosary">📿 السبحة الأنيقة</option>
                    <option value="none">بدون رمز</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-bold text-stone-500 dark:text-[#8d9894]">الختم المائي</span>
                  <input
                    type="text"
                    value={cardWatermark}
                    onChange={(e) => setCardWatermark(e.target.value)}
                    placeholder="سدرة المنتهى..."
                    className="w-full text-sm p-3 border border-[#CBA135]/30 rounded-xl bg-white dark:bg-[#091A16] text-stone-800 dark:text-[#E6C27A] placeholder-stone-400 dark:placeholder-[#8d9894] focus:outline-none focus:ring-1 focus:ring-[#CBA135]/60 transition-all font-['Tajawal']"
                  />
                </div>
              </div>

              {/* Aspect Ratio Selector */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#A2ADA7] block">مقاس وأبعاد البطاقة</span>
                <div className="flex bg-[#091A16] border border-[#CBA135]/20 p-1 rounded-xl w-full gap-1">
                  {[
                    { id: 'square', lbl: '1:1 مربع (منشورات)', sub: '4/4' },
                    { id: 'story', lbl: '9:16 طولي (ستوري)', sub: 'حالات' },
                    { id: 'landscape', lbl: '16:9 عرضي (غلاف)', sub: 'بصري' }
                  ].map((ratio, rIdx) => (
                    <button
                      key={`card-ratio-${ratio.id}-${rIdx}`}
                      onClick={() => { haptic('light'); setCardAspectRatio(ratio.id as any); }}
                      className={cn(
                        "flex-1 py-2 px-2 text-xs font-bold rounded-lg transition-all flex flex-col items-center justify-center gap-0.5",
                        cardAspectRatio === ratio.id
                          ? "bg-[#18362B] text-[#E6C27A] shadow-[0_0_10px_rgba(203,161,53,0.15)] border border-[#CBA135]/40"
                          : "text-[#A2ADA7] hover:text-[#E6C27A]"
                      )}
                    >
                      <span>{ratio.lbl}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Text Alignment Selector */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#A2ADA7] block">اتجاه ومحاذاة النص</span>
                <div className="flex bg-[#091A16] border border-[#CBA135]/20 p-1 rounded-xl w-full gap-1">
                  {[
                    { id: 'right', icon: <AlignRight className="w-4 h-4" />, lbl: 'محاذاة لليمين' },
                    { id: 'center', icon: <AlignCenter className="w-4 h-4" />, lbl: 'توسيط كامل' },
                    { id: 'left', icon: <AlignLeft className="w-4 h-4" />, lbl: 'محاذاة ليسار' }
                  ].map((al, aIdx) => (
                    <button
                      key={`card-align-${al.id}-${aIdx}`}
                      onClick={() => { haptic('light'); setCardAlign(al.id as any); }}
                      className={cn(
                        "flex-1 py-1.5 px-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5",
                        cardAlign === al.id
                          ? "bg-[#18362B] text-[#E6C27A] shadow-[0_0_10px_rgba(203,161,53,0.1)]"
                          : "text-[#A2ADA7] hover:text-[#E6C27A]"
                      )}
                    >
                      {al.icon}
                      <span className="hidden sm:inline">{al.lbl}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Typography Selection & Size */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div className="space-y-2">
                  <span className="text-xs font-bold text-[#A2ADA7] block">خط السرد والتدوين المفضل</span>
                  <div className="flex bg-[#091A16] border border-[#CBA135]/20 p-1 rounded-xl w-full gap-1">
                    {[
                      { id: 'amiri', lbl: 'خط أميري' },
                      { id: 'tajawal', lbl: 'تجول العصري' },
                      { id: 'bold', lbl: 'جلي عريض' }
                    ].map((ft, fIdx) => (
                      <button
                        key={`card-font-${ft.id}-${fIdx}`}
                        onClick={() => { haptic('light'); setCardFont(ft.id as any); }}
                        className={cn(
                          "flex-1 py-1.5 text-[10px] font-bold text-center rounded-lg transition-all",
                          cardFont === ft.id
                            ? "bg-[#18362B] text-[#E6C27A] shadow-[0_0_10px_rgba(203,161,53,0.1)]"
                            : "text-[#A2ADA7] hover:text-[#E6C27A]"
                        )}
                      >
                        {ft.lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs font-bold text-[#A2ADA7]">
                    <span className="text-[#E6C27A]">{cardFontSize}px</span>
                    <span>حجم نص البطاقة</span>
                  </div>
                  <input
                    type="range"
                    min="18"
                    max="34"
                    value={cardFontSize}
                    onChange={(e) => setCardFontSize(parseInt(e.target.value))}
                    className="w-full accent-[#CBA135] bg-[#091A16] h-1.5 rounded-lg appearance-none cursor-pointer border border-[#CBA135]/20"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Majestic Presentation Preview Card (Right Column) */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center space-y-5">
            <div className="flex items-center justify-between w-full max-w-[420px] px-1">
              <div className="text-xs font-black text-[#E6C27A] tracking-wider uppercase flex items-center gap-2">
                <OfficialLogoIcon className="w-3.5 h-3.5 animate-pulse" />
                <span>المعاينة المباشرة للبطاقة</span>
              </div>
              <button
                onClick={() => { haptic('medium'); setShowCardLivePreviewModal(true); }}
                className="px-3 py-1.5 bg-[#CBA135]/20 hover:bg-[#CBA135]/30 text-[#E6C27A] border border-[#CBA135]/40 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>معاينة مكبرة حية</span>
              </button>
            </div>

            {/* Printable Frame Container */}
            <div className="w-full max-w-[420px] bg-[#071311]/50 p-3 rounded-3xl border border-dashed border-[#CBA135]/30 flex items-center justify-center relative shadow-inner overflow-hidden">
              <div
                id="printable-quote-card"
                className={cn(
                  "w-full rounded-[24px] shadow-[0_0_25px_rgba(203,161,53,0.15)] flex flex-col justify-between relative overflow-hidden transition-all duration-300 transform select-none text-right",
                  cardAspectRatio === 'square' && "aspect-square p-6 sm:p-7",
                  cardAspectRatio === 'story' && "aspect-[9/16] p-6 max-w-[320px]",
                  cardAspectRatio === 'landscape' && "aspect-[16/9] p-5 max-w-[440px]"
                )}
                style={{
                  background: theme.background,
                  color: theme.color,
                  borderColor: theme.borderColor,
                  borderWidth: '4px',
                  borderStyle: 'solid',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                {/* Frame Overlays */}
                {renderFrameOverlays()}

                {/* Top Logo and Watermark */}
                <div 
                  id="card-header" 
                  className="flex items-center justify-between text-[11px] font-bold relative z-10 pb-2 shrink-0"
                  style={{
                    borderColor: cardTheme === 'parchment' || cardTheme === 'pearl_marble' ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.12)',
                    borderBottomWidth: '1px',
                    borderBottomStyle: 'solid',
                  }}
                >
                  <span className="flex items-center gap-1 font-sans">
                    <ScrollText className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                    <span>بطاقة مباركة للذكر والتدبر</span>
                  </span>
                  <span className="font-sans font-black" style={{ color: theme.watermarkColor }}>{cardWatermark || 'سدرة المنتهى 🍃'}</span>
                </div>

                {/* Center Content Component */}
                <div id="card-body" className="flex-1 flex flex-col items-center justify-center px-2 py-3 relative z-10 text-center">
                  <div className="absolute top-1 opacity-15 text-6xl font-['Amiri'] select-none pointer-events-none" style={{ color: theme.accentColor }}>“</div>
                  
                  {/* Decorative Central motif icon */}
                  {cardDecorIcon !== 'none' && (
                    <div className="mb-2 opacity-90 flex items-center justify-center text-current transition-transform duration-200" style={{ color: theme.accentColor }}>
                      {renderDecorIcon()}
                    </div>
                  )}

                  <p 
                    style={{
                      fontSize: `${cardFontSize}px`,
                      fontFamily: cardFont === 'amiri' || cardFont === 'bold' ? 'Amiri, serif' : 'Tajawal, sans-serif',
                      fontWeight: cardFont === 'bold' ? 'bold' : 'normal',
                      textAlign: cardAlign,
                      lineHeight: '1.7',
                      color: theme.color
                    }}
                    className="leading-relaxed font-serif select-text max-h-[220px] overflow-y-auto mb-2 font-black italic text-center w-full px-1"
                  >
                    {cardText || '«اكتب حكمة أو اقتباساً لعرضه هنا»'}
                  </p>

                  <p 
                    className="text-[11px] font-black tracking-widest block pt-2 font-sans shrink-0"
                    style={{
                      borderColor: cardTheme === 'parchment' || cardTheme === 'pearl_marble' ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.15)',
                      borderTopWidth: '1px',
                      borderTopStyle: 'solid',
                      color: theme.color
                    }}
                  >
                    — {cardSource || 'سدرة المنتهى'}
                  </p>
                </div>

                {/* Permanent Watermark Footer Mentioning App with integrated QR */}
                <div 
                  id="card-footer" 
                  className="flex items-center justify-between pt-2.5 relative z-10 mt-1 shrink-0"
                  style={{
                    borderColor: cardTheme === 'parchment' || cardTheme === 'pearl_marble' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.1)',
                    borderTopWidth: '1px',
                    borderTopStyle: 'solid',
                  }}
                >
                  <div className="text-right flex flex-col gap-0.5" style={{ color: theme.color }}>
                    <span className="text-[10px] font-black font-sans tracking-wide" style={{ color: theme.accentColor }}>
                      صُمّمت في تطبيق "سدرة المنتهى" للأثر والهدى 🍃
                    </span>
                    <span className="text-[8px] font-bold font-sans" style={{ color: cardTheme === 'parchment' || cardTheme === 'pearl_marble' ? '#57534e' : '#a8a29e' }}>
                      امسح الكود الذكي لتصفح مجالس العلم وسيرة الأنبياء
                    </span>
                  </div>
                  <div 
                    className="p-1 rounded-lg shadow-[0_0_10px_rgba(203,161,53,0.1)] shrink-0 flex items-center justify-center"
                    style={{
                      backgroundColor: '#ffffff',
                      padding: '3px',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px solid ' + (cardTheme === 'parchment' || cardTheme === 'pearl_marble' ? '#e5e5e0' : '#2d2d2a')
                    }}
                  >
                    <QRCodeSVG value="https://ai.studio/build" size={28} />
                  </div>
                </div>

              </div>
              
              {/* Spinning HD Processing Ring Loader Overlay */}
              {isGeneratingCard && (
                <div className="absolute inset-0 bg-[#091A16]/85 backdrop-blur-[2px] rounded-3xl z-30 flex flex-col items-center justify-center gap-3 p-6 text-center select-none border border-[#CBA135]/30">
                  <Loader2 className="w-12 h-12 text-[#CBA135] animate-spin" />
                  <p className="text-[#E6C27A] text-sm font-black font-['Amiri']">جاري مسح ومعالجة عناصر البطاقة بالدقة الفائقة...</p>
                  <p className="text-[#A2ADA7] text-xs">تصدير بطاقة HD عالية الوضوح ومكافحة التشوّه</p>
                </div>
              )}
            </div>

            {/* Actions Panel */}
            <div className="flex flex-col sm:flex-row gap-2.5 w-full max-w-[420px] justify-between pt-1">
              <button
                onClick={generateAndDownloadHD}
                disabled={isGeneratingCard}
                className="flex-1 py-3 bg-[#18362B] border border-[#CBA135]/40 hover:bg-[#18362B]/80 text-[#E6C27A] font-bold rounded-xl transition duration-150 flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(203,161,53,0.1)]"
              >
                {isGeneratingCard ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جاري الإنشاء...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>تنزيل بطاقة الـ HD الفائقة</span>
                  </>
                )}
              </button>

              <button
                onClick={() => { haptic('medium'); setShowCardLivePreviewModal(true); }}
                className="py-3 px-4 bg-[#CBA135]/20 hover:bg-[#CBA135]/30 border border-[#CBA135]/40 text-[#E6C27A] font-bold rounded-xl transition flex items-center justify-center gap-1.5 shrink-0 text-xs"
              >
                <Eye className="w-4 h-4" />
                <span>معاينة حية</span>
              </button>
              
              <button
                onClick={generateAndDownloadPDF}
                disabled={isGeneratingCard}
                className="py-3 px-3 bg-[#CBA135]/10 hover:bg-[#CBA135]/20 border border-[#CBA135]/30 text-[#E6C27A] font-bold rounded-xl transition flex items-center justify-center gap-1.5 shrink-0 text-xs"
                title="تنزيل البطاقة بتنسيق PDF"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>
              
              <button
                onClick={() => {
                  haptic('light');
                  navigator.clipboard.writeText(`${cardText} — [تطبيق سدرة المنتهى 🍃: ${cardSource}]`);
                  alert("تم نسخ متن الاقتباس مع نسبة المصدر والتوثيق!");
                }}
                className="py-3 px-3 bg-[#CBA135]/10 hover:bg-[#CBA135]/20 border border-[#CBA135]/30 text-[#E6C27A] font-bold rounded-xl transition flex items-center justify-center gap-1.5 shrink-0 text-xs"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ المتن</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Preview Fullscreen Modal Dialog */}
        <AnimatePresence>
          {showCardLivePreviewModal && (
            <motion.div
              key="live-preview-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
            >
              <motion.div
                key="live-preview-modal-window"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-[#091A16] border border-[#CBA135]/40 rounded-3xl p-6 max-w-2xl w-full text-right space-y-6 shadow-2xl relative my-auto font-['Tajawal']"
              >
                <div className="flex items-center justify-between border-b border-[#CBA135]/20 pb-4">
                  <div className="flex items-center gap-2 text-[#E6C27A]">
                    <OfficialLogoIcon className="w-5 h-5 animate-pulse" />
                    <h3 className="text-xl font-bold font-['Amiri']">المعاينة الحية الفاخرة للبطاقة</h3>
                  </div>
                  <button
                    onClick={() => setShowCardLivePreviewModal(false)}
                    className="p-2 text-stone-400 hover:text-white bg-[#071311] rounded-full border border-stone-700 transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex flex-col items-center justify-center p-4 bg-black/40 rounded-2xl border border-stone-800">
                  <div
                    className={cn(
                      "w-full rounded-[24px] p-6 shadow-2xl flex flex-col justify-between relative overflow-hidden transition-all duration-300 transform select-none text-right max-w-[400px]",
                      cardAspectRatio === 'square' && "aspect-square",
                      cardAspectRatio === 'story' && "aspect-[9/16] max-w-[320px]",
                      cardAspectRatio === 'landscape' && "aspect-[16/9] max-w-[480px]"
                    )}
                    style={{
                      background: theme.background,
                      color: theme.color,
                      borderColor: theme.borderColor,
                      borderWidth: '4px',
                      borderStyle: 'solid',
                      boxSizing: 'border-box',
                    }}
                  >
                    {renderFrameOverlays()}

                    <div 
                      className="flex items-center justify-between text-[11px] font-bold relative z-10 pb-2 shrink-0"
                      style={{
                        borderColor: cardTheme === 'parchment' || cardTheme === 'pearl_marble' ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.12)',
                        borderBottomWidth: '1px',
                        borderBottomStyle: 'solid',
                      }}
                    >
                      <span className="flex items-center gap-1 font-sans">
                        <ScrollText className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                        <span>بطاقة مباركة للذكر والتدبر</span>
                      </span>
                      <span className="font-sans font-black" style={{ color: theme.watermarkColor }}>{cardWatermark || 'سدرة المنتهى 🍃'}</span>
                    </div>

                    <div className="flex-1 flex flex-col items-center justify-center px-2 py-3 relative z-10 text-center">
                      <div className="absolute top-1 opacity-15 text-6xl font-['Amiri'] select-none pointer-events-none" style={{ color: theme.accentColor }}>“</div>
                      {cardDecorIcon !== 'none' && (
                        <div className="mb-2 opacity-90 flex items-center justify-center text-current" style={{ color: theme.accentColor }}>
                          {renderDecorIcon()}
                        </div>
                      )}
                      <p 
                        style={{
                          fontSize: `${cardFontSize}px`,
                          fontFamily: cardFont === 'amiri' || cardFont === 'bold' ? 'Amiri, serif' : 'Tajawal, sans-serif',
                          fontWeight: cardFont === 'bold' ? 'bold' : 'normal',
                          textAlign: cardAlign,
                          lineHeight: '1.7',
                          color: theme.color
                        }}
                        className="leading-relaxed font-serif max-h-[220px] overflow-y-auto mb-2 font-black italic text-center w-full"
                      >
                        {cardText || '«اكتب حكمة أو اقتباساً لعرضه هنا»'}
                      </p>
                      <p 
                        className="text-[11px] font-black tracking-widest block pt-2 font-sans shrink-0"
                        style={{
                          borderColor: cardTheme === 'parchment' || cardTheme === 'pearl_marble' ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.15)',
                          borderTopWidth: '1px',
                          borderTopStyle: 'solid',
                          color: theme.color
                        }}
                      >
                        — {cardSource || 'سدرة المنتهى'}
                      </p>
                    </div>

                    <div 
                      className="flex items-center justify-between pt-2.5 relative z-10 mt-1 shrink-0"
                      style={{
                        borderColor: cardTheme === 'parchment' || cardTheme === 'pearl_marble' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.1)',
                        borderTopWidth: '1px',
                        borderTopStyle: 'solid',
                      }}
                    >
                      <div className="text-right flex flex-col gap-0.5" style={{ color: theme.color }}>
                        <span className="text-[10px] font-black font-sans tracking-wide" style={{ color: theme.accentColor }}>
                          صُمّمت في تطبيق "سدرة المنتهى" للأثر والهدى 🍃
                        </span>
                        <span className="text-[8px] font-bold font-sans" style={{ color: cardTheme === 'parchment' || cardTheme === 'pearl_marble' ? '#57534e' : '#a8a29e' }}>
                          امسح الكود الذكي لتصفح مجالس العلم وسيرة الأنبياء
                        </span>
                      </div>
                      <div 
                        className="p-1 rounded-lg shrink-0 flex items-center justify-center bg-white border border-stone-300"
                      >
                        <QRCodeSVG value="https://ai.studio/build" size={28} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    onClick={() => {
                      setShowCardLivePreviewModal(false);
                      generateAndDownloadHD();
                    }}
                    className="flex-1 py-3 bg-[#18362B] hover:bg-[#18362B]/80 text-[#E6C27A] border border-[#CBA135]/40 font-bold rounded-xl transition flex items-center justify-center gap-2 shadow-md"
                  >
                    <Download className="w-4 h-4" />
                    <span>تنزيل بطاقة HD الجاهزة</span>
                  </button>
                  <button
                    onClick={async () => {
                      haptic('light');
                      try {
                        setIsGeneratingCard(true);
                        const dataUrl = await captureCardImage();
                        const response = await fetch(dataUrl);
                        const blob = await response.blob();
                        const file = new File([blob], `sidrat_al_muntaha_card_${Date.now()}.png`, { type: 'image/png' });
                        if (navigator.canShare && navigator.canShare({ files: [file] })) {
                          await navigator.share({
                            files: [file],
                            title: 'بطاقة إيمانية من سدرة المنتهى',
                            text: `${cardText}\n— ${cardSource}`,
                          });
                          return;
                        }
                      } catch (e) {
                        console.warn("Direct image file share failed, fallback to text share:", e);
                      } finally {
                        setIsGeneratingCard(false);
                      }

                      if (navigator.share) {
                        navigator.share({
                          title: 'بطاقة إيمانية من سدرة المنتهى',
                          text: `${cardText}\n— ${cardSource}\n\nتطبيق سدرة المنتهى 🍃`,
                          url: window.location.href,
                        }).catch(() => {});
                      } else {
                        navigator.clipboard.writeText(`${cardText}\n— ${cardSource}`);
                        alert("تم نسخ النص لمشاركته مع الأحباب!");
                      }
                    }}
                    className="py-3 px-5 bg-[#CBA135]/20 hover:bg-[#CBA135]/30 text-[#E6C27A] border border-[#CBA135]/30 font-bold rounded-xl transition flex items-center justify-center gap-2 text-xs"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>مشاركة البطاقة</span>
                  </button>
                  <button
                    onClick={() => setShowCardLivePreviewModal(false)}
                    className="py-3 px-5 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl font-bold transition text-xs"
                  >
                    إغلاق المعاينة
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  const PrivateDiaryView = () => (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 bg-[#0D2723] p-6 sm:p-8 rounded-[2rem] border border-[#CBA135]/40 font-['Tajawal'] shadow-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#CBA135]/20 pb-5">
        <div className="flex items-center gap-3">
          <div className="bg-[#18362B] border border-[#CBA135]/30 p-2.5 rounded-xl text-[#CBA135] shadow-[0_0_15px_rgba(203,161,53,0.15)]">
            <AlignLeft className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#E6C27A] font-['Amiri']">خواطري الخاصة ومفكرتي الإيمانية</h2>
            <p className="text-xs text-[#A2ADA7] mt-1">سجل تأملاتك الروحية وتدبراتك الفردية للآيات والوصايا الكريمة لتراجع همتك وتقواك ممر الزمن</p>
          </div>
        </div>
        <button onClick={() => setActiveService(null)} className="px-5 py-2 bg-[#091A16] hover:bg-[#18362B] text-[#A2ADA7] hover:text-[#E6C27A] rounded-xl transition text-sm font-bold border border-[#CBA135]/30 self-start sm:self-auto flex items-center gap-1.5 h-10 shadow-sm">
          <ChevronLeft className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Write Note Entry Form */}
        <div className="lg:col-span-5 space-y-5 bg-[#071311]/50 border border-[#CBA135]/20 p-6 rounded-2xl shadow-inner text-right">
          <h4 className="font-bold text-[#E6C27A] border-b border-[#CBA135]/10 pb-2 text-sm flex items-center gap-1.5 justify-end">
            <span>تسجيل خاطرة جديدة</span>
            <OfficialLogoIcon className="w-4 h-4" />
          </h4>

          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold text-[#8d9894]">عنوان خاطرتك الإيمانية</span>
              <input
                type="text"
                value={diaryTitle}
                onChange={(e) => setDiaryTitle(e.target.value)}
                placeholder="أدخل عنواناً معبراً..."
                className="w-full text-sm p-3 border border-[#CBA135]/30 rounded-xl bg-[#091A16] text-[#E6C27A] placeholder-[#8d9894] focus:outline-none focus:ring-1 focus:ring-[#CBA135]/60 transition-all font-['Tajawal']"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold text-[#8d9894]">تصنيف الخاطرة</span>
              <select
                value={diaryTag}
                onChange={(e) => setDiaryTag(e.target.value)}
                className="w-full text-sm p-3 border border-[#CBA135]/30 rounded-xl bg-[#091A16] text-[#E6C27A] focus:outline-none focus:ring-1 focus:ring-[#CBA135]/60 transition-all cursor-pointer appearance-none text-right font-['Tajawal']"
              >
                <option value="عبر وسير">عِبر وحِكّم من السير 📜</option>
                <option value="دعاء وتضرع">أدعية وتضرع مستجاب 🤲</option>
                <option value="تدبّر آية">تدبّر آية بالسكينة 📙</option>
                <option value="تأمل ذاتي">تأمل وتزكية نفسية 🌱</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold text-[#8d9894]">متن ومضمون التأمل</span>
              <textarea
                value={diaryContent}
                onChange={(e) => setDiaryContent(e.target.value)}
                placeholder="اكتب هنا فيض ما استحضره قلبك وتأملته من هدي القرآن وسيرة الأنبياء العطرة..."
                rows={5}
                className="w-full text-sm p-3 border border-[#CBA135]/30 rounded-xl bg-[#091A16] text-[#E6C27A] placeholder-[#8d9894] focus:outline-none focus:ring-1 focus:ring-[#CBA135]/60 transition-all leading-relaxed text-justify font-['Tajawal']"
              />
            </div>

            <button
              onClick={handleSaveDiaryNote}
              disabled={!diaryTitle.trim() || !diaryContent.trim()}
              className={cn(
                "w-full py-3.5 rounded-xl font-bold text-sm transition-all shadow hover:scale-105 active:scale-95 flex items-center justify-center gap-1.5 border",
                (!diaryTitle.trim() || !diaryContent.trim())
                  ? "bg-[#091A16] text-[#8d9894] border-[#0D2723] cursor-not-allowed shadow-none"
                  : "bg-[#18362B] hover:bg-[#18362B]/80 text-[#E6C27A] border-[#CBA135]/40 shadow-[0_0_15px_rgba(203,161,53,0.2)]"
              )}
            >
              <Check className="w-4 h-4" />
              <span>حفظ وتثبيت الخاطرة</span>
            </button>
          </div>
        </div>

        {/* Notes Timeline List */}
        <div className="lg:col-span-7 space-y-6">
          <div className="text-xs font-bold text-[#A2ADA7] block tracking-widest text-right">أرشيف خواطرك وتدبراتك الشخصية ({diaryNotes.length + Object.keys(reflections).length})</div>
          
          <div className="space-y-4">
            {diaryNotes.map((note, index) => (
              <motion.div
                key={`note-${note.id}-${index}`}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-[#071311]/50 p-5 rounded-2xl border border-[#CBA135]/20 shadow-md relative overflow-hidden text-right space-y-3"
              >
                <div className="absolute top-0 right-0 w-1.5 h-full bg-[#CBA135]" />
                
                <div className="flex justify-between items-center mr-2">
                  <span className="px-2.5 py-1 bg-[#18362B] text-[#CBA135] border border-[#CBA135]/20 text-[10px] font-bold rounded-lg leading-none">
                    {note.tag}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[#8d9894] font-sans">{new Date(note.timestamp).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    <button
                      onClick={() => handleDeleteDiaryNote(note.id)}
                      className="text-[#CBA135]/60 hover:text-rose-400 transition p-1 rounded-md hover:bg-[#18362B]/50 cursor-pointer"
                      title="مسح الخاطرة"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h4 className="text-base font-bold text-[#E6C27A] font-['Tajawal'] mr-2">{note.title}</h4>
                <p className="text-[#A2ADA7] text-sm leading-relaxed text-justify mr-2">{note.content}</p>

                <div className="flex items-center justify-end gap-2 mr-2 pt-3 border-t border-[#CBA135]/15 mt-2">
                  <button
                    onClick={() => {
                      haptic('light');
                      readAloud(`${note.title || 'خاطرة إيمانية'}. ${note.content}`, `diary-note-${note.id}`);
                    }}
                    className={cn(
                      "flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-sm border",
                      playingId === `diary-note-${note.id}`
                        ? "bg-[#CBA135] text-[#091A16] border-[#E6C27A] shadow-[0_0_12px_rgba(203,161,53,0.5)]"
                        : "text-[#E6C27A] bg-[#091A16] hover:bg-[#18362B] border-[#CBA135]/30"
                    )}
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#CBA135]" />
                    <span>{playingId === `diary-note-${note.id}` ? 'إيقاف السرد' : 'استمع للخاطرة'}</span>
                  </button>

                  <button
                    onClick={() => {
                      haptic('medium');
                      setCardText(note.content);
                      setCardSource(note.title || note.tag);
                      setActiveService('card-creator');
                      showToast("تم نقل الخاطرة إلى صانع البطاقات! صمم بطاقتك الآن ✨", "success");
                    }}
                    className="flex items-center gap-1.5 text-xs font-bold text-[#E6C27A] hover:text-[#091A16] bg-[#18362B] hover:bg-[#CBA135] border border-[#CBA135]/40 px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-sm hover:shadow-[0_0_10px_rgba(203,161,53,0.3)]"
                  >
                    <OfficialLogoIcon className="w-3.5 h-3.5" />
                    <span>مشاركة كبطاقة</span>
                  </button>
                </div>
              </motion.div>
            ))}

            {/* Displaying verse reflections as well inside the diary archives */}
            {Object.keys(reflections).map((verseId, idx) => {
              const text = reflections[verseId];
              const verseObj = QURAN_VERSES.find(v => v.id === verseId);
              if (!text || !verseObj) return null;
              
              return (
                <div key={`reflection-${verseId}-${idx}`} className="bg-[#071311]/50 p-5 rounded-2xl border border-[#CBA135]/20 shadow-md relative overflow-hidden text-right space-y-3">
                  <div className="absolute top-0 right-0 w-1.5 h-full bg-[#CBA135]" />
                  
                  <div className="flex justify-between items-center">
                    <span className="px-2.5 py-1 bg-[#18362B] text-[#CBA135] border border-[#CBA135]/20 text-[10px] font-bold rounded-lg leading-none">
                      تدبّر آية كريمة
                    </span>
                    <span className="text-[10px] font-bold text-[#E6C27A]">{verseObj.surah} - آية {verseObj.verseNumber}</span>
                  </div>

                  <p className="text-xs text-[#8d9894] italic leading-relaxed text-justify relative border-r-2 border-[#CBA135]/30 pr-2 pl-1 mb-2">
                    «{verseObj.text}»
                  </p>
                  
                  <h4 className="text-sm font-bold text-[#E6C27A] font-['Tajawal']">تأملك الصادق:</h4>
                  <p className="text-[#A2ADA7] text-sm leading-relaxed text-justify">{text}</p>

                  <div className="flex items-center justify-end pt-3 border-t border-[#CBA135]/15 mt-2">
                    <button
                      onClick={() => {
                        haptic('medium');
                        setCardText(`«${verseObj.text}»\n\nتأملي وتدبّري:\n${text}`);
                        setCardSource(`سورة ${verseObj.surah} - الآية ${verseObj.verseNumber}`);
                        setActiveService('card-creator');
                        showToast("تم نقل التدبر إلى صانع البطاقات! صمم بطاقتك الآن ✨", "success");
                      }}
                      className="flex items-center gap-1.5 text-xs font-bold text-[#E6C27A] hover:text-[#091A16] bg-[#18362B] hover:bg-[#CBA135] border border-[#CBA135]/40 px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-sm hover:shadow-[0_0_10px_rgba(203,161,53,0.3)]"
                    >
                      <OfficialLogoIcon className="w-3.5 h-3.5" />
                      <span>مشاركة كبطاقة</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {diaryNotes.length === 0 && Object.keys(reflections).length === 0 && (
              <div className="text-center py-16 bg-[#071311]/40 rounded-2xl border border-[#CBA135]/20">
                <div className="w-12 h-12 rounded-2xl bg-[#18362B] border border-[#CBA135]/30 text-[#CBA135] flex items-center justify-center mx-auto mb-3 shadow-[0_0_15px_rgba(203,161,53,0.15)]">
                  <AlignLeft className="w-6 h-6 text-[#CBA135]" />
                </div>
                <h4 className="font-bold text-[#E6C27A] text-sm mb-1 font-['Tajawal']">المفكرة لا تزال خالية</h4>
                <p className="text-xs text-[#A2ADA7] leading-relaxed max-w-xs mx-auto pr-2 pl-2">كل خاطرة تؤصل لتدبر في آية أو دلالة نبوية ستثبت بتميز هنا لتبني زادك الأخلاقي والروحي على الدوام.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );

  const VideoLibraryView = () => {
    const videosList = [
      {
        id: 'noah-video',
        title: 'يستمع الآن: طوفان الحق ونجاة السفينة لنوح عليه السلام',
        subtitle: 'المشهد العظيم لإغراق الكفر وبلوغ الهدى لصفوة المؤمنين الموحدين.',
        length: '02:40',
        text: 'أمر غامر نزل من السماء بالماء والتحام الطوفان. دعا نوحٌ ربه "أني مغلوب فانتصر". تجمعت خيوط المعجزة في تشكيل الفلك في رمال الصحراء وسط كذب وتندر الكفار المشرقين. بنى نوح بإرادة معجزة وطاعة تامة لرب العباد، ثم جرى الوعد وفاض كبد الأرض وتفجرت ينابيع السماء بلقاء الأقدار ونصر الهدى العالي واستواء سفينة المؤمنين على الجودي في نهاية المطاف.'
      },
      {
        id: 'moses-video',
        title: 'يستمع الآن: معجزة انفلاق البحر العظيم لموسى عليه السلام',
        subtitle: 'عصا موسى تفرق أمواج اليم الجبارة نجاة لبني إسرائيل من فرعون وبأسه.',
        length: '03:15',
        text: 'دعا موسى ربه في رصانة ويقين إيماني تام "كلا إن معي ربي سيهدين". وقف فرعون وفرسانه شاخصين بكل بأس مستكبر، وأمام قوم موسى البحر اللجي العارم. فضرب نبي الله بعصاه فحدث معجز رباني مدهش: خطان من الماء الصلب الشاهق، يمر الصالحون بأمن وخفوت صاخب، ثم التحم البحر مجدداً فأغرق المفسد المستكبر تماماً.'
      },
      {
        id: 'muhammad-video',
        title: 'يستمع الآن: الحماية والسكينة في غار ثور لهجرة المصطفى',
        subtitle: 'غزل العنكبوت وتنزيل السكينة العمياء تبطل غدر فرسان وخبراء قريش اللاهثين.',
        length: '03:45',
        text: 'بين جنبات غار ثور الضيق تنزل سلام لا تحده مقاييس المادية. المشركون يقفون بأسيافهم المحدقة، وأبو بكر يقول "لو نظر أحدهم موضع قدمه لرآنا". فينبض لسان الهجرة المباركة الواثق بحبل السماوات: "يا أبا بكر، ما ظنك باثنين الله ثالثهما؟ لا تحزن إن الله معنا". خيوط هادئة للعنكبوت، وحمامتان تبنيان العش، تنصر الحق تمام العماية وتغير سيرة البشر أبد الدهر.'
      }
    ];

    const activeVid = selectedVideo || videosList[0];

    const handlePlayVideo = () => {
      haptic('medium');
      if (isPlayVideo) {
        setIsPlayVideo(false);
        setPlayingId(null);
      } else {
        setIsPlayVideo(true);
        // Start simulated text narration on the player as well!
        readAloud(activeVid.text || '', `video-${activeVid.id}`);
      }
    };

    // Auto update simulated subtitle based on playerProgress
    const getSimulatedSubtitle = () => {
      if (!isPlayVideo) return "اضغط على زر التشغيل لبدء السرد المرئي الصوتي... 🎬";
      const parts = activeVid.text?.split('.') || [];
      const index = Math.min(parts.length - 1, Math.floor((playerProgress / 100) * parts.length));
      return parts[index] ? parts[index].trim() + '.' : "جاري الاستماع للسيرة العطرة بوقار...";
    };

    return (
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 bg-[#0D2723] p-6 sm:p-8 rounded-[2rem] border border-[#CBA135]/40 font-['Tajawal'] shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#CBA135]/20 pb-5">
          <div className="flex items-center gap-3">
            <div className="bg-[#18362B] border border-[#CBA135]/30 p-2.5 rounded-xl text-[#CBA135] shadow-[0_0_15px_rgba(203,161,53,0.15)]">
              <ScrollText className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#E6C27A] font-['Amiri']">بوابة المرئيات والمقاطع العطرة</h2>
              <p className="text-xs text-[#A2ADA7] mt-1">قصص الأنبياء ومعجزاتهم موثقة بسرد قصصي ممتع ومؤثر مناسب للأطفال واليافعين</p>
            </div>
          </div>
          <button onClick={() => { setActiveService(null); stopAudio(); }} className="px-5 py-2 bg-[#091A16] hover:bg-[#18362B] text-[#A2ADA7] hover:text-[#E6C27A] rounded-xl transition text-sm font-bold border border-[#CBA135]/30 self-start sm:self-auto flex items-center gap-1.5 h-10 shadow-sm">
            <ChevronLeft className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Theatre Player Screen (Left/Main) */}
          <div className="lg:col-span-8 flex flex-col space-y-4">
            <div className="w-full aspect-video rounded-[2rem] bg-[#071311] relative border-4 border-[#CBA135]/20 overflow-hidden shadow-2xl flex flex-col justify-between p-6">
              {/* Elegant Geometric Frame Overlays to simulate aesthetic video screen */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#071311] via-transparent to-[#0D2723]/80 pointer-events-none" />
              <div className="absolute inset-2 border border-[#CBA135]/10 pointer-events-none" />
              
              {/* Corner Ornaments */}
              <div className="absolute top-2 right-2 w-4 h-4 border-t border-r border-[#ebd7a0]/25 pointer-events-none" />
              <div className="absolute top-2 left-2 w-4 h-4 border-t border-l border-[#ebd7a0]/25 pointer-events-none" />
              <div className="absolute bottom-2 right-2 w-4 h-4 border-b border-r border-[#ebd7a0]/25 pointer-events-none" />
              <div className="absolute bottom-2 left-2 w-4 h-4 border-b border-l border-[#ebd7a0]/25 pointer-events-none" />

              {/* Dynamic Sound waves */}
              <div className="flex justify-between items-center z-10">
                <span className="text-[11px] font-bold text-[#ebd7a0] bg-[#ebd7a0]/10 px-3 py-1 rounded-full border border-[#ebd7a0]/20 font-sans tracking-widest uppercase shadow">
                  مرئيات سدرة المنتهى المبتكرة 🕋
                </span>
                
                {isPlayVideo && (
                  <div className="flex gap-0.5 items-end h-6 bg-stone-950/45 px-2.5 py-1 rounded-lg border border-white/5">
                    {[1, 2, 3, 4, 5].map((wi) => (
                      <motion.div
                        key={`eq-bar-${wi}`}
                        className="w-[3px] bg-emerald-400 rounded-full"
                        animate={{ height: [4, 18, 6, 22, 4][(wi + Math.floor(playerProgress/4))%5] }}
                        transition={{ duration: 0.7 + wi*0.1, repeat: Infinity, ease: 'easeIn' }}
                        style={{ height: '4px' }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Central Video Graphic Overlay */}
              <div className="flex-1 flex flex-col justify-center items-center relative z-10 shadow-inner">
                {!isPlayVideo ? (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handlePlayVideo}
                    className="w-20 h-20 bg-[#ebd59a]/95 hover:bg-[#e4cb85] text-stone-950 rounded-full flex items-center justify-center shadow-2xl transition border-4 border-white/50"
                  >
                    <BookOpen className="w-8 h-8 fill-current translate-x-[-1px]" />
                  </motion.button>
                ) : (
                  <div className="relative flex flex-col justify-center items-center w-full h-full p-4 text-center">
                    {/* Simulated elegant motion visual */}
                    <div className="absolute w-32 h-32 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full scale-125 blur-xl animate-pulse" />
                    <ScrollText className="w-16 h-16 text-[#ebd790]/90 animate-bounce mb-3" />
                    <span className="text-xs text-[#ebd790] border border-[#ebd790]/25 px-3 py-0.5 rounded-full inline-block backdrop-blur select-none leading-none mb-1 shadow-sm">
                      سردية تاريخية بصوت ملائكي دافئ
                    </span>
                  </div>
                )}
              </div>

              {/* Live subtiteling at screen bottom */}
              <div className="bg-stone-950/75 border border-white/5 rounded-2xl p-4 text-center backdrop-blur z-10 w-full mb-1">
                <p className="text-[#ebeaea] font-sans font-medium text-xs leading-relaxed transition-all tracking-wide text-justify pr-1 pl-1">
                  {getSimulatedSubtitle()}
                </p>
              </div>

              {/* Seeker / Controls bar */}
              <div className="flex items-center justify-between gap-4 text-white text-xs z-10 pt-2 border-t border-white/5 mt-1 bg-stone-950/30 p-2 rounded-xl">
                <button onClick={handlePlayVideo} className="text-[#ebd59a] hover:text-white font-bold transition">
                  {isPlayVideo ? 'إيقاف سرد' : 'بدء السرد'}
                </button>
                <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden relative">
                  <div className="absolute top-0 right-0 bottom-0 bg-[#ebd59a] rounded-full" style={{ width: `${isPlayVideo ? playerProgress : 0}%` }} />
                </div>
                <span className="font-sans text-[10px] opacity-75">{isPlayVideo ? `00:${playerProgress.toString().padStart(2, '0')}` : '00:00'} / {activeVid.length}</span>
              </div>
            </div>

            {/* Video description */}
            <div className="bg-[#071311]/50 border border-[#CBA135]/20 p-5 rounded-2xl text-right space-y-1 block shadow-inner">
              <h4 className="text-base font-bold text-[#E6C27A]">{activeVid.title}</h4>
              <p className="text-xs text-[#A2ADA7] leading-relaxed font-['Tajawal']">{activeVid.subtitle}</p>
            </div>
          </div>

          {/* Right Playlist list Column */}
          <div className="lg:col-span-4 space-y-4 font-['Tajawal']">
            <div className="text-xs font-bold text-[#A2ADA7] block tracking-widest text-right mr-1">قائمة المحاضرات الإيمانية ({videosList.length})</div>
            
            <div className="flex flex-col gap-3">
              {videosList.map((video, index) => (
                <button
                  key={`video-${video.id}-${index}`}
                  onClick={() => {
                    haptic('medium');
                    stopAudio();
                    setSelectedVideo(video);
                    setIsPlayVideo(false);
                    setPlayerProgress(0);
                  }}
                  className={cn(
                    "w-full text-right p-4 rounded-2xl border transition-all text-justify relative overflow-hidden flex items-start gap-3.5 group",
                    activeVid.id === video.id
                      ? "bg-[#091A16] border-[#CBA135]/50 shadow-[0_0_15px_rgba(203,161,53,0.15)]"
                      : "bg-[#071311]/60 border-[#CBA135]/20 hover:bg-[#091A16]"
                  )}
                >
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-inner border",
                    activeVid.id === video.id ? "bg-[#18362B] border-[#CBA135]/40 text-[#CBA135]" : "bg-[#091A16] border-[#CBA135]/20 text-[#A2ADA7] group-hover:text-[#E6C27A]"
                  )}>
                    <ScrollText className="w-5 h-5 flex-shrink-0" />
                  </div>
                  
                  <div className="flex-1 min-w-0 pr-1 text-right">
                    <h5 className="font-bold text-sm text-[#E6C27A] line-clamp-1 group-hover:text-[#F3E5AB] transition h-[20px] font-['Tajawal'] pr-1">{video.id === 'noah-video' ? 'قصة سيدنا نوح والهلاك' : video.id === 'moses-video' ? 'موسى والتمكين المذهل' : 'غار ثور والامان التام'}</h5>
                    <p className="text-[11px] text-[#A2ADA7] leading-snug line-clamp-2 mt-1 h-[32px]">{video.subtitle}</p>
                    <span className="text-[10px] text-[#8d9894] block mt-1.5 leading-none">مدة الدرس: {video.length} دقائق</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  const AchievementsView = () => {
    // Dynamically calculate progress scores as specified in system specifications
    const readCount = completedStoryIds.length;
    const bookmarkCount = bookmarks.length;
    const reflectionCount = diaryNotes.length + Object.keys(reflections).length;

    // Calculate current and maximum consecutive day streaks for 40-day challenge
    const uniqueDates = Array.from(new Set(dailyReflections.map(r => r.dateStr)))
      .filter(Boolean)
      .sort(); // Ascending sorted unique date strings
    
    let maxStreak = 0;
    let tempStreak = 0;
    
    for (let i = 0; i < uniqueDates.length; i++) {
      const d = new Date(uniqueDates[i] + 'T00:00:00');
      if (i === 0) {
        tempStreak = 1;
      } else {
        const prevD = new Date(uniqueDates[i - 1] + 'T00:00:00');
        const diffTime = d.getTime() - prevD.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          tempStreak += 1;
        } else if (diffDays > 1) {
          if (tempStreak > maxStreak) maxStreak = tempStreak;
          tempStreak = 1;
        }
      }
    }
    if (tempStreak > maxStreak) maxStreak = tempStreak;
    
    const todayStr = new Date().toISOString().split('T')[0];
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayStr = yesterdayDate.toISOString().split('T')[0];
    
    const datesSet = new Set(uniqueDates);
    let currentStreak = 0;
    
    if (datesSet.has(todayStr) || datesSet.has(yesterdayStr)) {
      const startFromToday = datesSet.has(todayStr);
      const checkDate = startFromToday ? new Date() : yesterdayDate;
      
      while (true) {
        const checkStr = checkDate.toISOString().split('T')[0];
        if (datesSet.has(checkStr)) {
          currentStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
    }

    const milestones = [
      { id: 'm1', label: 'بذرة الهداية 🌸', desc: 'الانضمام لبوابة المجالس والبدء والجاهزية للتفكر والتأمل.', unlocked: true },
      { id: 'm2', label: 'الباحث في الأثر 📜', desc: 'قراءة وسرد قصة نبي واحد على الأقل.', unlocked: readCount >= 1 },
      { id: 'm3', label: 'حافظ الآيات والذكر 📘', desc: 'حفظ وحيازة آية كريمة واحدة أو أكثر في مفضلة الآيات.', unlocked: bookmarkCount >= 1 },
      { id: 'm4', label: 'متبحر في المجلدات 🏆', desc: 'قراءة وسرد 3 أنبياء أو أكثر من المجموعات الكبرى.', unlocked: readCount >= 3 },
      { id: 'm5', label: 'صاحب السريرة والخواطر 🌱', desc: 'تسجيل خاطرة واحدة أو مذكرتين في مفكرة القلب الخاصة بك.', unlocked: reflectionCount >= 1 },
      { id: 'm8', label: 'حكيم سدرة الأنبياء 🥇', desc: `اجتياز ٢ أو أكثر من اختبارات وتدبر السيرة. التقدم الحالي: (${passedQuizProphetIds.length} عَقَد نجاح)`, unlocked: passedQuizProphetIds.length >= 2 },
      { id: 'm7', label: 'تاج الأربعين التدبري 🌟', desc: `تدوين الخواطر في مجلس التدبر لمدة ٤٠ يوماً متصلة دون انقطاع. التقدم الحالي: (${currentStreak} من ٤٠ يوماً)`, unlocked: currentStreak >= 40 || maxStreak >= 40 },
      { id: 'm6', label: 'قبة سدرة المنتهى 🕋', desc: 'إمضاء واستكمال التحدي التدبري والاجتياز الكامل لاختبارات السير.', unlocked: readCount >= 4 && bookmarkCount >= 2 }
    ];

    return (
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 bg-[#0D2723] p-6 sm:p-8 rounded-[2rem] border border-[#CBA135]/40 font-['Tajawal'] shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#CBA135]/20 pb-5 text-right">
          <div className="flex items-center gap-3 justify-end w-full sm:w-auto">
            <div className="bg-[#18362B] border border-[#CBA135]/30 p-2.5 rounded-xl text-[#CBA135] shadow-[0_0_15px_rgba(203,161,53,0.15)] order-2">
              <Star className="w-6 h-6 fill-current" />
            </div>
            <div className="order-1 text-right">
              <h2 className="text-2xl font-bold text-[#E6C27A] font-['Amiri']">لوحة التقدم والمستويات الإيمانية الكبرى</h2>
              <p className="text-xs text-[#A2ADA7] mt-1 font-['Tajawal']">تتبع تقدمك في سرد سير الأنبياء، وحفظ الآيات الكريمة، وتسجيل خواطرك الطيبة للترقي الروحي</p>
            </div>
          </div>
          <button onClick={() => setActiveService(null)} className="px-5 py-2 bg-[#091A16] hover:bg-[#18362B] text-[#A2ADA7] hover:text-[#E6C27A] rounded-xl transition text-sm font-bold border border-[#CBA135]/30 self-start sm:self-auto flex items-center gap-1.5 h-10 w-full sm:w-auto justify-center shadow-sm">
            <ChevronLeft className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </button>
        </div>

        {/* Stats Summary Panel */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-right">
          {[
            { label: 'القصص المقروءة والمستكشفة', score: `${readCount} / 30`, icon: BookOpen, desc: 'سيرة الأنبياء وسرد آيات القرآن المباشرة', style: 'bg-[#18362B]/50 border-[#CBA135]/30 text-[#E6C27A]' },
            { label: 'الآيات والوصايا المحفوظة', score: `${bookmarkCount}`, icon: Bookmark, desc: 'آيات السكينة المفضلة والمثبتة', style: 'bg-[#CBA135]/10 border-[#CBA135]/30 text-[#E6C27A]' },
            { label: 'الخواطر والتأملات المسجلة', score: `${reflectionCount}`, icon: AlignLeft, desc: 'تأملات وخواطر في مفكرتك ومذكرتك', style: 'bg-rose-900/20 border-rose-500/30 text-rose-300' },
            { label: 'الاختبارات التفاوضية المنجزة', score: `${passedQuizProphetIds.length}`, icon: Trophy, desc: 'الاختبارات التدبرية للفرقان والهدى المنجزة', style: 'bg-blue-900/20 border-blue-500/30 text-blue-300' }
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={`stat-card-${idx}-${stat.label}`} className={cn("p-6 rounded-2xl border shadow-sm flex items-center justify-between gap-4 bg-[#071311]/50 backdrop-blur", stat.style)}>
                <div className="text-right flex-1 select-none">
                  <span className="text-xs font-bold text-stone-400 dark:text-stone-500 block mb-1 font-sans">{stat.label}</span>
                  <h4 className="text-3xl font-black font-sans leading-none">{stat.score}</h4>
                  <p className="text-[11px] text-stone-450 dark:text-stone-500 mt-1 font-sans">{stat.desc}</p>
                </div>
                <div className="p-3 bg-white dark:bg-stone-900 rounded-xl shadow-inner shrink-0 text-current border border-current/10">
                  <Icon className="w-6 h-6 fill-current" />
                </div>
              </div>
            );
          })}
        </div>

        {/* 40-Day Challenge Dashboard Card */}
        <div className="bg-[#071311]/50 border border-[#CBA135]/20 p-6 rounded-[2rem] shadow-sm relative overflow-hidden text-right">
          <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-tr from-[#CBA135]/10 to-transparent rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 border-b border-[#CBA135]/20 pb-4 mb-5">
            <div className="space-y-1 text-right">
              <div className="flex items-center gap-2 justify-end">
                <span className="text-xs font-bold text-[#E6C27A] bg-[#CBA135]/10 px-3 py-1 rounded-full border border-[#CBA135]/30">تحدي الاستمرارية والتزكية</span>
                <h3 className="text-lg font-bold text-[#E6C27A]">تحدي الأربعين يوماً للتدبر الروحي 🌟</h3>
              </div>
              <p className="text-xs text-[#A2ADA7] leading-relaxed mt-2">
                اكتب تأملاً أو خاطرة يومية في "مجلس التدبر" بشكل متصل ومستمر لمدة ٤٠ يوماً لبناء ملكة التفكر وزيادة الخشوع والسكينة في فؤادك.
              </p>
            </div>
            
            <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto justify-end">
              <div className="text-right">
                <span className="text-[10px] text-[#A2ADA7] block">التتابع الحالي</span>
                <span className="text-2xl font-black text-[#CBA135] font-mono">{currentStreak}</span>
                <span className="text-[#8d9894] text-xs font-bold"> / ٤٠ يوماً</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-[#CBA135]/10 text-[#CBA135] flex items-center justify-center border border-[#CBA135]/20">
                <Trophy className="w-6 h-6 fill-current animate-pulse" />
              </div>
            </div>
          </div>
          
          {/* Progress Bar & Checkpoints */}
          <div className="space-y-4 text-right">
            <div className="flex items-center justify-between text-xs text-[#A2ADA7]">
              <span>الهدف الإيماني: ٤٠ يوماً متواصلة</span>
              <span className="font-bold text-[#E6C27A]">أقصى تتابع تاريخي مسجل: {maxStreak} يوماً</span>
            </div>
            
            <div className="relative w-full h-4 bg-[#091A16] rounded-full overflow-hidden border border-[#CBA135]/20 p-0.5">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (currentStreak / 40) * 100)}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-[#D4AF37] to-[#F3E5AB] rounded-full shadow-[0_0_10px_rgba(212,175,55,0.6)]"
              />
            </div>

            {/* Daily milestones checkpoints */}
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 text-[10px] text-[#8d9894] py-1">
              {[5, 10, 15, 20, 25, 30, 35, 40].map((day) => {
                const reached = currentStreak >= day;
                return (
                  <div key={`streak-milestone-day-${day}`} className={cn(
                    "p-2 rounded-xl border flex flex-col items-center justify-center transition-all",
                    reached 
                      ? "bg-[#CBA135]/20 border-[#CBA135]/50 text-[#E6C27A] font-bold" 
                      : "bg-[#091A16] border-[#18362B]/50 text-[#A2ADA7]"
                  )}>
                    <span>يوم {day}</span>
                    <span className="text-[9px] mt-0.5">{reached ? "✅" : "🔒"}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Milestones Checklists Grid */}
        <div className="space-y-4 text-right">
          <h3 className="font-bold text-[#E6C27A] text-sm border-b border-[#CBA135]/20 pb-2 flex items-center gap-1.5 justify-end">
            <span>مسار الأوسمة والإنجازات الخاصة</span>
            <Compass className="w-4 h-4 text-[#CBA135]" />
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {milestones.map((ms, idx) => (
              <div
                key={`milestone-${ms.id}-${idx}`}
                className={cn(
                  "p-5 rounded-2xl border text-right relative overflow-hidden flex flex-col justify-between h-36 bg-[#071311]/50 shadow-sm transition",
                  ms.unlocked 
                    ? "border-[#CBA135]/40 bg-gradient-to-br from-[#18362B]/50 to-[#071311]/50" 
                    : "border-[#18362B]/50 opacity-65 bg-[#091A16]"
                )}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-0.5 rounded-full border leading-none font-sans",
                      ms.unlocked ? "bg-[#CBA135]/20 text-[#E6C27A] border-[#CBA135]/40" : "bg-[#091A16] text-[#A2ADA7] border-[#18362B]"
                    )}>
                      {ms.unlocked ? '✅ مكتمل' : '🔒 مغلق ومحجوب'}
                    </span>
                    <span className="text-lg">{ms.unlocked ? '🏆' : '🕯️'}</span>
                  </div>
                  <h4 className="font-bold text-sm text-[#E6C27A] mt-3">{ms.label}</h4>
                  <p className="text-[10px] text-[#A2ADA7] mt-1 leading-tight line-clamp-2">{ms.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Motivating Quranic banner */}
        <div className="bg-gradient-to-r from-[#CBA135]/10 to-[#18362B]/50 border border-[#CBA135]/30 p-5 rounded-2xl text-center font-['Tajawal'] space-y-1 block max-w-2xl mx-auto shadow-inner">
          <p className="text-xs text-[#E6C27A] font-['Amiri'] font-semibold italic">
            «يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ»
          </p>
          <span className="text-[10px] text-[#8d9894] font-['Tajawal'] block pt-1">سورة المجادلة - الآية ١١</span>
        </div>
      </motion.div>
    );
  };

  const DailyReflectionView = () => {
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    const exportAllReflectionsToPDF = () => {
      haptic("medium");
      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text("مذكرة التدبر والامتنان الشخصية", 105, 20, { align: 'center' });
      
      let y = 40;
      dailyReflections.forEach((item) => {
        if (y > 270) {
          doc.addPage();
          y = 20;
        }
        doc.setFontSize(10);
        doc.text(`التاريخ: ${item.dateStr} | الحالة: ${item.mood}`, 20, y);
        y += 7;
        doc.setFontSize(12);
        doc.text(item.lessonTitle.substring(0, 80), 20, y);
        y += 10;
        doc.setFontSize(10);
        const refText = doc.splitTextToSize(item.reflectionText, 170);
        doc.text(refText, 20, y);
        y += refText.length * 5 + 10;
      });
      doc.save("مذكرة_التدبر.pdf");
    };

    const exportAllReflectionsToCSV = () => {
      haptic("medium");
      const headers = ["التاريخ", "الحالة الوجدانية", "العنوان", "التدبر والتأمل"];
      const rows = dailyReflections.map(r => [
        `"${r.dateStr}"`, 
        `"${r.mood}"`, 
        `"${r.lessonTitle.replace(/"/g, '""')}"`, 
        `"${r.reflectionText.replace(/"/g, '""')}"`
      ]);
      const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `مذكرة_التدبر_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    const exportAllReflectionsToMD = () => {
      haptic("medium");
      let mdContent = `# مذكرة التدبر والامتنان الشخصية\n\n`;
      dailyReflections.forEach((item) => {
        mdContent += `## ${item.lessonTitle}\n`;
        mdContent += `**التاريخ:** ${item.dateStr} | **الحالة:** ${item.mood}\n\n`;
        mdContent += `> ${item.reflectionText}\n\n`;
        mdContent += `---\n\n`;
      });
      
      const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `مذكرة_التدبر_${Date.now()}.md`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    };

    useEffect(() => {
      if (toastMessage) {
        const timer = setTimeout(() => setToastMessage(null), 3000);
        return () => clearTimeout(timer);
      }
    }, [toastMessage]);

    const dayOfYear = useMemo(() => {
      const start = new Date(new Date().getFullYear(), 0, 0);
      const diff = new Date().getTime() - start.getTime();
      const oneDay = 1000 * 60 * 60 * 24;
      return Math.floor(diff / oneDay);
    }, []);

    const dailyVerse = useMemo(() => {
      if (!QURAN_VERSES || QURAN_VERSES.length === 0) return null;
      const idx = dayOfYear % QURAN_VERSES.length;
      return QURAN_VERSES[idx];
    }, [dayOfYear]);

    const dailyProphetLesson = useMemo(() => {
      const lessonsList = [
        {
          title: "صبر ورجاء أيوب عليه السلام 🌱",
          prophet: "أيوب عليه السلام",
          lesson: "الصبر الجميل مفتاح الشفاء وبشرى الفرج المستجاب؛ فعندما ابتلي بالأمراض والفقر وفقد الأهل، قال بقلب تائب خاشع: «أَنِّي مَسَّنِيَ الضُّرُّ وَأَنتَ أَرْحَمُ الرَّاحِمِينَ»، وكان هذا الإخلاص سبب رد نعمته مضاعفة وتخفيف البلاء الدنيوي.",
          verseRef: "سورة الأنبياء - الآية ٨٣"
        },
        {
          title: "التوكل واليقين المطلق لموسى عليه السلام 🌊",
          prophet: "موسى عليه السلام",
          lesson: "عندما أدرك فرعون موسى وجنوده واعترضهم البحر الهائج من أمامهم وفرعون من خلفهم، دب الذعر في قلوب القوم وقالوا «إنّا لمدْركون»، فما تزلزل إيمان موسى بل أجاب بيقين باهر كالجبال: «كَلَّا ۖ إِنَّ مَعِيَ رَبِّي سَيَهْدِينِ» ففلق الله له البحر نجواً.",
          verseRef: "سورة الشعراء - الآية ٦٢"
        },
        {
          title: "حسن الظن بالله ليوسف الإمام العفيف ☀️",
          prophet: "يوسف عليه السلام",
          lesson: "خرج يوسف من غيابات الجبّ إلى السجن والابتلاء وتكالب الكيد، ورغم كل ذلك حافظ على حسن الظن بربه وتطهير قلبه ووداده للناس والتعامل بإحسان، حتى بوّأه الخالق سبحانه مكانة الرفعة والتمكين وخزاين الأرض.",
          verseRef: "سورة يوسف - الآية ٩٠"
        },
        {
          title: "مناجاة يونس ودعائه في ظلمات الكرب 🐋",
          prophet: "يونس عليه السلام",
          lesson: "لا كرب يدوم عندما تطرق بوابات الإقلاع والرجوع والتبرؤ من الحول والقوة؛ فمناجاة يونس في بطن الحوت «لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ» هي عروة الخروج الآمن والفريد من ظلمات الهم.",
          verseRef: "سورة الأنبياء - الآية ٨٧"
        },
        {
          title: "الشكر والوفاء ومقام الحمد لسليمان عليه السلام 👑",
          prophet: "سليمان عليه السلام",
          lesson: "عندما رأى عرش بلقيس مستقراً عنده في طرفة عين، لم تتغشاه غطرسة الملك ولا تملكته القوة المادية، بل انحنى قلبه شاكراً مخبتاً لله وقال بلسان العبد الأواب: «هَٰذَا مِن فَضْلِ رَبِّي لِيَبْلُوَنِي أَأَشْكُرُ أَمْ أَكْفُرُ».",
          verseRef: "سورة النمل - الآية ٤٠"
        },
        {
          title: "الرحمة والمحبة المهداة من خاتم الهدى محمد ﷺ ❤️",
          prophet: "محمد صلى الله عليه وسلم",
          lesson: "كان خلقه القرآن، يسعى لهداية من بغى عليه، وفي أشد مواقف الضعف والجور يوم الطائف فتح يديه داعياً للرحمة بقومه «اللهم اهدِ قومي فإنهم لا يعلمون». علّمنا أن الصبر والرحمة هما لغة التبشير وعطف القلوب.",
          verseRef: "سورة الأنبياء - الآية ١٠٧"
        },
        {
          title: "الحكمة ودعوة باللين لإبراهيم مع أبيه آزر 🪵",
          prophet: "إبراهيم عليه السلام",
          lesson: "رغم ظلم أبيه آزر وإصراره على الوثنية والتهديد الواضح برجمه وهجره، لم يخرجه ذلك عن طور الحكمة والأدب، بل خاطبه بالبر والود لقوله: «يَا أَبَتِ لَا تَعْبُدِ الشَّيْطَانَ» و «سَأَسْتَغْفِرُ لَكَ رَبِّي»، معلماً إيانا كيف نصنع النصح البشوش واللين.",
          verseRef: "سورة مريم - الآية ٤٦-٤٧"
        }
      ];
      return lessonsList[dayOfYear % lessonsList.length];
    }, [dayOfYear]);

    const handleGoogleLogin = async () => {
      try {
        haptic('medium');
        const provider = new GoogleAuthProvider();
        provider.addScope('https://www.googleapis.com/auth/drive');
        provider.addScope('https://www.googleapis.com/auth/drive.file');
        const result = await signInWithPopup(auth, provider);
        const credential = GoogleAuthProvider.credentialFromResult(result);
        if (credential?.accessToken) {
          setGdriveToken(credential.accessToken);
          setToastMessage("تم تسجيل دخولك ومزامنة Google Drive وسجلك السحابي بنجاح! 🌟");
        } else {
          setToastMessage("تم تسجيل دخولك بنظام Google ومزامنة السجل الإيماني السحابي! 🌟");
        }
      } catch (err) {
        console.error("Error signing in with Google:", err);
        setToastMessage("حدث خطأ أثناء الاتصال بخدمات جوجل.");
      }
    };

    const handleGuestLogin = async () => {
      try {
        haptic('light');
        await signInAnonymously(auth);
        setToastMessage("تم تسجيل دخولك الآمن كزائر سريع! ⚡");
      } catch (err) {
        console.error("Error signing in anonymously:", err);
        setToastMessage("حدث خطأ أثناء الاتصال السريع.");
      }
    };

    const handleSignOut = async () => {
      try {
        haptic('light');
        await signOut(auth);
        setDailyReflections([]);
        localStorage.removeItem('sidrat_daily_reflections');
        setGdriveToken(null);
        setToastMessage("تم تسجيل الخروج وتصفية الذاكرة المؤقتة.");
      } catch (err) {
        console.error("Error signing out:", err);
      }
    };

    const searchBackupFile = async (token: string): Promise<string | null> => {
      try {
        const q = encodeURIComponent("name = 'sidrat_al_muntaha_backup.json' and trashed = false");
        const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (data.files && data.files.length > 0) {
          return data.files[0].id;
        }
      } catch (err) {
        console.error("Error searching backup file:", err);
      }
      return null;
    };

    const handleBackupToGDrive = async () => {
      if (!gdriveToken) {
        setToastMessage("الرجاء تسجيل الدخول بخدمات جوجل أولاً للنسخ الاحتياطي.");
        return;
      }
      try {
        setIsBackingUp(true);
        haptic('medium');
        
        // Bundle all local state
        const backupData = {
          diaryNotes,
          bookmarks,
          storyBookmarks,
          verseBookmarks,
          passedQuizProphetIds,
          themeMode,
          timestamp: Date.now()
        };
        const contentStr = JSON.stringify(backupData, null, 2);
        
        // Search & upload
        const existingId = await searchBackupFile(gdriveToken);
        if (existingId) {
          const res = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${existingId}?uploadType=media`, {
            method: 'PATCH',
            headers: {
              Authorization: `Bearer ${gdriveToken}`,
              'Content-Type': 'application/json'
            },
            body: contentStr
          });
          if (!res.ok) throw new Error('Failed to update backup file');
        } else {
          const metadataRes = await fetch('https://www.googleapis.com/drive/v3/files', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${gdriveToken}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              name: 'sidrat_al_muntaha_backup.json',
              mimeType: 'application/json'
            })
          });
          if (!metadataRes.ok) throw new Error('Failed to create backup metadata');
          const metadata = await metadataRes.json();
          
          const res = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${metadata.id}?uploadType=media`, {
            method: 'PATCH',
            headers: {
              Authorization: `Bearer ${gdriveToken}`,
              'Content-Type': 'application/json'
            },
            body: contentStr
          });
          if (!res.ok) throw new Error('Failed to upload backup data');
        }
        
        setToastMessage("تم رفع النسخة الاحتياطية بنجاح إلى حسابك في Google Drive! ☁️🍃");
      } catch (err) {
        console.error("Backup error:", err);
        setToastMessage("حدث خطأ أثناء رفع النسخة الاحتياطية سحابياً.");
      } finally {
        setIsBackingUp(false);
      }
    };

    const handleRestoreFromGDrive = async () => {
      if (!gdriveToken) {
        setToastMessage("الرجاء تسجيل الدخول بخدمات جوجل أولاً للاستعادة.");
        return;
      }
      
      const confirmed = window.confirm(
        "هل أنت متأكد من رغبتك في استعادة البيانات من النسخة الاحتياطية على Google Drive؟ سيؤدي ذلك إلى استبدال المفضلة والخواطير الحالية بالنسخة السحابية."
      );
      if (!confirmed) return;
      
      try {
        setIsRestoring(true);
        haptic('medium');
        
        const fileId = await searchBackupFile(gdriveToken);
        if (!fileId) {
          setToastMessage("لم يتم العثور على أي ملف نسخة احتياطية على حسابك.");
          return;
        }
        
        const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
          headers: { Authorization: `Bearer ${gdriveToken}` }
        });
        if (!res.ok) throw new Error('Failed to download backup file');
        
        const backupData = await res.json();
        
        if (backupData.diaryNotes) {
          setDiaryNotes(backupData.diaryNotes);
          localStorage.setItem('sidrat_diary_notes', JSON.stringify(backupData.diaryNotes));
        }
        if (backupData.bookmarks) {
          setBookmarks(backupData.bookmarks);
          localStorage.setItem('sidrat_prophet_bookmarks', JSON.stringify(backupData.bookmarks));
        }
        if (backupData.storyBookmarks) {
          setStoryBookmarks(backupData.storyBookmarks);
          localStorage.setItem('sidrat_story_bookmarks', JSON.stringify(backupData.storyBookmarks));
        }
        if (backupData.verseBookmarks) {
          setVerseBookmarks(backupData.verseBookmarks);
          localStorage.setItem('sidrat_verse_bookmarks', JSON.stringify(backupData.verseBookmarks));
        }
        if (backupData.passedQuizProphetIds) {
          setPassedQuizProphetIds(backupData.passedQuizProphetIds);
          localStorage.setItem('sidrat_passed_quiz_prophets', JSON.stringify(backupData.passedQuizProphetIds));
        }
        if (backupData.themeMode) {
          setThemeMode(backupData.themeMode);
        }
        
        setToastMessage("تم استيراد واستعادة البيانات وسجلك الإيماني بنجاح من Google Drive! 🎉📖");
      } catch (err) {
        console.error("Restore error:", err);
        setToastMessage("حدث خطأ أثناء تنزيل واستعادة البيانات سحابياً.");
      } finally {
        setIsRestoring(false);
      }
    };

    const handleEditClick = (item: any) => {
      haptic('light');
      setEditingReflectionId(item.id);
      setReflectionInput(item.reflectionText);
      setGratitudeInput(item.gratitudeText);
      setReflectionMood(item.mood || 'سكينة');
      
      const element = document.getElementById('reflection-entry-form');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    };

    const handleCancelEdit = () => {
      haptic('light');
      setEditingReflectionId(null);
      setReflectionInput('');
      setGratitudeInput('');
      setReflectionMood('سكينة');
    };

    const handleShareText = (item: any) => {
      haptic('medium');
      const shareStr = `🍃 تدبر وامتنان يومي من بوابة سدرة المنتهى 🍃\n\n` +
        `📖 الآية/الدرس الإيماني: ${item.lessonTitle}\n\n` +
        `✍️ تدبري وتأملي لليوم:\n"${item.reflectionText}"\n\n` +
        `🤲 الحمد لله والشكر والامتنان:\n"${item.gratitudeText}"\n\n` +
        `🕊️ الحالة الروحية: ${item.mood}\n\n` +
        `سدرة المنتهى — رحلة في أنوار السير والهدى`;
        
      navigator.clipboard.writeText(shareStr).then(() => {
        setToastMessage("تم نسخ بطاقة التدبر بنجاح لمشاركتها مع الأحباب! ☘️");
      }).catch(err => {
        console.error("Could not copy:", err);
      });
    };

    const handleSaveDailyReflection = async () => {
      if (!reflectionInput.trim() || !gratitudeInput.trim()) return;
      
      setIsSubmittingReflection(true);
      haptic('medium');
      
      const dateStr = new Date().toISOString().split('T')[0];
      const newId = editingReflectionId || 'ref_' + Date.now().toString(36);
      
      const reflectionDoc = {
        id: newId,
        userId: user?.uid || 'guest_user',
        dateStr,
        verseId: dailyVerse?.id || 'daily_default',
        lessonTitle: dailyVerse ? `${dailyVerse.surah} - الآية ${dailyVerse.verseNumber}: ${dailyVerse.text.substring(0, 48)}...` : (dailyProphetLesson?.title || 'درس اليوم الإيماني'),
        reflectionText: reflectionInput.trim(),
        gratitudeText: gratitudeInput.trim(),
        mood: reflectionMood,
      };
      
      let updatedList = [...dailyReflections];
      if (editingReflectionId) {
        updatedList = updatedList.map(item => item.id === editingReflectionId ? {
          ...item,
          ...reflectionDoc,
          updatedAt: Date.now()
        } : item);
      } else {
        updatedList = [{
          ...reflectionDoc,
          createdAt: Date.now(),
          updatedAt: Date.now()
        }, ...updatedList];
      }
      setDailyReflections(updatedList);
      localStorage.setItem('sidrat_daily_reflections', JSON.stringify(updatedList));

      if (user) {
        try {
          const docRef = doc(db, 'reflections', newId);
          const payload: any = {
            ...reflectionDoc,
            updatedAt: serverTimestamp()
          };
          if (!editingReflectionId) {
            payload.createdAt = serverTimestamp();
          }
          await setDoc(docRef, payload, { merge: true });
          setToastMessage("تم الحفظ والمزامنة السحابية بنجاح تام! ☁️");
        } catch (err) {
          console.error("Failed to sync with cloud database:", err);
          setToastMessage("تم الحفظ محلياً (فشل التزامن السحابي).");
          handleFirestoreError(err, editingReflectionId ? OperationType.UPDATE : OperationType.CREATE, `reflections/${newId}`);
        }
      } else {
        setToastMessage("تم حفظ التدبر محلياً بسلام! سجل دخولك لمزامنته سحابياً 💾");
      }
      
      setReflectionInput('');
      setGratitudeInput('');
      setReflectionMood('سكينة');
      setEditingReflectionId(null);
      setIsSubmittingReflection(false);
    };

    const handleDeleteDailyReflection = async (id: string) => {
      haptic('medium');
      const updatedList = dailyReflections.filter(item => item.id !== id);
      setDailyReflections(updatedList);
      localStorage.setItem('sidrat_daily_reflections', JSON.stringify(updatedList));
      
      if (user) {
        try {
          await deleteDoc(doc(db, 'reflections', id));
          setToastMessage("تم حذف بطاقة التدبر سحابياً ومحلياً.");
        } catch (err) {
          console.error("Failed to delete reflection:", err);
          setToastMessage("تم الحذف محلياً فقط.");
          handleFirestoreError(err, OperationType.DELETE, `reflections/${id}`);
        }
      } else {
        setToastMessage("تم حذف الخاطرة محلياً.");
      }
    };

    return (
      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="space-y-8 bg-[#0D2723] p-6 sm:p-8 rounded-[2rem] border border-[#CBA135]/40 font-['Tajawal'] shadow-2xl"
      >
        {/* Floating custom toast */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div 
              key="card-creator-toast"
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed bottom-24 left-6 z-[120] bg-[#18362B] text-[#E6C27A] border border-[#CBA135]/40 rounded-xl px-5 py-3 shadow-[0_0_15px_rgba(203,161,53,0.15)] flex items-center gap-2 font-bold text-xs"
            >
              <Check className="w-4 h-4 text-[#CBA135]" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#CBA135]/20 pb-5">
          <div className="flex items-center gap-3">
            <div className="bg-[#18362B] border border-[#CBA135]/30 p-2.5 rounded-xl text-[#CBA135] shadow-[0_0_15px_rgba(203,161,53,0.15)]">
              <Compass className="w-6 h-6 animate-pulse" />
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold text-[#E6C27A] font-['Amiri'] flex items-center gap-2 justify-end">
                <span>مجلس التدبر والامتنان اليومي</span>
                <span className="text-xs font-bold text-[#E6C27A] px-2.5 py-0.5 bg-[#CBA135]/10 border border-[#CBA135]/30 rounded-full font-['Tajawal']">ميزة جديدة</span>
              </h2>
              <p className="text-xs text-[#A2ADA7] mt-1">محطة إيمانية تضع في قلبك السكينة عبر آية وعبرة نبوية مع دفتر تدبر وامتنان سحابي آمن</p>
            </div>
          </div>
          <button 
            onClick={() => { haptic('light'); setActiveService(null); }} 
            className="px-5 py-2 bg-[#091A16] hover:bg-[#18362B] text-[#A2ADA7] hover:text-[#E6C27A] rounded-xl transition text-sm font-bold border border-[#CBA135]/30 self-start sm:self-auto flex items-center gap-1.5 h-10 cursor-pointer shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </button>
        </div>

        {/* Authentication Options and Status Block */}
        <div className="bg-[#071311]/50 border border-[#CBA135]/20 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-inner text-right">
          <div className="flex items-center gap-3 w-full md:w-auto">
            {user ? (
              <div className="bg-[#18362B] p-2.5 rounded-xl border border-[#CBA135]/30 text-[#CBA135]">
                <ShieldCheck className="w-6 h-6" />
              </div>
            ) : (
              <div className="bg-[#091A16] p-2.5 rounded-xl border border-amber-500/30 text-amber-500 font-bold">
                <Database className="w-6 h-6" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 justify-end">
                <h4 className="font-bold text-sm text-[#E6C27A]">
                  {user ? "مزامنة سحابية نشطة ومؤمنة ☁️" : "التخزين الحالي مؤقت 💾"}
                </h4>
                <span className={cn(
                  "text-[9px] px-2 py-0.5 rounded-full font-bold",
                  user ? "bg-[#CBA135]/20 text-[#E6C27A]" : "bg-amber-500/20 text-amber-500"
                )}>
                  {user ? "مزامنة نشطة" : "محلي فقط"}
                </span>
              </div>
              <p className="text-xs text-[#A2ADA7] mt-1 max-w-xl leading-normal">
                {user 
                  ? `أنت متصل بالخادم الإيماني الآمن. سجل بريدك/معرفك: ${user.email || 'حساب زائر مجهول سريع'}. لن تفقد خواطرك وامتنانك أبداً وسيتم حفظها لكل الأوقات.`
                  : "سجل تأملاتك وخواطرك محلياً، أو سجل دخولك الآن فوراً لمزامنة وحفظ مذكراتك بالكلية على الخادم السحابي المشفر للوصول لها عبر أي جهاز."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            {authLoading ? (
              <div className="text-xs text-[#8d9894] flex items-center gap-1.5 font-bold">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>جاري الاتصال...</span>
              </div>
            ) : user ? (
              <button 
                onClick={handleSignOut} 
                className="px-4 py-2 border border-red-200/50 hover:bg-red-50 text-red-600 dark:border-red-900/30 dark:hover:bg-red-950/30 dark:text-red-400 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                تسجيل الخروج 🔓
              </button>
            ) : (
              <div className="flex flex-wrap gap-2.5 justify-end">
                <button 
                  onClick={handleGuestLogin} 
                  className="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-white text-[#0D2723] hover:bg-[#E6C27A] hover:text-[#0D2723] border border-white/20 hover:border-[#CBA135] cursor-pointer transition-all active:scale-95 shadow-[0_4px_12px_rgba(0,0,0,0.15)] flex items-center gap-1.5"
                >
                  <span>دخول سريع كزائر</span>
                  <span>⚡</span>
                </button>
                <button 
                  onClick={handleGoogleLogin} 
                  className="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-white text-[#0D2723] hover:bg-[#E6C27A] hover:text-[#0D2723] border border-white/20 hover:border-[#CBA135] cursor-pointer transition-all active:scale-95 shadow-[0_4px_12px_rgba(0,0,0,0.15)] flex items-center gap-1.5"
                >
                  <span>الاتصال بـ Google</span>
                  <span>🌐</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Symmetric Twin-Card Suggested Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-['Tajawal']">
          {/* Suggested Quran Verse Card */}
          {dailyVerse && (
            <div className="bg-gradient-to-br from-[#0D2723] via-[#091A16] to-[#071311] rounded-2xl p-6 border border-[#CBA135]/40 text-[#E6C27A] shadow-[0_0_20px_rgba(203,161,53,0.1)] relative overflow-hidden text-right flex flex-col justify-between">
              <div className="absolute top-2 left-2 text-[#CBA135]/20 text-6xl font-['Amiri'] select-none">📖</div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold text-[#E6C27A] uppercase bg-[#CBA135]/10 px-2.5 py-1 rounded-full border border-[#CBA135]/30">توجيه وآية اليوم الكاشفة</span>
                  <span className="text-xs text-[#CBA135]/80 font-mono">{dailyVerse.surah} - آية {dailyVerse.verseNumber}</span>
                </div>
                <div className="space-y-2 text-right">
                  <p className="text-lg sm:text-xl font-['Amiri'] font-bold text-[#F3E5AB] leading-relaxed select-all">
                    « {dailyVerse.text} »
                  </p>
                  <p className="text-xs text-[#CBA135]/90 select-all leading-normal font-semibold pt-1">
                    المحور الإيماني: {dailyVerse.theme}
                  </p>
                </div>
                <div className="pt-2 border-t border-[#CBA135]/20 space-y-1.5">
                  <span className="text-[10px] text-[#CBA135] font-bold block">التفسير الموضوعي:</span>
                  <p className="text-xs text-[#A2ADA7] leading-relaxed text-justify">{dailyVerse.explanation}</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#CBA135]/10">
                <span className="text-[10px] text-[#E6C27A] font-bold">🎯 هدف الآية: {dailyVerse.goals[0]}</span>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      haptic('light');
                      readAloud(`سورة ${dailyVerse.surah} الآية ${dailyVerse.verseNumber}. ${dailyVerse.text}. التفسير: ${dailyVerse.explanation}`, `daily-verse-${dailyVerse.id}`);
                    }}
                    className={cn(
                      "p-1 px-2.5 rounded-lg text-[10px] font-bold transition cursor-pointer flex items-center gap-1 border",
                      playingId === `daily-verse-${dailyVerse.id}`
                        ? "bg-[#CBA135] text-[#091A16] border-[#E6C27A]"
                        : "bg-[#CBA135]/10 hover:bg-[#CBA135]/20 text-[#E6C27A] border-[#CBA135]/30"
                    )}
                  >
                    <Volume2 className="w-3 h-3 text-[#CBA135]" />
                    <span>سرد الآية بالتفسير</span>
                  </button>
                  <button 
                    onClick={() => {
                      haptic('light');
                      navigator.clipboard.writeText(`«${dailyVerse.text}» [${dailyVerse.surah}: ${dailyVerse.verseNumber}]`);
                      setToastMessage("تم نسخ آية اليوم المباركة بنجاح! ✨");
                    }}
                    className="p-1 px-2.5 rounded-lg text-[10px] font-bold bg-[#CBA135]/10 hover:bg-[#CBA135]/20 text-[#E6C27A] transition cursor-pointer"
                  >
                    نسخ الآية
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Suggested Prophetic Lesson Card */}
          {dailyProphetLesson && (
            <div className="bg-gradient-to-br from-[#18362B] via-[#0D2723] to-[#071311] rounded-2xl p-6 border border-[#CBA135]/30 text-white shadow-[0_0_20px_rgba(203,161,53,0.05)] relative overflow-hidden text-right flex flex-col justify-between">
              <div className="absolute top-2 left-2 text-[#CBA135]/20 text-6xl font-['Amiri'] select-none">🌾</div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold text-[#E6C27A] uppercase bg-[#CBA135]/10 px-2.5 py-1 rounded-full border border-[#CBA135]/25">من سير الأنبياء عليهم السلام</span>
                  <span className="text-xs text-[#CBA135]/80 font-mono">{dailyProphetLesson.verseRef}</span>
                </div>
                <div className="space-y-2">
                  <span className="text-[11px] font-extrabold text-[#CBA135]/90 block">العبرة والوصية من {dailyProphetLesson.prophet}:</span>
                  <h3 className="text-base sm:text-lg font-bold text-[#E6C27A]">
                    {dailyProphetLesson.title}
                  </h3>
                  <p className="text-xs text-[#A2ADA7] select-all leading-relaxed text-justify">
                    {dailyProphetLesson.lesson}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#CBA135]/10">
                <span className="text-[10px] text-[#E6C27A] font-bold">✨ حكمة وعبرة للتزكية والامتياز في حياتك</span>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      haptic('light');
                      readAloud(`${dailyProphetLesson.title}. ${dailyProphetLesson.lesson}. المرجع: ${dailyProphetLesson.verseRef}`, `daily-lesson-${dayOfYear}`);
                    }}
                    className={cn(
                      "p-1 px-2.5 rounded-lg text-[10px] font-bold transition cursor-pointer flex items-center gap-1 border",
                      playingId === `daily-lesson-${dayOfYear}`
                        ? "bg-[#CBA135] text-[#091A16] border-[#E6C27A]"
                        : "bg-[#CBA135]/10 hover:bg-[#CBA135]/20 text-[#E6C27A] border-[#CBA135]/30"
                    )}
                  >
                    <Volume2 className="w-3 h-3 text-[#CBA135]" />
                    <span>سرد العبرة التاريخية</span>
                  </button>
                  <button 
                    onClick={() => {
                      haptic('light');
                      navigator.clipboard.writeText(`${dailyProphetLesson.title}\n\n${dailyProphetLesson.lesson}`);
                      setToastMessage("تم نسخ عبرة اليوم النبوية بنجاح! 🌾");
                    }}
                    className="p-1 px-2.5 rounded-lg text-[10px] font-bold bg-[#CBA135]/10 hover:bg-[#CBA135]/20 text-[#E6C27A] transition cursor-pointer"
                  >
                    نسخ العبرة
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Form and Timeline Section */}
        <div id="reflection-entry-form" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form write entry */}
          <div className="lg:col-span-5 space-y-5 bg-[#071311]/50 border border-[#CBA135]/20 p-6 rounded-[2rem] shadow-inner text-right font-['Tajawal']">
            <h4 className="font-bold text-[#E6C27A] border-b border-[#CBA135]/10 pb-2.5 text-sm flex items-center justify-between">
              {editingReflectionId ? (
                <button onClick={handleCancelEdit} className="text-xs text-red-400 font-bold hover:underline cursor-pointer">إلغاء التعديل ❌</button>
              ) : (
                <span className="text-[#8d9894] text-xs font-mono">{new Date().toISOString().split('T')[0]}</span>
              )}
              <span className="flex items-center gap-1.5 font-['Amiri'] font-extrabold text-[#E6C27A]">
                <span>{editingReflectionId ? "تعديل تدبر وامتنان اليوم" : "تدوين التدبر والامتنان القاصد"}</span>
                <OfficialLogoIcon className="w-4 h-4 text-[#CBA135] animate-spin-slow" />
              </span>
            </h4>

            {editingReflectionId && (
              <div className="bg-amber-900/20 border border-amber-500/30 rounded-xl p-3 text-xs text-amber-300 leading-relaxed">
                أنت الآن تقوم بتعديل بطاقتك التدبرية السابقة. اضغط إلغاء أعلاه إن كنت تريد تسجيل خاطرة جديدة لليوم.
              </div>
            )}

            <div className="space-y-4">
              {/* Daily Lesson Reference Label */}
              <div className="bg-[#091A16] border border-[#CBA135]/20 p-3 rounded-xl text-right shadow-sm">
                <span className="text-[10px] text-[#A2ADA7] font-bold block mb-1">الربط بمجلس وتأمل اليوم:</span>
                <span className="text-xs font-bold text-[#E6C27A] block truncate leading-snug">
                  {dailyVerse ? `« ${dailyVerse.surah}: ${dailyVerse.text.substring(0, 30)}... »` : dailyProphetLesson?.title}
                </span>
              </div>

              {/* Reflection text content */}
              <div className="flex flex-col gap-1.5 text-right">
                <span className="text-[11px] font-bold text-[#8d9894]">١. ماذا تعلمت وتدبرت اليوم من هذا التوجيه؟ (تنمية وتزكية)</span>
                <textarea
                  value={reflectionInput}
                  onChange={(e) => setReflectionInput(e.target.value)}
                  placeholder="اكتب كيف أثرت آية وتأمل اليوم بوجدانك وقلبك، وكيف ستطبق توجيهها الإيماني في حياتك اليوم ومع من تحب..."
                  rows={4}
                  className="w-full text-sm p-3 border border-[#CBA135]/30 rounded-xl bg-[#091A16] text-[#E6C27A] placeholder-[#8d9894] focus:outline-[#CBA135] focus:outline-none focus:ring-1 focus:ring-[#CBA135]/60 leading-relaxed text-justify text-right"
                />
              </div>

              {/* Gratitude text content */}
              <div className="flex flex-col gap-1.5 text-right">
                <span className="text-[11px] font-bold text-[#8d9894]">٢. ما هو شكرك وامتنانك لرب العباد اليوم؟ (شكر وثناء)</span>
                <textarea
                  value={gratitudeInput}
                  onChange={(e) => setGratitudeInput(e.target.value)}
                  placeholder="أذكر نعمة وهداية تغشاك اليوم (صحة عافية، طمأنينة نفس، عائلة، رزق هني...) واحمد الله عليها بملء فيك..."
                  rows={3}
                  className="w-full text-sm p-3 border border-[#CBA135]/30 rounded-xl bg-[#091A16] text-[#E6C27A] placeholder-[#8d9894] focus:outline-[#CBA135] focus:outline-none focus:ring-1 focus:ring-[#CBA135]/60 leading-relaxed text-justify text-right"
                />
              </div>

              {/* Current spiritual state/mood check */}
              <div className="flex flex-col gap-1.5 text-right">
                <span className="text-[11px] font-bold text-[#8d9894] block mb-1">٣. حالتك الروحية الحاضرة:</span>
                <div className="flex flex-wrap gap-1.5 justify-end">
                  {['سكينة', 'حمد وشكر', 'تعبد وقرب', 'رجاء وأمل', 'طمأنينة'].map((mood) => (
                    <button
                      key={`reflection-mood-${mood}`}
                      type="button"
                      onClick={() => { haptic('light'); setReflectionMood(mood); }}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border select-none",
                        reflectionMood === mood
                          ? "bg-[#18362B] text-[#CBA135] border-[#CBA135]/50 shadow-[0_0_10px_rgba(203,161,53,0.1)]"
                          : "bg-[#091A16] text-[#A2ADA7] border-[#18362B]/50 hover:bg-[#18362B] hover:text-[#E6C27A]"
                      )}
                    >
                      {mood === 'سكينة' ? '🕊️ سكينة' : mood === 'حمد وشكر' ? '🤲 حمد وشكر' : mood === 'تعبد وقرب' ? '🕌 تعبد وقرب' : mood === 'رجاء وأمل' ? '🌱 رجاء وأمل' : '✨ طمأنينة'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit trigger button */}
              <button
                onClick={handleSaveDailyReflection}
                disabled={!reflectionInput.trim() || !gratitudeInput.trim() || isSubmittingReflection}
                className={cn(
                  "w-full py-3.5 rounded-xl font-bold text-sm transition-all shadow hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer border",
                  (!reflectionInput.trim() || !gratitudeInput.trim() || isSubmittingReflection)
                    ? "bg-[#091A16] border-[#0D2723] text-[#8d9894] cursor-not-allowed shadow-none"
                    : "bg-[#18362B] border-[#CBA135]/40 text-[#E6C27A] hover:bg-[#18362B]/80 shadow-[0_0_15px_rgba(203,161,53,0.2)]"
                )}
              >
                {isSubmittingReflection ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin-slow" />
                    <span>جاري التثبيت بمجلس الغيب...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{editingReflectionId ? "تحديث وتثبيت التعديلات" : "حفظ وتثبيت بطاقة التدبر اليومي"}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Timeline of historical logs */}
          <div className="lg:col-span-7 space-y-6 text-right font-['Tajawal']">
            <div className="text-xs font-bold text-[#E6C27A] block tracking-widest text-right flex items-center justify-between">
              <span>أرشيف تأملاتك وسجل امتنانك الشخصي ({dailyReflections.length})</span>
              {dailyReflections.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                  <button
                    onClick={exportAllReflectionsToPDF}
                    className="flex items-center gap-1 text-[10px] bg-[#CBA135]/10 hover:bg-[#CBA135]/20 text-[#E6C27A] border border-[#CBA135]/30 px-2 py-1 rounded-full font-bold transition-all cursor-pointer"
                    title="تصدير بصيغة PDF"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                  <button
                    onClick={exportAllReflectionsToCSV}
                    className="flex items-center gap-1 text-[10px] bg-[#18362B]/50 hover:bg-[#18362B] text-emerald-400 border border-[#CBA135]/30 px-2 py-1 rounded-full font-bold transition-all cursor-pointer"
                    title="تصدير بصيغة CSV"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                  <button
                    onClick={exportAllReflectionsToMD}
                    className="flex items-center gap-1 text-[10px] bg-[#091A16] hover:bg-[#18362B]/50 text-[#A2ADA7] border border-[#CBA135]/30 px-2 py-1 rounded-full font-bold transition-all cursor-pointer"
                    title="تصدير نصي بصيغة Markdown"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>MD</span>
                  </button>
                </div>
              )}
            </div>
            
            <div className="space-y-4">
              {dailyReflections.map((item, idx) => (
                <motion.div
                  key={`daily-reflection-${item.id || idx}-${idx}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[#071311]/50 p-6 rounded-2xl border border-[#CBA135]/20 shadow-sm relative overflow-hidden text-right space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#CBA135]/20 pb-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] bg-[#CBA135]/10 text-[#E6C27A] border border-[#CBA135]/30 px-2.5 py-0.5 rounded-full font-bold">
                        {item.mood || 'سكينة'}
                      </span>
                      <span className="text-[10px] bg-[#091A16] text-[#A2ADA7] border border-[#CBA135]/20 px-2.5 py-0.5 rounded-full font-bold font-mono">
                        {item.dateStr}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleEditClick(item)} 
                        title="تعديل هذا التدبر"
                        className="p-1.5 hover:bg-[#18362B] text-blue-400 hover:text-blue-300 rounded-lg transition-colors cursor-pointer"
                      >
                        <span className="text-xs font-bold">تعديل ⚙️</span>
                      </button>
                      <button 
                        onClick={() => handleDeleteDailyReflection(item.id)}
                        title="حذف هذا التدبر" 
                        className="p-1.5 hover:bg-[#18362B] text-red-400 hover:text-red-300 rounded-lg transition-colors cursor-pointer"
                      >
                        <span className="text-xs font-bold">حذف 🗑️</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3 pt-1">
                    <div className="bg-[#091A16] p-3 rounded-xl border border-[#CBA135]/20 text-xs text-right">
                      <span className="text-[10px] text-[#CBA135] font-bold block mb-1">الربط بمجلس وتدبّر اليوم:</span>
                      <span className="font-['Amiri'] leading-relaxed text-[#E6C27A]">{item.lessonTitle}</span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-[#8d9894] font-extrabold block">✍️ التدبر والتأمل القلبي لليوم:</span>
                      <p className="text-[#E6C27A] font-medium text-sm leading-relaxed text-justify pr-1 whitespace-pre-line">{item.reflectionText}</p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-[#CBA135] font-extrabold block">🤲 الامتنان والشكر المكتوب:</span>
                      <p className="text-[#E6C27A] font-medium text-sm leading-relaxed text-justify pr-1 whitespace-pre-line">{item.gratitudeText}</p>
                    </div>
                  </div>

                  <div className="flex justify-end pt-3 border-t border-[#CBA135]/20">
                    <button
                      onClick={() => handleShareText(item)}
                      className="text-xs font-black text-[#CBA135] hover:text-[#E6C27A] flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>مشاركة وتصدير بطاقة التدبر</span>
                    </button>
                  </div>
                </motion.div>
              ))}

              {dailyReflections.length === 0 && (
                <div className="text-center py-16 bg-[#071311]/50 rounded-[2rem] border border-[#CBA135]/20 shadow-inner">
                  <div className="w-12 h-12 rounded-2xl bg-[#091A16] border border-[#CBA135]/30 text-[#CBA135] flex items-center justify-center mx-auto mb-3 shadow-sm">
                    <Compass className="w-6 h-6 animate-spin-slow" />
                  </div>
                  <h4 className="font-bold text-[#E6C27A] text-sm mb-1 font-['Amiri']">سجلك التدبري فارغ حالياً</h4>
                  <p className="text-[#A2ADA7] text-xs max-w-sm mx-auto leading-normal">تأمل في التوجيه القرآني والوصية النبوية لليوم بالبطاقات الجانبية، ثم دوّن فيض تدبرك وشكرك الإيماني على اليمين لتثبيت الأثر.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-[#091A16] text-white flex flex-col font-['Tajawal'] relative pb-20 selection:bg-[#CBA135]/30">
      {/* Dynamic Global Toast System */}
      <AnimatePresence>
        {globalToast && (
          <motion.div
            key="global-toast-notification"
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-24 right-6 z-[999] max-w-sm sm:max-w-md bg-stone-900/95 text-white rounded-2xl p-4 shadow-2xl border border-stone-800 backdrop-blur-md flex items-center gap-3.5 text-right direction-rtl"
          >
            {globalToast.type === 'loading' ? (
              <div className="relative">
                <Loader2 className="w-5 h-5 text-amber-500 animate-spin" />
                <OfficialLogoIcon className="absolute -top-1 -right-1 w-3 h-3 text-amber-400 animate-pulse" />
              </div>
            ) : globalToast.type === 'success' ? (
              <div className="p-1.5 bg-emerald-500/20 rounded-lg text-emerald-400">
                <Check className="w-4 h-4" />
              </div>
            ) : (
              <div className="p-1.5 bg-rose-500/20 rounded-lg text-rose-450">
                <X className="w-4 h-4" />
              </div>
            )}
            <div className="text-right font-sans">
              <p className="text-xs font-bold leading-relaxed">{globalToast.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col">
          {/* Prophet Miracle Detail Modal */}
      <AnimatePresence>
        {selectedMiracle && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <motion.div
              key="miracle-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedMiracle(null)}
              className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
            />
            <motion.div
              key="miracle-modal-window"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className={cn("p-6 flex items-center justify-between border-b", `bg-${selectedProphet?.theme}-50 border-${selectedProphet?.theme}-100`)}>
                <div className="flex items-center gap-3">
                  <div className={cn("p-2 rounded-xl", `bg-${selectedProphet?.theme}-100 text-${selectedProphet?.theme}-600`)}>
                    <OfficialLogoIcon className="w-5 h-5" />
                  </div>
                  <h3 className={cn("text-xl font-bold", `text-${selectedProphet?.theme}-900`)}>{selectedMiracle}</h3>
                </div>
                <button 
                  onClick={() => {
                    haptic('light');
                    setSelectedMiracle(null);
                  }}
                  className="p-2 hover:bg-stone-200/50 rounded-full transition-colors"
                >
                  <ChevronLeft className="w-6 h-6 text-stone-500 rotate-180" />
                </button>
              </div>
              <div className="p-8 max-h-[70vh] overflow-y-auto">
                {isMiracleLoading ? (
                  <div className="py-12 flex flex-col items-center gap-4">
                    <OfficialLogoIcon className={cn("w-10 h-10 animate-spin", `text-${selectedProphet?.theme}-500`)} />
                    <p className="text-stone-500 font-medium animate-pulse">
                      {'isQuranStory' in selectedProphet ? 'جاري استحضار تفاصيل التمكين...' : 'جاري سرد تفاصيل المعجزة...'}
                    </p>
                  </div>
                ) : (
                  <div className="prose prose-stone max-w-none">
                    <Markdown
                      components={{
                        p: ({ children }) => <p className="text-stone-700 text-lg leading-relaxed text-justify mb-4">{children}</p>,
                        strong: ({ children }) => <strong className={cn("font-bold", `text-${selectedProphet?.theme}-850`)}>{children}</strong>,
                      }}
                    >
                      {miracleDetail || ""}
                    </Markdown>
                  </div>
                )}
              </div>
              <div className="p-6 bg-stone-50 border-t border-stone-100 flex justify-end">
                <button
                  onClick={() => {
                    haptic('light');
                    setSelectedMiracle(null);
                  }}
                  className={cn(
                    "px-6 py-2 rounded-xl font-bold text-white transition-all hover:scale-105 active:scale-95",
                    `bg-${selectedProphet?.theme}-600`
                  )}
                >
                  إغلاق
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Quranic Verse Detail & Meditation Modal */}
      <AnimatePresence>
        {selectedVerse && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <motion.div
              key="verse-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setSelectedVerse(null);
                setVerseAiResponse(null);
              }}
              className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm"
            />
            <motion.div
              key="verse-modal-window"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl bg-white dark:bg-stone-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-8 border border-stone-100 dark:border-stone-850"
            >
              {/* Header */}
              <div className={cn("p-6 flex items-center justify-between border-b", `bg-${selectedVerse.theme}-50 dark:bg-stone-800/50 border-${selectedVerse.theme}-100 dark:border-stone-800`)}>
                <div className="flex items-center gap-3">
                  <div className={cn("p-2 rounded-xl", `bg-${selectedVerse.theme}-100 dark:bg-stone-800 text-${selectedVerse.theme}-600 dark:text-emerald-400`)}>
                    <ScrollText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">سورة {selectedVerse.surah}</h3>
                    <p className="text-xs text-stone-500 dark:text-stone-450 font-mono font-sans font-sans">الآية رقم {selectedVerse.verseNumber}</p>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    haptic('light');
                    setSelectedVerse(null);
                    setVerseAiResponse(null);
                  }}
                  className="p-2 hover:bg-stone-200/50 dark:hover:bg-stone-800 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-stone-500" />
                </button>
              </div>

              {/* Scrollable Container */}
              <div className="p-6 sm:p-8 overflow-y-auto max-h-[75vh] space-y-6 sm:space-y-8">
                
                {/* Immersive Quranic Verse Display styling */}
                <div className="relative p-6 sm:p-10 rounded-3xl bg-stone-50 dark:bg-stone-950 border border-emerald-100/60 dark:border-stone-800 shadow-inner flex flex-col items-center justify-center text-center">
                  <span className="absolute top-4 right-4 text-xs font-mono text-emerald-800/40 dark:text-emerald-400/30">۞</span>
                  
                  <p className="font-serif text-2xl sm:text-3xl lg:text-4xl leading-loose text-stone-850 dark:text-stone-100 arabic-text select-text py-4 font-medium max-w-full">
                    {selectedVerse.text}
                  </p>
                  
                  <span className="text-stone-400 text-xs sm:text-sm font-sans mt-2">
                    - سورة {selectedVerse.surah} [الآية {selectedVerse.verseNumber}] -
                  </span>

                  {/* Audio player */}
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={() => readAloud(selectedVerse.text, selectedVerse.id)}
                      className={cn(
                        "px-5 py-2.5 rounded-2xl font-bold cursor-pointer transition-all flex items-center gap-2 shadow-sm hover:scale-105 active:scale-95",
                        playingId === selectedVerse.id
                          ? "bg-rose-605 bg-rose-600 text-white shadow-rose-200"
                          : "bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200"
                      )}
                    >
                      {playingId === selectedVerse.id ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>إيقاف القراءة</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4" />
                          <span>الاستماع للآية</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Grid info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Column */}
                  <div className="bg-stone-50/50 dark:bg-stone-900/50 border border-stone-100 dark:border-stone-800 p-5 rounded-2xl flex flex-col">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2 h-2 rounded-full bg-amber-500" />
                      <h4 className="font-bold text-stone-900 dark:text-stone-100 text-sm sm:text-base">تفسير وتدبر الآية الكريمة</h4>
                    </div>
                    <p className="text-stone-750 dark:text-stone-300 text-sm sm:text-base leading-relaxed text-justify mb-4">
                      {selectedVerse.explanation}
                    </p>
                  </div>

                  {/* Right Column */}
                  <div className="bg-stone-50/50 dark:bg-stone-900/50 border border-stone-100 dark:border-stone-800 p-5 rounded-2xl">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      <h4 className="font-bold text-stone-900 dark:text-stone-100 text-sm sm:text-base">التعاليم والعمل بمقتضاها</h4>
                    </div>
                    <ul className="space-y-2.5">
                      {selectedVerse.goals.map((goal, i) => (
                        <li key={`verse-goal-${i}`} className="flex gap-2.5 items-start text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                          <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{goal}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Rewards and Merits */}
                {selectedVerse.rewards && selectedVerse.rewards.length > 0 && (
                  <div className="bg-emerald-50/30 dark:bg-emerald-950/20 border border-emerald-100/40 dark:border-stone-800/40 p-5 rounded-2xl">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-500 animate-pulse" />
                      <h4 className="font-bold text-stone-900 dark:text-stone-100 text-sm sm:text-base">أجر الآية الكريمة وفضائل كثرة تلاوتها</h4>
                    </div>
                    <ul className="space-y-2">
                      {selectedVerse.rewards.map((reward, i) => (
                        <li key={`verse-reward-${i}`} className="flex gap-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">•</span>
                          <span>{reward}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Notebook / Meditation Journal section */}
                <div className="border-t border-stone-100 dark:border-stone-800 pt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ScrollText className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      <h4 className="font-bold text-stone-900 dark:text-stone-100 text-base">مذكرة التدبر والخواطر الشخصية</h4>
                    </div>
                    {reflections[selectedVerse.id] && (
                      <span className="text-xs text-emerald-650 bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-400 px-2.5 py-1 rounded-full font-bold">
                        خاطرة محفوظة وبكل فخر
                      </span>
                    )}
                  </div>
                  
                  <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                    اكتب هنا ما يفيض به صدرك وجنانك من دروس وعبر استلهمتها من قراءة الآية الكريمة وتدبر مواضعها في شؤون حياتك اليومية. ستُحفظ الخواطر تلقائياً في جهازك لترافقك في مسيرتك الإيمانية.
                  </p>

                  <div className="relative">
                    <textarea
                      placeholder="امخر عباب الآية، واكتب تدبرك الشخصي أو الدرس المعنوي الذي استخلصته منها..."
                      className="w-full min-h-32 p-4 text-sm sm:text-base border border-stone-250 dark:border-stone-700 bg-stone-50/20 dark:bg-stone-950/20 rounded-2xl text-stone-800 dark:text-stone-100 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-inner"
                      value={verseReflectionInput}
                      onChange={(e) => setVerseReflectionInput(e.target.value)}
                    />
                  </div>

                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <button
                      onClick={() => saveReflection(selectedVerse.id, verseReflectionInput)}
                      className="px-6 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer hover:shadow-lg transition-all active:scale-95"
                    >
                      {reflections[selectedVerse.id] ? "تحديث الخاطرة" : "حفظ في المذكرة"}
                    </button>

                    <button
                      onClick={() => fetchVerseGuidance(selectedVerse)}
                      disabled={isVerseAiLoading}
                      className="px-5 py-2.5 rounded-xl text-sm font-bold bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 cursor-pointer flex items-center gap-2 border border-stone-205 dark:border-stone-700 transition-all active:scale-95"
                    >
                      {isVerseAiLoading ? <Loader2 className="w-4 h-4 animate-spin text-emerald-600" /> : <OfficialLogoIcon className="w-4 h-4 text-amber-500" />}
                      <span>استمد توجيه هدايات الآية الكريمة</span>
                    </button>
                  </div>

                  {/* Contextual Gemini Assistance response */}
                  <AnimatePresence>
                    {(isVerseAiLoading || verseAiResponse) && (
                      <motion.div
                        key="verse-ai-guidance-panel"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 15 }}
                        className="mt-6 p-6 rounded-2xl bg-amber-50/40 dark:bg-stone-950 border border-amber-100/50 dark:border-stone-800 relative overflow-hidden"
                      >
                        <div className="absolute top-0 right-0 w-1.5 h-full bg-amber-500" />
                        <div className="flex items-center gap-2.5 mb-3">
                          <OfficialLogoIcon className="w-5 h-5 text-amber-500 animate-pulse" />
                          <h5 className="font-bold text-amber-900 dark:text-amber-400 text-sm sm:text-base">التوجيه الرباني السلوكي للآية</h5>
                        </div>

                        {isVerseAiLoading ? (
                          <div className="py-6 flex flex-col items-center gap-3">
                            <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
                            <p className="text-xs text-stone-500 animate-pulse">جاري صياغة التوجيه القرآني استناداً لخاطرتك وتفسير الآية...</p>
                          </div>
                        ) : (
                          <div className="prose prose-stone max-w-none text-stone-700 dark:text-stone-300 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap text-justify">
                            {verseAiResponse}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>

              </div>

              {/* Close Footer */}
              <div className="p-6 bg-stone-50 dark:bg-stone-950 border-t border-stone-100 dark:border-stone-800/80 flex justify-end">
                <button
                  onClick={() => {
                    haptic('light');
                    setSelectedVerse(null);
                    setVerseAiResponse(null);
                  }}
                  className="px-6 py-2 rounded-xl font-bold bg-stone-200 hover:bg-stone-300 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 transition-all hover:scale-105 active:scale-95 cursor-pointer text-sm"
                >
                  إغلاق نافذة التدبر
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Header */}
      {mainTab !== 'home' && (!focusMode || !selectedProphet) && (
        <header className="sticky top-0 z-30 bg-[#091A16] border-b border-[#CBA135]/30 shadow-lg transition-all duration-300">
          <div className="max-w-7xl mx-auto h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              {/* Official App Logo Button */}
              <button
                id="app-branding-logo-trigger"
                onClick={() => {
                  haptic('light');
                  setShowAboutModal(true);
                  setHasSupported(false);
                }}
                className="w-10 h-10 bg-[#0D2723] rounded-full border-2 border-[#CBA135] shadow-[0_0_12px_rgba(203,161,53,0.35)] flex items-center justify-center cursor-pointer transition-transform hover:scale-105 active:scale-95 overflow-hidden relative p-1"
                title="عن تطبيق سدرة المنتهى"
              >
                <OfficialAppLogo className="w-full h-full" showBorder={false} />
              </button>
              
              <div className="text-right">
                <h1 className="text-sm font-normal text-[#E6C27A] font-['Amiri'] leading-tight">سِدرَة المنتهَى</h1>
                <h2 className="text-[10px] text-[#A2ADA7] font-['Tajawal'] font-medium">
                  {mainTab === 'prophets' ? 'قصص الأنبياء والمرسلين' : mainTab === 'quran' ? 'قصص القرآن الكريم' : mainTab === 'verses' ? 'الآيات والتعاليم' : mainTab === 'timeline' ? 'المخطط الزمني' : 'المفضلة والمحفوظات'}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  haptic('light');
                  setShowAudioSettingsModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#18362B] text-[#E6C27A] hover:bg-[#204739] border border-[#CBA135]/30 rounded-full text-[10px] font-bold cursor-pointer transition-all relative"
                title="إعدادات الصوت وأصوات جيمناي المحدثة"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#CBA135]" />
                <span className="hidden sm:inline">أصوات جيمناي</span>
              </button>
              <button 
                onClick={() => {
                  haptic('light');
                  setShowReminderModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#18362B] text-[#E6C27A] hover:bg-[#204739] border border-[#CBA135]/30 rounded-full text-[10px] font-bold cursor-pointer transition-all relative"
                title="إعدادات التنبيه اليومي للورد"
              >
                <Bell className="w-3.5 h-3.5 text-[#CBA135]" />
                <span className="hidden sm:inline">التنبيه اليومي</span>
                {reminderEnabled && (
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                )}
              </button>
              <button 
                onClick={() => {
                  haptic('light');
                  setMainTab('bookmarks');
                  setSelectedProphet(null);
                  setStoryParts([]);
                }}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20 rounded-full text-[10px] font-bold cursor-pointer transition-all"
                title="عرض المحفوظات والمفضلة"
              >
                <Heart className="w-3 h-3 text-rose-500 fill-current" />
                <span>{bookmarks.length + storyBookmarks.length + verseBookmarks.length} محفوظات</span>
              </button>
              <button 
                onClick={() => {
                  haptic('light');
                  setMainTab('home');
                  setSelectedProphet(null);
                  setStoryParts([]);
                }}
                className="px-3 py-1.5 bg-[#18362B]/80 hover:bg-[#18362B] text-[#E6C27A] rounded-xl text-xs font-bold transition-all flex items-center gap-1 border border-[#CBA135]/30 cursor-pointer shadow-sm ml-2"
              >
                <ChevronRight className="w-3.5 h-3.5" />
                <span>الرئيسية</span>
              </button>
            </div>
          </div>
        </header>
      )}

      <AnimatePresence mode="wait">
        {activeService === 'card-creator' ? (
          <CardCreatorView key="card-creator" />
        ) : activeService === 'smart-guide' ? (
          <SmartGuideView
            key="smart-guide"
            chatLogs={chatLogs}
            chatInput={chatInput}
            setChatInput={setChatInput}
            handleSendSmartChatMessage={handleSendSmartChatMessage}
            isChatLoading={isChatLoading}
            readAloud={readAloud}
            playingId={playingId}
            setActiveService={setActiveService}
          />
        ) : activeService === 'tasbih' ? (
          <TasbihView key="tasbih" onClose={() => setActiveService(null)} appThemeColor="gold" />
        ) : activeService === 'video-library' ? (
          <VideoLibraryView key="video-library" />
        ) : activeService === 'private-diary' ? (
          <PrivateDiaryView key="private-diary" />
        ) : activeService === 'daily-reflection' ? (
          <DailyReflectionView key="daily-reflection" />
        ) : activeService === 'elderly-portal' ? (
          <ElderlyPortalView
            key="elderly-portal"
            onSelectStory={(prophet) => {
              setSelectedProphet(prophet);
              setMainTab('prophets');
              setActiveService(null);
            }}
            onBack={() => setActiveService(null)}
            onReadAloud={(text, id) => readAloud(text, id)}
            playingId={playingId}
            onStopAudio={stopAudio}
            selectedVoice={selectedVoice}
          />
        ) : activeService === 'morning-evening-adhkar' || activeService === 'adhkar' ? (
          <MorningEveningAdhkarView 
            key="morning-evening-adhkar" 
            onClose={() => setActiveService(null)} 
            onReadAloud={(text, id) => readAloud(text, id)}
            playingId={playingId}
            onStopAudio={stopAudio}
          />
        ) : activeService === 'authentic-duaas' || activeService === 'masoor-duaas' ? (
          <AuthenticDuaasView
            key="authentic-duaas"
            onClose={() => setActiveService(null)}
            onOpenCardCreator={(duaaText, duaaSource) => {
              setCardText(duaaText);
              setCardSource(duaaSource);
              setActiveService('card-creator');
            }}
            onOpenFaithJourney={() => setActiveService('faith-journey')}
            readAloudMaster={readAloud}
            playingIdMaster={playingId}
          />
        ) : activeService === 'daily-duaa' ? (
          <DailyDuaaModal
            key="daily-duaa"
            onClose={() => setActiveService(null)}
            onOpenFaithJourney={() => setActiveService('faith-journey')}
            onOpenAuthenticDuaas={() => setActiveService('authentic-duaas')}
            onReadAloud={(text, id) => readAloud(text, id)}
            playingId={playingId}
            onStopAudio={stopAudio}
          />
        ) : activeService === 'daily-verse' ? (
          <DailyVerseModal 
            key="daily-verse" 
            onClose={() => setActiveService(null)} 
            onOpenVerseTab={() => { setActiveService(null); setMainTab('verses'); }} 
            onOpenFaithJourney={() => setActiveService('faith-journey')}
            onReadAloud={(text, id) => readAloud(text, id)}
            playingId={playingId}
            onStopAudio={stopAudio}
          />
        ) : activeService === 'faith-journey' ? (
          <FaithJourneyModal key="faith-journey" onClose={() => setActiveService(null)} onOpenAdhkar={() => setActiveService('morning-evening-adhkar')} onOpenDuaa={() => setActiveService('daily-duaa')} onOpenVerse={() => setActiveService('daily-verse')} />
        ) : mainTab === 'home' && !selectedProphet ? (
          <HomeDashboardView
            key="home-view"
            setMainTab={setMainTab}
            setActiveService={setActiveService}
            recentProgress={recentProgress}
            resumeRecentProgress={resumeRecentProgress}
            clearRecentProgress={clearRecentProgress}
            onOpenReminderModal={() => setShowReminderModal(true)}
            reminderEnabled={reminderEnabled}
            reminderTime={reminderTime}
          />
        ) : !selectedProphet ? (
        <motion.div
          key={`master-${mainTab}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="flex flex-col flex-1"
        >
          {/* Services and Features Grid Removed */}
          {!selectedVerse && (
            <>
              {mainTab === 'quizzes' ? (
                <ProphetQuizzesView onClose={() => setMainTab('prophets')} />
              ) : mainTab === 'timeline' ? (
                <TimelineView
                  onSelectProphet={(prophet) => handleSelectProphet(prophet)}
                  bookmarks={bookmarks}
                  onToggleBookmark={(e, id) => toggleBookmark(e, id)}
                  onReadAloud={(text, id) => readAloud(text, id)}
                  playingId={playingId}
                />
              ) : mainTab === 'bookmarks' ? (
                <BookmarksDashboardView />
              ) : (
                <>
                  {/* Custom List Search Bar & Filter Categories */}
                  <div className="w-full max-w-4xl mx-auto px-4 py-6 space-y-4 font-['Tajawal'] text-right">
                    {/* Search Input Box */}
                    <div className="relative w-full border border-[#CBA135]/40 rounded-full flex items-center px-5 py-3.5 bg-[#0D2723]/80 backdrop-blur-md shadow-lg transition-all focus-within:border-[#CBA135] focus-within:ring-2 focus-within:ring-[#CBA135]/20">
                      <Search className="w-5 h-5 text-[#CBA135] ml-3 shrink-0" />
                      <input
                        type="text"
                        placeholder={
                          searchCategoryFilter === 'lessons'
                            ? "ابحث في الدروس والفوائد والعبر المستفادة..."
                            : searchCategoryFilter === 'miracles'
                            ? "ابحث في معجزات الأنبياء والإعجاز الإلهي..."
                            : searchCategoryFilter === 'verses'
                            ? "ابحث في الآيات الكريمة وتفاسيرها ومقاصدها..."
                            : searchCategoryFilter === 'prophets'
                            ? "ابحث عن نبي، قصته، دروسه، وقومه..."
                            : searchCategoryFilter === 'quran'
                            ? "ابحث في القصص القرآنية والعبر..."
                            : "ابحث في كافة القصص، المعجزات، والدروس المستفادة..."
                        }
                        className="bg-transparent border-none outline-none text-right flex-1 text-sm sm:text-base text-[#E6C27A] placeholder-[#8d9894] font-['Tajawal']"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      {searchQuery.trim() && (
                        <button
                          onClick={() => {
                            haptic('light');
                            setSearchQuery('');
                          }}
                          className="mr-2 p-1 text-[#8d9894] hover:text-[#CBA135] transition-colors rounded-full cursor-pointer"
                          title="مسح البحث"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Filter Category Chips Bar */}
                    <div className="flex items-center gap-2 overflow-x-auto custom-scroll pb-1 pt-1 justify-start sm:justify-center px-1">
                      {[
                        { id: 'all', label: 'الكل', icon: OfficialLogoIcon },
                        { id: 'prophets', label: 'قصص الأنبياء', icon: BookOpen },
                        { id: 'quran', label: 'قصص قرآنية', icon: ScrollText },
                        { id: 'miracles', label: 'معجزات وإعجاز', icon: Flame },
                        { id: 'lessons', label: 'دروس وعبر', icon: Lightbulb, highlight: true },
                        { id: 'verses', label: 'آيات وتفاسير', icon: Compass },
                      ].map((cat) => {
                        const isActive = searchCategoryFilter === cat.id;
                        const Icon = cat.icon;
                        return (
                          <button
                            key={`filter-cat-${cat.id}`}
                            onClick={() => {
                              haptic('light');
                              setSearchCategoryFilter(cat.id as any);
                              if (cat.id === 'verses' && mainTab !== 'verses') {
                                setMainTab('verses');
                              } else if (cat.id === 'prophets' && mainTab !== 'prophets' && mainTab !== 'verses') {
                                setMainTab('prophets');
                              } else if (cat.id === 'quran' && mainTab !== 'quran' && mainTab !== 'verses') {
                                setMainTab('quran');
                              }
                            }}
                            className={cn(
                              "flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer border shadow-sm",
                              isActive
                                ? "bg-[#CBA135] text-[#091A16] border-[#E6C27A] font-black shadow-[0_2px_10px_rgba(203,161,53,0.35)] scale-105"
                                : cat.highlight
                                ? "bg-[#18362B] text-[#E6C27A] border-[#CBA135]/50 hover:bg-[#204739] hover:border-[#CBA135]"
                                : "bg-[#0D2723]/70 text-[#A2ADA7] border-[#CBA135]/20 hover:text-[#E6C27A] hover:bg-[#18362B]"
                            )}
                          >
                            <Icon className={cn("w-3.5 h-3.5", isActive ? "text-[#091A16]" : "text-[#CBA135]")} />
                            <span>{cat.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

              {/* List of cards or Grid */}
              <div className={cn(
                "px-4 pb-10",
                mainTab === 'verses' 
                  ? "flex flex-col gap-6 sm:gap-8 max-w-2xl mx-auto py-2 w-full" 
                  : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 max-w-7xl mx-auto"
              )}>
                {mainTab === 'verses' ? filteredVerses.map((result, index) => {
                  const verse = result.item;
                  const matches = result.matches;
                  const categoryText = VERSE_CATEGORIES[verse.id] || "توجيه رباني";
                  
                  return (
                    <motion.div
                      key={`verse-item-${verse.id}-${index}`}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => {
                        haptic('light');
                        setExpandedVerseId(expandedVerseId === verse.id ? null : verse.id);
                      }}
                      className="group bg-[#0D2723]/60 backdrop-blur-sm border border-[#CBA135]/30 text-right p-6 sm:p-8 rounded-[2rem] shadow-xl relative overflow-hidden transition-all duration-300 hover:shadow-[0_10px_30px_-5px_rgba(203,161,53,0.3)] hover:border-[#CBA135]/60 cursor-pointer islamic-border-box"
                    >
                      {/* Top Row: Category and Action buttons */}
                      <div className="flex justify-between items-center mb-6">
                        {/* Right: Badge category & Meditative Play Button */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              readAloud(verse.text, `meditative-recitation-${verse.id}`);
                            }}
                            className={cn(
                              "w-10 h-10 rounded-full flex items-center justify-center border transition-all cursor-pointer shadow-md",
                              playingId === `meditative-recitation-${verse.id}`
                                ? "bg-[#CBA135]/20 border-[#CBA135]/50 text-[#CBA135] animate-pulse shadow-[0_0_15px_rgba(203,161,53,0.3)]"
                                : "bg-[#18362B] border-[#CBA135]/30 text-[#E6C27A] hover:bg-[#CBA135] hover:text-[#0D2723]"
                            )}
                            title="تلاوة خاشعة (Gemini TTS)"
                          >
                            {playingId === `meditative-recitation-${verse.id}` ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            )}
                          </button>
                          <div className="bg-[#18362B] text-[#CBA135] border border-[#CBA135]/20 px-4 py-1.5 rounded-full text-xs font-bold font-['Tajawal']">
                            {categoryText}
                          </div>
                        </div>

                        {/* Left: Action controls */}
                        <div className="flex items-center gap-2.5">
                          {/* Audio Player Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              readAloud(verse.text, verse.id);
                            }}
                            className={cn(
                              "w-11 h-11 rounded-2xl flex items-center justify-center border transition-all cursor-pointer",
                              playingId === verse.id
                                ? "bg-rose-500/20 border-rose-500/40 text-rose-400 shadow-lg shadow-rose-900/50"
                                : "bg-[#18362B]/50 hover:bg-[#18362B] border-[#CBA135]/20 text-[#A2ADA7] hover:text-[#E6C27A]"
                            )}
                            title="استمع للآية الكريمة"
                          >
                            {playingId === verse.id ? (
                              <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                              <Volume2 className="w-5 h-5" />
                            )}
                          </button>

                          {/* Bookmark Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleVerseBookmark(verse.id);
                            }}
                            className={cn(
                              "w-11 h-11 rounded-2xl flex items-center justify-center border transition-all cursor-pointer",
                              verseBookmarks.includes(verse.id)
                                ? "bg-[#CBA135]/20 border-[#CBA135]/40 text-[#CBA135] shadow-lg shadow-[#CBA135]/10"
                                : "bg-[#18362B]/50 hover:bg-[#18362B] border-[#CBA135]/20 text-[#A2ADA7] hover:text-[#E6C27A]"
                            )}
                            title="احفظ الآية"
                          >
                            <Bookmark className={cn("w-5 h-5", verseBookmarks.includes(verse.id) && "fill-current")} />
                          </button>
                        </div>
                      </div>

                      {/* Verse Arabic Text (Calligraphy styled with sacred gold frame) */}
                      <div className="my-4 p-4 sm:p-5 rounded-2xl border border-[#CBA135]/40 bg-[#071714]/80 shadow-[0_0_20px_rgba(203,161,53,0.12)] relative transition-all group-hover:border-[#CBA135]/60">
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#CBA135]/5 via-transparent to-[#CBA135]/5 pointer-events-none" />
                        <h3 className="text-xl sm:text-2xl text-center text-[#E6C27A] font-['Amiri'] select-text leading-loose relative z-10">
                          <Highlight text={verse.text} matches={matches} field="text" />
                        </h3>
                      </div>

                      {/* Gradients Elegant Separator Line */}
                      <div className="w-24 h-px bg-gradient-to-r from-transparent via-[#CBA135]/40 to-transparent mx-auto my-4" />

                      {/* Verse English Translation */}
                      <p className="text-[#A2ADA7] font-sans text-xs sm:text-sm px-4 text-center leading-relaxed font-semibold italic select-text">
                        {VERSE_TRANSLATIONS_EN[verse.id] || "For indeed, guidance and tranquility are found within the noble words of the Creator."}
                      </p>

                      {/* Metadata Row: Surah Name and Verse Index */}
                      <div className="flex items-center justify-between pt-4 pb-2 border-t border-[#CBA135]/10 mt-6 h-12">
                        {/* Right: Surah Name with deep background icon */}
                        <div className="flex items-center gap-2">
                          <div className="bg-[#18362B] text-[#CBA135] p-2 rounded-xl border border-[#CBA135]/20 flex items-center justify-center">
                            <ScrollText className="w-4 h-4" />
                          </div>
                          <span className="text-[#E6C27A] font-bold text-xs sm:text-sm font-['Tajawal']">
                            سورة {verse.surah}
                          </span>
                        </div>

                        {/* Left: Verse Index badge */}
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#A2ADA7] bg-[#18362B]/50 px-3 py-1.5 rounded-xl border border-[#CBA135]/20 font-['Tajawal']">
                          <span>الآية</span>
                          <span className="px-1.5 py-0.5 bg-[#0D2723] rounded text-[10px] text-[#E6C27A] font-sans">
                            {verse.verseNumber}
                          </span>
                        </div>
                      </div>

                      {/* Accordion Expand Trigger */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          haptic('light');
                          setExpandedVerseId(expandedVerseId === verse.id ? null : verse.id);
                        }}
                        className="w-full mt-4 py-3.5 px-4 rounded-2xl font-bold text-xs sm:text-sm transition-all duration-300 cursor-pointer text-center bg-[#181817] hover:bg-[#252523] border border-stone-850 flex items-center justify-center gap-2 text-amber-500/90 hover:text-amber-400 shadow-inner"
                      >
                        <OfficialLogoIcon className="w-4 h-4 text-amber-400/90" />
                        <span>
                          {expandedVerseId === verse.id 
                            ? "طي أسرار وأنوار الآية الكريمة" 
                            : "تصفح أسرار وأنوار الآية (حكمة، عبرة، موعظة، أجر)"}
                        </span>
                        <ChevronLeft className={cn(
                          "w-4 h-4 transition-transform duration-300",
                          expandedVerseId === verse.id ? "-rotate-90" : "rotate-180"
                        )} />
                      </button>

                      {/* Accordion 4 Beautiful Colored Boxes Content */}
                      <AnimatePresence>
                        {expandedVerseId === verse.id && (
                          <motion.div
                            key={`expanded-verse-accordion-${verse.id}`}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                            className="overflow-hidden mt-4 pt-1 w-full text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="grid grid-cols-1 gap-4">
                              {/* Box 1: كلام الحكمة والروحانيات */}
                              <div className="bg-emerald-500/5 dark:bg-[#15201b]/60 border border-emerald-500/20 rounded-2xl p-4 sm:p-5 space-y-2">
                                <div className="flex items-center gap-2 font-black text-xs sm:text-sm text-emerald-450 dark:text-emerald-400">
                                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                  <span>💡 كلام الحكمة والروحانيات</span>
                                </div>
                                <p className="text-stone-300 text-xs sm:text-sm leading-relaxed pr-2">
                                  {verse.explanation}
                                </p>
                              </div>

                              {/* Box 2: العبرة والدروس المستفادة */}
                              <div className="bg-amber-500/5 dark:bg-[#251f15]/60 border border-amber-500/20 rounded-2xl p-4 sm:p-5 space-y-2">
                                <div className="flex items-center gap-2 font-black text-xs sm:text-sm text-amber-450 dark:text-amber-400">
                                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                                  <span>📜 العبرة والدروس المستفادة</span>
                                </div>
                                <ul className="space-y-1.5 pr-2">
                                  {verse.goals.map((g, i) => (
                                    <li key={`expanded-goal-${i}`} className="text-stone-355 text-stone-300 text-xs sm:text-sm leading-relaxed flex items-start gap-1.5">
                                      <span className="text-amber-500 select-none">•</span>
                                      <span>{g}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Box 3: موعظة القلوب الندية */}
                              <div className="bg-rose-500/5 dark:bg-[#25151b]/60 border border-rose-500/25 rounded-2xl p-4 sm:p-5 space-y-2">
                                <div className="flex items-center gap-2 font-black text-xs sm:text-sm text-rose-450 dark:text-rose-400">
                                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                                  <span>❤️ موعظة القلوب الندية</span>
                                </div>
                                <p className="text-stone-300 text-xs sm:text-sm leading-relaxed pr-2 italic select-text">
                                  {HEART_SERMONS[verse.id] || "يا ساريًا في ظلمات الدروب، تفكر في جلال الكلمة الإلهية، واعلم أن ربك لم يتركك سدى بل يرعاك بلطفه ويجبر قلبك الصادق."}
                                </p>
                              </div>

                              {/* Box 4: الأجر العظيم والثواب الموعود */}
                              <div className="bg-blue-500/5 dark:bg-[#151b25]/60 border border-blue-500/20 rounded-2xl p-4 sm:p-5 space-y-2">
                                <div className="flex items-center gap-2 font-black text-xs sm:text-sm text-blue-450 dark:text-blue-400">
                                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                                  <span>🌟 الأجر العظيم والثواب الموعود</span>
                                </div>
                                <ul className="space-y-1.5 pr-2">
                                  {verse.rewards ? (
                                    verse.rewards.map((r, i) => (
                                      <li key={`expanded-reward-${i}`} className="text-stone-300 text-xs sm:text-sm leading-relaxed flex items-start gap-1.5">
                                        <span className="text-blue-500 select-none">•</span>
                                        <span>{r}</span>
                                      </li>
                                    ))
                                  ) : (
                                    <li className="text-stone-300 text-xs sm:text-sm leading-relaxed flex items-start gap-1.5">
                                      <span className="text-blue-500 select-none">•</span>
                                      <span>الفوز بثواب العبودية الحقّة ونيل الاطمئنان والهدى في الدارين.</span>
                                    </li>
                                  )}
                                </ul>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                }) : filteredItems.map((result, index) => {
                  const prophet = result.item;
                  const matches = result.matches;
                  
                  return (
                    <motion.div
                      key={`item-${mainTab}-${searchCategoryFilter}-${prophet.id}-${index}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ y: -5 }}
                      onClick={() => handleSelectProphet(prophet)}
                      className="group cursor-pointer bg-[#0D2723]/60 backdrop-blur-sm border border-[#CBA135]/30 rounded-[2rem] p-5 sm:p-6 shadow-xl hover:shadow-[0_10px_30px_-5px_rgba(203,161,53,0.3)] hover:border-[#CBA135]/60 transition-all relative overflow-hidden flex flex-col h-full islamic-border-box"
                    >
                      <div className={cn("absolute top-0 left-0 w-1.5 h-full", prophet.color.split(' ')[0].replace('bg-', 'bg-'))} />
                      
                      <div className="flex justify-between items-start mb-4">
                        <div className={cn("px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider border", prophet.color)}>
                          <Highlight text={prophet.title} matches={matches} field="title" />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              haptic('medium');
                              setCompletedStoryIds(prev => {
                                const isCompleted = prev.includes(prophet.id);
                                const next = isCompleted ? prev.filter(pId => pId !== prophet.id) : [...prev, prophet.id];
                                localStorage.setItem('sidrat_completed_stories', JSON.stringify(next));
                                return next;
                              });
                            }}
                            className={cn(
                              "p-1.5 sm:p-2 rounded-lg transition-all",
                              completedStoryIds.includes(prophet.id)
                                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400"
                                : "bg-stone-50 text-stone-400 hover:text-emerald-600 dark:bg-stone-700 dark:text-stone-300 dark:hover:text-emerald-500"
                            )}
                            title={completedStoryIds.includes(prophet.id) ? "علامة كمقروءة" : "تحديد كمقروءة"}
                          >
                            <Check className={cn("w-3.5 h-3.5 sm:w-4 sm:h-4", completedStoryIds.includes(prophet.id) && "stroke-[3px]")} />
                          </button>
                          <button
                            onClick={(e) => toggleBookmark(e, prophet.id)}
                            className={cn(
                              "p-1.5 sm:p-2 rounded-lg transition-all h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center",
                              bookmarks.includes(prophet.id) 
                                ? "bg-rose-50 text-rose-500" 
                                : "bg-stone-50 text-stone-400 hover:text-rose-500 dark:bg-stone-700 dark:text-stone-300 dark:hover:text-rose-400"
                            )}
                          >
                            <Heart className={cn("w-3.5 h-3.5 sm:w-4 sm:h-4", bookmarks.includes(prophet.id) && "fill-current")} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              shareStory(e, prophet);
                            }}
                            className="p-1.5 sm:p-2 rounded-lg bg-stone-50 text-stone-400 hover:text-emerald-600 dark:bg-stone-700 dark:text-stone-300 dark:hover:text-emerald-500 transition-all cursor-pointer h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center relative"
                            title="مشاركة القصة"
                          >
                            {copiedId === `share-${prophet.id}` ? (
                              <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-650 dark:text-emerald-400 stroke-[2.5px]" />
                            ) : (
                              <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            )}
                          </button>
                          {'isUluAlAzm' in prophet && prophet.isUluAlAzm && (
                            <div className="flex items-center gap-1 text-amber-500 bg-amber-50 px-2 py-1 rounded-lg text-[9px] sm:text-[10px] font-bold border border-amber-100">
                              <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" />
                              أولو العزم
                            </div>
                          )}
                          {passedQuizProphetIds.includes(prophet.id) && (
                            <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-405 dark:border-emerald-905 border-emerald-100 px-2 py-1 rounded-lg text-[9px] sm:text-[10px] font-bold border">
                              🏆 تم اجتياز الاختبار
                            </div>
                          )}
                          {selectedStoryline && (
                            <div className={cn("px-2 py-1 rounded-lg text-[9px] sm:text-[10px] font-bold border", `bg-${selectedStoryline.color}-50 border-${selectedStoryline.color}-100 text-${selectedStoryline.color}-600`)}>
                              الخطوة {selectedStoryline.prophetIds.indexOf(prophet.id) + 1}
                            </div>
                          )}
                        </div>
                      </div>

                      <h3 className="text-xl sm:text-2xl font-normal font-['Amiri'] text-[#E6C27A] mb-2 group-hover:text-amber-400 transition-colors line-clamp-1">
                        <Highlight text={prophet.name} matches={matches} field="name" />
                      </h3>
                      <p className="text-[#A2ADA7] text-sm sm:text-[15px] leading-relaxed line-clamp-3 flex-1 font-['Tajawal'] text-justify">
                        <Highlight text={prophet.description} matches={matches} field="description" />
                      </p>

                      {/* Lessons Learned Highlighted Section */}
                      {prophet.lessons && prophet.lessons.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-[#CBA135]/20 space-y-1 text-right">
                          <div className="flex items-center gap-1.5 text-[#CBA135] font-black text-[11px]">
                            <Lightbulb className="w-3.5 h-3.5 text-[#CBA135] shrink-0" />
                            <span>الدرس المستفاد:</span>
                          </div>
                          <p className="text-[11px] text-[#E6C27A]/90 line-clamp-2 leading-relaxed bg-[#18362B]/50 p-2 rounded-xl border border-[#CBA135]/15 font-['Tajawal']">
                            {searchQuery.trim()
                              ? (prophet.lessons.find(l => l.toLowerCase().includes(searchQuery.toLowerCase())) || prophet.lessons[0])
                              : prophet.lessons[0]}
                          </p>
                        </div>
                      )}

                      <div className="mt-4 sm:mt-6 flex items-center gap-2 text-[#CBA135] font-semibold text-xs sm:text-sm">
                        <span>اقرأ القصة</span>
                        <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {((mainTab !== 'verses' && filteredItems.length === 0) || (mainTab === 'verses' && filteredVerses.length === 0)) && (
                <div className="text-center py-20 font-['Tajawal']">
                  <div className="bg-[#CBA135]/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border border-[#CBA135]/20 shadow-inner">
                    <QuranBookOpenIcon className="w-10 h-10 text-[#CBA135] drop-shadow-[0_1px_3px_rgba(203,161,53,0.25)] animate-pulse" strokeWidth={1.8} />
                  </div>
                  <h3 className="text-xl font-bold text-[#E6C27A]">لا توجد نتائج</h3>
                  <p className="text-[#A2ADA7] mt-1">جرب البحث بكلمات أخرى</p>
                </div>
              )}
                </>
              )}

              {/* Suggested Stories Carousel - قصص مقترحة */}
              {(() => {
                const mProphet = PROPHETS.find(p => p.id === 'muhammad') || PROPHETS[0];
                const yProphet = PROPHETS.find(p => p.id === 'yusuf') || PROPHETS[2] || PROPHETS[0];
                const iProphet = PROPHETS.find(p => p.id === 'ibrahim') || PROPHETS[1] || PROPHETS[0];
                const slides = [mProphet, yProphet, iProphet].filter(Boolean);
                
                const activeSlide = slides[carouselIndex % slides.length];
                if (!activeSlide) return null;
                
                return (
                  <section className="space-y-4 text-right pt-8 mt-12 border-t border-[#CBA135]/20 font-['Tajawal']" id="stories-carousel-sec">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="bg-[#18362B] p-2 rounded-xl text-[#CBA135]">
                          <BookOpen className="w-5 h-5 animate-bounce" style={{ animationDuration: '3s' }} />
                        </div>
                        <h3 className="text-lg font-bold text-[#E6C27A]">قصص مقترحة وصحف السيرة العطرة 🍃</h3>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => { haptic('light'); setCarouselIndex(prev => (prev === 0 ? slides.length - 1 : prev - 1)); }}
                          className="p-2 border border-[#CBA135]/20 bg-[#0D2723]/60 hover:bg-[#0D2723] text-[#E6C27A] rounded-xl transition cursor-pointer"
                          title="السابق"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => { haptic('light'); setCarouselIndex(prev => (prev + 1) % slides.length); }}
                          className="p-2 border border-[#CBA135]/20 bg-[#0D2723]/60 hover:bg-[#0D2723] text-[#E6C27A] rounded-xl transition cursor-pointer"
                          title="التالي"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <motion.div
                      key={`hero-slide-${carouselIndex}`}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-[#0D2723]/60 backdrop-blur-sm rounded-[2rem] border border-[#CBA135]/30 p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl overflow-hidden relative text-right"
                    >
                      <div className="absolute inset-0 bg-gradient-to-l from-emerald-900/10 to-transparent pointer-events-none" />
                      
                      <div className="space-y-3 max-w-xl text-right w-full z-10">
                        <span className="text-[10px] font-extrabold tracking-wider text-emerald-400 block w-fit uppercase bg-[#18362B]/50 px-3 py-1 rounded-full border border-emerald-900/40">
                          {activeSlide.id === 'muhammad' ? 'قصة خاتم المرسلين ومصباح النور والشمائل الباذخة' : activeSlide.id === 'yusuf' ? 'رواية الصبر في غيابات الجب والسجن وحكمة التمكين' : 'أبو الأنبياء الخاضع لربه وصاحب الحنيفية السمحة'}
                        </span>
                        <h4 className="text-xl font-normal text-[#E6C27A] font-['Amiri']">{activeSlide.name}</h4>
                        <p className="text-[#A2ADA7] text-xs leading-relaxed text-justify line-clamp-3">
                          {activeSlide.description}
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1 justify-start">
                          {activeSlide.tags?.slice(0, 3).map((tag, tIdx) => (
                            <span key={`slide-tag-${tIdx}-${tag}`} className="text-[10px] font-bold bg-[#18362B]/40 px-2.5 py-1 text-[#8d9894] rounded-lg">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="shrink-0 flex flex-col items-center gap-3 w-full md:w-auto z-10">
                        <button
                          id={`carousel-read-${activeSlide.id}`}
                          onClick={() => handleSelectProphet(activeSlide)}
                          className="w-full md:w-auto px-6 py-3 bg-[#18362B] hover:bg-[#18362B]/80 text-[#E6C27A] font-bold rounded-xl text-xs transition shadow-md flex items-center justify-center gap-2 cursor-pointer border border-[#CBA135]/40 relative overflow-hidden group"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer" />
                          <span>اقرأ السيرة والتفاصيل</span>
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  </section>
                );
              })()}

              {/* Smart Voice Command Assistant Console - منصة التحكم بالأوامر الصوتية الذكية */}
              <div className="flex flex-col items-center justify-center pt-8 pb-4 px-4 gap-3 text-right mt-14 border-t border-[#CBA135]/20 w-full font-['Tajawal']" id="voice-assistant-bottom-section">
                <div className="bg-[#0D2723]/60 border border-[#CBA135]/30 rounded-[2rem] p-6 max-w-xl w-full shadow-lg flex flex-col gap-5 backdrop-blur-sm relative overflow-hidden">
                  {/* Glowing highlight */}
                  <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-900/40 rounded-full blur-2xl pointer-events-none" />
                  
                  {/* Header */}
                  <div className="flex items-center justify-between border-b border-[#CBA135]/20 pb-3.5">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "p-2.5 rounded-xl transition-all duration-500 text-[#E6C27A] shadow-md",
                        isListeningVoice 
                          ? "bg-rose-500/20 text-rose-400 shadow-rose-900/50 animate-pulse border border-rose-500/30" 
                          : "bg-[#18362B] border border-[#CBA135]/30"
                      )}>
                        <Mic className="w-5 h-5" />
                      </div>
                      <div className="text-right flex-1">
                        <h4 className="text-sm font-bold text-[#E6C27A] flex items-center justify-end gap-1.5 leading-none">
                          {isListeningVoice && (
                            <span className="flex h-2 w-2 relative">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                            </span>
                          )}
                          <span>مساعد الأوامر الصوتية الذكي</span>
                        </h4>
                        <p className="text-[11px] text-[#A2ADA7] mt-1 leading-relaxed text-right">تحكم بالتطبيق وانتقل بين قصص الأنبياء والآيات بالكامل بصوتك المسموع</p>
                      </div>
                    </div>
                  </div>

                  {/* Microphone Interaction Center */}
                  <div className="flex flex-col items-center justify-center py-4 bg-[#18362B]/50 rounded-[2rem] border border-[#CBA135]/20 gap-3 text-center">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={toggleVoiceAssistant}
                      className={cn(
                        "w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-md relative group border",
                        isListeningVoice 
                          ? "bg-rose-500 hover:bg-rose-600 text-white border-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.4)]" 
                          : "bg-[#0D2723] hover:bg-[#18362B] text-[#E6C27A] border-[#CBA135]/50 shadow-[0_0_15px_rgba(203,161,53,0.2)]"
                      )}
                      title={isListeningVoice ? "اضغط لإيقاف التحكم الصوتي" : "اضغط لبدء التحدث بالصوت"}
                    >
                      {isListeningVoice ? (
                        <Mic className="w-7 h-7" />
                      ) : (
                        <MicOff className="w-7 h-7" />
                      )}
                      
                      {/* Radial indicator */}
                      {isListeningVoice && (
                        <span className="absolute inset-0 rounded-full border-4 border-rose-400 animate-ping opacity-30 pointer-events-none" />
                      )}
                    </motion.button>

                    <div className="space-y-1 px-4">
                      <span className="text-[11px] font-bold text-[#A2ADA7] block">
                        {isListeningVoice ? "جاري الاستماع الآن بإنصاط..." : "انقر على الميكروفون وابدأ بالحديث"}
                      </span>
                      
                      {voiceError && (
                        <p className="text-xs text-rose-400 font-bold max-w-sm leading-snug">{voiceError}</p>
                      )}
                    </div>
                  </div>

                  {/* Feedback Status Box */}
                  {(voiceTranscript || voiceCommandFeedback) && (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-[#18362B]/80 border border-[#CBA135]/30 rounded-2xl text-right text-xs gap-2 flex flex-col font-sans"
                    >
                      {voiceTranscript && (
                        <div className="flex items-center justify-between border-b border-[#CBA135]/20 pb-1.5 direction-rtl">
                          <span className="text-[#E6C27A] font-bold">سمعت: "{voiceTranscript}"</span>
                          <span className="text-[10px] text-emerald-400">تحليل فوري دقيق 🎤</span>
                        </div>
                      )}
                      {voiceCommandFeedback && (
                        <p className="text-emerald-400 font-extrabold flex items-center gap-1.5 justify-end">
                          <span>{voiceCommandFeedback}</span>
                          <OfficialLogoIcon className="w-3.5 h-3.5 text-[#CBA135]" />
                        </p>
                      )}
                    </motion.div>
                  )}

                  {/* Supported Vocal Commands Reference List */}
                  <div className="space-y-2.5 text-right flex flex-col mt-2">
                    <span className="text-[11px] font-bold text-[#8d9894] uppercase tracking-wider block mb-1">الأوامر الصوتية المتاحة:</span>
                    <div className="grid grid-cols-2 gap-2 text-[11px] sm:text-[10px]">
                      <div className="p-3 rounded-xl border border-[#CBA135]/20 bg-[#18362B]/40 text-[#A2ADA7] flex flex-col justify-between">
                        <span className="font-bold text-[#E6C27A] mb-1">انتقال الأنبياء والقصص:</span>
                        <span className="leading-relaxed leading-tight text-[#8d9894]">"النبي يوسف"، "النبي محمد"، "موسى" أو "سليمان" لفتح قصصهم فوراً.</span>
                      </div>
                      <div className="p-2.5 rounded-xl border border-stone-150 dark:border-stone-800 bg-white/50 dark:bg-stone-900/40 text-stone-700 dark:text-stone-300 flex flex-col justify-between font-sans">
                        <span className="font-extrabold text-emerald-600 dark:text-emerald-400 font-sans">التحكم الصوتي بالراديو:</span>
                        <span className="text-stone-500 mt-1 font-sans">"تشغيل / اقرأ" للاستماع التلقائي، أو "إيقاف / أوقف" للسكوت.</span>
                      </div>
                      <div className="p-2.5 rounded-xl border border-stone-150 dark:border-stone-800 bg-white/50 dark:bg-stone-900/40 text-stone-700 dark:text-stone-300 flex flex-col justify-between font-sans">
                        <span className="font-extrabold text-emerald-600 dark:text-emerald-400 font-sans">التنقل السلس:</span>
                        <span className="text-stone-500 mt-1 font-sans">"التالي" للنبي التالي، أو "السابق" للنبي السابق في المجلد.</span>
                      </div>
                      <div className="p-2.5 rounded-xl border border-stone-150 dark:border-stone-800 bg-white/50 dark:bg-stone-900/40 text-stone-700 dark:text-stone-300 flex flex-col justify-between font-sans">
                        <span className="font-extrabold text-emerald-600 dark:text-emerald-400 font-sans">تبديل الواجهات فصيحاً:</span>
                        <span className="text-stone-500 mt-1 font-sans">"الرئيسية / إغلاق" للعودة، "المخطط" للجدول الزمني، "الآيات" للملخصات.</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
                </>
              )}
            </motion.div>
          ) : (
            <motion.div
              key={`detail-${selectedProphet.id}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="border border-[#CBA135]/40 rounded-[2rem] overflow-hidden shadow-2xl transition-colors duration-300 bg-[#091A16] text-[#FCF7E8]"
            >
              {/* Detail Header */}
              {focusMode ? (
                <div className="p-8 sm:p-12 border-b border-[#CBA135]/20 bg-[#0D2723]/40 text-center space-y-3 relative font-['Tajawal']">
                  <div className="flex justify-center gap-2 flex-wrap">
                    <span className="inline-block px-3.5 py-1 bg-[#18362B]/80 text-[#CBA135] border border-[#CBA135]/20 rounded-full text-xs font-bold">
                      {selectedProphet.title}
                    </span>
                    <span className="inline-block px-3.5 py-1 bg-[#CBA135]/10 text-[#E6C27A] border border-[#CBA135]/20 rounded-full text-xs font-bold">
                      {storyLevel === 'children' ? '👶 فئة الأطفال (مبسط)' : storyLevel === 'teen' ? '🧑 فئة اليافعين (شيق)' : '👴 فئة البالغين (عميق)'}
                    </span>
                    <span className="inline-block px-3.5 py-1 bg-[#CBA135]/20 text-[#E6C27A] border border-[#CBA135]/30 rounded-full text-xs font-bold">
                      {narrativePace === 'detailed' ? '📖 سرد تفصيلي' : '⚡ سرد ملخص'}
                    </span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-normal text-[#E6C27A] font-['Amiri']">
                    {selectedProphet.name}
                  </h2>
                  <p className="text-[#A2ADA7] text-sm max-w-xl mx-auto leading-relaxed">
                    {selectedProphet.description}
                  </p>
                </div>
              ) : (
                <div className="relative h-48 sm:h-64 lg:h-80 bg-[#071311] flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 opacity-20">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#18362B] via-transparent to-transparent" />
                    <div className="grid grid-cols-8 gap-4 p-4">
                      {Array.from({ length: 32 }).map((_, i) => (
                        <div key={`bg-pattern-${i}`} className="h-12 w-12 border border-[#CBA135]/20 rounded-lg rotate-45" />
                      ))}
                    </div>
                  </div>
                  
                  <div className="relative text-center space-y-2 px-4 font-['Tajawal']">
                    <div className="flex justify-center gap-2 mb-2 flex-wrap">
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="inline-block px-4 py-1 bg-[#18362B]/60 backdrop-blur-md border border-[#CBA135]/30 rounded-full text-[#E6C27A] text-sm font-bold"
                      >
                        {selectedProphet.title}
                      </motion.div>
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="inline-block px-4 py-1 bg-[#CBA135]/20 backdrop-blur-md border border-[#CBA135]/35 rounded-full text-[#E6C27A] text-sm font-bold"
                      >
                        {storyLevel === 'children' ? '👶 فئة الأطفال' : storyLevel === 'teen' ? '🧑 فئة اليافعين' : '👴 فئة البالغين'}
                      </motion.div>
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="inline-block px-4 py-1 bg-[#CBA135]/30 backdrop-blur-md border border-[#CBA135]/40 rounded-full text-[#E6C27A] text-sm font-bold"
                      >
                        {narrativePace === 'detailed' ? '📖 سرد تفصيلي' : '⚡ سرد ملخص'}
                      </motion.div>
                      <motion.button
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          haptic('medium');
                          setCompletedStoryIds(prev => {
                            const isCompleted = prev.includes(selectedProphet.id);
                            const next = isCompleted ? prev.filter(id => id !== selectedProphet.id) : [...prev, selectedProphet.id];
                            localStorage.setItem('sidrat_completed_stories', JSON.stringify(next));
                            return next;
                          });
                        }}
                        className={cn(
                          "p-1.5 rounded-full backdrop-blur-md border border-[#CBA135]/20 transition-all flex items-center gap-1 px-3 text-xs font-bold",
                          completedStoryIds.includes(selectedProphet.id)
                            ? "bg-[#CBA135]/40 border-[#CBA135]/60 text-[#E6C27A]"
                            : "bg-[#0D2723]/40 border-[#CBA135]/20 text-[#A2ADA7] hover:bg-[#18362B]/60"
                        )}
                      >
                        <Check className={cn("w-3.5 h-3.5", completedStoryIds.includes(selectedProphet.id) && "stroke-[3px]")} />
                        <span>{completedStoryIds.includes(selectedProphet.id) ? "تمت القراءة" : "تحديد كمقروءة"}</span>
                      </motion.button>
                      <motion.button
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        onClick={(e) => toggleBookmark(e, selectedProphet.id)}
                        className={cn(
                          "p-1.5 rounded-full backdrop-blur-md border transition-all h-8 w-8 flex items-center justify-center cursor-pointer",
                          bookmarks.includes(selectedProphet.id)
                            ? "bg-rose-500/40 border-rose-400/50 text-white"
                            : "bg-[#0D2723]/40 border-[#CBA135]/20 text-[#A2ADA7] hover:bg-[#18362B]/60"
                        )}
                      >
                        <Heart className={cn("w-4 h-4", bookmarks.includes(selectedProphet.id) && "fill-current")} />
                      </motion.button>
                      <motion.button
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        onClick={(e) => shareStory(null, selectedProphet)}
                        className="p-1.5 rounded-full backdrop-blur-md border bg-[#0D2723]/40 border-[#CBA135]/20 text-[#A2ADA7] hover:bg-[#18362B]/60 transition-all h-8 w-8 flex items-center justify-center cursor-pointer"
                        title="مشاركة القصة"
                      >
                        {copiedId === `share-${selectedProphet.id}` ? (
                          <Check className="w-4 h-4 text-[#CBA135] stroke-[3px]" />
                        ) : (
                          <Share2 className="w-4 h-4" />
                        )}
                      </motion.button>
                    </div>
                    <motion.h2
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-normal text-[#E6C27A] font-['Amiri']"
                    >
                      {selectedProphet.name}
                    </motion.h2>

                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      className="text-[#A2ADA7] text-lg leading-relaxed mt-6 max-w-2xl mx-auto"
                    >
                      {selectedProphet.longDescription}
                    </motion.p>

                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.4 }}
                      className="mt-8 text-right bg-[#0D2723]/60 border border-[#CBA135]/20 p-6 rounded-[2rem] backdrop-blur-sm max-w-2xl mx-auto"
                    >
                      <h3 className="text-[#E6C27A] font-bold text-lg mb-4">أبرز الدروس المستفادة:</h3>
                      <ul className="list-disc text-[#A2ADA7] space-y-2 pr-6 text-sm">
                        {selectedProphet.lessons.map((lesson, idx) => <li key={`prophet-lesson-${idx}`}>{lesson}</li>)}
                      </ul>
                    </motion.div>

                    {selectedStoryline && (
                      <div className="flex items-center justify-center gap-2 mt-6 overflow-x-auto pb-2 px-4 no-scrollbar">
                        {selectedStoryline.prophetIds.map((id, idx) => {
                          const p = PROPHETS.find(prophet => prophet.id === id);
                          const isActive = p?.id === selectedProphet.id;
                          return (
                            <div key={`${id}-${idx}`} className="flex items-center gap-2 shrink-0">
                              {idx > 0 && <div className="w-4 h-px bg-[#CBA135]/20" />}
                              <button
                                onClick={() => p && handleSelectProphet(p)}
                                className={cn(
                                  "w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold transition-all border",
                                  isActive 
                                    ? "bg-[#CBA135] text-[#091A16] border-[#CBA135] shadow-[0_0_15px_rgba(203,161,53,0.5)]" 
                                    : "bg-[#18362B]/50 text-[#A2ADA7] border-[#CBA135]/30 hover:bg-[#18362B]"
                                )}
                                title={p?.name}
                              >
                                {idx + 1}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Content */}
              <div className={cn("p-5 sm:p-8 lg:p-12 transition-all duration-300", focusMode ? "max-w-4xl mx-auto px-4 sm:px-6" : "")}>
                {/* Quick Info Section */}
                {!isLoading && storyParts.length > 0 && !focusMode && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-10 grid grid-cols-1 md:grid-cols-2 gap-4"
                  >
                    {selectedStoryline && (
                      <div className={cn("p-5 rounded-2xl border flex items-start gap-4 col-span-1 md:col-span-2", `bg-${selectedStoryline.color}-50 border-${selectedStoryline.color}-100`)}>
                        <div className={cn("p-2 rounded-xl", `bg-${selectedStoryline.color}-100 text-${selectedStoryline.color}-600`)}>
                          {getStorylineIcon(selectedStoryline.icon)}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-center mb-2">
                            <h4 className={cn("font-bold", `text-${selectedStoryline.color}-900`)}>مسار {selectedStoryline.title}</h4>
                            <span className={cn("text-xs font-bold", `text-${selectedStoryline.color}-600`)}>
                              {selectedStoryline.prophetIds.indexOf(selectedProphet.id) + 1} / {selectedStoryline.prophetIds.length}
                            </span>
                          </div>
                          <div className="w-full h-2 bg-stone-200/50 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${((selectedStoryline.prophetIds.indexOf(selectedProphet.id) + 1) / selectedStoryline.prophetIds.length) * 100}%` }}
                              className={cn("h-full rounded-full", `bg-${selectedStoryline.color}-500`)}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="p-5 rounded-2xl border border-[#CBA135]/30 bg-[#071311]/80 backdrop-blur-md flex items-start gap-4 shadow-lg">
                      <div className="p-2.5 rounded-xl bg-[#18362B] border border-[#CBA135]/40 text-[#CBA135]">
                        <Info className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold mb-1 text-[#E6C27A] font-['Amiri'] text-base">القوم</h4>
                        <p className="text-sm text-[#A2ADA7] font-['Tajawal'] leading-relaxed">{selectedProphet.people}</p>
                      </div>
                    </div>
                    <div className="p-5 rounded-2xl border border-[#CBA135]/30 bg-[#071311]/80 backdrop-blur-md flex items-start gap-4 shadow-lg">
                      <div className="p-2.5 rounded-xl bg-[#18362B] border border-[#CBA135]/40 text-[#CBA135]">
                        <OfficialLogoIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold mb-2 text-[#E6C27A] font-['Amiri'] text-base">
                          {'isQuranStory' in selectedProphet ? 'أهم صور التمكين الإلهي' : 'أهم المعجزات'}
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedProphet.miracles.map((miracle, i) => (
                            <button 
                              key={`miracle-btn-${miracle.name || i}-${i}`} 
                              onClick={() => {
                                haptic('light');
                                fetchMiracleDetail(miracle);
                              }}
                              className="text-xs font-bold px-3 py-1 rounded-xl border border-[#CBA135]/40 bg-[#18362B] text-[#E6C27A] hover:bg-[#CBA135] hover:text-[#071311] transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm font-['Tajawal']"
                            >
                              {miracle.name}
                            </button>
                          ))}
                        </div>
                        <p className="text-[10px] mt-2.5 text-[#8d9894] font-['Tajawal'] italic">
                          {'isQuranStory' in selectedProphet ? 'انقر على الصورة لمعرفة المزيد' : 'انقر على المعجزة لمعرفة المزيد'}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Readability Controls */}
                {!isLoading && storyParts.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8 p-4 sm:p-5 bg-[#071311]/90 backdrop-blur-md rounded-2xl border border-[#CBA135]/30 shadow-xl flex flex-wrap items-center gap-5 font-['Tajawal'] text-right"
                  >
                    {/* Story Difficulty Level Controller */}
                    <div className="flex items-center gap-2.5">
                      <div className="bg-[#18362B] p-2 rounded-xl border border-[#CBA135]/30 text-[#CBA135]" title="مستوى السرد واللغة">
                        <Layers className="w-4 h-4" />
                      </div>
                      <div className="flex bg-[#091A16] border border-[#CBA135]/30 rounded-xl p-1 gap-1">
                        {[
                          { id: 'children', label: 'أطفال (مبسط)', desc: 'لغة سهلة ومفردات مبسطة جداً تناسب الصغار' },
                          { id: 'teen', label: 'يافعين (شيق)', desc: 'تفاصيل مشوقة وقيم تناسب المراهقين' },
                          { id: 'adult', label: 'بالغين (عميق)', desc: 'سياق تفصيلي عميق وتحليل للبالغين' }
                        ].map((level, lIdx) => (
                          <button
                            key={`story-level-${level.id}-${lIdx}`}
                            onClick={() => {
                              haptic('light');
                              if (storyLevel !== level.id) {
                                setStoryLevel(level.id as any);
                                if (selectedProphet) {
                                  fetchStory(selectedProphet, false, false);
                                }
                              }
                            }}
                            className={cn(
                              "px-2.5 py-1 text-xs font-bold rounded-lg transition-all",
                              storyLevel === level.id
                                ? "bg-[#CBA135] text-[#071311] shadow-sm"
                                : "text-[#A2ADA7] hover:text-[#E6C27A] hover:bg-[#18362B]/50"
                            )}
                            title={level.desc}
                          >
                            {level.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Narrative Pace Controller */}
                    <div className="flex items-center gap-2.5 border-r border-[#CBA135]/20 pr-5">
                      <div className="bg-[#18362B] p-2 rounded-xl border border-[#CBA135]/30 text-[#CBA135]" title="وتيرة السرد القصصي">
                        <ScrollText className="w-4 h-4" />
                      </div>
                      <div className="flex bg-[#091A16] border border-[#CBA135]/30 rounded-xl p-1 gap-1">
                        {[
                          { id: 'detailed', label: '📖 سرد تفصيلي', desc: 'إسهاب وتفاصيل روائية كاملة وممتدة' },
                          { id: 'summary', label: '⚡ سرد ملخص', desc: 'إيجاز وسرد ملخص سريع يركز على الأحداث الجوهرية' }
                        ].map((pace, pIdx) => (
                          <button
                            key={`narrative-pace-${pace.id}-${pIdx}`}
                            onClick={() => {
                              haptic('light');
                              if (narrativePace !== pace.id) {
                                setNarrativePace(pace.id as any);
                                if (selectedProphet) {
                                  fetchStory(selectedProphet, false, false);
                                }
                              }
                            }}
                            className={cn(
                              "px-2.5 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1",
                              narrativePace === pace.id
                                ? "bg-[#CBA135] text-[#071311] shadow-sm"
                                : "text-[#A2ADA7] hover:text-[#E6C27A] hover:bg-[#18362B]/50"
                            )}
                            title={pace.desc}
                          >
                            {pace.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 border-r border-[#CBA135]/20 pr-5">
                      <div className="bg-[#18362B] p-2 rounded-xl border border-[#CBA135]/30 text-[#CBA135]">
                        <Type className="w-4 h-4" />
                      </div>
                      <div className="flex items-center gap-2 bg-[#091A16] border border-[#CBA135]/30 rounded-xl p-1">
                        <button 
                          onClick={() => {
                            haptic('light');
                            setFontSize(prev => Math.max(16, prev - 2));
                          }}
                          className="w-7 h-7 flex items-center justify-center bg-[#18362B] text-[#E6C27A] rounded-lg hover:bg-[#CBA135] hover:text-[#071311] transition-colors"
                          title="تصغير الخط"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold text-[#E6C27A] min-w-[4ch] text-center font-sans">{fontSize}px</span>
                        <button 
                          onClick={() => {
                            haptic('light');
                            setFontSize(prev => Math.min(36, prev + 2));
                          }}
                          className="w-7 h-7 flex items-center justify-center bg-[#18362B] text-[#E6C27A] rounded-lg hover:bg-[#CBA135] hover:text-[#071311] transition-colors"
                          title="تكبير الخط"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 border-r border-[#CBA135]/20 pr-5">
                      <div className="bg-[#18362B] p-2 rounded-xl border border-[#CBA135]/30 text-[#CBA135]">
                        <AlignLeft className="w-4 h-4" />
                      </div>
                      <div className="flex items-center gap-2 bg-[#091A16] border border-[#CBA135]/30 rounded-xl p-1">
                        <button 
                          onClick={() => {
                            haptic('light');
                            setLineHeight(prev => Math.max(1.4, parseFloat((prev - 0.2).toFixed(1))));
                          }}
                          className="w-7 h-7 flex items-center justify-center bg-[#18362B] text-[#E6C27A] rounded-lg hover:bg-[#CBA135] hover:text-[#071311] transition-colors"
                          title="تقليل التباعد"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold text-[#E6C27A] min-w-[4ch] text-center font-sans">{lineHeight}</span>
                        <button 
                          onClick={() => {
                            haptic('light');
                            setLineHeight(prev => Math.min(3.0, parseFloat((prev + 0.2).toFixed(1))));
                          }}
                          className="w-7 h-7 flex items-center justify-center bg-[#18362B] text-[#E6C27A] rounded-lg hover:bg-[#CBA135] hover:text-[#071311] transition-colors"
                          title="زيادة التباعد"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 border-r border-[#CBA135]/20 pr-5">
                      <div className="bg-[#18362B] p-2 rounded-xl border border-[#CBA135]/30 text-[#CBA135]">
                        <Languages className="w-4 h-4" />
                      </div>
                      <div className="flex bg-[#091A16] border border-[#CBA135]/30 rounded-xl p-1 gap-1">
                        <button 
                          onClick={() => {
                            haptic('light');
                            setFontFamily('sans-serif');
                          }}
                          className={cn(
                            "px-2.5 py-1 text-xs font-bold rounded-lg transition-all font-sans",
                            fontFamily === 'sans-serif' 
                              ? "bg-[#CBA135] text-[#071311] shadow-sm" 
                              : "text-[#A2ADA7] hover:text-[#E6C27A] hover:bg-[#18362B]/50"
                          )}
                        >
                          الأميري العتيق
                        </button>
                        <button 
                          onClick={() => {
                            haptic('light');
                            setFontFamily('serif');
                          }}
                          className={cn(
                            "px-2.5 py-1 text-xs font-bold rounded-lg transition-all font-sans",
                            fontFamily === 'serif' 
                              ? "bg-[#CBA135] text-[#071311] shadow-sm" 
                              : "text-[#A2ADA7] hover:text-[#E6C27A] hover:bg-[#18362B]/50"
                          )}
                        >
                          الأميري الأصيل
                        </button>
                        <button 
                          onClick={() => {
                            haptic('light');
                            setFontFamily('tajawal');
                          }}
                          className={cn(
                            "px-2.5 py-1 text-xs font-bold rounded-lg transition-all font-sans",
                            fontFamily === 'tajawal' 
                              ? "bg-[#CBA135] text-[#071311] shadow-sm" 
                              : "text-[#A2ADA7] hover:text-[#E6C27A] hover:bg-[#18362B]/50"
                          )}
                        >
                          تجوال الأنيق
                        </button>
                        <button 
                          onClick={() => {
                            haptic('light');
                            setFontFamily('scheherazade');
                          }}
                          className={cn(
                            "px-2.5 py-1 text-xs font-bold rounded-lg transition-all font-sans",
                            fontFamily === 'scheherazade' 
                              ? "bg-[#CBA135] text-[#071311] shadow-sm" 
                              : "text-[#A2ADA7] hover:text-[#E6C27A] hover:bg-[#18362B]/50"
                          )}
                        >
                          شهرزاد
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 flex justify-end gap-3 items-center">
                      <button 
                        onClick={() => {
                          haptic('medium');
                          setFocusMode(prev => !prev);
                        }}
                        className={cn(
                          "flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all font-sans border shadow-sm",
                          focusMode 
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800"
                            : "bg-white border-stone-200 text-stone-600 hover:text-stone-900 dark:bg-stone-800 dark:border-stone-700 dark:text-stone-300 dark:hover:text-stone-100 hover:bg-stone-100"
                        )}
                        title={focusMode ? "إيقاف وضع التركيز" : "تفعيل وضع التركيز"}
                      >
                        {focusMode ? <Eye className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5" />}
                        <span>{focusMode ? "وضع التركيز: نشط" : "وضع التركيز"}</span>
                      </button>

                      <button 
                        onClick={() => {
                          haptic('medium');
                          setFontSize(20);
                          setLineHeight(1.8);
                          setFontFamily('sans-serif');
                          setReadingTheme('default');
                          setFocusMode(false);
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-stone-500 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-700 rounded-lg transition-all font-sans"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        إعادة ضبط
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Subtle Atmospheric Ambiance Controller */}
                {!isLoading && storyParts.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-8 p-5 bg-gradient-to-br from-amber-500/5 via-stone-50 to-emerald-500/5 dark:from-stone-850/30 dark:via-stone-900/30 dark:to-emerald-950/20 rounded-2xl border border-stone-200/60 dark:border-stone-750/80 flex flex-col gap-4 text-right"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {/* Left: Info details */}
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-gradient-to-br from-[#d4af37]/20 to-emerald-600/10 rounded-xl border border-amber-300/30 text-[#d4af37] dark:text-amber-400 mt-1 shrink-0 animate-pulse">
                          <Compass className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-stone-800 dark:text-stone-200 text-sm sm:text-base flex items-center gap-1.5 leading-snug">
                            <span>🍃 المؤثرات الصوتية والبيئية المحيطية</span>
                            {ambientEnabled && (
                              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                            )}
                          </h4>
                          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 leading-relaxed">
                            أصوات ومناخات محاكية مستوحاة من سياق السيرة (رياح الصحاري، خرير المياه، نسيم الجنان) تشغل تلقائياً لاندماج روحي أعمق.
                          </p>
                        </div>
                      </div>

                      {/* Right: Master Toggle */}
                      <div className="flex items-center gap-3 self-end sm:self-center">
                        <button
                          onClick={() => {
                            haptic('medium');
                            setAmbientEnabled(prev => !prev);
                          }}
                          className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm font-sans border",
                            ambientEnabled
                              ? "bg-gradient-to-br from-emerald-600 to-teal-700 text-white border-emerald-500 shadow-emerald-500/10"
                              : "bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-750"
                          )}
                        >
                          {ambientEnabled ? (
                            <>
                              <Volume2 className="w-4 h-4 animate-bounce" />
                              <span>مفعّلة الآن</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-4 h-4 text-stone-400" />
                              <span>غير مفعّلة (انقر للتفعيل)</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Controller Row - only visible when enabled */}
                    <AnimatePresence>
                      {ambientEnabled && (
                        <motion.div
                          key="ambient-sound-controller"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden border-t border-stone-150 dark:border-stone-750 pt-4 flex flex-col md:flex-row md:items-center justify-between gap-6"
                        >
                          {/* Ambiance selection */}
                          <div className="flex flex-col gap-2">
                            <label className="text-xs font-bold text-stone-500 dark:text-stone-400">تخصيص المشهد الصوتي البيئي:</label>
                            <div className="flex flex-wrap gap-1.5 p-1 bg-stone-100 dark:bg-stone-800/80 rounded-xl border border-stone-200/50 dark:border-stone-700 w-fit">
                              {[
                                { id: 'auto', label: 'تلقائي ذكي 🪄', desc: 'تلقائياً حسب أحداث القصة' },
                                { id: 'wind', label: 'عاصفة الرمل والبادية 🏜️', desc: 'رياح صحراوية دافئة' },
                                { id: 'water', label: 'خرير اليم والبحار 🌊', desc: 'أمواج ومياه متلاطمة' },
                                { id: 'nature', label: 'نسيم الفردوس والجنان 🕊️', desc: 'هواء دافئ مع تغريد طيور رقيق' }
                              ].map((option, oIdx) => {
                                const selected = ambientType === option.id;
                                return (
                                  <button
                                    key={`ambient-type-${option.id}-${oIdx}`}
                                    onClick={() => {
                                      haptic('light');
                                      setAmbientType(option.id as any);
                                    }}
                                    className={cn(
                                      "px-3 py-1.5 text-xs font-bold rounded-lg transition-all font-sans relative",
                                      selected
                                        ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-sm font-semibold border border-stone-200 dark:border-stone-600"
                                        : "text-stone-600 dark:text-stone-400 hover:text-stone-900 hover:bg-white/40 dark:hover:bg-stone-750"
                                    )}
                                    title={option.desc}
                                  >
                                    {option.label}
                                  </button>
                                );
                              })}
                            </div>
                            <span className="text-[10px] text-stone-405 dark:text-stone-500 italic">
                              المشهد الحالي النشط: {
                                ambientType === 'auto'
                                  ? `تلقائي ذكي (${
                                      getContextAmbianceMode(selectedProphet) === 'wind' ? 'رياح الصحراء' : 
                                      getContextAmbianceMode(selectedProphet) === 'water' ? 'خرير مياه اليم' : 'نسيم الطبيعة وتغريد الطيور'
                                    })`
                                  : ambientType === 'wind' ? 'رياح وعواصف صحراوية'
                                  : ambientType === 'water' ? 'خرير سواحل اليم والبحار'
                                  : 'نسيم الطبيعة وطيور الجنان'
                              }
                            </span>
                          </div>

                          {/* Sub-mixing Volume Controller */}
                          <div className="flex flex-col gap-2 min-w-[200px] sm:min-w-[260px]">
                            <div className="flex justify-between items-center text-xs font-bold text-stone-500 dark:text-stone-400">
                              <span>مزج مستوى الصوت المحيطي:</span>
                              <span className="font-mono text-emerald-600 dark:text-emerald-400">{Math.round(ambientVolume * 100)}%</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <EyeOff className="w-4 h-4 text-stone-400 shrink-0" />
                              <input
                                type="range"
                                min="0"
                                max="1.0"
                                step="0.05"
                                value={ambientVolume}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value);
                                  setAmbientVolume(val);
                                }}
                                className="flex-1 h-1.5 bg-stone-200 dark:bg-stone-700 rounded-full appearance-none cursor-pointer accent-emerald-600"
                              />
                              <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            </div>
                            <span className="text-[10px] text-stone-405 dark:text-stone-500 italic">
                              نوصي بمستوى هادئ (30% - 50%) للاستمتاع دون التأثير على صوت القارئ.
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}

                {/* Tab Switcher */}
                {!isLoading && storyParts.length > 0 && (
                  <div className="flex border-b border-stone-100 mb-8 overflow-x-auto whitespace-nowrap scrollbar-none">
                    <button
                      onClick={() => {
                        haptic('light');
                        setActiveTab('story');
                      }}
                      className={cn(
                        "px-6 py-3 text-sm font-bold transition-all border-b-2 relative",
                        activeTab === 'story' 
                          ? "border-emerald-600 text-emerald-600" 
                          : "border-transparent text-stone-400 hover:text-stone-600"
                      )}
                    >
                      القصة والسرد
                      {activeTab === 'story' && (
                        <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        haptic('light');
                        setActiveTab('miracles');
                      }}
                      className={cn(
                        "px-6 py-3 text-sm font-bold transition-all border-b-2 relative",
                        activeTab === 'miracles' 
                          ? "border-emerald-600 text-emerald-600" 
                          : "border-transparent text-stone-400 hover:text-stone-600"
                      )}
                    >
                      {'isQuranStory' in selectedProphet ? 'التمكين الإلهي' : 'المعجزات والدلالات'}
                      {activeTab === 'miracles' && (
                        <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        haptic('light');
                        setActiveTab('lessons');
                      }}
                      className={cn(
                        "px-6 py-3 text-sm font-bold transition-all border-b-2 relative",
                        activeTab === 'lessons' 
                          ? "border-emerald-600 text-emerald-600" 
                          : "border-transparent text-stone-400 hover:text-stone-600"
                      )}
                    >
                      الدروس والتعاليم
                      {activeTab === 'lessons' && (
                        <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        haptic('light');
                        setActiveTab('authenticity');
                      }}
                      className={cn(
                        "px-6 py-3 text-sm font-bold transition-all border-b-2 relative",
                        activeTab === 'authenticity' 
                          ? "border-emerald-600 text-emerald-600" 
                          : "border-transparent text-stone-400 hover:text-stone-600"
                      )}
                    >
                       التوثيق والمرجعيات
                      {activeTab === 'authenticity' && (
                        <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        haptic('light');
                        setActiveTab('quiz');
                        if (quizQuestions.length === 0) {
                          generateQuizForProphet();
                        }
                      }}
                      className={cn(
                        "px-6 py-3 text-sm font-bold transition-all border-b-2 relative",
                        activeTab === 'quiz' 
                          ? "border-emerald-600 text-emerald-600" 
                          : "border-transparent text-stone-400 hover:text-stone-600"
                      )}
                    >
                      الاختبار وتدبر السيرة
                      {activeTab === 'quiz' && (
                        <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        haptic('light');
                        setActiveTab('voice_assistant');
                      }}
                      className={cn(
                        "px-6 py-3 text-sm font-bold transition-all border-b-2 relative",
                        activeTab === 'voice_assistant' 
                          ? "border-emerald-600 text-emerald-600" 
                          : "border-transparent text-stone-400 hover:text-stone-600"
                      )}
                    >
                      <span className="flex items-center gap-1.5">
                        <span>المحاور الصوتي الذكي</span>
                        <span className="bg-rose-500 text-white text-[9px] px-1.5 py-0.5 rounded-full animate-pulse">🎙️</span>
                      </span>
                      {activeTab === 'voice_assistant' && (
                        <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />
                      )}
                    </button>

                    <div className="mr-auto my-auto pr-2">
                      <button
                        onClick={() => {
                          haptic('light');
                          const nextPace = narrativePace === 'detailed' ? 'summary' : 'detailed';
                          setNarrativePace(nextPace);
                          if (selectedProphet) {
                            fetchStory(selectedProphet, false, false);
                          }
                        }}
                        className={cn(
                          "px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border shadow-sm active:scale-95 font-sans shrink-0",
                          narrativePace === 'summary'
                            ? "bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40 hover:bg-amber-500/30"
                            : "bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30"
                        )}
                        title="تغيير وتيرة السرد القصصي (سرد تفصيلي / سرد ملخص)"
                      >
                        <ScrollText className="w-3.5 h-3.5" />
                        <span>الوتيرة: {narrativePace === 'detailed' ? '📖 تفصيلي' : '⚡ ملخص'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Summary Mode Banner */}
                {narrativePace === 'summary' && !isLoading && storyParts.length > 0 && activeTab === 'story' && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900 dark:text-amber-200 text-xs font-bold"
                  >
                    <div className="flex items-center gap-2">
                      <OfficialLogoIcon className="w-4 h-4 text-amber-500 shrink-0" />
                      <span>أنت تقرأ القصة بنمط <strong>السرد الملخص السريع</strong> (يركز على زبدة الأحداث والركائز الجوهرية).</span>
                    </div>
                    <button
                      onClick={() => {
                        haptic('light');
                        setNarrativePace('detailed');
                        if (selectedProphet) fetchStory(selectedProphet, false, false);
                      }}
                      className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 dark:text-amber-100 rounded-lg transition-all self-start sm:self-auto shrink-0 border border-amber-500/30"
                    >
                      التبديل إلى السرد التفصيلي ⟵
                    </button>
                  </motion.div>
                )}

                {activeTab === 'story' ? (
                  isLoading ? (
                    <div className="py-20 flex flex-col items-center justify-center gap-4">
                      <div className="relative">
                        <OfficialLogoIcon className="w-12 h-12 text-emerald-600 animate-pulse" />
                        <div className="absolute inset-0 bg-emerald-400 blur-xl opacity-20 animate-pulse" />
                      </div>
                      <p className="text-[#E6C27A] font-bold animate-pulse font-['Tajawal'] text-sm">جاري سرد قصة {selectedProphet?.name || "القصة العطرة"}...</p>
                    </div>
                  ) : (
                    <div>
                      {/* Interactive Slideshow Switcher Controls */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-stone-50/60 dark:bg-stone-900/40 border border-stone-150 dark:border-stone-800 p-4 rounded-3xl mb-8">
                        <div className="space-y-1 text-right">
                          <h4 className="text-sm font-bold text-stone-800 dark:text-stone-200">نمط القراءة والاستكشاف</h4>
                          <p className="text-xs text-stone-500 dark:text-stone-400 font-sans">اختر أسلوبك المفضل لمتابعة سيرة سيدنا {selectedProphet.name}</p>
                        </div>
                        <div className="flex bg-stone-200/50 dark:bg-stone-800 p-1.5 rounded-2xl self-start sm:self-auto shadow-inner">
                          <button
                            onClick={() => {
                              haptic('light');
                              setExploreMode('text');
                            }}
                            className={cn(
                              "px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2",
                              exploreMode === 'text'
                                ? "bg-white dark:bg-stone-700 text-stone-800 dark:text-white shadow-sm"
                                : "text-stone-500 hover:text-stone-750 dark:text-stone-400"
                            )}
                          >
                            <ScrollText className="w-4 h-4" />
                            <span>السرد التفصيلي الكامل</span>
                          </button>
                          <button
                            onClick={() => {
                              haptic('light');
                              setExploreMode('slideshow');
                              const currentPartIdx = storyParts.length - 1;
                              const targetIdx = currentPartIdx >= 0 ? currentPartIdx : 0;
                              setActiveSlideshowPartIndex(targetIdx);
                              generateSlidesForPart(targetIdx);
                            }}
                            className={cn(
                              "px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 relative",
                              exploreMode === 'slideshow'
                                ? "bg-white dark:bg-stone-700 text-stone-800 dark:text-white shadow-sm"
                                : "text-stone-500 hover:text-stone-750 dark:text-stone-400"
                            )}
                          >
                            <Palette className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <span>عرض الشرائح التفاعلي</span>
                            <span className="absolute -top-1 -left-1 bg-rose-500 text-white text-[8px] px-1.5 py-0.5 rounded-full font-black animate-bounce font-sans">ميزة</span>
                          </button>
                          <button
                            onClick={() => {
                              haptic('light');
                              setShowCustomSceneModal(true);
                            }}
                            className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 bg-[#CBA135]/15 hover:bg-[#CBA135]/25 text-[#CBA135] dark:text-[#ebd59a] border border-[#CBA135]/40 shadow-sm active:scale-95"
                          >
                            <Wand2 className="w-4 h-4 text-[#CBA135]" />
                            <span>توليد مشهد بالوصف اليدوي</span>
                          </button>
                        </div>
                      </div>

                      {exploreMode === 'slideshow' ? (
                        <div className="space-y-6">
                          {/* Part Selector inside the Slideshow Mode */}
                          {storyParts.length > 1 && (
                            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                              <span className="text-xs font-bold text-stone-550 dark:text-stone-400 shrink-0 select-none">جزء القصة:</span>
                              {storyParts.map((_, pIdx) => (
                                <button
                                  key={`slideshow-part-btn-${pIdx}`}
                                  onClick={() => {
                                    haptic('light');
                                    setActiveSlideshowPartIndex(pIdx);
                                    generateSlidesForPart(pIdx);
                                  }}
                                  className={cn(
                                    "px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border",
                                    activeSlideshowPartIndex === pIdx
                                      ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                                      : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-50"
                                  )}
                                >
                                  الجزء {pIdx + 1}
                                </button>
                              ))}
                            </div>
                          )}

                          {isSlidesLoading ? (
                            <div className="py-24 bg-white dark:bg-stone-950 border border-stone-150 dark:border-stone-800 rounded-3xl flex flex-col items-center justify-center gap-4 text-center">
                              <div className="relative">
                                <Loader2 className="w-12 h-12 text-rose-500 animate-spin" />
                                <OfficialLogoIcon className="absolute -top-1 -right-1 w-5 h-5 text-amber-500 animate-pulse" />
                              </div>
                              <div className="space-y-1.5 px-6">
                                <h5 className="font-bold text-stone-800 dark:text-stone-200">جاري صياغة الرواية البصرية...</h5>
                                <p className="text-xs text-stone-500 dark:text-stone-400 max-w-sm mx-auto leading-relaxed font-sans animate-pulse">
                                  يقوم مرشد "سدرة المنتهى" بتقسيم الجزء {activeSlideshowPartIndex + 1} وبناء تسلسل الشرائح واللوحات التشكيلية المعبّرة..
                                </p>
                              </div>
                            </div>
                          ) : !storyPartSlides[activeSlideshowPartIndex] || storyPartSlides[activeSlideshowPartIndex].length === 0 ? (
                            <div className="py-16 text-center text-stone-400 dark:text-stone-600">
                              <p className="font-sans">لم نتمكن من صياغة الشرائح لهذا الجزء. يرجى المحاولة لاحقاً.</p>
                            </div>
                          ) : (() => {
                            const currentSlides = storyPartSlides[activeSlideshowPartIndex];
                            const slide = currentSlides[currentSlideIndex] || currentSlides[0];
                            const isFirst = currentSlideIndex === 0;
                            const isLast = currentSlideIndex === currentSlides.length - 1;
                            const slideId = `slide-${activeSlideshowPartIndex}-${currentSlideIndex}`;

                            return (
                              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch font-sans text-right">
                                {/* Slide Illustration Deck */}
                                <div className="lg:col-span-7 bg-stone-50 dark:bg-stone-900 border border-stone-150 dark:border-stone-800 rounded-3xl overflow-hidden flex flex-col justify-between p-4 relative min-h-[420px] shadow-sm">
                                  {/* Loading/Painting Spinner */}
                                  {!slideImagesLoaded[`${activeSlideshowPartIndex}-${currentSlideIndex}`] && (
                                    <div className="absolute inset-0 bg-stone-100 dark:bg-stone-950/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center gap-3 text-center p-6">
                                      <Loader2 className="w-10 h-10 text-[#cca744] animate-spin" />
                                      <span className="text-xs font-bold text-stone-600 dark:text-stone-300 font-sans">جاري تحضير اللوحة التوضيحية (نسبة 4/3)...</span>
                                      <span className="text-[10px] text-stone-400 dark:text-stone-500 max-w-xs italic leading-relaxed font-sans">{slide.imagePrompt}</span>
                                    </div>
                                  )}

                                  {/* Image Illustration Frame in 4/3 Aspect Ratio */}
                                  <div className="relative aspect-[4/3] max-w-2xl mx-auto w-full bg-black/5 dark:bg-white/5 rounded-2xl overflow-hidden group shadow-xl">
                                    <img
                                      src={slide.imageUrl}
                                      alt={slide.title}
                                      referrerPolicy="no-referrer"
                                      onLoad={() => {
                                        setSlideImagesLoaded(prev => ({
                                          ...prev,
                                          [`${activeSlideshowPartIndex}-${currentSlideIndex}`]: true
                                        }));
                                      }}
                                      className={cn(
                                        "w-full h-full object-cover transition-all duration-700 hover:scale-105",
                                        readingTheme === 'super-dark' ? "brightness-[0.6]" : "brightness-100"
                                      )}
                                    />
                                    {/* Abstract Artistic Overlays */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/10 to-transparent opacity-60" />
                                    
                                    {/* High-quality Download Button overlay */}
                                    <button
                                      onClick={() => downloadIllustration(slide.imageUrl, `${selectedProphet.id}-presentation-part${activeSlideshowPartIndex + 1}-scene${currentSlideIndex + 1}.jpg`)}
                                      disabled={downloadingUrl === slide.imageUrl}
                                      className="absolute top-3 left-3 z-30 p-2.5 bg-stone-900/85 hover:bg-emerald-600/95 text-white hover:text-white rounded-xl shadow-lg backdrop-blur-md border border-white/10 transition-all active:scale-95 disabled:opacity-50"
                                      title="تحميل اللوحة التوضيحية بجودة عالية للهاتف"
                                    >
                                      {downloadingUrl === slide.imageUrl ? (
                                        <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                                      ) : (
                                        <div className="flex items-center gap-1.5 text-xs font-bold font-sans">
                                          <Download className="w-3.5 h-3.5" />
                                          <span>تحميل بجودة عالية HD</span>
                                        </div>
                                      )}
                                    </button>

                                    {/* Slide Title overlaid at bottom of image */}
                                    <div className="absolute bottom-4 right-4 left-4 z-20">
                                      <span className="text-[10px] font-black uppercase text-rose-500 bg-rose-500/10 backdrop-blur-md px-2 py-1 rounded-md mb-1 inline-block">اللوحة الفنية 4/3</span>
                                      <h4 className="text-white text-lg font-bold drop-shadow-md leading-relaxed">{slide.title}</h4>
                                    </div>
                                  </div>

                                  {/* Technical Prompt Information Container & Custom Prompt Override */}
                                  <div className="mt-4 bg-white dark:bg-stone-950 border border-stone-100 dark:border-stone-850 p-4 rounded-2xl space-y-3">
                                    <div className="flex items-start gap-3">
                                      <span className="text-xl">🎨</span>
                                      <div className="space-y-1 text-right flex-1">
                                        <span className="text-[10px] font-bold text-stone-400 dark:text-stone-500 uppercase block tracking-wider">مُوجّه الرسم المولَّد تلقائياً (Image Prompt)</span>
                                        <p className="text-xs text-stone-500 dark:text-stone-400 font-mono leading-relaxed select-all">
                                          {slide.imagePrompt}
                                        </p>
                                      </div>
                                    </div>

                                    <button
                                      onClick={() => {
                                        haptic('light');
                                        if (slide.text) setCustomScenePrompt(slide.text);
                                        setShowCustomSceneModal(true);
                                      }}
                                      className="w-full py-2.5 px-4 bg-[#CBA135]/15 hover:bg-[#CBA135]/25 text-[#CBA135] dark:text-[#ebd59a] border border-[#CBA135]/30 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                                    >
                                      <Wand2 className="w-4 h-4 text-[#CBA135]" />
                                      <span>توليد مشهد بالوصف اليدوي لهذه الشريحة</span>
                                    </button>
                                  </div>
                                </div>

                                {/* Slide Narrative content details */}
                                <div className="lg:col-span-5 bg-gradient-to-tr from-stone-50/45 via-white to-stone-50/25 dark:from-stone-950 dark:via-stone-900/10 dark:to-stone-950 border border-stone-150 dark:border-stone-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-sm relative overflow-hidden">
                                  <div className="absolute top-0 left-0 w-24 h-24 bg-[#cca744]/5 rounded-full blur-2xl pointer-events-none" />
                                  
                                  {/* Top Slide Header */}
                                  <div className="space-y-6">
                                    <div className="flex justify-between items-center pb-4 border-b border-stone-100 dark:border-stone-850">
                                      <span className={cn(
                                        "px-3 py-1 text-xs font-black rounded-full uppercase tracking-wider",
                                        `bg-${selectedProphet.theme}-50 text-${selectedProphet.theme}-700 border border-${selectedProphet.theme}-100`
                                      )}>
                                        الشريحة {currentSlideIndex + 1} من {currentSlides.length}
                                      </span>
                                      

                                    </div>

                                    {/* Main text block */}
                                    <div className="space-y-4 text-right">
                                      <h3 className={cn("text-xl sm:text-2xl font-extrabold pb-1 leading-relaxed", `text-${selectedProphet.theme}-900`)}>
                                        {slide.title}
                                      </h3>
                                      <p className="text-lg text-stone-750 dark:text-stone-200 leading-relaxed font-sans text-justify min-h-[140px] whitespace-pre-line">
                                        {slide.text}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Bottom Navigation Buttons */}
                                  <div className="space-y-4 pt-6 border-t border-stone-100 dark:border-stone-850">
                                    {/* Progress Indicator dots */}
                                    <div className="flex justify-center gap-1.5">
                                      {currentSlides.map((_, sIdx) => (
                                        <button
                                          key={`slide-dot-${sIdx}`}
                                          onClick={() => {
                                            haptic('light');
                                            setCurrentSlideIndex(sIdx);
                                          }}
                                          className={cn(
                                            "h-1.5 rounded-full transition-all duration-300",
                                            currentSlideIndex === sIdx
                                              ? `w-6 bg-${selectedProphet.theme}-600`
                                              : "w-1.5 bg-stone-200 dark:bg-stone-750 hover:bg-stone-300"
                                          )}
                                        />
                                      ))}
                                    </div>

                                    {/* Navigation button panel */}
                                    <div className="flex items-center gap-3">
                                      <button
                                        disabled={isFirst}
                                        onClick={() => {
                                          haptic('medium');
                                          setCurrentSlideIndex(prev => prev - 1);
                                        }}
                                        className={cn(
                                          "flex-1 py-3.5 px-4 rounded-2xl text-sm font-bold border flex items-center justify-center gap-1.5 transition-all",
                                          isFirst
                                            ? "bg-stone-50 border-stone-200 text-stone-350 dark:bg-stone-900/10 dark:border-stone-850 dark:text-stone-600 cursor-not-allowed"
                                            : "bg-white hover:bg-stone-50 border-stone-200 text-stone-700 active:scale-[0.98] dark:bg-stone-900"
                                        )}
                                      >
                                        <span>السابق</span>
                                        <ChevronRight className="w-4 h-4" />
                                      </button>
                                      
                                      <button
                                        onClick={() => {
                                          haptic('medium');
                                          if (isLast) {
                                            haptic('heavy');
                                            setExploreMode('text');
                                          } else {
                                            setCurrentSlideIndex(prev => prev + 1);
                                          }
                                        }}
                                        className={cn(
                                          "flex-1 py-3.5 px-4 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-1.5 transition-all hover:scale-[1.02] active:scale-[0.97]",
                                          isLast
                                            ? "bg-emerald-600 shadow-md shadow-emerald-100 dark:shadow-none"
                                            : cn("shadow-md", `bg-${selectedProphet.theme}-600 shadow-${selectedProphet.theme}-100`)
                                        )}
                                      >
                                        <ChevronLeft className="w-4 h-4" />
                                        <span>{isLast ? "العودة للسرد المفصل" : "التالي"}</span>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      ) : (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="prose prose-stone max-w-none story-content"
                        >
                        <div className="markdown-body space-y-12">
                          {storyParts.map((part, index) => (
                        <motion.div
                          key={`story-part-${index}`}
                          id={`story-part-${index}`}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="relative scroll-mt-28"
                        >
                          <div className="flex items-center justify-between gap-4 mb-6 mt-4">
                            <div className="flex items-center gap-2 flex-1">
                              <div className="h-px flex-1 bg-stone-200/50 dark:bg-stone-800/50" />
                              <span className="px-3.5 py-1.5 bg-stone-100 dark:bg-stone-800 rounded-full text-xs font-bold text-stone-400 dark:text-stone-500 uppercase tracking-widest font-sans">
                                {index === 0 ? "الجزء الأول" : `الجزء ${index + 1}`}
                              </span>
                              <div className="h-px flex-1 bg-stone-200/50 dark:bg-stone-800/50" />
                            </div>

                            <button
                              onClick={() => {
                                haptic('medium');
                                setScientificDocPartIndex(index);
                                setScientificDocSnippet(part.content);
                                setIsScientificDocOpen(true);
                              }}
                              className={cn(
                                "flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all hover:scale-[1.02] cursor-pointer shadow-sm shrink-0",
                                readingTheme === 'super-dark'
                                  ? "bg-[#181818] border-stone-800 text-[#d19c4c] hover:bg-[#222222]"
                                  : readingTheme === 'parchment'
                                    ? "bg-[#DFCFA1]/30 border-[#8c6b3e]/30 text-[#5c4021] hover:bg-[#DFCFA1]/50"
                                    : readingTheme === 'serene'
                                      ? "bg-[#153C30]/50 border-[#CBA135]/20 text-[#CBA135] hover:bg-[#153C30]"
                                      : "bg-[#0D2723]/10 border-[#CBA135]/20 text-[#0D2723] dark:text-[#CBA135] hover:bg-[#0D2723]/15"
                              )}
                              title="عرض التوثيق العلمي والتحقيق التاريخي والشرعي لهذا الجزء"
                              id={`scientific-doc-trigger-${index}`}
                            >
                              <ScrollText className="w-3.5 h-3.5" />
                              <span>توثيق علمي</span>
                            </button>
                          </div>
                          <Markdown
                            components={{
                              h1: ({ children }) => {
                                const theme = selectedProphet.theme;
                                return (
                                  <div className="relative mb-8 sm:mb-10 group">
                                    <h1 className={cn(
                                      "text-2xl sm:text-3xl md:text-4xl font-bold pb-4 border-b-2 relative z-10 transition-colors duration-300",
                                      readingTheme === 'super-dark' ? "text-[#b08848] border-[#252525]" : `text-${theme}-900 border-${theme}-200 dark:text-${theme}-200 dark:border-stone-800`
                                    )}>
                                      {children}
                                    </h1>
                                    <div className={cn("absolute -bottom-0.5 right-0 w-20 sm:w-24 h-1 rounded-full z-20", `bg-${theme}-600`)} />
                                  </div>
                                );
                              },
                              h2: ({ children }) => {
                                const theme = selectedProphet.theme;
                                return (
                                  <div className="flex items-center gap-3 sm:gap-4 mt-10 sm:mt-12 mb-5 sm:mb-6">
                                    <div className={cn("w-1.5 sm:w-2 h-6 sm:h-8 rounded-full", `bg-${theme}-500`)} />
                                    <h2 className={cn("text-xl sm:text-2xl font-bold transition-colors duration-300", readingTheme === 'super-dark' ? "text-[#d19c4c]" : `text-${theme}-800 dark:text-${theme}-200`)}>
                                      {children}
                                    </h2>
                                  </div>
                                );
                              },
                              h3: ({ children }) => {
                                const theme = selectedProphet.theme;
                                return (
                                  <h3 className={cn(
                                    "text-lg sm:text-xl font-bold mt-6 sm:mt-8 mb-3 sm:mb-4 flex items-center gap-2 transition-colors duration-300",
                                    readingTheme === 'super-dark' ? "text-[#c29654]" : `text-${theme}-700 dark:text-${theme}-300`
                                  )}>
                                    <OfficialLogoIcon className={cn("w-4 h-4 sm:w-5 sm:h-5", `text-${theme}-500`)} />
                                    {children}
                                  </h3>
                                );
                              },
                              p: ({ children }) => {
                                const text = extractText(children);
                                const id = `p-${stringToHash(text)}`;
                                const factCheck = factCheckResults[text];
                                return (
                                  <div className="group relative">
                                    <p 
                                      style={{ 
                                        fontSize: `clamp(${fontSize * 0.8}px, ${fontSize}px, ${fontSize * 1.2}px)`, 
                                        lineHeight: lineHeight,
                                        fontFamily: getFontFamilyStyle(fontFamily)
                                      }}
                                      className={cn(
                                        "mb-6 text-justify leading-relaxed transition-all duration-300 rounded-xl p-3 border-r-4",
                                        playingId === id 
                                          ? (readingTheme === 'super-dark' 
                                            ? "bg-[#1f1a10] border-[#d19c4c] text-[#f2cc8f] shadow-lg shadow-[#d19c4c]/5"
                                            : "bg-emerald-50/50 border-emerald-500 text-emerald-900 shadow-sm shadow-emerald-500/5")
                                          : (readingTheme === 'super-dark'
                                            ? "border-transparent text-[#d19c4c] dark:text-[#d19c4c]"
                                            : readingTheme === 'parchment'
                                              ? "border-transparent text-[#2e200c] dark:text-stone-200"
                                              : readingTheme === 'serene'
                                                ? "border-transparent text-[#0d2a1f] dark:text-stone-200"
                                                : "border-transparent text-stone-700 dark:text-stone-300")
                                      )}
                                    >
                                      {children}
                                    </p>
                                    <div className={cn(
                                      "absolute -left-2 top-0 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg border shadow-sm z-10",
                                      readingTheme === 'super-dark'
                                        ? "bg-[#1c1c1c]/95 border-[#2e2e2e] text-stone-300"
                                        : "bg-white/80 backdrop-blur-sm border-stone-100 text-stone-500"
                                    )}>
                                      <button
                                        onClick={() => copyToClipboard(text, id)}
                                        className={cn(
                                          "p-1.5 rounded-md transition-colors",
                                          readingTheme === 'super-dark' ? "hover:bg-stone-800 text-stone-400 hover:text-emerald-405" : "hover:bg-stone-100 text-stone-400 hover:text-emerald-600"
                                        )}
                                        title="نسخ النص"
                                      >
                                        {copiedId === id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                      </button>
                                      <button
                                        onClick={() => shareContent(text)}
                                        className={cn(
                                          "p-1.5 rounded-md transition-colors",
                                          readingTheme === 'super-dark' ? "hover:bg-stone-800 text-stone-400 hover:text-blue-405" : "hover:bg-stone-100 text-stone-400 hover:text-blue-600"
                                        )}
                                        title="مشاركة"
                                      >
                                        <Share2 className="w-3.5 h-3.5" />
                                      </button>

                                      <button
                                        onClick={() => factCheckStoryPart(text)}
                                        className={cn(
                                          "p-1.5 rounded-md transition-colors",
                                          factCheck ? "text-emerald-600" : (readingTheme === 'super-dark' ? "hover:bg-stone-800 text-stone-400 hover:text-emerald-405" : "hover:bg-stone-100 text-stone-400 hover:text-emerald-600")
                                        )}
                                        title="تدقيق المعلومات"
                                      >
                                        <ShieldCheck className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => toggleStoryBookmark(text)}
                                        className={cn(
                                          "p-1.5 rounded-md transition-colors",
                                          storyBookmarks.some(b => b.text === text && b.prophetId === selectedProphet.id) ? "text-rose-600" : (readingTheme === 'super-dark' ? "hover:bg-stone-800 text-stone-400 hover:text-rose-405" : "hover:bg-stone-100 text-stone-400 hover:text-rose-600")
                                        )}
                                        title="حفظ المقتبس"
                                      >
                                        <Bookmark className={cn("w-3.5 h-3.5", storyBookmarks.some(b => b.text === text && b.prophetId === selectedProphet.id) && "fill-current")} />
                                      </button>
                                    </div>
                                    
                                    <AnimatePresence>
                                      {factCheck && (
                                        <motion.div
                                          key={`fact-check-p-${id}`}
                                          initial={{ opacity: 0, height: 0 }}
                                          animate={{ opacity: 1, height: 'auto' }}
                                          exit={{ opacity: 0, height: 0 }}
                                          className="mb-6 overflow-hidden"
                                        >
                                          <div className={cn(
                                            "border rounded-2xl p-5 text-sm transition-colors duration-300",
                                            readingTheme === 'super-dark'
                                              ? "bg-[#121c16] border-[#1e3b2b] text-[#aef4c3]"
                                              : "bg-emerald-50/50 border border-emerald-100 text-emerald-800"
                                          )}>
                                            <div className={cn(
                                              "flex items-center gap-2 mb-3 font-bold",
                                              readingTheme === 'super-dark' ? "text-[#aef4c3]" : "text-emerald-700"
                                            )}>
                                              <ShieldCheck className="w-4 h-4" />
                                              <span>التدقيق والتوثيق</span>
                                            </div>
                                            {factCheck.isLoading ? (
                                              <div className="flex items-center gap-2 text-stone-400 animate-pulse">
                                                <OfficialLogoIcon className="w-3.5 h-3.5 animate-spin" />
                                                <span>جاري مراجعة المصادر...</span>
                                              </div>
                                            ) : (
                                              <div className={cn(
                                                "prose prose-sm max-w-none transition-colors duration-300",
                                                readingTheme === 'super-dark' ? "text-[#97dfab] prose-invert" : "text-stone-600"
                                              )}>
                                                <Markdown>{factCheck.result}</Markdown>
                                              </div>
                                            )}
                                          </div>
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                );
                              },
                              ul: ({ children }) => <ul className={cn("list-disc list-inside space-y-3 mb-6 p-6 rounded-2xl border transition-colors duration-300", readingTheme === 'super-dark' ? "text-[#d19c4c] bg-[#141414] border-[#252525]" : "text-stone-700 dark:text-stone-300 bg-stone-50/50 dark:bg-stone-900/40 border-stone-100 dark:border-stone-800")}>{children}</ul>,
                              li: ({ children }) => (
                                <li 
                                  style={{ 
                                    fontSize: `${fontSize}px`, 
                                    lineHeight: lineHeight,
                                    fontFamily: getFontFamilyStyle(fontFamily)
                                  }}
                                  className="mb-2"
                                >
                                  {children}
                                </li>
                              ),
                              strong: ({ children }) => {
                                const theme = selectedProphet.theme;
                                return <strong className={cn("font-bold transition-colors duration-300", readingTheme === 'super-dark' ? "text-[#e8ae58]" : `text-${theme}-900 dark:text-${theme}-300`)}>{children}</strong>;
                              },
                              blockquote: ({ children }) => {
                                const theme = selectedProphet.theme;
                                const text = extractText(children);
                                const id = `q-${stringToHash(text)}`;
                                const factCheck = factCheckResults[text];
                                return (
                                  <div className="group relative">
                                    <blockquote className={cn(
                                      "border-r-4 p-6 rounded-2xl italic my-8 shadow-sm transition-all duration-300",
                                      playingId === id
                                        ? (readingTheme === 'super-dark'
                                          ? "border-[#d19c4c] bg-[#1f1a10] text-[#f2cc8f] shadow-lg shadow-[#d19c4c]/5"
                                          : "border-emerald-500 bg-emerald-50/50 text-emerald-900 shadow-sm")
                                        : (readingTheme === 'super-dark'
                                          ? "border-[#d19c4c] bg-[#141414] text-[#d19c4c]"
                                          : `border-${theme}-500 bg-${theme}-50 dark:bg-${theme}-950/20 text-${theme}-900 dark:text-${theme}-300`)
                                    )}>
                                      {children}
                                    </blockquote>
                                    <div className={cn(
                                      "absolute -left-2 top-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg border shadow-sm z-10",
                                      readingTheme === 'super-dark'
                                        ? "bg-[#1c1c1c]/95 border-[#2e2e2e] text-stone-300"
                                        : "bg-white/80 backdrop-blur-sm border-stone-100 text-stone-500"
                                    )}>
                                      <button
                                        onClick={() => copyToClipboard(text, id)}
                                        className={cn(
                                          "p-1.5 rounded-md transition-colors",
                                          readingTheme === 'super-dark' ? "hover:bg-stone-800 text-stone-400 hover:text-emerald-405" : `hover:bg-white text-${theme}-400 hover:text-${theme}-600`
                                        )}
                                        title="نسخ الاقتباس"
                                      >
                                        {copiedId === id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                      </button>
                                      <button
                                        onClick={() => shareContent(text)}
                                        className={cn(
                                          "p-1.5 rounded-md transition-colors",
                                          readingTheme === 'super-dark' ? "hover:bg-stone-800 text-stone-400 hover:text-blue-405" : `hover:bg-white text-${theme}-400 hover:text-${theme}-600`
                                        )}
                                        title="مشاركة"
                                      >
                                        <Share2 className="w-3.5 h-3.5" />
                                      </button>

                                      <button
                                        onClick={() => factCheckStoryPart(text)}
                                        className={cn(
                                          "p-1.5 rounded-md transition-colors",
                                          factCheck ? "text-emerald-600" : (readingTheme === 'super-dark' ? "hover:bg-stone-800 text-stone-400 hover:text-emerald-405" : `hover:bg-white text-${theme}-400 hover:text-${theme}-600`)
                                        )}
                                        title="تدقيق المعلومات"
                                      >
                                        <ShieldCheck className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                    <AnimatePresence>
                                      {factCheck && (
                                        <motion.div
                                          key={`fact-check-q-${id}`}
                                          initial={{ opacity: 0, height: 0 }}
                                          animate={{ opacity: 1, height: 'auto' }}
                                          exit={{ opacity: 0, height: 0 }}
                                          className="mb-8 overflow-hidden"
                                        >
                                          <div className={cn(
                                            "border rounded-2xl p-5 text-sm transition-colors duration-300",
                                            readingTheme === 'super-dark'
                                              ? "bg-[#121c16] border-[#1e3b2b] text-[#aef4c3]"
                                              : `bg-${theme}-50/30 border-${theme}-100`
                                          )}>
                                            <div className={cn(
                                              "flex items-center gap-2 mb-3 font-bold",
                                              readingTheme === 'super-dark' ? "text-[#aef4c3]" : `text-${theme}-700`
                                            )}>
                                              <ShieldCheck className="w-4 h-4" />
                                              <span>التدقيق والتوثيق</span>
                                            </div>
                                            {factCheck.isLoading ? (
                                              <div className="flex items-center gap-2 text-stone-400 animate-pulse">
                                                <OfficialLogoIcon className="w-3.5 h-3.5 animate-spin" />
                                                <span>جاري مراجعة المصادر...</span>
                                              </div>
                                            ) : (
                                              <div className={cn(
                                                "prose prose-sm max-w-none transition-colors duration-300",
                                                readingTheme === 'super-dark' ? "text-[#97dfab] prose-invert" : `prose-${theme}`
                                              )}>
                                                <Markdown>{factCheck.result}</Markdown>
                                              </div>
                                            )}
                                          </div>
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                );
                              },
                            }}
                          >
                            {part.content}
                          </Markdown>

                          {/* AI episodic illustrations for this part */}
                          <div className={cn(
                            "my-8 p-5 rounded-3xl border transition-all relative overflow-hidden",
                            readingTheme === 'super-dark'
                              ? "bg-[#141414]/90 border-[#252525]"
                              : `bg-${selectedProphet.theme}-50/30 border-${selectedProphet.theme}-100/60`
                          )}>
                            {partSlidesLoading[index] ? (
                              <div className="py-8 flex flex-col items-center justify-center gap-3 text-center">
                                <div className="relative">
                                  <Loader2 className="w-10 h-10 text-[#cca744] animate-spin" />
                                  <OfficialLogoIcon className="absolute -top-1 -right-1 w-4 h-4 text-amber-500 animate-pulse" />
                                </div>
                                <div className="space-y-1">
                                  <h5 className="font-bold text-sm text-stone-700 dark:text-stone-300 font-sans">جاري رسم اللوحات والمشاهد التوضيحية...</h5>
                                  <p className="text-[10px] text-stone-400 dark:text-stone-500 max-w-xs leading-relaxed font-sans">
                                    نقوم الآن بتقسيم قصة هذا الجزء وتجسيدها في مشاهد فنية بديعة جاهزة للتحميل بجودة عالية.
                                  </p>
                                </div>
                              </div>
                            ) : storyPartSlides[index] && storyPartSlides[index].length > 0 ? (
                              <div className="space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-850 pb-3">
                                  <div className="flex items-center gap-2">
                                    <span className="text-lg">🎨</span>
                                    <div className="text-right">
                                      <h5 className={cn("font-extrabold text-sm font-sans", readingTheme === 'super-dark' ? "text-[#ebd59a]" : `text-${selectedProphet.theme}-900`)}>
                                        اللوحات والمشاهد التوضيحية (نسبة 4/3 - {storyPartSlides[index].length} مشاهد مقسمة)
                                      </h5>
                                      <p className="text-[10px] text-stone-400 dark:text-stone-500 font-sans">تجسيد فني يعبر عن الأحداث الجارية بالتسلسل الزمني</p>
                                    </div>
                                  </div>
                                  
                                  <div className="flex items-center gap-2 self-start sm:self-auto">
                                    <button
                                      onClick={() => {
                                        haptic('light');
                                        setShowCustomSceneModal(true);
                                      }}
                                      className="px-3 py-1 bg-[#CBA135]/15 hover:bg-[#CBA135]/25 text-[#CBA135] dark:text-[#ebd59a] border border-[#CBA135]/40 rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-sm active:scale-95"
                                    >
                                      <Wand2 className="w-3.5 h-3.5 text-[#CBA135]" />
                                      <span>توليد بالوصف اليدوي</span>
                                    </button>
                                    <span className="text-[10px] font-black text-[#cca744] dark:text-[#ebd59a] bg-[#cca744]/10 px-2 py-0.5 rounded-md font-sans animate-pulse">اسحب لليمين ⟵</span>
                                  </div>
                                </div>

                                {/* Horizontal Scrollable Carousel */}
                                <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x scrollbar-thin scroll-smooth text-right">
                                  {storyPartSlides[index].map((slide, sIdx) => {
                                    const uniqueImageId = `inline-${index}-${sIdx}`;
                                    return (
                                      <div 
                                        key={`part-${index}-slide-${sIdx}`} 
                                        className="w-[280px] sm:w-[320px] shrink-0 snap-center bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-800 rounded-2xl overflow-hidden p-3 space-y-3 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                                      >
                                        {/* Image Frame in 4/3 Aspect Ratio */}
                                        <div 
                                          onClick={() => {
                                            haptic('light');
                                            setActiveLightboxIllustration({
                                              title: slide.title,
                                              text: slide.text,
                                              imageUrl: slide.imageUrl || '',
                                              quranAyah: slide.quranAyah,
                                              quranSurah: slide.quranSurah,
                                              prophetName: selectedProphet.name,
                                              partIndex: index,
                                              sceneIndex: sIdx
                                            });
                                          }}
                                          className="relative aspect-[4/3] rounded-xl overflow-hidden bg-stone-50 dark:bg-stone-950 group cursor-pointer"
                                        >
                                          {!slideImagesLoaded[uniqueImageId] && (
                                            <div className="absolute inset-0 bg-stone-100 dark:bg-stone-900 flex items-center justify-center">
                                              <Loader2 className="w-6 h-6 text-stone-300 dark:text-stone-600 animate-spin" />
                                            </div>
                                          )}
                                          <img
                                            src={slide.imageUrl}
                                            alt={slide.title}
                                            referrerPolicy="no-referrer"
                                            onLoad={() => {
                                              setSlideImagesLoaded(prev => ({
                                                ...prev,
                                                [uniqueImageId]: true
                                              }));
                                            }}
                                            className={cn(
                                              "w-full h-full object-cover transition-transform duration-500 group-hover:scale-105",
                                              readingTheme === 'super-dark' ? "brightness-[0.7]" : "brightness-100"
                                            )}
                                          />

                                          {/* Hover overlay with zoom icon */}
                                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                            <span className="px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-full text-white text-xs font-bold flex items-center gap-1.5 border border-white/20 shadow-lg">
                                              <Maximize2 className="w-3.5 h-3.5 text-[#E6C27A]" />
                                              <span>معاينة مكبرة</span>
                                            </span>
                                          </div>

                                          {/* Floating Glass Download Button */}
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              downloadIllustration(slide.imageUrl || '', `${selectedProphet.id}-part${index + 1}-scene${sIdx + 1}.jpg`);
                                            }}
                                            disabled={downloadingUrl === slide.imageUrl}
                                            className="absolute top-2 left-2 z-20 p-2 bg-stone-950/70 hover:bg-emerald-600/90 text-white hover:text-white rounded-xl shadow-lg backdrop-blur-md border border-white/5 transition-all active:scale-90"
                                            title="تحميل الصورة بجودة عالية للهاتف"
                                          >
                                            {downloadingUrl === slide.imageUrl ? (
                                              <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                                            ) : (
                                              <Download className="w-3.5 h-3.5" />
                                            )}
                                          </button>

                                          {/* Sequence indicator tag */}
                                          <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-stone-950/75 backdrop-blur-sm rounded-md text-[9px] text-white/90 font-sans font-bold border border-white/10">
                                            المشهد {sIdx + 1}
                                          </div>
                                        </div>

                                        {/* Text Frame */}
                                        <div className="space-y-1.5 text-right font-sans flex-1">
                                          <div className="flex items-center justify-between gap-1">
                                            <h6 className="font-bold text-xs sm:text-sm text-stone-800 dark:text-stone-200 line-clamp-1">{slide.title}</h6>
                                            {slide.quranAyah && (
                                              <span className="shrink-0 px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold border border-emerald-500/20">
                                                آية قرآنية
                                              </span>
                                            )}
                                          </div>
                                          <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-2 leading-relaxed">{slide.text}</p>
                                        </div>

                                        {/* Action Button for downloading / full viewing */}
                                        <div className="pt-2 flex items-center justify-between border-t border-stone-100 dark:border-stone-850">
                                          <button
                                            onClick={() => {
                                              haptic('light');
                                              setActiveLightboxIllustration({
                                                title: slide.title,
                                                text: slide.text,
                                                imageUrl: slide.imageUrl || '',
                                                quranAyah: slide.quranAyah,
                                                quranSurah: slide.quranSurah,
                                                prophetName: selectedProphet.name,
                                                partIndex: index,
                                                sceneIndex: sIdx
                                              });
                                            }}
                                            className="text-xs font-bold text-[#CBA135] hover:text-[#E6C27A] flex items-center gap-1 transition-all"
                                          >
                                            <Eye className="w-3.5 h-3.5" />
                                            <span>تفاصيل المشهد</span>
                                          </button>
                                          <button
                                            onClick={() => downloadIllustration(slide.imageUrl || '', `${selectedProphet.id}-part${index + 1}-scene${sIdx + 1}.jpg`)}
                                            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-450 flex items-center gap-1 transition-all"
                                          >
                                            <Download className="w-3.5 h-3.5" />
                                            <span>تحميل HD</span>
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            ) : (
                              <div className="py-4 text-center space-y-3">
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                  <div className="text-right space-y-1">
                                    <h5 className="font-bold text-sm text-stone-800 dark:text-stone-200 font-sans flex items-center gap-1.5">
                                      <span>✨</span>
                                      <span>لوحات توضيحية مصورة لأحداث هذا الجزء</span>
                                    </h5>
                                    <p className="text-[11px] text-stone-500 dark:text-stone-450 leading-relaxed font-sans font-medium">
                                      انقر لتقسيم هذا الجزء من القصة إلى مشاهد وخرائط فنية دقيقة جاهزة للحفظ والتأمل.
                                    </p>
                                  </div>
                                  <button
                                    onClick={() => {
                                      haptic('medium');
                                      generateSlidesForPart(index);
                                    }}
                                    className={cn(
                                      "py-2 px-4 shadow-sm rounded-xl text-xs font-extrabold text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] shrink-0 font-sans cursor-pointer",
                                      `bg-${selectedProphet.theme}-600 hover:bg-${selectedProphet.theme}-700`
                                    )}
                                  >
                                    <OfficialLogoIcon className="w-3.5 h-3.5" />
                                    <span>توليد ورسم المشاهد التوضيحية</span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Key Takeaway Section */}
                          {part.takeaway && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className={cn(
                                "mt-8 p-5 sm:p-8 rounded-2xl sm:rounded-3xl border-2 border-dashed relative overflow-hidden",
                                `bg-${selectedProphet.theme}-50/50 border-${selectedProphet.theme}-200`
                              )}
                            >
                              <div className={cn("absolute -right-4 -top-4 opacity-10 rotate-12", `text-${selectedProphet.theme}-600`)}>
                                <Lightbulb className="w-20 h-20 sm:w-24 sm:h-24" />
                              </div>
                              <div className="relative z-10">
                                <div className={cn("flex items-center justify-between mb-3 font-bold", `text-${selectedProphet.theme}-700`)}>
                                  <div className="flex items-center gap-2">
                                    <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5" />
                                    <span>خاطرة إيمانية من هذا الجزء</span>
                                  </div>

                                </div>
                                <p className={cn("text-base sm:text-lg lg:text-xl italic leading-relaxed", `text-${selectedProphet.theme}-900`)}>
                                  "{part.takeaway}"
                                </p>
                              </div>
                            </motion.div>
                          )}
                        </motion.div>
                      ))}

                      {/* Continue Button */}
                      {!isLoading && storyParts.length > 0 && (() => {
                        const hasReadFinal = storyParts[storyParts.length - 1]?.isFinal === true;
                        
                        if (hasReadFinal) {
                          return (
                            <motion.div 
                              initial={{ scale: 0.98, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="pt-8 max-w-xl mx-auto text-center space-y-6"
                            >
                              <div className="p-6 bg-gradient-to-tr from-amber-500/10 to-emerald-500/10 border-2 border-amber-500/30 rounded-3xl space-y-4 shadow-md dark:from-amber-950/20 dark:to-emerald-950/20">
                                <div className="w-16 h-16 bg-amber-500/10 text-amber-600 rounded-full flex items-center justify-center mx-auto animate-bounce shadow-inner">
                                  <OfficialLogoIcon className="w-8 h-8" />
                                </div>
                                <div className="space-y-1">
                                  <h4 className="text-xl font-bold text-amber-700 dark:text-amber-400 font-sans">تمت ختمت القراءه المباركه بالكامل!</h4>
                                  <p className="text-stone-600 dark:text-stone-300 text-sm leading-relaxed font-sans">
                                    نسأل الله سبحانه أن يرزقنا العمل بهدي سيدنا {selectedProphet.name} وسنّته وسيرته، والانتفاع بجهاده وصبره المبارك في طاعة الحق.
                                  </p>
                                </div>
                                <div className="pt-2">
                                  <button
                                    onClick={() => {
                                      haptic('medium');
                                      setActiveTab('quiz');
                                      generateQuizForProphet();
                                    }}
                                    className={cn(
                                      "w-full px-6 py-3.5 text-white font-bold rounded-2xl transition-all shadow-md hover:scale-[1.02] active:scale-95 font-sans",
                                      `bg-${selectedProphet.theme}-600 shadow-${selectedProphet.theme}-100`
                                    )}
                                  >
                                    ابدأ اختبار التدبر والمعرفة الآن!
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          );
                        }

                        return (
                          <div className="pt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
                            <button
                              onClick={() => {
                                haptic('medium');
                                fetchStory(selectedProphet, true, false);
                              }}
                              disabled={isGeneratingNextPart}
                              className={cn(
                                "flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-bold transition-all shadow-lg w-full sm:w-auto font-sans",
                                isGeneratingNextPart 
                                  ? "bg-stone-100 text-stone-400 cursor-not-allowed" 
                                  : cn("text-white shadow-emerald-200 hover:scale-105 active:scale-95", `bg-${selectedProphet.theme}-600`)
                              )}
                            >
                              {isGeneratingNextPart ? (
                                <>
                                  <OfficialLogoIcon className="w-5 h-5 animate-spin" />
                                  <span>جاري كتابة الجزء التالي...</span>
                                </>
                              ) : (
                                <>
                                  <BookOpen className="w-5 h-5" />
                                  <span>أكمل القصة (الجزء {storyParts.length + 1})</span>
                                </>
                              )}
                            </button>

                            {!isGeneratingNextPart && (
                              <button
                                onClick={() => {
                                  haptic('medium');
                                  fetchStory(selectedProphet, false, true);
                                }}
                                className="flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-bold bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30 transition-all hover:scale-105 active:scale-95 w-full sm:w-auto shadow-sm shadow-amber-100 dark:shadow-none font-sans"
                              >
                                <OfficialLogoIcon className="w-5 h-5 animate-pulse text-amber-600" />
                                <span>قراءة الجزء الأخير والخاتمة</span>
                              </button>
                            )}
                          </div>
                        );
                      })()}

                      {/* Next in Storyline */}
                      {!isLoading && !isGeneratingNextPart && nextProphetInStoryline && (
                        <div className="mt-12 pt-12 border-t border-stone-100">
                          <div className="bg-stone-50 rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
                            <div className="space-y-2 text-center sm:text-right">
                              <span className={cn("text-xs font-bold uppercase tracking-widest", `text-${selectedProphet.theme}-500`)}>
                                التالي في مسار {selectedStoryline?.title}
                              </span>
                              <h4 className="text-2xl font-bold text-stone-800">{nextProphetInStoryline.name}</h4>
                              <p className="text-stone-500 text-sm">{nextProphetInStoryline.title}</p>
                            </div>
                            <button
                              onClick={() => handleSelectProphet(nextProphetInStoryline)}
                              className={cn(
                                "flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-white transition-all hover:scale-105 active:scale-95 shadow-lg",
                                `bg-${nextProphetInStoryline.theme}-600 shadow-${nextProphetInStoryline.theme}-200`
                              )}
                            >
                              <span>ابدأ قصة {nextProphetInStoryline.name}</span>
                              <ChevronLeft className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
                    </div>
                  )
              ) : activeTab === 'miracles' ? (
                <div className="space-y-8">
                  {isMiraclesLoading ? (
                      <div className="py-20 text-center space-y-4">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          className="inline-block"
                        >
                          <OfficialLogoIcon className="w-10 h-10 text-emerald-500" />
                        </motion.div>
                        <p className="text-stone-500 animate-pulse">
                          {'isQuranStory' in selectedProphet ? 'جاري استحضار تفاصيل التمكين الإلهي...' : 'جاري استحضار تفاصيل المعجزات والدلالات...'}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-12">
                        {/* Miracle Carousel */}
                        <section>
                          <div className="flex items-center justify-between mb-6 bg-[#0D2723] border border-[#CBA135]/30 rounded-3xl p-6 shadow-xl">
                            <div className="flex items-center gap-3">
                              <div className="p-2.5 rounded-xl bg-[#18362B] text-[#CBA135] border border-[#CBA135]/30">
                                <Star className="w-5 h-5 fill-current" />
                              </div>
                              <h2 className="text-2xl font-bold text-[#E6C27A] font-['Amiri']">معجزات {selectedProphet.name}</h2>
                            </div>
                          </div>
                          <MiracleCarousel 
                            miracles={selectedProphet.miracles} 
                            onSelect={fetchMiracleDetail}
                            theme={selectedProphet.theme}
                            isQuranStory={'isQuranStory' in selectedProphet ? selectedProphet.isQuranStory : false}
                          />
                        </section>

                        {/* Detailed Explanation */}
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="prose prose-invert max-w-none bg-[#0D2723] border border-[#CBA135]/30 rounded-3xl p-6 sm:p-8 shadow-xl"
                        >
                           <div className="markdown-body">
                             <Markdown
                               components={{
                                 h1: ({ children }) => (
                                   <div className="relative mb-8 sm:mb-10 group">
                                     <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold pb-4 border-b border-[#CBA135]/30 text-[#E6C27A] font-['Amiri']">
                                       {children}
                                     </h1>
                                   </div>
                                 ),
                                 h2: ({ children }) => (
                                   <div className="flex items-center gap-3 sm:gap-4 mt-10 sm:mt-12 mb-5 sm:mb-6">
                                     <div className="w-2 h-7 rounded-full bg-[#CBA135]" />
                                     <h2 className="text-xl sm:text-2xl font-bold text-[#E6C27A] font-['Amiri']">
                                       {children}
                                     </h2>
                                   </div>
                                 ),
                                 p: ({ children }) => (
                                   <p className="mb-6 text-justify leading-relaxed text-[#FCF7E8] font-['Tajawal'] text-base">
                                     {children}
                                   </p>
                                 ),
                                 ul: ({ children }) => <ul className="list-disc list-inside space-y-3 mb-6 p-5 sm:p-6 rounded-2xl border border-[#CBA135]/30 bg-[#091A16] text-[#FCF7E8] font-['Tajawal']">{children}</ul>,
                                 li: ({ children }) => (
                                   <li className="mb-2 leading-relaxed text-[#FCF7E8]">
                                     {children}
                                   </li>
                                 ),
                               }}
                             >
                               {miraclesExplanation || ""}
                             </Markdown>
                           </div>
                        </motion.div>
                      </div>
                    )}
                </div>
              ) : activeTab === 'lessons' ? (
                <StoryLessonsAndWisdomView
                  item={selectedProphet}
                  originalItem={originalSelectedProphet || selectedProphet}
                  lang={appLanguage}
                  haptic={haptic}
                  generateContentAPI={generateContentAPI}
                  speakText={(txt) => readAloud(txt, 'lessons-audio')}
                  isSpeaking={playingId === 'lessons-audio'}
                />
              ) : activeTab === 'authenticity' ? (
                <div className="space-y-8 font-['Tajawal']">
                  {isAuthenticityLoading ? (
                      <div className="py-20 text-center space-y-4">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                          className="w-12 h-12 border-4 border-[#CBA135]/20 border-t-[#CBA135] rounded-full mx-auto"
                        />
                        <p className="text-[#A2ADA7] animate-pulse font-medium">جاري التحقق من صحة القصة ومراجعة المصادر والمراجع...</p>
                      </div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-[#0D2723] rounded-3xl border border-[#CBA135]/30 p-6 sm:p-8 relative overflow-hidden shadow-xl"
                      >
                         <div className="flex items-center gap-3 mb-6">
                            <div className="p-2.5 rounded-xl bg-[#18362B] text-[#CBA135] border border-[#CBA135]/30">
                                <ShieldCheck className="w-5 h-5 fill-current" />
                            </div>
                            <h2 className="text-2xl font-bold text-[#E6C27A] font-['Amiri']">تحقيق وصحة القصة ({selectedProphet.name})</h2>
                         </div>
                         <div className="prose prose-invert max-w-none text-right">
                           <div className="markdown-body text-[#FCF7E8] leading-relaxed text-base">
                             <Markdown>{authenticityText}</Markdown>
                           </div>
                         </div>
                      </motion.div>
                    )}
                </div>
              ) : activeTab === 'quiz' ? (
                <div className="space-y-8 text-right font-['Tajawal']">
                  {isQuizLoading ? (
                    <div className="py-20 text-center space-y-4">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                        className="w-12 h-12 border-4 border-[#CBA135]/20 border-t-[#CBA135] rounded-full mx-auto"
                      />
                      <p className="text-[#A2ADA7] animate-pulse font-medium">
                        {'isQuranStory' in selectedProphet ? 'جاري إعداد وتجهيز الاختبار التدبري...' : 'جاري جمع الدلالات وتوليد الاختبار التدبري...'}
                      </p>
                    </div>
                  ) : quizQuestions.length > 0 ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-8"
                    >
                      {/* Section Guide Card */}
                      <div className="bg-[#0D2723] border border-[#CBA135]/30 rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-4 text-right shadow-xl">
                        <div className="p-3 bg-[#18362B] border border-[#CBA135]/30 shadow-sm rounded-xl text-[#CBA135]">
                          <Lightbulb className="w-6 h-6 animate-pulse" />
                        </div>
                        <div className="text-right space-y-1 flex-1">
                          <h3 className="text-lg font-bold text-[#E6C27A] font-['Amiri']">اختبار تدبّر السيرة العطرة</h3>
                          <p className="text-sm text-[#A2ADA7] leading-relaxed">
                            تم صياغة هذه الأسئلة تفاعلياً لتمكين فؤادك من المباشرة في استدراك معالم السيرة، الابتلاءات، الدروس، والتوجيهات السلوكية من قصة {selectedProphet.name}.
                          </p>
                        </div>
                      </div>

                      {/* Score Header */}
                      {quizSubmitted && (
                        <motion.div
                          initial={{ scale: 0.95 }}
                          animate={{ scale: 1 }}
                          className="bg-stone-50 border-2 border-dashed border-stone-200 rounded-2xl p-6 text-center space-y-3"
                        >
                          {(() => {
                            const correctCount = quizQuestions.reduce((acc, q, idx) => {
                              return acc + (selectedAnswers[idx] === q.correctIndex ? 1 : 0);
                            }, 0);
                            const totalCount = quizQuestions.length;
                            const scorePct = (correctCount / totalCount) * 100;
                            
                            let gradeTitle = "";
                            let gradeDesc = "";
                            if (scorePct === 100) {
                              gradeTitle = "امتياز نبيل ومكتمل! 🌟";
                              gradeDesc = `ما شاء الله تبارك الرحمن! نلت الدرجة الكاملة (${correctCount}/${totalCount}). رُوي عقل وفؤادك بفيض السيرة العطرة وحفظت من معجزاتها ودروسها قبس الهدى والنور التام.`;
                            } else if (scorePct >= 60) {
                              gradeTitle = "رائع وطيب الهمة! 👍";
                              gradeDesc = `أحسنت التدبر والفهم الموفق بنتيجة (${correctCount}/${totalCount}). سيرة مباركة واهتداء ناصع بأغلب تفاصيل الابتلاءات والدروس السلوكية الكريمة.`;
                            } else {
                              gradeTitle = "محاولة مباركة للتعلّم والاستفادة! 🌱";
                              gradeDesc = `لقد أجبت بشكل صحيح على (${correctCount}/${totalCount}) أسئلة. ندعوك لقراءة وتدبر تفاصيل السير مجدداً بشغف وعمق أكبر لتتعلم من هدي صبرهم وثباتهم العظيم في دعوة الحق المبارك.`;
                            }

                            return (
                              <div className="space-y-2 font-['Tajawal']">
                                <span className="text-4xl text-center block">
                                  {scorePct === 100 ? "🏆" : scorePct >= 60 ? "✨" : "📖"}
                                </span>
                                <h4 className="text-xl font-bold font-['Amiri'] text-[#E6C27A]">{gradeTitle}</h4>
                                <p className="text-[#A2ADA7] text-sm max-w-xl mx-auto leading-relaxed">{gradeDesc}</p>
                              </div>
                            );
                          })()}
                        </motion.div>
                      )}

                      {/* Question Blocks */}
                      <div className="space-y-6 text-right">
                        {quizQuestions.map((q, idx) => {
                          const isCorrect = selectedAnswers[idx] === q.correctIndex;
                          const hasSelected = selectedAnswers[idx] !== undefined;

                          return (
                            <div 
                              key={`quiz-q-${idx}`} 
                              className="bg-[#0D2723] rounded-3xl border border-[#CBA135]/30 p-5 sm:p-6 shadow-xl space-y-4"
                            >
                              <div className="flex gap-3 justify-start items-center">
                                <span className="text-xs font-bold px-2.5 py-1 rounded-lg h-fit flex-shrink-0 bg-[#18362B] text-[#CBA135] border border-[#CBA135]/30 font-['Tajawal']">
                                  السؤال {idx + 1}
                                </span>
                                <h3 className="text-base sm:text-lg font-bold text-[#FCF7E8] text-right leading-relaxed font-['Tajawal']">
                                  {q.question}
                                </h3>
                              </div>

                              {/* Options List */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                                {q.options.map((opt, oIdx) => {
                                  const isOptionSelected = selectedAnswers[idx] === oIdx;
                                  const isOptionCorrect = oIdx === q.correctIndex;

                                  let optStyle = "bg-[#091A16] border-[#CBA135]/20 hover:border-[#CBA135]/60 text-[#A2ADA7]";
                                  if (quizSubmitted) {
                                    if (isOptionCorrect) {
                                      optStyle = "bg-emerald-950/80 border-emerald-500 text-emerald-200 font-medium";
                                    } else if (isOptionSelected) {
                                      optStyle = "bg-rose-950/80 border-rose-500 text-rose-200";
                                    } else {
                                      optStyle = "opacity-40 bg-[#091A16] border-[#CBA135]/10 text-[#A2ADA7]";
                                    }
                                  } else if (isOptionSelected) {
                                    optStyle = "text-[#091A16] font-bold bg-[#CBA135] border-[#CBA135]";
                                  }

                                  return (
                                    <button
                                      key={`quiz-q-${idx}-opt-${oIdx}`}
                                      onClick={() => {
                                        if (quizSubmitted) return;
                                        haptic('light');
                                        setSelectedAnswers(prev => ({
                                          ...prev,
                                          [idx]: oIdx
                                        }));
                                      }}
                                      disabled={quizSubmitted}
                                      className={cn(
                                        "w-full text-right p-3.5 rounded-xl border text-sm transition-all flex items-center justify-between gap-3 font-['Tajawal']",
                                        optStyle,
                                        !quizSubmitted && "active:scale-[0.99]"
                                      )}
                                    >
                                      <span className="flex-1 leading-relaxed text-right">{opt}</span>
                                      
                                      {/* Selection Indicators */}
                                      {quizSubmitted ? (
                                        isOptionCorrect ? (
                                          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                                        ) : isOptionSelected ? (
                                          <X className="w-4 h-4 text-rose-400 flex-shrink-0" />
                                        ) : null
                                      ) : isOptionSelected ? (
                                        <div className="w-2.5 h-2.5 bg-[#091A16] rounded-full flex-shrink-0" />
                                      ) : null}
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Explanation Banner */}
                              {quizSubmitted && (
                                <motion.div 
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  className="mt-3 p-4 bg-[#18362B] border border-[#CBA135]/30 rounded-xl text-[#FCF7E8] text-sm leading-relaxed text-right flex gap-2 font-['Tajawal']"
                                >
                                  <Info className="w-4 h-4 text-[#CBA135] flex-shrink-0 mt-0.5" />
                                  <div>
                                    <strong className="text-[#E6C27A]">بيان وتدبّر:</strong> {q.explanation}
                                  </div>
                                </motion.div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Footer Actions */}
                      <div className="pt-4 flex flex-col sm:flex-row justify-center gap-4">
                        {!quizSubmitted ? (
                          <button
                            onClick={() => {
                              haptic('medium');
                              const questionsAnswered = Object.keys(selectedAnswers).length;
                              if (questionsAnswered < quizQuestions.length) {
                                alert("يرجى الإجابة على جميع الأسئلة المعروضة أولاً لتقييم الاختبار!");
                                return;
                              }
                              setQuizSubmitted(true);
                              // Evaluate and persist passed quiz status if score >= 60%
                              const correctCount = quizQuestions.reduce((acc, q, idx) => {
                                return acc + (selectedAnswers[idx] === q.correctIndex ? 1 : 0);
                              }, 0);
                              const scorePct = (correctCount / quizQuestions.length) * 100;
                              if (scorePct >= 60 && selectedProphet) {
                                setPassedQuizProphetIds(prev => {
                                  if (!prev.includes(selectedProphet.id)) {
                                    const updated = [...prev, selectedProphet.id];
                                    localStorage.setItem('sidrat_passed_quiz_prophets', JSON.stringify(updated));
                                    return updated;
                                  }
                                  return prev;
                                });
                              }
                            }}
                            className="px-10 py-4 bg-[#CBA135] text-[#091A16] hover:bg-[#E6C27A] font-bold rounded-2xl shadow-lg shadow-[#CBA135]/20 hover:scale-105 active:scale-95 transition-all font-['Tajawal']"
                          >
                            تقييم إجاباتي وتحقيق الاختبار
                          </button>
                        ) : (
                          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                            <button
                              onClick={() => {
                                haptic('medium');
                                generateQuizForProphet();
                              }}
                              className="px-8 py-4 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-2xl hover:scale-105 active:scale-95 transition-all font-sans border border-stone-200"
                            >
                              إعادة الاختبار بأسئلة مغايرة
                            </button>
                            <button
                              onClick={() => {
                                haptic('medium');
                                generateQuizForProphet();
                              }}
                              className={cn(
                                "flex items-center justify-center gap-2 px-8 py-4 text-white font-bold rounded-2xl shadow-md hover:scale-105 active:scale-95 transition-all font-sans",
                                `bg-${selectedProphet.theme}-600`
                              )}
                            >
                              <OfficialLogoIcon className="w-4 h-4" />
                              <span>تحدَّ نفسك بأسئلة ذكية جديدة</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ) : (
                    <div className="py-20 text-center space-y-4">
                      <p className="text-stone-500 font-medium font-sans">حدث خطأ أثناء جلب الاختبار الفهمي. يرجى المحاولة مرة أخرى.</p>
                      <button
                        onClick={generateQuizForProphet}
                        className={cn("px-6 py-2.5 text-white rounded-xl text-sm font-bold font-sans", `bg-${selectedProphet.theme}-600`)}
                      >
                        إعادة المحاولة
                      </button>
                    </div>
                  )}
                </div>
              ) : activeTab === 'voice_assistant' ? (
                <div className="space-y-8 text-right font-sans">
                  {/* Top Header Card */}
                  <div className="bg-gradient-to-tr from-rose-500/10 via-emerald-500/10 to-amber-500/5 border border-rose-100 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden shadow-sm">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-2xl pointer-events-none" />
                    <div className="shrink-0 w-16 h-16 bg-white dark:bg-stone-800 rounded-2xl shadow-md border border-stone-150 flex items-center justify-center text-rose-500 animate-pulse relative">
                      <Mic className="w-8 h-8" />
                      {isProphetVoiceListening && (
                        <span className="absolute inset-0 rounded-2xl border-4 border-rose-400 animate-ping opacity-75" />
                      )}
                    </div>
                    <div className="flex-1 text-center md:text-right space-y-1.5">
                      <span className="text-[10px] font-black uppercase text-rose-600 tracking-widest block">المجالس الإيمانية الصوتية التفاعلية</span>
                      <h3 className="text-xl sm:text-2xl font-bold text-stone-850 dark:text-stone-100">المحاور الروحي لقصة {selectedProphet.name}</h3>
                      <p className="text-sm text-stone-550 dark:text-stone-400 leading-relaxed">
                        اطرح أسئلتك شفهياً بصوتك المسموع أو اختر أحد المقتبسات وسيجيبك المرشد بصوته الوقور بالدليل الشرعي والتوجيهات السلوكية الراسخة.
                      </p>
                    </div>
                  </div>

                  {/* Suggestion Prompts Council */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#cca744] flex items-center justify-start gap-1">
                      <OfficialLogoIcon className="w-3.5 h-3.5 text-amber-500" />
                      <span>أسئلة ومحاورات مقترحة للقصة</span>
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {[
                        `أخبرني المزيد عن تفاصيل قصة سيدنا ${selectedProphet.name} عليه السلام؟`,
                        `متى عاش سيدنا ${selectedProphet.name} وكيف بدأت دعوته؟`,
                        `ما أهم العبر والمواعظ الإيمانية المستوحاة من قصة ${selectedProphet.name}؟`,
                        `ما هي أهم المعجزات والدلالات التي أيد الله بها سيدنا ${selectedProphet.name}؟`
                      ].map((promptText, pIdx) => (
                        <button
                          key={`suggested-prompt-${pIdx}`}
                          disabled={isProphetVoiceLoading}
                          onClick={() => handleSendProphetVoiceMessage(promptText)}
                          className="text-right p-4 rounded-2xl border border-stone-150 bg-stone-50/60 dark:bg-stone-900/30 hover:bg-stone-50 dark:hover:bg-stone-800/70 text-sm text-stone-700 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-amber-400 hover:border-emerald-250 dark:hover:border-stone-700 transition-all active:scale-[0.99] flex items-center justify-between gap-3 shadow-xs"
                        >
                          <span className="flex-1 leading-relaxed">{promptText}</span>
                          <span className="text-rose-500 flex-shrink-0">🎙️</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Main Chat Conversation Workspace */}
                  <div className="border border-stone-150 dark:border-stone-800 rounded-3xl bg-white dark:bg-stone-950 overflow-hidden flex flex-col h-[500px] shadow-inner relative">
                    <div className="px-6 py-4 border-b border-stone-100 dark:border-stone-850 bg-stone-50/50 dark:bg-stone-900/40 flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                        <span className="text-xs font-bold text-stone-600 dark:text-stone-300 font-sans">ديوان المحاورة الصوتية النشط</span>
                      </div>
                      
                      {(isProphetVoiceLoading || isProphetVoiceListening || playingId?.startsWith('prophetvoice-')) && (
                        <div className="flex items-end gap-1 h-3.5 px-2">
                          {[1, 2, 3, 4, 5, 2, 1, 3, 4, 1].map((bar, bIdx) => (
                            <motion.div
                              key={`audio-wave-bar-${bIdx}`}
                              animate={{ height: ['4px', '14px', '4px'] }}
                              transition={{
                                repeat: Infinity,
                                duration: 0.6 + (bIdx % 3) * 0.2,
                                ease: "easeInOut"
                              }}
                              className="w-0.5 bg-rose-500 rounded-full"
                              style={{ height: `${bar * 3}px` }}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
                      {(prophetVoiceChatLogs[selectedProphet.id] || []).length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto py-12">
                          <div className="w-16 h-16 rounded-full bg-rose-100/50 flex items-center justify-center text-rose-500 shadow-inner">
                            <Headphones className="w-8 h-8" />
                          </div>
                          <div className="space-y-1 text-center">
                            <h5 className="font-bold text-stone-800 dark:text-stone-200">تبادل حواراً وقوراً بالصوت</h5>
                            <p className="text-xs text-stone-405 dark:text-stone-500 leading-relaxed font-sans text-center">
                              اضغط ميكروفون التحدث بالأسفل واسأل: "أخبرني المزيد عن سيدنا {selectedProphet.name} عليه السلام"، وسيجيبك الشيخ بصوت مسموع!
                            </p>
                          </div>
                        </div>
                      ) : (
                        (prophetVoiceChatLogs[selectedProphet.id] || []).map((msg, mIdx) => (
                          <motion.div
                            key={`prophet-voice-msg-${mIdx}-${msg.timestamp || mIdx}`}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={cn(
                              "flex gap-4 w-full",
                              msg.sender === 'user' ? "justify-start text-right" : "justify-start text-right flex-row-reverse"
                            )}
                          >
                            <div className={cn(
                              "w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs border flex-shrink-0 font-sans font-bold",
                              msg.sender === 'user' 
                                ? "bg-stone-50 border-stone-200 text-stone-600" 
                                : `bg-${selectedProphet.theme}-50 border-${selectedProphet.theme}-200 text-${selectedProphet.theme}-600`
                            )}>
                              {msg.sender === 'user' ? <User className="w-5 h-5 text-stone-600" /> : '🕌'}
                            </div>

                            <div className={cn(
                              "p-4 rounded-2xl max-w-xl shadow-xs border relative space-y-3",
                              msg.sender === 'user' 
                                ? "bg-stone-50/70 border-stone-150 text-stone-800 rounded-tr-none" 
                                : `bg-white dark:bg-stone-900 border-${selectedProphet.theme}-100 dark:border-stone-800 text-stone-850 dark:text-stone-200 rounded-tl-none`
                            )}>
                              <p className="text-sm leading-relaxed whitespace-pre-line select-text font-serif">
                                {msg.text}
                              </p>
                              
                              {msg.sender === 'assistant' && msg.id && (
                                <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100 dark:border-stone-800/60">
                                  <button
                                    onClick={() => readAloud(msg.text, msg.id!)}
                                    className={cn(
                                      "px-3 py-1.5 rounded-lg border text-xs font-bold font-sans flex items-center gap-1.5 transition-all",
                                      playingId === msg.id 
                                        ? "bg-rose-500 border-rose-500 text-white animate-pulse" 
                                        : "bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-600 hover:text-rose-600"
                                    )}
                                  >
                                    {playingId === msg.id ? (
                                      <>
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        <span>جاري النطق بصوت الشيخ...</span>
                                      </>
                                    ) : (
                                      <>
                                        <Volume2 className="w-3.5 h-3.5" />
                                        <span>استماع للصوت مجدداً</span>
                                      </>
                                    )}
                                  </button>
                                  <button
                                    onClick={() => copyToClipboard(msg.text, msg.id!)}
                                    className="p-1.5 bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-lg text-stone-500 hover:text-emerald-600 transition-all"
                                    title="نسخ الجواب"
                                  >
                                    {copiedId === msg.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                  </button>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        ))
                      )}

                      {isProphetVoiceLoading && (
                        <div className="flex gap-4 justify-start text-right flex-row-reverse animate-pulse">
                          <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center border font-bold bg-[#cca744]/10 text-[#cca744] border-[#cca744]/30")}>
                            🕌
                          </div>
                          <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-dashed border-stone-200 dark:border-stone-850 text-stone-400 text-sm font-sans flex items-center gap-2 rounded-tl-none">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-500" />
                            <span>جاري تحضير واستحظار البيان الروحي وصياغة النطق...</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Dialogue Footer Controls */}
                    <div className="p-4 border-t border-stone-150 dark:border-stone-850 bg-stone-50/50 dark:bg-stone-900/60 space-y-3">
                      {prophetVoiceError && (
                        <p className="text-xs text-rose-600 font-bold px-2">{prophetVoiceError}</p>
                      )}

                      <div className="flex items-center gap-3">
                        <motion.button
                          whileTap={{ scale: 0.92 }}
                          onClick={toggleProphetVoiceAssistant}
                          className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-md shrink-0 border relative",
                            isProphetVoiceListening 
                              ? "bg-rose-500 hover:bg-rose-600 border-rose-600 text-white shadow-rose-250/50" 
                              : "bg-stone-150 hover:bg-stone-200 border-stone-300 text-stone-600"
                          )}
                          title={isProphetVoiceListening ? "انقر لإيقاف التحدث" : "انقر للتحدث بصوتك المسموع"}
                        >
                          {isProphetVoiceListening ? <Mic className="w-5 h-5 animate-pulse" /> : <MicOff className="w-5 h-5" />}
                          {isProphetVoiceListening && (
                            <span className="absolute inset-0 rounded-2xl border-4 border-rose-400 animate-ping opacity-35" />
                          )}
                        </motion.button>

                        <input
                          type="text"
                          value={prophetVoiceInput}
                          onChange={(e) => setProphetVoiceInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSendProphetVoiceMessage();
                          }}
                          disabled={isProphetVoiceLoading || isProphetVoiceListening}
                          placeholder={
                            isProphetVoiceListening 
                              ? "جاري الاستماع لصوتك الآن بإنصاط..." 
                              : `اكتب سؤالك هنا حول قصة سيدنا ${selectedProphet.name}...`
                          }
                          className="flex-1 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 px-4 py-3 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#cca744] dark:focus:ring-amber-500/50 text-stone-800 dark:text-stone-100 disabled:opacity-60"
                        />

                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          disabled={!prophetVoiceInput.trim() || isProphetVoiceLoading || isProphetVoiceListening}
                          onClick={() => handleSendProphetVoiceMessage()}
                          className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center text-white transition-all shadow-md shrink-0",
                            prophetVoiceInput.trim() && !isProphetVoiceLoading && !isProphetVoiceListening
                              ? `bg-${selectedProphet.theme}-600 shadow-${selectedProphet.theme}-100`
                              : "bg-stone-200 text-stone-400 shadow-none cursor-not-allowed"
                          )}
                        >
                          <Send className="w-4 h-4 transform rotate-180" />
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

                {/* Related Stories Section */}
                {!isLoading && storyParts.length > 0 && (
                  <div className="mt-16 pt-12 border-t border-[#CBA135]/20 font-['Tajawal']">
                    <div className="flex items-center gap-3 mb-8">
                      <div className="bg-[#18362B] p-2.5 rounded-xl border border-[#CBA135]/30 text-[#CBA135]">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <h3 className="text-2xl font-bold text-[#E6C27A] font-['Amiri']">قصص قد تهمك</h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {PROPHETS.filter(p => 
                        p.id !== selectedProphet.id && 
                        p.tags.some(tag => selectedProphet.tags.includes(tag))
                      ).slice(0, 3).map((related, index) => (
                        <motion.div
                          key={`related-${related.id}-${index}`}
                          whileHover={{ y: -5 }}
                          onClick={() => handleSelectProphet(related)}
                          className="group cursor-pointer bg-[#0D2723]/80 hover:bg-[#18362B] border border-[#CBA135]/30 p-4 rounded-2xl transition-all flex items-center gap-4 shadow-lg"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#18362B] border border-[#CBA135]/40 text-[#E6C27A] flex items-center justify-center text-lg font-bold font-['Amiri']">
                            {related.name[0]}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-sm text-[#E6C27A] group-hover:text-[#CBA135] transition-colors font-['Tajawal']">
                              {related.name}
                            </h4>
                          </div>
                          <ChevronLeft className="w-4 h-4 text-[#A2ADA7] group-hover:text-[#CBA135] transition-colors" />
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="bg-[#071311]/90 border-t border-[#CBA135]/30 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-b-[2rem] font-['Tajawal']">
                <div className="flex items-center gap-2 text-[#A2ADA7] text-sm">
                  <OfficialLogoIcon className="w-4 h-4 text-[#CBA135]" />
                  <span>تم توثيق وتدقيق هذه القصة وفق المصادر المعتمدة</span>
                </div>
                <button
                  onClick={handleBack}
                  className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-[#CBA135] to-[#E6C27A] text-[#071311] font-black rounded-xl hover:brightness-110 transition-all shadow-[0_0_15px_rgba(203,161,53,0.25)] flex items-center justify-center gap-2"
                >
                  <span>العودة للقائمة</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* Story Parts Bottom Navigation Bar (1 - 10) */}
          {selectedProphet && activeTab === 'story' && storyParts.length > 0 && !isLoading && (
            <StoryPartsNavBar
              storyParts={storyParts}
              activePartIndex={activeReadingPart}
              onSelectPart={(partIdx) => {
                setActiveReadingPart(partIdx);
                const el = document.getElementById(`story-part-${partIdx}`);
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              onGenerateNextPart={() => {
                fetchStory(selectedProphet, true, false);
              }}
              isGeneratingNextPart={isGeneratingNextPart}
              readingTheme={readingTheme}
              prophetName={selectedProphet.name}
            />
          )}

          {showIntroOverlay && <IntroServicesOverlay />}
          {showShareModal && <ShareModal />}

          {/* Scientific Documentation Modal */}
          {isScientificDocOpen && selectedProphet && (
            <ScientificDocumentationModal
              isOpen={isScientificDocOpen}
              onClose={() => setIsScientificDocOpen(false)}
              prophetId={selectedProphet.id}
              prophetName={selectedProphet.name}
              partIndex={scientificDocPartIndex}
              storyPartSnippet={scientificDocSnippet}
              generateContentAPI={generateContentAPI}
              readingTheme={readingTheme}
            />
          )}

          {/* Daily Reminder Settings Modal & In-App Banner */}
          <DailyReminderModal
            isOpen={showReminderModal}
            onClose={() => setShowReminderModal(false)}
            reminderEnabled={reminderEnabled}
            setReminderEnabled={setReminderEnabled}
            reminderTime={reminderTime}
            setReminderTime={setReminderTime}
            reminderSound={reminderSound}
            setReminderSound={setReminderSound}
            reminderFocus={reminderFocus}
            setReminderFocus={setReminderFocus}
            onTestNotification={handleTestNotification}
          />

          {/* Gemini Audio Voice Settings Modal */}
          <AudioVoiceSettingsModal
            isOpen={showAudioSettingsModal}
            onClose={() => setShowAudioSettingsModal(false)}
            selectedVoice={selectedVoice}
            setSelectedVoice={setSelectedVoice}
            selectedDialect={selectedDialect}
            setSelectedDialect={setSelectedDialect}
            selectedPitch={selectedPitch}
            setSelectedPitch={setSelectedPitch}
            quranMelodyLevel={quranMelodyLevel}
            setQuranMelodyLevel={setQuranMelodyLevel}
            selectedAcousticSpace={selectedAcousticSpace}
            setSelectedAcousticSpace={setSelectedAcousticSpace}
            playbackSpeed={playbackSpeed}
            setPlaybackSpeed={setPlaybackSpeed}
            onPlaySample={(sampleText) => {
              readAloud(sampleText, `voice-sample-${selectedVoice}`, 'نموذج تجربة صوت الراوي');
            }}
            haptic={haptic}
          />

          {/* Historical Narrator Studio Modal */}
          <HistoricalNarratorStudioModal
            isOpen={showStudioModal}
            onClose={() => setShowStudioModal(false)}
            selectedVoice={selectedVoice}
            setSelectedVoice={setSelectedVoice}
            selectedDialect={selectedDialect}
            setSelectedDialect={setSelectedDialect}
            selectedPitch={selectedPitch}
            setSelectedPitch={setSelectedPitch}
            quranMelodyLevel={quranMelodyLevel}
            setQuranMelodyLevel={setQuranMelodyLevel}
            selectedAcousticSpace={selectedAcousticSpace}
            setSelectedAcousticSpace={setSelectedAcousticSpace}
            playbackSpeed={playbackSpeed}
            setPlaybackSpeed={setPlaybackSpeed}
            haptic={haptic}
            onPlaySample={(sampleText) => {
              readAloud(sampleText, 'voice-sample-test');
            }}
          />

          {/* Story High-Definition Illustration Lightbox Modal */}
          <StoryIllustrationModal
            isOpen={!!activeLightboxIllustration}
            onClose={() => setActiveLightboxIllustration(null)}
            illustration={activeLightboxIllustration}
            onDownload={downloadIllustration}
            isDownloading={downloadingUrl === activeLightboxIllustration?.imageUrl}
            onSpeak={(text) => readAloud(text, 'lightbox-illustration')}
            hasPrev={
              activeLightboxIllustration?.partIndex !== undefined &&
              activeLightboxIllustration?.sceneIndex !== undefined &&
              activeLightboxIllustration.sceneIndex > 0
            }
            hasNext={
              activeLightboxIllustration?.partIndex !== undefined &&
              activeLightboxIllustration?.sceneIndex !== undefined &&
              !!storyPartSlides[activeLightboxIllustration.partIndex] &&
              activeLightboxIllustration.sceneIndex < storyPartSlides[activeLightboxIllustration.partIndex].length - 1
            }
            onNavigatePrev={() => {
              if (
                activeLightboxIllustration?.partIndex !== undefined &&
                activeLightboxIllustration?.sceneIndex !== undefined &&
                activeLightboxIllustration.sceneIndex > 0
              ) {
                const prevSlide = storyPartSlides[activeLightboxIllustration.partIndex][activeLightboxIllustration.sceneIndex - 1];
                if (prevSlide) {
                  setActiveLightboxIllustration({
                    title: prevSlide.title,
                    text: prevSlide.text,
                    imageUrl: prevSlide.imageUrl || '',
                    quranAyah: prevSlide.quranAyah,
                    quranSurah: prevSlide.quranSurah,
                    prophetName: activeLightboxIllustration.prophetName,
                    partIndex: activeLightboxIllustration.partIndex,
                    sceneIndex: activeLightboxIllustration.sceneIndex - 1
                  });
                }
              }
            }}
            onNavigateNext={() => {
              if (
                activeLightboxIllustration?.partIndex !== undefined &&
                activeLightboxIllustration?.sceneIndex !== undefined &&
                storyPartSlides[activeLightboxIllustration.partIndex] &&
                activeLightboxIllustration.sceneIndex < storyPartSlides[activeLightboxIllustration.partIndex].length - 1
              ) {
                const nextSlide = storyPartSlides[activeLightboxIllustration.partIndex][activeLightboxIllustration.sceneIndex + 1];
                if (nextSlide) {
                  setActiveLightboxIllustration({
                    title: nextSlide.title,
                    text: nextSlide.text,
                    imageUrl: nextSlide.imageUrl || '',
                    quranAyah: nextSlide.quranAyah,
                    quranSurah: nextSlide.quranSurah,
                    prophetName: activeLightboxIllustration.prophetName,
                    partIndex: activeLightboxIllustration.partIndex,
                    sceneIndex: activeLightboxIllustration.sceneIndex + 1
                  });
                }
              }
            }}
          />

          <DailyReminderBanner
            isVisible={reminderBanner.isVisible}
            onClose={() => setReminderBanner(prev => ({ ...prev, isVisible: false }))}
            title={reminderBanner.title}
            body={reminderBanner.body}
            quote={reminderBanner.quote}
            onOpenStory={() => {
              if (reminderBanner.prophetId) {
                const p = PROPHETS.find(item => item.id === reminderBanner.prophetId);
                if (p) {
                  setSelectedProphet(p);
                  setMainTab('prophets');
                }
              } else {
                setMainTab('prophets');
              }
            }}
          />

          {/* About Application Modal */}
          {showAboutModal && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => {
                  setShowAboutModal(false);
                  setHasSupported(false);
                }}
                className="fixed inset-0 bg-black/60 backdrop-blur-md"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-xl bg-[#141413] text-stone-100 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-8 border border-stone-850/90 leading-relaxed font-sans text-right"
              >
                {/* Header */}
                <div className="p-6 flex items-center justify-between border-b border-stone-850/80 w-full">
                  <button 
                    onClick={() => {
                      haptic('light');
                      setShowAboutModal(false);
                      setHasSupported(false);
                    }}
                    className="p-2 hover:bg-stone-850/65 rounded-full transition-colors cursor-pointer border border-stone-800"
                    title="إغلاق"
                  >
                    <X className="w-5 h-5 text-stone-400" />
                  </button>
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-stone-100 text-base sm:text-lg">
                      عن التطبيق
                    </span>
                    <div className="bg-gradient-to-br from-amber-500 to-yellow-300 text-stone-950 p-1.5 sm:p-2 rounded-xl shadow-md flex items-center justify-center">
                      <AppOfficialLogo className="w-6 h-6" showBorder={false} />
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="p-6 sm:p-8 space-y-6">
                  <p className="text-stone-300 text-sm sm:text-base leading-relaxed text-center font-bold max-w-md mx-auto">
                    تطبيق "سدرة المنتهى" هو رفيقك الرقمي البديع لاستكشاف سير الأنبياء والقصص القرآنية العطرة بأسلوب يدمج بين السرد الروائي التاريخي وقوة التدبر.
                  </p>

                  {/* Bento-style Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Card 1 Developer */}
                    <div className="bg-[#1c1c1a]/95 border border-stone-850/90 p-5 rounded-3xl text-center space-y-2 flex flex-col justify-center items-center">
                      <div className="text-stone-400 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5">
                        <User className="w-4 h-4 text-amber-500" />
                        <span>المطور</span>
                      </div>
                      <div>
                        <h4 className="text-stone-100 font-extrabold text-sm sm:text-base">همام الكربي</h4>
                        <p className="text-stone-500 text-[11px] sm:text-xs font-bold mt-0.5">Full-Stack Engineer</p>
                      </div>
                    </div>

                    {/* Card 2 Vision */}
                    <div className="bg-[#1c1c1a]/95 border border-stone-850/90 p-5 rounded-3xl text-center space-y-2 flex flex-col justify-center items-center">
                      <div className="text-stone-400 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5">
                        <Star className="w-4 h-4 text-emerald-500 fill-current" />
                        <span>رؤيتنا</span>
                      </div>
                      <p className="text-stone-300 text-[11px] sm:text-xs leading-relaxed font-bold max-w-xs">
                        نهدف لتقديم محتوى ديني تعليمي موثق بأسلوب تفاعلي جذاب يناسب كافة الأعمار.
                      </p>
                    </div>
                  </div>

                  {/* Support section */}
                  <div className="pt-2 flex flex-col items-center justify-center w-full min-h-[5rem]">
                    <AnimatePresence mode="wait">
                      {!hasSupported ? (
                        <motion.button
                          key="support-btn"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          onClick={() => {
                            haptic('medium');
                            setHasSupported(true);
                          }}
                          className="w-full max-w-sm py-3.5 px-6 rounded-3xl bg-[#1d1d1b] hover:bg-[#252523] border border-stone-850 flex items-center justify-center gap-2 cursor-pointer shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-95 group font-bold text-stone-100 text-sm sm:text-base"
                        >
                          <Heart className="w-5 h-5 text-rose-500 transition-transform group-hover:scale-110" />
                          <span>المساندة والدعاء المبارك</span>
                        </motion.button>
                      ) : (
                        <motion.div
                          key="support-msg"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="w-full max-w-md p-5 rounded-3xl bg-emerald-950/20 dark:bg-[#18221f]/90 border border-emerald-500/25 text-center space-y-3 shadow-md"
                        >
                          <div className="flex justify-center">
                            <div className="w-10 h-10 bg-rose-500/10 rounded-full flex items-center justify-center text-rose-500">
                              <Heart className="w-5 h-5 fill-current text-rose-500" />
                            </div>
                          </div>
                          <p className="text-stone-200 text-[11px] sm:text-xs font-extrabold leading-relaxed">
                            جزاكم الله خيراً وبارك في خطاكم! لا تحرمونا من صالح دعائكم بظهر الغيب بالتوفيق والسداد والقبول، ونفع الله بنا وبكم الأمة الإسلامية.
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  {/* Divider and Footer */}
                  <div className="w-full text-stone-500 text-[10px] tracking-widest text-center select-none pt-4 border-t border-stone-850/60 font-mono mt-2 uppercase font-bold">
                    SIDRAT AL-MUNTAHA PLATFORM © 2026
                  </div>
                </div>
              </motion.div>
            </div>
          )}

          {/* Custom Scene Manual Generator Modal */}
          {showCustomSceneModal && (
            <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowCustomSceneModal(false)}
                className="fixed inset-0 bg-black/80 backdrop-blur-md"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-2xl bg-[#0D2723] text-[#FCF7E8] rounded-3xl shadow-2xl border border-[#CBA135]/40 overflow-hidden flex flex-col my-8 font-sans text-right"
              >
                {/* Modal Header */}
                <div className="p-5 sm:p-6 border-b border-[#CBA135]/30 flex items-center justify-between bg-[#081B18]/80">
                  <button
                    onClick={() => {
                      haptic('light');
                      setShowCustomSceneModal(false);
                    }}
                    className="p-2 hover:bg-[#CBA135]/20 rounded-full transition-colors text-stone-300 border border-[#CBA135]/30"
                    title="إغلاق"
                  >
                    <X className="w-5 h-5 text-[#E6C27A]" />
                  </button>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <h3 className="font-extrabold text-base sm:text-lg text-[#E6C27A] flex items-center gap-2 justify-end">
                        <span>توليد المشاهد التوضيحية بالوصف اليدوي</span>
                        <OfficialLogoIcon className="w-5 h-5 text-[#CBA135] animate-pulse" />
                      </h3>
                      <p className="text-[11px] text-[#A2ADA7]">صمم أي مشهد إيماني أو تاريخي بكلماتك ودقة 4/3 عالية الجودة دون نقصان</p>
                    </div>
                    <div className="bg-[#CBA135]/20 p-2.5 rounded-2xl border border-[#CBA135]/40">
                      <Palette className="w-6 h-6 text-[#CBA135]" />
                    </div>
                  </div>
                </div>

                {/* Modal Body */}
                <div className="p-5 sm:p-6 space-y-6 max-h-[80vh] overflow-y-auto">
                  {/* User Prompt Input Area */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-[#A2ADA7] font-bold">عربي أو إنجليزي</span>
                      <label className="text-sm font-extrabold text-[#E6C27A] flex items-center gap-1.5">
                        <span>الوصف اليدوي للمشهد (مع كامل التفاصيل دون نقصان)</span>
                        <Wand2 className="w-4 h-4 text-[#CBA135]" />
                      </label>
                    </div>
                    <textarea
                      value={customScenePrompt}
                      onChange={(e) => setCustomScenePrompt(e.target.value)}
                      placeholder="مثال: مشهد سفينة نوح المبحرة فوق الأمواج الجبلية الباسقة في ليلة ممطرة يتخللها شعاع نور إلهي يستبشر بنجاة المؤمنين وحفظ الله لهم..."
                      rows={3}
                      className="w-full bg-[#081B18] border border-[#CBA135]/30 rounded-2xl p-4 text-sm text-[#FCF7E8] placeholder:text-[#A2ADA7]/50 focus:outline-none focus:border-[#CBA135] transition-all resize-none leading-relaxed"
                    />
                  </div>

                  {/* Preset Inspiration Chips */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-[#E6C27A] block">أمثلة ونماذج إلهام سريعة:</span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: "سفينة نوح بين الأمواج والنور", text: "سفينة نوح المبحرة فوق الأمواج الجبلية الباسقة مع شعاع نور إلهي مشرق وحمام النجاة" },
                        { label: "شق البحر لسيدنا موسى", text: "شق البحر العظيم لسيدنا موسى عليه السلام مع جدران الماء الشاهقة الشفافة والرمال الذهبية" },
                        { label: "رؤيا سيدنا يوسف والكواكب", text: "رؤيا سيدنا يوسف عليه السلام مع أحد عشر كوكباً والشمس والقمر الساجدين في ضياء سمائي" },
                        { label: "محراب السكينة لمريم عليها السلام", text: "محراب مريم عليها السلام مع ثمار الجنة النضرة والضياء الروحاني المشرق بالسكينة" },
                        { label: "ناقة سيدنا صالح المعجزة", text: "ناقة سيدنا صالح المعجزة الخالدة تخرج من الصخرة العظيمة في الوادي التاريخي" },
                        { label: "نار سيدنا إبراهيم البرد والسلام", text: "نار سيدنا إبراهيم الشاهقة التحول لروضة ورد وبساتين برد وسلام ببرهان إلهي" }
                      ].map((preset, idx) => (
                        <button
                          key={`preset-scene-${idx}`}
                          type="button"
                          onClick={() => {
                            haptic('light');
                            setCustomScenePrompt(preset.text);
                          }}
                          className="text-[11px] font-bold bg-[#081B18] hover:bg-[#CBA135]/20 text-[#A2ADA7] hover:text-[#E6C27A] border border-[#CBA135]/30 rounded-xl px-3 py-1.5 transition-all text-right"
                        >
                          + {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Style & Atmosphere Selectors */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-extrabold text-[#E6C27A] block">الأسلوب الفني للرسم:</label>
                      <select
                        value={customSceneStyle}
                        onChange={(e) => setCustomSceneStyle(e.target.value)}
                        className="w-full bg-[#081B18] border border-[#CBA135]/30 rounded-xl p-3 text-xs text-[#FCF7E8] focus:outline-none focus:border-[#CBA135]"
                      >
                        <option value="لوحة زيتية إسلامية فاخرة">لوحة زيتية إسلامية فاخرة (Oil Painting)</option>
                        <option value="فن رقمي سينمائي 8K">فن رقمي سينمائي 8K (Digital Art)</option>
                        <option value="ألوان مائية روحانية ناعمة">ألوان مائية روحانية ناعمة (Watercolor)</option>
                        <option value="نقش وزخرفة تاريخية مذهبة">نقش وزخرفة تاريخية مذهبة (Illuminated Art)</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-extrabold text-[#E6C27A] block">الجو العام والإضاءة:</label>
                      <select
                        value={customSceneAtmosphere}
                        onChange={(e) => setCustomSceneAtmosphere(e.target.value)}
                        className="w-full bg-[#081B18] border border-[#CBA135]/30 rounded-xl p-3 text-xs text-[#FCF7E8] focus:outline-none focus:border-[#CBA135]"
                      >
                        <option value="ضياء وشروق إلهي مبارك">ضياء وشروق إلهي مبارك (Golden Sunset)</option>
                        <option value="سماء ليلية مرصعة بالنور">سماء ليلية مرصعة بالنور والنجوم (Starry Night)</option>
                        <option value="طبيعة ملحمية وأمواج هادرة">طبيعة ملحمية وأجواء تاريخية (Dramatic Nature)</option>
                      </select>
                    </div>
                  </div>

                  {/* Generate Action Button */}
                  <button
                    onClick={handleGenerateCustomScene}
                    disabled={isGeneratingCustomScene || !customScenePrompt.trim()}
                    className="w-full py-4 px-6 bg-gradient-to-r from-[#CBA135] via-[#E6C27A] to-[#CBA135] text-[#081B18] font-black rounded-2xl shadow-xl hover:opacity-95 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-base disabled:opacity-50 cursor-pointer"
                  >
                    {isGeneratingCustomScene ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin text-[#081B18]" />
                        <span>جاري رسم وتوليد المشهد بدقة عالية 4/3...</span>
                      </>
                    ) : (
                      <>
                        <OfficialLogoIcon className="w-5 h-5 fill-current" />
                        <span>توليد المشهد بدقة عالية (نسبة 4/3 HD)</span>
                      </>
                    )}
                  </button>

                  {/* Generated Scene Result View */}
                  {generatedCustomScene && (
                    <div className="mt-6 p-4 sm:p-5 bg-[#081B18] border-2 border-[#CBA135]/50 rounded-3xl space-y-4 animate-fade-in">
                      <div className="flex items-center justify-between border-b border-[#CBA135]/30 pb-3">
                        <span className="text-[10px] font-bold text-[#CBA135] bg-[#CBA135]/10 px-2.5 py-1 rounded-full">المشهد المولَّد حديثاً - نسبة 4/3</span>
                        <h4 className="font-extrabold text-sm sm:text-base text-[#E6C27A]">{generatedCustomScene.title}</h4>
                      </div>

                      {/* 4/3 Aspect Ratio Image Container */}
                      <div className="relative aspect-[4/3] max-w-2xl mx-auto rounded-2xl overflow-hidden border border-[#CBA135]/30 shadow-2xl group bg-black/40">
                        <img
                          src={generatedCustomScene.imageUrl}
                          alt={generatedCustomScene.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />

                        {/* HD Download Button */}
                        <button
                          onClick={() => downloadIllustration(generatedCustomScene.imageUrl, `custom-scene-${Date.now()}.jpg`)}
                          disabled={downloadingUrl === generatedCustomScene.imageUrl}
                          className="absolute top-3 left-3 z-30 p-2.5 bg-[#081B18]/90 hover:bg-[#CBA135] hover:text-[#081B18] text-[#E6C27A] rounded-xl shadow-lg border border-[#CBA135]/40 transition-all active:scale-95"
                          title="تحميل الصورة بجودة عالية"
                        >
                          {downloadingUrl === generatedCustomScene.imageUrl ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <div className="flex items-center gap-1.5 text-xs font-bold">
                              <Download className="w-4 h-4" />
                              <span>تحميل HD</span>
                            </div>
                          )}
                        </button>
                      </div>

                      {/* Prompt details */}
                      <div className="p-3 bg-[#0D2723] rounded-xl border border-[#CBA135]/20 text-xs space-y-1 text-right">
                        <span className="text-[10px] font-bold text-[#A2ADA7]">الوصف الأصلي المدخل:</span>
                        <p className="text-stone-200 font-bold leading-relaxed">{generatedCustomScene.prompt}</p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>

      {(!focusMode || !selectedProphet) && (
        <footer className="py-14 border-t border-[#CBA135]/20 bg-[#071311] transition-colors">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-8">
            
            {/* Header: "قصص الأنبياء والقصص القرآنية" */}
            <div className="flex flex-col items-center justify-center gap-2">
              <div className="flex items-center gap-2 text-[#CBA135] font-bold">
                <ScrollText className="w-5 h-5 text-[#CBA135]" />
                <span className="font-sans text-base sm:text-lg tracking-wide text-[#E6C27A] font-extrabold">
                  قصص الأنبياء والقصص القرآنية 📗
                </span>
              </div>
            </div>

            {/* Quranic Verse Card - Loaded for each visit/entry */}
            <div className="relative bg-[#0D2723]/60 border border-[#CBA135]/30 p-6 sm:p-8 rounded-3xl overflow-hidden max-w-2xl mx-auto shadow-xl transition-all duration-300">
              {/* Floating Quote box on the right */}
              <div className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 bg-[#18362B] rounded-2xl border border-[#CBA135]/20 text-[#CBA135] shrink-0 select-none pointer-events-none shadow-inner">
                <Quote className="w-5 h-5 sm:w-6 sm:h-6 transform scale-x-[-1]" />
              </div>
              
              {/* Verse Text: Centered, styled with Scheherazade New and Amiri for pristine Arabic diacritics */}
              <div className="relative z-10 pr-14 pl-1 sm:px-14 text-right sm:text-center space-y-4">
                <p className="font-scheherazade text-lg sm:text-2xl text-[#E6C27A] font-bold leading-loose tracking-wide">
                  "{formattedVerseText}"
                </p>
                <div className="flex items-center justify-center gap-2 text-[11px] sm:text-xs text-[#A2ADA7] font-sans font-bold">
                  <span className="h-px w-5 bg-[#CBA135]/25" />
                  <span>سورة {randomVerse?.surah} - الآية {randomVerse?.verseNumber}</span>
                  <span className="h-px w-5 bg-[#CBA135]/25" />
                </div>
              </div>
            </div>

            {/* Twinkling Gold Stars Separator */}
            <div className="flex items-center justify-center text-[#CBA135] pt-2">
              <OfficialLogoIcon className="w-5 h-5 text-[#CBA135] animate-pulse" />
            </div>

            {/* Designer and Owner Footnote */}
            <div className="space-y-2 pt-2">
              <p className="text-[#E6C27A] font-bold font-sans text-sm sm:text-base leading-relaxed tracking-wide">
                فكرة وتطوير وإنشاء وإشراف: <span className="text-[#CBA135]">همام الكربي</span>
              </p>
              <p className="text-[#A2ADA7] font-sans text-xs sm:text-sm font-semibold">
                © 2026 سدرة المنتهى
              </p>
            </div>

          </div>
        </footer>
      )}

      {/* Floating Focus Mode Controls */}
      {selectedProphet && focusMode && (
        <div className="fixed bottom-24 left-6 z-50 flex items-center gap-2 bg-stone-900/95 text-white px-3 py-2 rounded-2xl shadow-xl border border-stone-800 backdrop-blur-md animate-fade-in">
          <div className="flex items-center gap-1.5 px-2 text-xs font-bold text-stone-300 border-l border-stone-700 font-sans">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>وضع التركيز</span>
          </div>
          <button
            onClick={() => {
              haptic('medium');
              setFocusMode(false);
            }}
            className="p-2 hover:bg-stone-850 rounded-xl transition text-stone-200 hover:text-white"
            title="إيقاف وضع التركيز"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              haptic('medium');
              handleBack();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow-lg font-sans"
            title="العودة للقائمة"
          >
            <ChevronRight className="w-3.5 h-3.5" />
            <span>الخروج للقائمة</span>
          </button>
        </div>
      )}

      {/* Advanced Online AI Historical Audio Player */}
      <OnlineHistoricalAudioPlayer
        queue={activeQueueState}
        playingId={playingId}
        isAudioLoading={isAudioLoading}
        onPlayPause={handlePlayPauseAudio}
        onStop={stopAudio}
        onStopAudio={stopAudio}
        onNextChunk={handleNextAudioChunk}
        onPrevChunk={handlePrevAudioChunk}
        onSpeedChange={handleSpeedChangeLive}
        onSpaceChange={handleSpaceChangeLive}
        onOpenSettings={() => setShowAudioSettingsModal(true)}
        onOpenVoiceSettings={() => setShowAudioSettingsModal(true)}
        onOpenStudio={() => setShowStudioModal(true)}
        onOpenFullStudio={() => setShowStudioModal(true)}
        selectedVoice={selectedVoice}
        selectedDialect={selectedDialect}
        selectedPitch={selectedPitch}
        quranMelodyLevel={quranMelodyLevel}
        selectedAcousticSpace={selectedAcousticSpace}
        setSelectedAcousticSpace={setSelectedAcousticSpace}
        playbackSpeed={playbackSpeed}
        setPlaybackSpeed={setPlaybackSpeed}
        currentStoryTitle={selectedProphet ? `سيرة ${selectedProphet.name}` : undefined}
        haptic={haptic}
        readingTheme={readingTheme}
      />

      {/* Bottom Navigation Navbar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#091A16] border-t border-[#CBA135]/40 backdrop-blur-lg px-4 pb-safe pt-2 shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">
         <div className="flex items-center justify-between max-w-md mx-auto relative h-14">
            <button 
              onClick={() => { haptic('light'); setMainTab('bookmarks'); setSelectedProphet(null); }} 
              className={cn("flex flex-col items-center gap-1 p-2 w-16 transition-colors", mainTab === 'bookmarks' ? "text-[#E6C27A]" : "text-[#A2ADA7] hover:text-[#CBA135]")}
            >
               <MoreHorizontal className="w-5 h-5" />
               <span className="text-[9px] font-bold">المزيد</span>
            </button>

            <button 
              onClick={() => { haptic('light'); setActiveService('morning-evening-adhkar'); setSelectedProphet(null); }} 
              className={cn("flex flex-col items-center gap-1 p-2 w-16 transition-colors cursor-pointer", (activeService === 'morning-evening-adhkar' || activeService === 'adhkar') ? "text-[#E6C27A]" : "text-[#A2ADA7] hover:text-[#CBA135]")}
            >
               <Sun className="w-5 h-5 text-[#CBA135]" />
               <span className="text-[9px] font-bold">أذكار</span>
            </button>

            <div className="relative w-16 h-16 -mt-8 flex justify-center">
               <button 
                 onClick={() => { haptic('light'); setMainTab('home'); setSelectedProphet(null); }} 
                 className="absolute bottom-1 w-14 h-14 bg-gradient-to-tr from-[#CBA135] to-[#E6C27A] rounded-full shadow-[0_0_15px_rgba(203,161,53,0.5)] flex items-center justify-center text-[#091A16] hover:scale-105 active:scale-95 transition-all outline outline-4 outline-[#091A16]"
               >
                 <Home className="w-6 h-6 fill-current" />
               </button>
               <span className={cn("absolute -bottom-3 text-[9px] font-bold whitespace-nowrap", mainTab === 'home' ? "text-[#E6C27A]" : "text-[#A2ADA7]")}>الرئيسية</span>
            </div>

            <button 
              onClick={() => { haptic('light'); setMainTab('bookmarks'); setSelectedProphet(null); }} 
              className={cn("flex flex-col items-center gap-1 p-2 w-16 transition-colors", mainTab === 'bookmarks' ? "text-[#E6C27A]" : "text-[#A2ADA7] hover:text-[#CBA135]")}
            >
               <Heart className="w-5 h-5 fill-current" />
               <span className="text-[9px] font-bold">المفضلة</span>
            </button>

            <button 
              onClick={() => { haptic('light'); setMainTab('quran'); setSelectedProphet(null); }} 
              className={cn("flex flex-col items-center gap-1 p-2 w-16 transition-colors", mainTab === 'quran' ? "text-[#E6C27A]" : "text-[#A2ADA7] hover:text-[#CBA135]")}
            >
               <BookOpen className="w-5 h-5" />
               <span className="text-[9px] font-bold">المكتبة</span>
            </button>
         </div>
      </div>
    </div>
  );
}
