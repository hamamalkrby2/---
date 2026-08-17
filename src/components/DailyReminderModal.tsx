import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Clock, Check, X, Volume2, VolumeX, ShieldCheck, Play, BookOpen, AlertCircle, Calendar } from 'lucide-react';
import { cn, haptic } from '../lib/utils';

interface DailyReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  reminderEnabled: boolean;
  setReminderEnabled: (enabled: boolean) => void;
  reminderTime: string;
  setReminderTime: (time: string) => void;
  reminderSound: boolean;
  setReminderSound: (sound: boolean) => void;
  reminderFocus: 'prophet' | 'verse' | 'duaa';
  setReminderFocus: (focus: 'prophet' | 'verse' | 'duaa') => void;
  onTestNotification: () => void;
  onOpenStory?: (prophetId?: string) => void;
}

export const PRESET_TIMES = [
  { id: 'morning', time: '07:00', label: 'الشروق والصباح', icon: '🌅', desc: 'ابدأ يومك بنور الحكمة والتدبر' },
  { id: 'noon', time: '13:00', label: 'ظهيرة اليوم', icon: '☀️', desc: 'استراحة إيمانية مباركة وسط النهار' },
  { id: 'sunset', time: '18:30', label: 'المغرب والمساء', icon: '🌆', desc: 'ورد السكينة والطمأنينة بعد العصر' },
  { id: 'night', time: '21:00', label: 'قبل النوم ليلاً', icon: '🌙', desc: 'اختم يومك بالقصص والدروس العطرة' },
];

