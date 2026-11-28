"use client";

import Image from "next/image";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useChatContext } from "../context/ChatContext";
import { useShopContext } from "../context/ShopContext";
import { analyzeProduct, type BuyerPersonaId, type ProductAnalysis } from "../lib/productAnalyzer";
import type { Product } from "../data/products";

interface ProductAnalysisContextValue {
  openAnalysis: (productId: string) => void;
}

const ProductAnalysisContext = createContext<ProductAnalysisContextValue | null>(null);
const analysisCache = new Map<string, ProductAnalysis>();

function getAnalysisKey(product: Product, allProducts: Product[]) {
  const analysisInputs = allProducts.map(({ id, name, category, price, discount, stock }) => [
    id,
    name,
    category,
    price,
    discount,
    stock,
  ]);
  return JSON.stringify([product.id, analysisInputs]);
}

export function useProductAnalysis() {
  const context = useContext(ProductAnalysisContext);
  if (!context) throw new Error("Product analysis controls must be rendered inside ProductAnalysisProvider.");
  return context;
}

export function ProductAnalysisProvider({ children }: { children: ReactNode }) {
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const openAnalysis = useCallback((productId: string) => setSelectedProductId(productId), []);
  const closeAnalysis = useCallback(() => setSelectedProductId(null), []);
  const value = useMemo(() => ({ openAnalysis }), [openAnalysis]);

  return (
    <ProductAnalysisContext.Provider value={value}>
      {children}
      <ProductAnalysisModal
        onClose={closeAnalysis}
        onSelectProduct={openAnalysis}
        productId={selectedProductId}
      />
    </ProductAnalysisContext.Provider>
  );
}

function ModalIcon({ kind, className = "size-5" }: { kind: "close" | "sparkle" | "heart" | "cart" | "check" | "info" | "arrow" | "chat"; className?: string }) {
  const paths: Record<typeof kind, ReactNode> = {
    close: <path d="m18 6-12 12M6 6l12 12" />,
    sparkle: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></>,
    heart: <path d="M20.8 8.8c0 4.2-8.8 10-8.8 10S3.2 13 3.2 8.8A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 8.8 1.5Z" />,
    cart: <><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L21 9H6" /><circle cx="10" cy="21" r="1" /><circle cx="18" cy="21" r="1" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
    arrow: <><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></>,
    chat: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 4a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.4Z" /><path d="M8 12h.01M12 12h.01M16 12h.01" /></>,
  };

  return (
    <svg aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
      {paths[kind]}
    </svg>
  );
}

function ScanState() {
  return (
    <div aria-live="polite" className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
      <div className="relative grid size-20 place-items-center overflow-hidden rounded-[1.75rem] border border-purple-200 bg-purple-50 text-purple-700 shadow-sm dark:border-purple-400/20 dark:bg-[#201a35] dark:text-violet-200">
        <ModalIcon className="size-9" kind="sparkle" />
        <span aria-hidden="true" className="analysis-scan absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-transparent via-purple-300/50 to-transparent dark:via-violet-300/20" />
      </div>
      <p className="mt-6 text-sm font-bold text-gray-800 dark:text-violet-50">در حال تحلیل هوشمند مشخصات و قیمت...</p>
      <p className="mt-2 max-w-xs text-xs leading-6 text-gray-500 dark:text-violet-200/65">قیمت، تخفیف و گزینه‌های هم‌رده را بررسی می‌کنیم.</p>
      <div aria-hidden="true" className="mt-7 h-1.5 w-48 overflow-hidden rounded-full bg-purple-100 dark:bg-[#2a2145]">
        <span className="analysis-progress block h-full w-1/2 rounded-full bg-gradient-to-l from-purple-500 to-violet-300" />
      </div>
    </div>
  );
}

