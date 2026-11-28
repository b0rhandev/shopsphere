"use client";

export default function ChatBotMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 32 32"
    >
      <path d="M16 4v3" />
      <circle cx="16" cy="3" r="1" fill="currentColor" stroke="none" />
      <rect x="5.5" y="8" width="21" height="17" rx="6" />
      <path d="M5.5 15H3.7a1.7 1.7 0 0 0 0 3.4h1.8m21-3.4h1.8a1.7 1.7 0 0 1 0 3.4h-1.8" />
      <circle cx="12" cy="16" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="20" cy="16" r="1.4" fill="currentColor" stroke="none" />
      <path d="M12.5 20h7" />
      <path d="M12 25v2m8-2v2m-5.5 0h3" />
    </svg>
  );
}
