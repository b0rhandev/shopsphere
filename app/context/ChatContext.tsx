"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

interface ChatContextValue {
  isOpen: boolean;
  pendingMessage: { id: number; text: string } | null;
  openChat: () => void;
  openChatWithMessage: (message: string) => void;
  clearPendingMessage: (id: number) => void;
  closeChat: () => void;
  toggleChat: () => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [pendingMessage, setPendingMessage] = useState<ChatContextValue["pendingMessage"]>(null);
  const nextMessageId = useRef(0);
  const openChat = useCallback(() => setIsOpen(true), []);
  const openChatWithMessage = useCallback((message: string) => {
    const text = message.trim();
    if (!text) return;
    nextMessageId.current += 1;
    setPendingMessage({ id: nextMessageId.current, text });
    setIsOpen(true);
  }, []);
  const clearPendingMessage = useCallback((id: number) => {
    setPendingMessage((current) => current?.id === id ? null : current);
  }, []);
  const closeChat = useCallback(() => setIsOpen(false), []);
  const toggleChat = useCallback(() => setIsOpen((open) => !open), []);
  const value = useMemo(
    () => ({ isOpen, pendingMessage, openChat, openChatWithMessage, clearPendingMessage, closeChat, toggleChat }),
    [isOpen, pendingMessage, openChat, openChatWithMessage, clearPendingMessage, closeChat, toggleChat],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChatContext() {
  const context = useContext(ChatContext);
  if (!context) throw new Error("ChatContext consumers must be rendered inside ChatProvider.");
  return context;
}