export const DailyReminderModal: React.FC<DailyReminderModalProps> = ({
  isOpen,
  onClose,
  reminderEnabled,
  setReminderEnabled,
  reminderTime,
  setReminderTime,
  reminderSound,
  setReminderSound,
  reminderFocus,
  setReminderFocus,
  onTestNotification,
}) => {
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'denied';
  });

  const [customTime, setCustomTime] = useState<string>(reminderTime);
  const [isSavedToast, setIsSavedToast] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermissionStatus(Notification.permission);
    }
  }, [isOpen]);

  const requestBrowserPermission = async () => {
    haptic('medium');
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const res = await Notification.requestPermission();
        setPermissionStatus(res);
        if (res === 'granted') {
          setReminderEnabled(true);
        }
      } catch (e) {
        console.warn('Failed to request notification permission:', e);
      }
    }
  };

  const handleToggleReminder = (enabled: boolean) => {
    haptic('medium');
    if (enabled && permissionStatus === 'default') {
      requestBrowserPermission();
    } else {
      setReminderEnabled(enabled);
    }
  };

  const handleTimeSelect = (timeStr: string) => {
    haptic('light');
    setReminderTime(timeStr);
    setCustomTime(timeStr);
    showSaveSuccess();
  };

  const showSaveSuccess = () => {
    setIsSavedToast(true);
    setTimeout(() => setIsSavedToast(false), 2500);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          key="daily-reminder-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/75 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          key="daily-reminder-modal-window"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg bg-[#0D2723] text-[#E6C27A] rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-[#CBA135]/40 overflow-hidden flex flex-col my-8 font-['Tajawal'] text-right dir-rtl"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 flex items-center justify-between border-b border-[#CBA135]/20 bg-[#091A16]">
            <button
              onClick={() => {
                haptic('light');
                onClose();
              }}
              className="p-2 hover:bg-[#18362B] text-[#A2ADA7] hover:text-[#E6C27A] rounded-full transition-all border border-[#CBA135]/20 cursor-pointer"
              title="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <h3 className="font-bold text-base sm:text-lg text-[#E6C27A] font-['Amiri']">
                  إعدادات التنبيه اليومي للورد
                </h3>
                <p className="text-xs text-[#A2ADA7]">
                  تذكير مبارك بقراءة وردك اليومي من قصص الأنبياء
                </p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-[#18362B] border border-[#CBA135] flex items-center justify-center text-[#CBA135] shadow-md shrink-0">
                <Bell className="w-5 h-5 text-[#CBA135]" />
              </div>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-5 sm:p-6 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
            {/* Permission Alert Box if not granted */}
            {permissionStatus !== 'granted' && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
                  <div className="text-xs space-y-0.5">
                    <p className="font-bold text-amber-300">يتطلب السماح بإشعارات المتصفح</p>
                    <p className="text-amber-200/80">لتصلك التنبيهات اليومية في موعدها المحدد على جهازك</p>
                  </div>
                </div>
                <button
                  onClick={requestBrowserPermission}
                  className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer shadow"
                >
                  تفعيل الإشعارات
                </button>
              </div>
            )}

            {/* Notification Master Toggle Switch */}
            <div className="p-4 rounded-2xl bg-[#091A16] border border-[#CBA135]/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center transition-colors border",
                  reminderEnabled ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400" : "bg-stone-800/50 border-stone-700 text-stone-400"
                )}>
                  <Bell className="w-5 h-5" />
                </div>
                <div className="text-right">
                  <h4 className="font-bold text-sm text-[#E6C27A]">التنبيه اليومي التلقائي</h4>
                  <p className="text-[11px] text-[#A2ADA7]">تذكير يومي منظم في الوقت الذي تختاره</p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={reminderEnabled}
                  onChange={(e) => handleToggleReminder(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-12 h-6 bg-[#18362B] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-[#CBA135] after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-700 border border-[#CBA135]/40" />
              </label>
            </div>

            {/* Time Presets Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#A2ADA7] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#CBA135]" />
                  اختر وقت التذكير اليومي:
                </span>
                <span className="text-xs font-bold text-[#E6C27A] bg-[#18362B] px-2.5 py-0.5 rounded-full border border-[#CBA135]/30">
                  الوقت الحالي: {reminderTime}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PRESET_TIMES.map((preset) => {
                  const isSelected = reminderTime === preset.time;
                  return (
                    <button
                      key={`preset-time-${preset.id}`}
                      onClick={() => handleTimeSelect(preset.time)}
                      className={cn(
                        "p-3 rounded-2xl text-right transition-all border flex items-center justify-between gap-3 cursor-pointer relative overflow-hidden",
                        isSelected
                          ? "bg-[#18362B] border-[#CBA135] shadow-[0_0_15px_rgba(203,161,53,0.25)] text-[#E6C27A]"
                          : "bg-[#091A16]/80 border-[#CBA135]/20 hover:border-[#CBA135]/50 text-[#A2ADA7]"
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">{preset.icon}</span>
                        <div>
                          <div className="font-bold text-xs text-[#E6C27A]">{preset.label}</div>
                          <div className="text-[10px] text-[#A2ADA7]">{preset.desc}</div>
                        </div>
                      </div>
                      <span className="font-bold text-xs bg-[#0D2723] px-2 py-1 rounded-lg border border-[#CBA135]/30 text-[#CBA135] shrink-0">
                        {preset.time}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Custom Time Picker */}
              <div className="p-3.5 rounded-2xl bg-[#091A16] border border-[#CBA135]/20 flex items-center justify-between gap-3 mt-2">
                <span className="text-xs font-bold text-[#E6C27A]">تحديد وقت خاص بك:</span>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={customTime}
                    onChange={(e) => {
                      setCustomTime(e.target.value);
                      setReminderTime(e.target.value);
                      showSaveSuccess();
                    }}
                    className="bg-[#18362B] border border-[#CBA135]/40 text-[#E6C27A] text-xs font-bold px-3 py-1.5 rounded-xl outline-none focus:border-[#CBA135]"
                  />
                </div>
              </div>
            </div>

            {/* Reminder Content Type / Focus */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-[#A2ADA7] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#CBA135]" />
                محتوى التذكير المفضل:
              </span>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'prophet', label: 'قصة نبي', icon: '📜' },
                  { id: 'verse', label: 'آية وتدبر', icon: '📖' },
                  { id: 'duaa', label: 'دعاء وذكر', icon: '🤲' },
                ].map((item) => {
                  const isSelected = reminderFocus === item.id;
                  return (
                    <button
                      key={`reminder-focus-${item.id}`}
                      onClick={() => {
                        haptic('light');
                        setReminderFocus(item.id as any);
                        showSaveSuccess();
                      }}
                      className={cn(
                        "p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1",
                        isSelected
                          ? "bg-[#18362B] border-[#CBA135] text-[#E6C27A] font-bold shadow-md"
                          : "bg-[#091A16] border-[#CBA135]/20 text-[#A2ADA7] hover:border-[#CBA135]/40"
                      )}
                    >
                      <span className="text-base">{item.icon}</span>
                      <span className="text-xs">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sound Option Toggle */}
            <div className="p-3.5 rounded-2xl bg-[#091A16] border border-[#CBA135]/20 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {reminderSound ? (
                  <Volume2 className="w-4 h-4 text-[#CBA135]" />
                ) : (
                  <VolumeX className="w-4 h-4 text-stone-500" />
                )}
                <span className="text-xs font-bold text-[#E6C27A]">تنبيه نغمة هادئة مع الإشعار</span>
              </div>

              <input
                type="checkbox"
                checked={reminderSound}
                onChange={(e) => {
                  haptic('light');
                  setReminderSound(e.target.checked);
                  showSaveSuccess();
                }}
                className="w-4 h-4 accent-[#CBA135] rounded cursor-pointer"
              />
            </div>

            {/* Test Notification Action */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                onClick={() => {
                  haptic('heavy');
                  onTestNotification();
                }}
                className="w-full sm:flex-1 py-3 px-4 bg-gradient-to-r from-[#CBA135] to-[#E6C27A] hover:from-[#d8ad3b] hover:to-[#f0cf87] text-[#091A16] font-bold text-xs rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>اختبار التنبيه الآن (تجربة سريعة)</span>
              </button>

              <button
                onClick={onClose}
                className="w-full sm:w-auto py-3 px-5 bg-[#18362B] hover:bg-[#204739] text-[#E6C27A] font-bold text-xs rounded-2xl border border-[#CBA135]/30 transition-all cursor-pointer"
              >
                حفظ وإغلاق
              </button>
            </div>

            {/* Success Saved Toast indicator */}
            {isSavedToast && (
              <motion.div
                key="daily-reminder-saved-toast"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-2.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-xl text-center text-xs font-bold flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4 text-emerald-400" />
                <span>تم حفظ إعدادات التنبيه بنجاح!</span>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
