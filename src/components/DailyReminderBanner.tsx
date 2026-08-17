import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, BookOpen, X, ChevronLeft, Heart, Share2 } from 'lucide-react';
import { haptic } from '../lib/utils';

interface DailyReminderBannerProps {
  isVisible: boolean;
  onClose: () => void;
  title: string;
  body: string;
  quote?: string;
  onOpenStory?: () => void;
}

export const DailyReminderBanner: React.FC<DailyReminderBannerProps> = ({
  isVisible,
  onClose,
  title,
  body,
  quote,
  onOpenStory
}) => {
  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="daily-reminder-banner"
        initial={{ opacity: 0, y: -50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -30, scale: 0.95 }}
        className="fixed top-4 right-4 left-4 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 z-[150] w-auto max-w-xl bg-[#0D2723] border-2 border-[#CBA135] text-[#E6C27A] rounded-3xl p-4 sm:p-5 shadow-[0_15px_40px_rgba(0,0,0,0.8)] font-['Tajawal'] text-right dir-rtl backdrop-blur-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1">
            <div className="w-10 h-10 rounded-2xl bg-[#18362B] border border-[#CBA135] flex items-center justify-center text-[#CBA135] shrink-0 shadow-md">
              <Bell className="w-5 h-5 text-[#CBA135] animate-bounce" />
            </div>

            <div className="space-y-1 text-right flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-[#091A16] bg-[#CBA135] px-2 py-0.5 rounded-full">
                  تنبيه الورد اليومي 🍃
                </span>
                <span className="text-[10px] text-[#A2ADA7]">الآن</span>
              </div>

              <h4 className="font-bold text-sm sm:text-base text-[#E6C27A] font-['Amiri'] leading-tight">
                {title}
              </h4>

              <p className="text-xs text-[#A2ADA7] leading-relaxed">
                {body}
              </p>

              {quote && (
                <div className="mt-2 p-2.5 rounded-xl bg-[#091A16] border border-[#CBA135]/30 text-xs italic text-[#E6C27A] font-['Amiri']">
                  "{quote}"
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => {
              haptic('light');
              onClose();
            }}
            className="p-1.5 hover:bg-[#18362B] text-[#A2ADA7] hover:text-[#E6C27A] rounded-full transition-all border border-[#CBA135]/20 shrink-0 cursor-pointer"
            title="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Button */}
        <div className="mt-3 pt-3 border-t border-[#CBA135]/20 flex items-center justify-between gap-3">
          <span className="text-[11px] text-[#A2ADA7] font-medium">
            سدرة المنتهى - رحلتك الإيمانية
          </span>

          <button
            onClick={() => {
              haptic('heavy');
              onClose();
              if (onOpenStory) onOpenStory();
            }}
            className="px-4 py-2 bg-gradient-to-r from-[#CBA135] to-[#E6C27A] text-[#091A16] rounded-xl font-bold text-xs flex items-center gap-1.5 shadow hover:brightness-110 transition-all cursor-pointer active:scale-95"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>اقرأ قصة اليوم الآن</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
