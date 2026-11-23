"use client";

import { useState, type FormEvent } from "react";

const demoEmail = "admin@shopsphere.ir";
const demoPassword = "shopsphere-demo";

export default function DemoLoginGate({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState(demoEmail);
  const [password, setPassword] = useState(demoPassword);
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (email.trim().toLowerCase() !== demoEmail || password !== demoPassword) {
      setError("ایمیل یا رمز عبور دمو صحیح نیست.");
      return;
    }
    setError("");
    onLogin();
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f5fb] px-4 py-10 dark:bg-[#0c0a14]" dir="rtl">
      <form className="w-full max-w-md rounded-3xl border border-white bg-white p-6 shadow-xl sm:p-8 dark:border-purple-500/20 dark:bg-[#151124]" onSubmit={submit}>
        <div className="grid size-14 place-items-center rounded-2xl bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-violet-200">
          <svg aria-hidden="true" className="size-7" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24">
            <path d="M4 20V8l8-5 8 5v12M9 20v-6h6v6M2 20h20" />
          </svg>
        </div>
        <p className="mt-5 text-xs font-bold text-purple-700">ورود نمایشی</p>
        <h1 className="mt-2 text-2xl font-black text-gray-950 dark:text-violet-50">پنل مدیریت ShopSphere</h1>
        <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-violet-200/70">برای مشاهده سفارش‌ها و مدیریت کاتالوگ وارد پنل دمو شوید.</p>
        <label className="mt-6 grid gap-2 text-xs font-bold text-gray-700 dark:text-violet-100" htmlFor="demo-admin-email">ایمیل
          <input autoComplete="username" className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm font-normal outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-purple-500/20 dark:bg-[#0c0a14]" id="demo-admin-email" onChange={(event) => setEmail(event.target.value)} type="email" value={email} />
        </label>
        <label className="mt-4 grid gap-2 text-xs font-bold text-gray-700 dark:text-violet-100" htmlFor="demo-admin-password">رمز عبور
          <input autoComplete="current-password" className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm font-normal outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-purple-500/20 dark:bg-[#0c0a14]" id="demo-admin-password" onChange={(event) => setPassword(event.target.value)} type="password" value={password} />
        </label>
        {error && <p aria-live="polite" className="mt-3 text-xs font-semibold text-rose-600">{error}</p>}
        <button className="mt-6 w-full rounded-xl bg-purple-600 px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-purple-700" type="submit">
          ورود سریع به پنل دمو
        </button>
        <p className="mt-4 text-center text-[11px] leading-5 text-gray-400">این ورود فقط نمایشی است و برای احراز هویت واقعی طراحی نشده است.</p>
      </form>
    </main>
  );
}
