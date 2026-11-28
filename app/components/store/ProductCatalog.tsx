"use client";

import Image from "next/image";
import { useMemo, useSyncExternalStore, type ChangeEvent } from "react";
import { useShopContext } from "../../context/ShopContext";
import { useProductAnalysis } from "../ProductAnalysisModal";
import { categories, categoryMatchesProduct } from "../../data/categories";
import { normalizePersianText } from "../../lib/chatEngine";
import { StoreHeaderBar } from "./StoreActions";

type SortOrder = "featured" | "cheap" | "expensive" | "discount";

interface CatalogFilters {
  query: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  sort: SortOrder;
}

const initialFilters: CatalogFilters = {
  query: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  sort: "featured",
};

function normalizeDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[,\s٬]/g, "");
}

function parseFilters(search: string): CatalogFilters {
  const params = new URLSearchParams(search);
  const sort = params.get("sort");
  return {
    query: params.get("q") ?? "",
    category: params.get("category") ?? "",
    minPrice: params.get("minPrice") ?? "",
    maxPrice: params.get("maxPrice") ?? "",
    sort: sort === "cheap" || sort === "expensive" || sort === "discount" ? sort : "featured",
  };
}

function writeFilters(filters: CatalogFilters) {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set("q", filters.query.trim());
  if (filters.category) params.set("category", filters.category);
  if (filters.minPrice) params.set("minPrice", filters.minPrice);
  if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
  if (filters.sort !== "featured") params.set("sort", filters.sort);
  const query = params.toString();
  const url = `${window.location.pathname}${query ? `?${query}` : ""}`;
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event("shopsphere-catalog-change"));
}

function subscribeCatalogLocation(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener("shopsphere-catalog-change", onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("shopsphere-catalog-change", onChange);
  };
}

