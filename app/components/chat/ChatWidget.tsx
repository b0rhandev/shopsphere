"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { useChatContext } from "../../context/ChatContext";
import { useShopContext } from "../../context/ShopContext";
import { generateBotReply } from "../../lib/chatEngine";
import ChatBotMark from "./ChatBotMark";
import ChatMessageList, { type ChatMessage } from "./ChatMessageList";

const welcomeMessage: ChatMessage = {
  id: 0,
  role: "assistant",
  reply: {
    text: "سلام، من دستیار هوشمند ShopSphere هستم. برای پیدا کردن محصول یا پیگیری سفارش، از گزینه‌های زیر شروع کنید.",
    quickReplies: ["محصولات زیر ۵ میلیون", "پیگیری سفارش من", "بیشترین تخفیف‌ها", "شرایط ارسال رایگان"],
  },
};

function CloseIcon() {
  return <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" viewBox="0 0 24 24"><path d="m18 6-12 12M6 6l12 12" /></svg>;
}

export default function ChatWidget() {
  const pathname = usePathname();
  const { isOpen, toggleChat, closeChat, pendingMessage, clearPendingMessage } = useChatContext();
  const { products, orders, cartCount } = useShopContext();
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [isTyping, setIsTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);
  const normalizedPathname = pathname?.replace(/\.html\/?$/, "");
  const hidden = normalizedPathname === "/admin" || normalizedPathname?.startsWith("/admin/") === true;

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const sendMessage = useCallback((value: string) => {
    const text = value.trim();
    if (!text || isTyping) return;
    const userMessage: ChatMessage = { id: nextId.current++, role: "user", reply: { text } };
    setMessages((current) => [...current, userMessage]);
    setDraft("");
    setIsTyping(true);
    window.setTimeout(() => {
      const reply = generateBotReply(text, { products, orders, cartCount });
      setMessages((current) => [...current, { id: nextId.current++, role: "assistant", reply }]);
      setIsTyping(false);
    }, 400);
  }, [cartCount, isTyping, orders, products]);

  useEffect(() => {
    if (!isOpen || !pendingMessage || isTyping) return;
    clearPendingMessage(pendingMessage.id);
    sendMessage(pendingMessage.text);
  }, [clearPendingMessage, isOpen, isTyping, pendingMessage, sendMessage]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(draft);
  }

  if (hidden) return null;

  return (
    <div className="fixed bottom-5 left-5 z-[70]" dir="rtl">
      <section
        aria-label="دستیار هوشمند خرید ShopSphere"
        aria-modal="false"
        className={`absolute bottom-[4.5rem] left-0 flex h-[min(660px,calc(100dvh-120px))] w-[min(400px,calc(100vw-2.5rem))] origin-bottom-left flex-col overflow-hidden rounded-[1.75rem] border border-white/70 bg-white/95 shadow-[0_24px_80px_rgba(54,34,91,0.26)] backdrop-blur-2xl transition duration-300 dark:border-purple-400/20 dark:bg-[#151124]/95 ${
          isOpen ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-4 scale-95 opacity-0"
        }`}
        inert={!isOpen}
        role="dialog"
      >
        <header className="relative flex items-center justify-between overflow-hidden bg-gradient-to-l from-[#32166f] via-purple-700 to-violet-600 px-4 py-4 text-white">
          <span aria-hidden="true" className="absolute -left-8 -top-12 size-32 rounded-full bg-white/10 blur-2xl" />
          <div className="flex items-center gap-3">
            <span className="relative grid size-11 place-items-center rounded-2xl border border-white/20 bg-white/15 shadow-inner">
              <ChatBotMark className="size-7" />
              <span className="absolute -bottom-1 -left-1 size-3 rounded-full border-2 border-purple-700 bg-emerald-300" />
            </span>
            <div className="relative">
              <h2 className="text-sm font-black">دستیار خرید ShopSphere</h2>
              <p className="mt-1 text-[10px] text-purple-100">راهنمای هوشمند خرید شما</p>
            </div>
          </div>
          <button aria-label="بستن دستیار" className="relative grid size-9 place-items-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white" onClick={closeChat} type="button"><CloseIcon /></button>
        </header>
        <ChatMessageList isTyping={isTyping} messages={messages} onQuickReply={(reply) => void sendMessage(reply)} />
        <form className="flex items-center gap-2 border-t border-gray-100 bg-white/90 p-3 dark:border-purple-500/20 dark:bg-[#151124]/95" onSubmit={handleSubmit}>
          <input
            aria-label="پیام خود را بنویسید"
            className="h-11 min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 text-xs text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-purple-300 focus:bg-white focus:ring-2 focus:ring-purple-100 dark:border-purple-500/20 dark:bg-[#0c0a14] dark:text-violet-50 dark:focus:bg-[#151124]"
            onChange={(event) => setDraft(event.target.value)}
            placeholder="نام محصول یا سوالت را بنویس..."
            ref={inputRef}
            value={draft}
          />
          <button aria-label="ارسال پیام" className="grid size-11 shrink-0 place-items-center rounded-xl bg-purple-600 text-white shadow-sm transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50" disabled={!draft.trim() || isTyping} type="submit">
            <svg aria-hidden="true" className="size-5 -rotate-90" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>
          </button>
        </form>
      </section>
      <button
        aria-expanded={isOpen}
        aria-label={isOpen ? "بستن دستیار خرید" : "گفتگو با دستیار خرید"}
        className="chat-launcher relative grid size-16 place-items-center rounded-[1.4rem] border border-white/20 bg-gradient-to-br from-purple-600 via-violet-700 to-[#32166f] text-white shadow-[0_12px_34px_rgba(109,40,217,0.4)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(109,40,217,0.5)] focus:outline-none focus:ring-4 focus:ring-purple-200"
        onClick={toggleChat}
        type="button"
      >
        {isOpen ? <CloseIcon /> : <ChatBotMark className="chat-robot-mark size-8" />}
        {!isOpen && (
          <>
            <span aria-hidden="true" className="chat-launcher-orbit absolute inset-1 rounded-[1.1rem] border border-white/25" />
            <span aria-label="دستیار آنلاین" className="absolute -right-1 -top-1 size-3.5 rounded-full border-[3px] border-white bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.8)]" />
          </>
        )}
      </button>
    </div>
  );
}