function ProductVisual({ product, onClose }: { product: Product; onClose: () => void }) {
  const { toggleWishlist, isInWishlist, addToCart } = useShopContext();
  const isFavorite = isInWishlist(product.id);

  return (
    <aside className="flex min-w-0 flex-col gap-4 bg-gradient-to-br from-purple-50 via-white to-indigo-50 p-5 dark:from-[#19142b] dark:via-[#151124] dark:to-[#201a35] sm:p-7 lg:p-8">
      <div className="relative flex min-h-64 flex-1 items-center justify-center overflow-hidden rounded-3xl border border-white/80 bg-white/70 p-6 shadow-sm dark:border-purple-500/15 dark:bg-[#0c0a14]/55 sm:min-h-80">
        <span aria-hidden="true" className="absolute size-48 rounded-full bg-purple-200/40 blur-3xl dark:bg-purple-500/10" />
        <Image
          alt={product.imageAlt}
          className="z-10 object-contain p-3 drop-shadow-xl"
          fill
          priority
          sizes="(max-width: 1024px) 90vw, 40vw"
          src={product.image}
          unoptimized
        />
        <span className="absolute right-4 top-4 z-20 rounded-full border border-purple-200/70 bg-white/85 px-3 py-1.5 text-[10px] font-bold text-purple-800 shadow-sm backdrop-blur-md dark:border-purple-400/20 dark:bg-[#151124]/90 dark:text-violet-200">
          {product.category}
        </span>
        {product.discount > 0 && (
          <span className="absolute left-4 top-4 z-20 rounded-full bg-rose-500 px-3 py-1.5 text-xs font-black text-white shadow-sm">
            {product.discount.toLocaleString("fa-IR")}٪ تخفیف
          </span>
        )}
      </div>

      <div className="rounded-2xl border border-white/80 bg-white/75 p-4 shadow-sm backdrop-blur dark:border-purple-500/15 dark:bg-[#151124]/80">
        <p className="text-xs font-semibold text-purple-700 dark:text-violet-300">{product.category}</p>
        <h3 className="mt-1 text-lg font-black leading-8 text-gray-950 dark:text-violet-50">{product.name}</h3>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            {product.oldPrice > product.price && (
              <p className="text-xs text-gray-400 line-through">{product.oldPrice.toLocaleString("fa-IR")} تومان</p>
            )}
            <p className="mt-1 text-lg font-black text-purple-800 dark:text-violet-200">
              {product.price.toLocaleString("fa-IR")} <span className="text-xs">تومان</span>
            </p>
          </div>
          <span className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${product.stock > 0 ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"}`}>
            {product.stock > 0 ? `${product.stock.toLocaleString("fa-IR")} عدد موجود` : "ناموجود"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-[auto_1fr] gap-2">
        <button
          aria-label={isFavorite ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
          aria-pressed={isFavorite}
          className={`grid size-12 place-items-center rounded-xl border transition active:scale-95 ${isFavorite ? "border-rose-200 bg-rose-50 text-rose-500 dark:border-rose-400/20 dark:bg-rose-500/10" : "border-purple-100 bg-white text-gray-500 hover:text-rose-500 dark:border-purple-500/20 dark:bg-[#151124] dark:text-violet-200"}`}
          onClick={(event) => {
            event.stopPropagation();
            toggleWishlist(product.id);
          }}
          type="button"
        >
          <ModalIcon className="size-5" kind="heart" />
        </button>
        <button
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={product.stock <= 0}
          onClick={(event) => {
            event.stopPropagation();
            onClose();
            addToCart(product);
          }}
          type="button"
        >
          <ModalIcon kind="cart" />
          افزودن به سبد خرید
        </button>
      </div>
    </aside>
  );
}

function ValueScore({ analysis }: { analysis: ProductAnalysis }) {
  return (
    <section aria-label="امتیاز ارزش خرید" className="rounded-2xl border border-purple-100 bg-gradient-to-l from-purple-50 to-white p-4 dark:border-purple-500/20 dark:from-[#211939] dark:to-[#151124]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold text-gray-500 dark:text-violet-200/65">امتیاز ارزش خرید</p>
          <p className="mt-1 text-2xl font-black text-gray-950 dark:text-violet-50">
            {analysis.valueScore.toLocaleString("fa-IR")}<span className="ms-1 text-xs font-bold text-gray-400">از ۱۰</span>
          </p>
        </div>
        <span className="rounded-full border border-purple-200 bg-white px-3 py-2 text-[10px] font-bold text-purple-800 shadow-sm dark:border-purple-400/20 dark:bg-[#201a35] dark:text-violet-200">
          {analysis.verdictBadge}
        </span>
      </div>
      <div aria-label={`امتیاز ${analysis.valueScore} از ۱۰`} className="mt-4 h-2 overflow-hidden rounded-full bg-purple-100 dark:bg-[#0c0a14]" role="meter" aria-valuemin={0} aria-valuemax={10} aria-valuenow={analysis.valueScore}>
        <span className="analysis-score block h-full rounded-full bg-gradient-to-l from-purple-700 via-violet-500 to-fuchsia-300" style={{ width: `${analysis.valueScore * 10}%` }} />
      </div>
    </section>
  );
}

function PersonaSwitcher({
  analysis,
  selectedPersona,
  onSelect,
}: {
  analysis: ProductAnalysis;
  selectedPersona: BuyerPersonaId;
  onSelect: (persona: BuyerPersonaId) => void;
}) {
  const selected = analysis.personas.find((persona) => persona.id === selectedPersona) ?? analysis.personas[0];

  return (
    <section>
      <h3 className="text-xs font-black text-gray-800 dark:text-violet-100">برای چه کسی مناسب‌تر است؟</h3>
      <div aria-label="انتخاب نوع خریدار" className="mt-3 flex flex-wrap gap-2" role="tablist">
        {analysis.personas.map((persona) => (
          <button
            aria-selected={selected.id === persona.id}
            className={`rounded-full border px-3 py-2 text-[10px] font-bold transition ${selected.id === persona.id ? "border-purple-600 bg-purple-600 text-white shadow-sm" : "border-gray-200 bg-white/80 text-gray-600 hover:border-purple-300 dark:border-purple-500/20 dark:bg-[#151124] dark:text-violet-200"}`}
            key={persona.id}
            onClick={() => onSelect(persona.id)}
            role="tab"
            type="button"
          >
            {persona.label}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="analysis-persona mt-3 flex items-start gap-3 rounded-xl bg-purple-50/80 p-3 dark:bg-[#201a35]">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-purple-700 shadow-sm dark:bg-[#151124] dark:text-violet-200">
          <span className="text-xs font-black">{selected.matchPercent.toLocaleString("fa-IR")}٪</span>
        </span>
        <p className="text-xs leading-6 text-gray-700 dark:text-violet-100/85">{selected.verdict}</p>
      </div>
    </section>
  );
}

function ProsAndCons({ analysis }: { analysis: ProductAnalysis }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <section className="rounded-2xl border border-emerald-100 bg-emerald-50/45 p-4 dark:border-emerald-400/15 dark:bg-emerald-500/[0.05]">
        <h3 className="flex items-center gap-2 text-xs font-black text-emerald-800 dark:text-emerald-300">
          <ModalIcon className="size-4" kind="check" /> نقاط قوت
        </h3>
        <ul className="mt-3 space-y-2.5">
          {analysis.pros.map((pro) => (
            <li className="flex items-start gap-2 text-[10px] leading-5 text-gray-700 dark:text-violet-100/80" key={pro}>
              <ModalIcon className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-300" kind="check" />
              {pro}
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl border border-amber-100 bg-amber-50/45 p-4 dark:border-amber-300/15 dark:bg-amber-400/[0.04]">
        <h3 className="flex items-center gap-2 text-xs font-black text-amber-800 dark:text-amber-200">
          <ModalIcon className="size-4" kind="info" /> پیش از خرید در نظر بگیرید
        </h3>
        <ul className="mt-3 space-y-2.5">
          {analysis.cons.map((con) => (
            <li className="flex items-start gap-2 text-[10px] leading-5 text-gray-700 dark:text-violet-100/80" key={con}>
              <ModalIcon className="mt-0.5 size-3.5 shrink-0 text-amber-600 dark:text-amber-300" kind="info" />
              {con}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ProductAnalysisModal({
  productId,
  onClose,
  onSelectProduct,
}: {
  productId: string | null;
  onClose: () => void;
  onSelectProduct: (productId: string) => void;
}) {
  const { products } = useShopContext();
  const { openChatWithMessage } = useChatContext();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [analysisResult, setAnalysisResult] = useState<{ key: string; value: ProductAnalysis } | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<BuyerPersonaId>("everyday");
  const product = products.find((item) => item.id === productId) ?? null;
  const analysisKey = product ? getAnalysisKey(product, products) : null;
  const cachedAnalysis = analysisKey ? analysisCache.get(analysisKey) : undefined;
  const analysis = cachedAnalysis ?? (analysisResult?.key === analysisKey ? analysisResult.value : null);

  useEffect(() => {
    if (!product || !analysisKey || analysisCache.has(analysisKey)) return;
    const timer = window.setTimeout(() => {
      const result = analyzeProduct(product, products);
      if (analysisCache.size >= 100) {
        const oldestKey = analysisCache.keys().next().value;
        if (oldestKey) analysisCache.delete(oldestKey);
      }
      analysisCache.set(analysisKey, result);
      setAnalysisResult({ key: analysisKey, value: result });
    }, 450);
    return () => window.clearTimeout(timer);
  }, [analysisKey, product, products]);

  useEffect(() => {
    if (!product) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [onClose, product]);

  if (!product) return null;

  function askAssistant() {
    if (!product) return;
    onClose();
    openChatWithMessage(`دربارهٔ ${product.name} راهنمایی بیشتری می‌خواهم؛ نقاط قوت، محدودیت‌ها و ارزش خریدش را توضیح بده.`);
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-2 sm:p-5" dir="rtl">
      <button aria-label="بستن تحلیل محصول" className="absolute inset-0 cursor-default bg-[#0c0a14]/65 backdrop-blur-md" onClick={onClose} type="button" />
      <section
        aria-labelledby="product-analysis-title"
        aria-modal="true"
        className="analysis-modal relative z-10 grid max-h-[calc(100dvh-1rem)] w-full max-w-6xl grid-cols-1 overflow-y-auto rounded-3xl border border-white/70 bg-white/95 shadow-[0_30px_100px_rgba(27,16,52,0.42)] backdrop-blur-2xl dark:border-purple-400/15 dark:bg-[#151124]/95 sm:max-h-[calc(100dvh-2.5rem)] lg:grid-cols-[minmax(0,1.08fr)_minmax(340px,0.92fr)]"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="flex min-w-0 flex-col p-5 sm:p-7 lg:p-8">
          <header className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1.5 text-[10px] font-bold text-purple-700 dark:bg-purple-500/10 dark:text-violet-300">
                <ModalIcon className="size-3.5" kind="sparkle" />
                دستیار تحلیل ShopSphere
              </p>
              <h2 className="mt-3 text-xl font-black text-gray-950 dark:text-violet-50 sm:text-2xl" id="product-analysis-title">تحلیل هوشمند محصول</h2>
            </div>
            <button aria-label="بستن پنجره تحلیل" className="grid size-10 shrink-0 place-items-center rounded-full border border-gray-100 bg-white text-gray-500 transition hover:bg-purple-50 hover:text-purple-700 dark:border-purple-500/20 dark:bg-[#201a35] dark:text-violet-200" onClick={onClose} ref={closeButtonRef} type="button">
              <ModalIcon kind="close" />
            </button>
          </header>

          {analysis ? (
            <div className="analysis-content mt-5 space-y-5">
              <p className="text-xs leading-6 text-gray-600 dark:text-violet-200/75">{analysis.summary}</p>
              <ValueScore analysis={analysis} />
              <PersonaSwitcher analysis={analysis} onSelect={setSelectedPersona} selectedPersona={selectedPersona} />
              <ProsAndCons analysis={analysis} />
              {analysis.smartAlternative && (
                <button
                  className="group flex w-full items-center gap-3 rounded-2xl border border-purple-100 bg-white/75 p-3 text-right shadow-sm transition hover:-translate-y-0.5 hover:border-purple-300 hover:shadow-md dark:border-purple-500/20 dark:bg-[#1a1630] dark:hover:border-purple-400/40"
                  onClick={() => {
                    setSelectedPersona("everyday");
                    onSelectProduct(analysis.smartAlternative!.product.id);
                  }}
                  type="button"
                >
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-purple-50 dark:bg-[#201a35]">
                    <Image alt={analysis.smartAlternative.product.imageAlt} className="object-contain p-1" fill sizes="56px" src={analysis.smartAlternative.product.image} unoptimized />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1 text-[10px] font-bold text-purple-700 dark:text-violet-300">
                      گزینهٔ مقایسه‌ای
                      <ModalIcon className="size-3 transition group-hover:-translate-x-0.5" kind="arrow" />
                    </span>
                    <span className="mt-1 block truncate text-xs font-black text-gray-900 dark:text-violet-50">{analysis.smartAlternative.product.name}</span>
                    <span className="mt-1 line-clamp-2 block text-[9px] leading-4 text-gray-500 dark:text-violet-200/65">{analysis.smartAlternative.comparison}</span>
                  </span>
                </button>
              )}
              <button
                className="inline-flex items-center gap-2 rounded-xl px-2 py-2 text-xs font-bold text-purple-700 transition hover:bg-purple-50 dark:text-violet-300 dark:hover:bg-[#211a37]"
                onClick={askAssistant}
                type="button"
              >
                <ModalIcon kind="chat" />
                پرسش بیشتر از دستیار هوشمند
              </button>
            </div>
          ) : (
            <ScanState />
          )}
        </div>
        <ProductVisual onClose={onClose} product={product} />
      </section>
    </div>
  );
}
