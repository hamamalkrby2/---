import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { MessageCircle, ChevronLeft, Copy, Volume2, Loader2, Send } from 'lucide-react';
import { OfficialLogoIcon } from './OfficialAppLogo';
import Markdown from 'react-markdown';
import { cn } from '../lib/utils';

interface ChatMessage {
  sender: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

interface SmartGuideViewProps {
  chatLogs: ChatMessage[];
  chatInput: string;
  setChatInput: (val: string) => void;
  handleSendSmartChatMessage: (customText?: string) => void;
  isChatLoading: boolean;
  readAloud: (text: string, id: string) => void;
  playingId: string | null;
  setActiveService: (service: string | null) => void;
}

export const SmartGuideView: React.FC<SmartGuideViewProps> = ({
  chatLogs,
  chatInput,
  setChatInput,
  handleSendSmartChatMessage,
  isChatLoading,
  readAloud,
  playingId,
  setActiveService
}) => {
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatLogs, isChatLoading]);

  // Focus input on mount to immediately open keyboard if tapped
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const onSendPrompt = (promptText: string) => {
    handleSendSmartChatMessage(promptText);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 15 }}
      className="space-y-6 sm:space-y-8 bg-[#0D2723] p-4 sm:p-8 rounded-[2rem] border border-[#CBA135]/40 font-['Tajawal'] shadow-2xl dir-rtl text-right"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#CBA135]/20 pb-5">
        <div className="flex items-center gap-3">
          <div className="bg-[#18362B] border border-[#CBA135]/30 p-2.5 rounded-xl text-[#CBA135] shadow-[0_0_15px_rgba(203,161,53,0.15)] shrink-0">
            <MessageCircle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#E6C27A] font-['Amiri'] flex items-center gap-2">
              <span>مجلس العلم - الرفيق والموجّه الروحي الذكي</span>
              <OfficialLogoIcon className="w-4 h-4 hidden sm:inline" />
            </h2>
            <p className="text-xs text-[#A2ADA7] mt-1">توجيه فوري وتدبر تفاعلي في معجزات الأرسال وحياة الصفوة من الأنبياء</p>
          </div>
        </div>
        <button
          onClick={() => setActiveService(null)}
          className="px-4 py-2 bg-[#091A16] hover:bg-[#18362B] text-[#A2ADA7] hover:text-[#E6C27A] rounded-xl transition text-xs sm:text-sm font-bold border border-[#CBA135]/30 self-start sm:self-auto flex items-center gap-1.5 h-10 shadow-sm cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </button>
      </div>

      {/* Main Chat Box Container - Flexible for mobile keyboard */}
      <div className="flex flex-col h-[65vh] min-h-[380px] max-h-[600px] sm:h-[520px] bg-[#071311]/60 rounded-2xl border border-[#CBA135]/30 overflow-hidden shadow-inner relative">
        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 flex flex-col no-scrollbar">
          {chatLogs.map((msg, mIdx) => (
            <motion.div
              key={`smart-guide-msg-${mIdx}-${msg.timestamp}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "max-w-[88%] sm:max-w-[78%] p-4 rounded-2xl shadow-md text-sm text-right leading-relaxed flex flex-col gap-2 z-10 font-['Tajawal']",
                msg.sender === 'user'
                  ? "bg-[#CBA135] text-[#091A16] rounded-tl-none self-end font-semibold shadow-[0_4px_15px_rgba(203,161,53,0.2)]"
                  : "bg-[#0D2723]/95 border border-[#CBA135]/35 text-[#E6C27A] rounded-tr-none self-start"
              )}
            >
              <div className="whitespace-pre-wrap leading-relaxed text-sm">
                {msg.sender === 'assistant' ? (
                  <div className="markdown-body">
                    <Markdown>{msg.text}</Markdown>
                  </div>
                ) : (
                  msg.text
                )}
              </div>
              <div className="flex items-center justify-between mt-1 text-[10px] text-[#A2ADA7]/80 pt-2 border-t border-[#CBA135]/15">
                <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                {msg.sender === 'assistant' && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(msg.text);
                        setCopiedIndex(mIdx);
                        setTimeout(() => setCopiedIndex(null), 2000);
                      }}
                      className="p-1 hover:bg-[#18362B] text-[#CBA135] rounded-lg transition flex items-center gap-1 cursor-pointer"
                      title="نسخ النص"
                    >
                      {copiedIndex === mIdx ? (
                        <span className="text-[9px] text-emerald-400 font-bold">تم النسخ ✓</span>
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#CBA135]" />
                      )}
                    </button>
                    <button
                      onClick={() => readAloud(msg.text, `chat-msg-${mIdx}`)}
                      className={cn(
                        "p-1 hover:bg-[#18362B] rounded-lg transition cursor-pointer",
                        playingId === `chat-msg-${mIdx}` ? "text-[#E6C27A] animate-pulse bg-[#18362B]" : "text-[#A2ADA7]"
                      )}
                      title="استمع للجواب"
                    >
                      {playingId === `chat-msg-${mIdx}` ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-400" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-[#CBA135]" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          {isChatLoading && (
            <div className="bg-[#0D2723]/90 border border-[#CBA135]/30 max-w-[80%] p-4 rounded-2xl rounded-tr-none self-start flex items-center gap-3 text-[#E6C27A] text-xs shadow-sm font-['Tajawal']">
              <Loader2 className="w-4 h-4 animate-spin text-[#CBA135]" />
              <span className="animate-pulse">جاري صياغة التوجيه الروحي وتدبر الحكم...</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Suggestion Prompts Bar */}
        <div className="border-t border-[#CBA135]/20 p-2.5 sm:p-3 bg-[#0D2723]/60 flex flex-wrap gap-2 justify-start items-center relative z-20 shrink-0">
          <span className="text-[10px] font-bold text-[#A2ADA7] mr-1 block">محاورات مقترحة:</span>
          {[
            "ما هي العبرة الكبرى المأخوذة من صبر نبي الله أيوب؟",
            "علمني حكمة بليغة لتربية الأبناء من سيرة لقمان الحكيم",
            "كيف تساعدنا آيات السكينة على طرد فزع الدنيا والهم النفسي؟"
          ].map((prompt, pIdx) => (
            <button
              key={`smart-guide-prompt-${pIdx}`}
              onClick={() => onSendPrompt(prompt)}
              className="px-3 py-1.5 bg-[#091A16] hover:bg-[#18362B] border border-[#CBA135]/30 hover:border-[#CBA135]/70 rounded-xl text-[10.5px] font-medium text-[#A2ADA7] hover:text-[#E6C27A] transition leading-tight cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Chat Input Bar - With Touch Focus Handler and Explicit Input Settings */}
        <div 
          onClick={() => inputRef.current?.focus()}
          className="border-t border-[#CBA135]/30 bg-[#0D2723]/80 backdrop-blur-md p-3 sm:p-4 flex gap-2.5 items-center relative z-20 shrink-0 cursor-text"
        >
          <input
            ref={inputRef}
            id="smart-guide-chat-input"
            type="text"
            inputMode="text"
            enterKeyHint="send"
            autoComplete="off"
            autoCorrect="on"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !isChatLoading && chatInput.trim()) {
                e.preventDefault();
                handleSendSmartChatMessage();
              }
            }}
            placeholder="اسأل رفيقك الذكي عن تفاصيل المعجزات، السير العطرة، أو حكم السورة الكريمة..."
            className="flex-1 text-xs sm:text-sm bg-[#091A16] text-[#E6C27A] placeholder-[#8d9894] rounded-xl border border-[#CBA135]/40 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#CBA135] focus:border-[#CBA135] transition-all font-['Tajawal']"
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleSendSmartChatMessage();
            }}
            disabled={isChatLoading || !chatInput.trim()}
            className={cn(
              "px-4 sm:px-5 py-3 rounded-xl font-bold transition-all hover:scale-105 active:scale-95 shadow shrink-0 flex items-center justify-center gap-1.5 border cursor-pointer",
              (isChatLoading || !chatInput.trim())
                ? "bg-[#091A16] text-[#8d9894] border-[#0D2723] cursor-not-allowed shadow-none opacity-50"
                : "bg-gradient-to-r from-[#CBA135] to-[#E6C27A] text-[#091A16] border-[#CBA135] font-black shadow-[0_0_15px_rgba(203,161,53,0.3)]"
            )}
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">أرسل سؤالك</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};
