"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

type ContactFieldIcon = "user" | "mail" | "phone" | "message" | "send" | "check";

function ContactIcon({ name, className = "size-5" }: { name: ContactFieldIcon; className?: string }) {
  const paths: Record<ContactFieldIcon, React.ReactNode> = {
    user: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.2-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.8 2.1Z" />,
    message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 4a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.4Z" /><path d="M8 11h8m-8 4h5" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
    check: <path d="m5 12 4 4L19 6" />,
  };

  return (
    <svg aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
      {paths[name]}
    </svg>
  );
}

function ContactInput({
  id,
  label,
  icon,
  type = "text",
  placeholder,
}: {
  id: string;
  label: string;
  icon: ContactFieldIcon;
  type?: string;
  placeholder: string;
}) {
  return (
    <label className="relative block" htmlFor={id}>
      <span className="sr-only">{label}</span>
      <ContactIcon className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-purple-700" name={icon} />
      <input
        autoComplete={id === "name" ? "name" : id === "email" ? "email" : "tel"}
        className="w-full rounded-xl border border-gray-200 bg-white py-3 pe-11 ps-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-purple-500/20 dark:bg-[#0c0a14] dark:text-violet-50"
        id={id}
        name={id}
        placeholder={placeholder}
        required
        type={type}
      />
    </label>
  );
}

export default function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!submitted) return;
    const timer = window.setTimeout(() => setSubmitted(false), 5500);
    return () => window.clearTimeout(timer);
  }, [submitted]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    formRef.current?.reset();
    setSubmitted(true);
  }

  return (
    <section aria-labelledby="contact-form-heading" className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7 dark:border-purple-500/20 dark:bg-[#151124]">
      <h2 className="text-xl font-black text-gray-900 dark:text-violet-50" id="contact-form-heading">فرم تماس با ما</h2>
      <p className="mt-2 text-sm text-gray-500 dark:text-violet-200/70">پیام خود را برای ما بنویسید، در اسرع وقت پاسخ می‌دهیم.</p>
      {submitted && (
        <div aria-live="polite" className="contact-success mt-5 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800 shadow-sm dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200" role="status">
          <span className="contact-success-icon grid size-9 shrink-0 place-items-center rounded-full bg-emerald-600 text-white shadow-sm">
            <ContactIcon className="size-5" name="check" />
          </span>
          <span>
            <span className="block text-sm font-black">پیام شما ارسال شد</span>
            <span className="mt-0.5 block text-[11px] leading-5 opacity-80">از اینکه با ShopSphere در ارتباط هستید سپاسگزاریم.</span>
          </span>
        </div>
      )}
      <form className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2" onSubmit={handleSubmit} ref={formRef}>
        <ContactInput id="name" label="نام شما" placeholder="نام شما *" icon="user" />
        <ContactInput id="email" label="ایمیل شما" placeholder="ایمیل شما *" icon="mail" type="email" />
        <label className="relative block sm:col-span-2" htmlFor="subject">
          <span className="sr-only">موضوع پیام</span>
          <ContactIcon className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-purple-700" name="phone" />
          <select
            className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-3 pe-11 ps-10 text-sm text-gray-500 outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-purple-500/20 dark:bg-[#0c0a14] dark:text-violet-100"
            defaultValue=""
            id="subject"
            name="subject"
            required
          >
            <option disabled value="">موضوع پیام *</option>
            <option value="order">پیگیری سفارش</option>
            <option value="return">مرجوعی کالا</option>
            <option value="support">پشتیبانی محصول</option>
            <option value="other">سایر موارد</option>
          </select>
        </label>
        <label className="relative block sm:col-span-2" htmlFor="message">
          <span className="sr-only">متن پیام شما</span>
          <ContactIcon className="pointer-events-none absolute right-3 top-3 size-5 text-purple-700" name="message" />
          <textarea
            className="min-h-28 w-full resize-y rounded-xl border border-gray-200 bg-white py-3 pe-11 ps-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-purple-500/20 dark:bg-[#0c0a14] dark:text-violet-50"
            id="message"
            name="message"
            placeholder="پیام خود را اینجا بنویسید... *"
            required
            rows={4}
          />
        </label>
        <button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-300 focus:ring-offset-2 sm:col-span-2" type="submit">
          ارسال پیام <ContactIcon className="size-5" name="send" />
        </button>
      </form>
      <p className="mt-3 text-[10px] leading-5 text-gray-400 dark:text-violet-200/50">در این نسخهٔ نمایشی، ثبت پیام در همین صفحه شبیه‌سازی می‌شود.</p>
    </section>
  );
}
