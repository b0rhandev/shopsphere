"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Product } from "../../data/products";
import { useShopContext } from "../../context/ShopContext";
import { useProductAnalysis } from "../ProductAnalysisModal";

interface ProductSearchContextValue {
  query: string;
  setQuery: (query: string) => void;
  filteredProducts: Product[];
}

const ProductSearchContext = createContext<ProductSearchContextValue | null>(null);

function normalizeSearchText(value: string) {
  return value
    .toLocaleLowerCase("fa")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[\u200c\u0640]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function ProductSearchProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { products } = useShopContext();
  const [query, setQuery] = useState("");
  const normalizedQuery = normalizeSearchText(query);
  const filteredProducts = useMemo(() => {
    if (!normalizedQuery) {
      return products;
    }

    return products.filter((product) =>
      normalizeSearchText(`${product.name} ${product.category} ${product.imageAlt}`).includes(normalizedQuery),
    );
  }, [normalizedQuery, products]);

  return (
    <ProductSearchContext.Provider value={{ query, setQuery, filteredProducts }}>
      {children}
    </ProductSearchContext.Provider>
  );
}

export function useStoreSearch() {
  const context = useContext(ProductSearchContext);

  if (!context) {
    throw new Error("Product search components must be rendered inside ProductSearchProvider.");
  }

  return context;
}

export function CategoryFilterLink({
  categoryId,
  children,
  className,
}: {
  categoryId: string;
  children: ReactNode;
  className: string;
}) {
  return (
    <Link className={className} href={{ pathname: "/products", query: { category: categoryId } }}>
      {children}
    </Link>
  );
}

export function AllProductsLink({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const { setQuery } = useStoreSearch();

  return (
    <Link className={className} href="#offers" onClick={() => setQuery("")}>
      {children}
    </Link>
  );
}

function ProductCard({ product, isAboveFold }: { product: Product; isAboveFold: boolean }) {
  const { addToCart, toggleWishlist, isInWishlist, cartItems } = useShopContext();
  const { openAnalysis } = useProductAnalysis();
  const favorite = isInWishlist(product.id);
  const isOutOfStock = product.stock <= (cartItems[product.id] ?? 0);

  return (
    <article className="group rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:p-4 dark:border-purple-500/20 dark:bg-[#151124]">
      <button aria-label={`تحلیل هوشمند ${product.name}`} className="block w-full text-right" onClick={() => openAnalysis(product.id)} type="button">
        <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-gray-50">
        <Image
          alt={product.imageAlt}
          className="object-contain p-3 transition duration-300 group-hover:scale-105"
          fill
          loading={isAboveFold ? "eager" : undefined}
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 220px"
          src={product.image}
          unoptimized
        />
        <span className="absolute right-2 top-2 rounded-full bg-rose-500 px-2.5 py-1 text-[10px] font-bold text-white">٪{product.discount}-</span>
        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full border border-white/80 bg-white/90 px-2 py-1 text-[9px] font-bold text-purple-700 shadow-sm backdrop-blur dark:border-purple-400/20 dark:bg-[#151124]/90 dark:text-violet-200">
          <svg aria-hidden="true" className="size-3" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></svg>
          تحلیل هوشمند
        </span>
        </div>
        <p className="text-[10px] font-semibold text-purple-600">{product.category}</p>
        <h3 className="mt-1 min-h-10 text-sm font-semibold leading-6 text-gray-800">{product.name}</h3>
        <div className="mt-2">
          <p className="break-words text-[10px] leading-4 text-gray-400 line-through">{product.oldPrice.toLocaleString("fa-IR")} تومان</p>
          <p className="mt-0.5 break-words text-xs font-bold leading-5 text-purple-800 dark:text-violet-200 sm:whitespace-nowrap sm:text-sm">{product.price.toLocaleString("fa-IR")} تومان</p>
        </div>
      </button>
      <div className="mt-2 flex min-w-0 flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-end gap-2">
          <button
            aria-label={favorite ? `حذف ${product.name} از علاقه‌مندی‌ها` : `افزودن ${product.name} به علاقه‌مندی‌ها`}
            aria-pressed={favorite}
            className={`grid size-9 shrink-0 place-items-center rounded-xl transition-transform duration-200 active:scale-90 ${favorite ? "bg-rose-50 text-rose-500" : "bg-gray-50 text-gray-500 hover:bg-rose-50 hover:text-rose-500"}`}
            onClick={(event) => {
              event.stopPropagation();
              toggleWishlist(product.id);
            }}
            type="button"
          >
            <svg aria-hidden="true" className="size-4" fill={favorite ? "currentColor" : "none"} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24">
              <path d="M20.8 8.8c0 4.2-8.8 10-8.8 10S3.2 13 3.2 8.8A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 8.8 1.5Z" />
            </svg>
          </button>
          <button aria-label={`افزودن ${product.name} به سبد خرید`} className="grid size-9 shrink-0 place-items-center rounded-xl bg-purple-600 text-white shadow-sm transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-40" disabled={isOutOfStock} onClick={(event) => { event.stopPropagation(); addToCart(product); }} type="button">
          <svg aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24">
            <path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L21 9H6" />
            <circle cx="10" cy="21" r="1" />
            <circle cx="18" cy="21" r="1" />
          </svg>
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductResults() {
  const { query, setQuery, filteredProducts } = useStoreSearch();
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const resultsElement = resultsRef.current;
    if (!resultsElement || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (!("IntersectionObserver" in window)) {
      return;
    }

    const cards = resultsElement.querySelectorAll<HTMLElement>(".product-reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px 80px 0px", threshold: 0.01 },
    );

    resultsElement.classList.add("product-reveal-ready");
    cards.forEach((card) => observer.observe(card));

    return () => {
      observer.disconnect();
      resultsElement.classList.remove("product-reveal-ready");
    };
  }, [filteredProducts]);

  return (
    <div aria-live="polite" className="min-w-0" ref={resultsRef}>
      {query.trim() && (
        <p className="mb-4 text-sm text-gray-500">
          {filteredProducts.length > 0
            ? `${filteredProducts.length.toLocaleString("fa-IR")} محصول برای «${query.trim()}» پیدا شد`
            : `محصولی برای «${query.trim()}» پیدا نشد`}
        </p>
      )}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {filteredProducts.map((product, index) => (
            <div className="product-reveal" key={product.id}>
              <ProductCard isAboveFold={index < 4} product={product} />
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-purple-200 bg-purple-50/60 px-5 py-10 text-center">
          <p className="font-bold text-gray-800">نتیجه‌ای پیدا نشد</p>
          <p className="mt-2 text-sm text-gray-500">نام محصول یا دسته‌بندی را کوتاه‌تر یا با املای دیگری جستجو کنید.</p>
          <button className="mt-4 rounded-full bg-purple-600 px-4 py-2 text-sm font-bold text-white hover:bg-purple-700" onClick={() => setQuery("")} type="button">
            نمایش همه محصولات
          </button>
        </div>
      )}
    </div>
  );
}
