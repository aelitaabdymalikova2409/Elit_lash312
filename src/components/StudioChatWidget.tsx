import { useState, useRef, useEffect, FormEvent } from 'react';
import { MessageCircle, Send, X, ArrowUpRight, Sparkles } from 'lucide-react';
import { StudioConfig, buildWhatsAppLink } from '../data/studioData';
import { Language, UiStrings } from '../data/translations';
import { generateStudioReply } from '../utils/studioAssistant';

interface StudioChatWidgetProps {
  language: Language;
  strings: UiStrings['chat'];
  config: StudioConfig;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  suggestions?: string[];
}

export function StudioChatWidget({ language, strings, config }: StudioChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const sendMessage = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    const reply = generateStudioReply(trimmed, language, config);

    timerRef.current = window.setTimeout(() => {
      const botMsg: ChatMessage = {
        id: `m_${Date.now()}`,
        role: 'model',
        text: reply.text,
        suggestions: reply.suggestions,
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 220);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  const whatsappHref = buildWhatsAppLink(config.contacts.whatsappUrl, language);
  const lastBotMessage = [...messages].reverse().find((m) => m.role === 'model');
  const activeSuggestions =
    messages.length === 0 ? strings.quickPrompts : lastBotMessage?.suggestions ?? [];

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2.5 px-5 py-3 text-xs sm:text-sm font-semibold text-[#FFFDF9] bg-[#2A211C] hover:bg-[#96703B] border border-[#B68D52]/40 rounded-full shadow-lg transition-colors duration-200 whitespace-nowrap min-h-[46px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B68D52]"
        >
          <MessageCircle className="w-4 h-4 text-[#E8D5B7]" />
          {strings.launcherLabel}
        </button>
      )}

      {isOpen && (
        <div
          className="w-[calc(100vw-2rem)] sm:w-[390px] h-[min(560px,calc(100vh-5rem))] bg-[#FAF6F1] border border-[#B68D52]/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          role="dialog"
          aria-label={strings.title}
        >
          {/* Chat Header */}
          <div className="px-5 py-4 bg-[#2A211C] text-[#FFFDF9] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#B68D52]/25 border border-[#B68D52]/50 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-[#E8D5B7]" />
              </div>
              <div className="min-w-0">
                <div className="font-display text-lg font-semibold leading-tight truncate">
                  {strings.title}
                </div>
                <div className="text-[11px] text-[#E8D5B7]/90 truncate">{strings.subtitle}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label={strings.closeAria}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#FAF6F1]/80 hover:text-[#FFFDF9] hover:bg-white/10 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Scroll Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF6F1]">
            <div className="bg-[#FFFDF9] border border-[#B68D52]/20 rounded-2xl rounded-tl-sm p-3.5 text-xs sm:text-sm text-[#2A211C] leading-relaxed max-w-[90%]">
              {strings.welcome}
            </div>

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap rounded-2xl ${
                    msg.role === 'user'
                      ? 'bg-[#2A211C] text-[#FFFDF9] rounded-tr-sm'
                      : 'bg-[#FFFDF9] border border-[#B68D52]/20 text-[#2A211C] rounded-tl-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-[#FFFDF9] border border-[#B68D52]/20 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-xs text-[#6E5F55]">
                  {strings.thinking}
                </div>
              </div>
            )}

            {!isTyping && activeSuggestions.length > 0 && (
              <div className="pt-1 flex flex-wrap gap-2">
                {activeSuggestions.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="text-left px-3 py-2 text-xs font-medium text-[#2A211C] bg-[#EFE6DD] hover:bg-[#E5D5C3] rounded-xl transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Direct WhatsApp Bridge + Input Form */}
          <div className="bg-[#FFFDF9] border-t border-[#B68D52]/20 p-3 space-y-2.5">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 w-full py-2 text-xs font-semibold text-[#96703B] hover:text-[#2A211C] bg-[#F5EFE8] hover:bg-[#EFE6DD] rounded-xl transition-colors"
            >
              {strings.whatsappCta}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={strings.placeholder}
                disabled={isTyping}
                className="flex-1 min-w-0 px-3.5 py-2.5 text-xs sm:text-sm bg-[#FAF6F1] border border-[#B68D52]/25 rounded-xl text-[#2A211C] placeholder:text-[#6E5F55]/75 focus:outline-none focus:border-[#B68D52]"
              />
              <button
                type="submit"
                disabled={isTyping || !inputValue.trim()}
                aria-label={strings.sendAria}
                className="w-10 h-10 rounded-xl bg-[#2A211C] hover:bg-[#96703B] disabled:opacity-45 text-[#FFFDF9] flex items-center justify-center transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