function CatalogCard({ product }: { product: ReturnType<typeof useShopContext>["products"][number] }) {
  const { addToCart, cartItems } = useShopContext();
  const { openAnalysis } = useProductAnalysis();
  const isOutOfStock = product.stock <= (cartItems[product.id] ?? 0);

  return (
    <article className="group min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-4 dark:border-purple-500/20 dark:bg-[#151124]">
      <button aria-label={`تحلیل هوشمند ${product.name}`} className="block w-full text-right" onClick={() => openAnalysis(product.id)} type="button">
        <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-gray-50 dark:bg-[#0c0a14]">
          <Image
            alt={product.imageAlt}
            className="object-contain p-3 transition duration-300 group-hover:scale-105"
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 240px"
            src={product.image}
            unoptimized
          />
          {product.discount > 0 && (
            <span className="absolute right-2 top-2 rounded-full bg-rose-500 px-2.5 py-1 text-[10px] font-bold text-white">
              ٪{product.discount.toLocaleString("fa-IR")} تخفیف
            </span>
          )}
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full border border-white/80 bg-white/90 px-2 py-1 text-[9px] font-bold text-purple-700 shadow-sm backdrop-blur dark:border-purple-400/20 dark:bg-[#151124]/90 dark:text-violet-200">
            <svg aria-hidden="true" className="size-3" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></svg>
            تحلیل هوشمند
          </span>
        </div>
        <p className="text-[10px] font-semibold text-purple-600">{product.category}</p>
        <h2 className="mt-1 min-h-10 text-sm font-bold leading-6 text-gray-800 dark:text-violet-50">{product.name}</h2>
        <div className="mt-3">
          {product.oldPrice > product.price && (
            <p className="text-[10px] leading-4 text-gray-400 line-through">{product.oldPrice.toLocaleString("fa-IR")} تومان</p>
          )}
          <p className="break-words text-xs font-black leading-5 text-purple-800 dark:text-violet-200">
            {product.price.toLocaleString("fa-IR")} تومان
          </p>
          <p className={`mt-1 text-[10px] ${product.stock > 0 ? "text-emerald-700 dark:text-emerald-300" : "text-rose-600"}`}>
            {product.stock > 0 ? `${product.stock.toLocaleString("fa-IR")} عدد موجود` : "ناموجود"}
          </p>
        </div>
      </button>
      <div className="mt-3 flex min-w-0 flex-col gap-2">
        <button
          className="w-full rounded-xl bg-purple-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isOutOfStock}
          onClick={(event) => {
            event.stopPropagation();
            addToCart(product);
          }}
          type="button"
        >
          افزودن به سبد خرید
        </button>
      </div>
    </article>
  );
}

export default function ProductCatalog() {
  const { products } = useShopContext();
  const search = useSyncExternalStore(
    subscribeCatalogLocation,
    () => window.location.search,
    () => "",
  );
  const filters = parseFilters(search);

  const categoriesForFilter = useMemo(() => {
    const knownCategories = categories.map(({ id, name }) => ({ value: id, label: name }));
    const knownLabels = new Set(knownCategories.map(({ label }) => normalizePersianText(label)));
    const customCategories = [...new Set(products.map((product) => product.category))]
      .filter((name) => !knownLabels.has(normalizePersianText(name)))
      .map((name) => ({ value: name, label: name }));
    return [...knownCategories, ...customCategories];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = normalizePersianText(filters.query);
    const minPrice = filters.minPrice ? Number(normalizeDigits(filters.minPrice)) : null;
    const maxPrice = filters.maxPrice ? Number(normalizeDigits(filters.maxPrice)) : null;
    return products
      .filter((product) => {
        const searchableText = normalizePersianText(`${product.name} ${product.category} ${product.imageAlt} ${product.description}`);
        return (!query || searchableText.includes(query))
          && (!filters.category || categoryMatchesProduct(filters.category, product))
          && (minPrice === null || product.price >= minPrice)
          && (maxPrice === null || product.price <= maxPrice);
      })
      .sort((a, b) => {
        if (filters.sort === "cheap") return a.price - b.price;
        if (filters.sort === "expensive") return b.price - a.price;
        if (filters.sort === "discount") return b.discount - a.discount || a.price - b.price;
        return 0;
      });
  }, [filters, products]);

  function updateFilters(nextFilters: CatalogFilters) {
    writeFilters(nextFilters);
  }

  function updateTextFilter(key: "query" | "minPrice" | "maxPrice") {
    return (event: ChangeEvent<HTMLInputElement>) => {
      updateFilters({ ...filters, [key]: event.target.value });
    };
  }

  function clearFilters() {
    updateFilters(initialFilters);
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0c0a14]" dir="rtl">
      <StoreHeaderBar title="همه محصولات" />
      <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
        <header className="mb-6">
          <p className="text-xs font-bold text-purple-700">کاتالوگ فروشگاه</p>
          <h1 className="mt-2 text-2xl font-black text-gray-950 sm:text-3xl dark:text-violet-50">محصول موردنظرت را پیدا کن</h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-violet-200/70">جستجو و فیلترها با نشانی صفحه همگام می‌شوند و برای اشتراک‌گذاری باقی می‌مانند.</p>
        </header>

        <section aria-label="فیلتر محصولات" className="mb-6 grid gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5 dark:border-purple-500/20 dark:bg-[#151124]">
          <label className="grid gap-1.5 text-xs font-bold text-gray-700 sm:col-span-2 lg:col-span-1 dark:text-violet-100">
            جستجوی محصول
            <input className="min-w-0 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-purple-500/20 dark:bg-[#0c0a14]" onChange={updateTextFilter("query")} placeholder="نام یا دسته‌بندی" value={filters.query} />
          </label>
          <label className="grid gap-1.5 text-xs font-bold text-gray-700 dark:text-violet-100">
            دسته‌بندی
            <select className="min-w-0 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-purple-400 dark:border-purple-500/20 dark:bg-[#0c0a14]" onChange={(event) => updateFilters({ ...filters, category: event.target.value })} value={filters.category}>
              <option value="">همه دسته‌ها</option>
              {categoriesForFilter.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5 text-xs font-bold text-gray-700 dark:text-violet-100">
            حداقل قیمت
            <input className="min-w-0 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-purple-400 dark:border-purple-500/20 dark:bg-[#0c0a14]" inputMode="numeric" min="0" onChange={updateTextFilter("minPrice")} placeholder="تومان" value={filters.minPrice} />
          </label>
          <label className="grid gap-1.5 text-xs font-bold text-gray-700 dark:text-violet-100">
            حداکثر قیمت
            <input className="min-w-0 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-purple-400 dark:border-purple-500/20 dark:bg-[#0c0a14]" inputMode="numeric" min="0" onChange={updateTextFilter("maxPrice")} placeholder="تومان" value={filters.maxPrice} />
          </label>
          <label className="grid gap-1.5 text-xs font-bold text-gray-700 dark:text-violet-100">
            مرتب‌سازی
            <select className="min-w-0 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-purple-400 dark:border-purple-500/20 dark:bg-[#0c0a14]" onChange={(event) => updateFilters({ ...filters, sort: event.target.value as SortOrder })} value={filters.sort}>
              <option value="featured">پیشنهادی</option>
              <option value="cheap">ارزان‌ترین</option>
              <option value="expensive">گران‌ترین</option>
              <option value="discount">بیشترین تخفیف</option>
            </select>
          </label>
        </section>

        <div aria-live="polite" className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-gray-600 dark:text-violet-200/70">{filteredProducts.length.toLocaleString("fa-IR")} محصول پیدا شد</p>
          {(filters.query || filters.category || filters.minPrice || filters.maxPrice || filters.sort !== "featured") && (
            <button className="rounded-lg px-3 py-2 text-xs font-bold text-purple-700 transition hover:bg-purple-50 dark:text-violet-200 dark:hover:bg-[#211a37]" onClick={clearFilters} type="button">پاک کردن فیلترها</button>
          )}
        </div>

        {filteredProducts.length ? (
          <div className="grid min-w-0 grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {filteredProducts.map((product) => <CatalogCard key={product.id} product={product} />)}
          </div>
        ) : (
          <section className="rounded-2xl border border-dashed border-purple-200 bg-purple-50/60 px-5 py-12 text-center dark:border-purple-500/20 dark:bg-[#151124]">
            <h2 className="font-bold text-gray-800 dark:text-violet-50">محصولی با این فیلترها پیدا نشد</h2>
            <p className="mt-2 text-sm text-gray-500 dark:text-violet-200/70">عبارت جستجو یا بازه قیمت را تغییر بده و دوباره امتحان کن.</p>
            <button className="mt-4 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-purple-700" onClick={clearFilters} type="button">پاک کردن فیلترها</button>
          </section>
        )}
      </main>
    </div>
  );
}
