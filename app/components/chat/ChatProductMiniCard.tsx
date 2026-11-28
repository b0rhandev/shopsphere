"use client";

import Image from "next/image";
import { useShopContext } from "../../context/ShopContext";
import { useProductAnalysis } from "../ProductAnalysisModal";
import type { Product } from "../../data/products";

export default function ChatProductMiniCard({ product }: { product: Product }) {
  const { addToCart, cartItems } = useShopContext();
  const { openAnalysis } = useProductAnalysis();
  const isOutOfStock = product.stock <= (cartItems[product.id] ?? 0);

  return (
    <article className="flex min-w-0 items-center gap-3 rounded-xl border border-purple-100 bg-white p-2.5 shadow-sm">
      <button aria-label={`تحلیل هوشمند ${product.name}`} className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-purple-50" onClick={() => openAnalysis(product.id)} type="button">
        <Image alt={product.imageAlt} className="object-contain p-1.5" fill sizes="64px" src={product.image} unoptimized />
      </button>
      <div className="min-w-0 flex-1">
        <button className="line-clamp-1 text-right text-xs font-bold text-gray-800 hover:text-purple-700" onClick={() => openAnalysis(product.id)} type="button">{product.name}</button>
        <p className="mt-1 text-[10px] font-black text-purple-800">{product.price.toLocaleString("fa-IR")} تومان</p>
        <button className="mt-2 rounded-lg bg-purple-600 px-2.5 py-1.5 text-[10px] font-bold text-white shadow-sm transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50" disabled={isOutOfStock} onClick={(event) => { event.stopPropagation(); addToCart(product); }} type="button">
          {isOutOfStock ? "ناموجود" : "افزودن به سبد خرید"}
        </button>
      </div>
    </article>
  );
}
