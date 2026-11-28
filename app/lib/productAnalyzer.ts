import type { Product } from "../data/products";

export type BuyerPersonaId = "everyday" | "professional" | "value";

export interface BuyerPersona {
  id: BuyerPersonaId;
  label: string;
  matchPercent: number;
  verdict: string;
}

export interface ProductAnalysis {
  valueScore: number;
  verdictBadge: string;
  summary: string;
  pros: string[];
  cons: string[];
  personas: BuyerPersona[];
  smartAlternative: {
    product: Product;
    comparison: string;
  } | null;
}

const categoryValueBias: Record<string, number> = {
  "لوازم جانبی": 0.45,
  "ساعت هوشمند": 0.3,
  "هدفون": 0.25,
  "هندزفری": 0.25,
  "موبایل": 0.1,
  "لپ‌تاپ": -0.05,
  "کنسول بازی": -0.05,
  "دوربین": -0.1,
};

const productHighlights: Record<string, string[]> = {
  "airpods-pro": [
    "برای کسی که هدفون بی‌سیم اپل می‌خواهد، انتخاب مشخص و قابل مقایسه‌ای است.",
    "توضیحات محصول روی استفاده روزانه و تماس تمرکز دارد.",
    "قیمت و تخفیف کنار هم آمده‌اند تا ارزش پیشنهاد سریع سنجیده شود.",
  ],
  "iphone-14": [
    "مدل دستگاه مشخص است و مقایسه قیمت آن با گزینه‌های هم‌رده ساده‌تر می‌شود.",
    "برای خریداری که مشخصاً گوشی اپل می‌خواهد، انتخاب مستقیم‌تری است.",
    "تخفیف فعلی بخشی از فاصله قیمت فهرست و قیمت فروش را کم می‌کند.",
  ],
  "macbook-air": [
    "مدل مک‌بوک ایر برای مقایسه با لپ‌تاپ‌های هم‌رده به‌روشنی مشخص شده است.",
    "توضیحات، استفاده برای کار و مطالعه را پوشش می‌دهد.",
    "قیمت قبلی و فعلی امکان سنجش پیشنهاد را پیش از خرید می‌دهد.",
  ],
  "smart-watch": [
    "برند و دسته ساعت هوشمند در نام محصول مشخص است.",
    "توضیحات بر همراهی روزانه و دسترسی سریع به ابزارها تکیه دارد.",
    "تخفیف ۱۸٪ قیمت فعلی را نسبت به قیمت فهرست پایین‌تر آورده است.",
  ],
  "wireless-earbuds": [
    "بی‌سیم بودن و برند سامسونگ در نام محصول مشخص شده است.",
    "توضیحات به استفاده روزانه و پاسخ‌گویی به تماس‌ها اشاره می‌کند.",
    "تخفیف فعلی، قیمت نهایی را از قیمت فهرست پایین‌تر آورده است.",
  ],
  "galaxy-phone": [
    "سری گوشی در نام محصول آمده و مقایسه با مدل‌های هم‌رده را ساده‌تر می‌کند.",
    "توضیحات، استفاده روزانه و ثبت عکس را از نیازهای اصلی این انتخاب می‌داند.",
    "قیمت نهایی و تخفیف در کنار هم امکان ارزیابی پیشنهاد را می‌دهند.",
  ],
  "gaming-console": [
    "کاربری کنسول و مناسب‌بودن آن برای سرگرمی خانگی در توضیحات روشن است.",
    "قیمت و تخفیف جداگانه نمایش داده می‌شوند تا هزینهٔ خرید قابل سنجش باشد.",
    "چند گزینهٔ هم‌دسته در فروشگاه برای مقایسهٔ سبد بازی وجود دارد.",
  ],
  "studio-headphones": [
    "طراحی روگوشی و کاربرد حرفه‌ای در نام محصول مشخص شده است.",
    "توضیحات روی راحتی استفاده و صدای فراگیر تمرکز دارد.",
    "تخفیف ۱۶٪ بخشی از فاصلهٔ قیمت فهرست و مبلغ نهایی را کم می‌کند.",
  ],
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function getCategoryAverage(product: Product, allProducts: Product[]) {
  const sameCategory = allProducts.filter((item) => item.category === product.category);
  const comparisonSet = sameCategory.length > 1 ? sameCategory : allProducts;
  if (comparisonSet.length === 0) return product.price;
  return comparisonSet.reduce((sum, item) => sum + item.price, 0) / comparisonSet.length;
}

function getCategoryPros(product: Product, categoryAverage: number) {
  const highlights = productHighlights[product.id];
  if (highlights) return highlights;

  const affordability = product.price <= categoryAverage
    ? "قیمت آن در محدوده یا پایین‌تر از میانگین گزینه‌های فعلی فروشگاه در این دسته است."
    : "در این دسته، امکان مقایسهٔ قیمت آن با مدل‌های هم‌رده فروشگاه وجود دارد.";
  const offer = product.discount >= 12
    ? `تخفیف ${product.discount.toLocaleString("fa-IR")}٪ از قیمت فهرست کم شده و مبلغ نهایی روشن است.`
    : "قیمت نهایی و قیمت فهرست کنار هم نمایش داده می‌شوند تا پیشنهاد قابل بررسی باشد.";

  return [
    `${product.category} بودن محصول، مقایسه‌اش را با گزینه‌های هم‌دسته ساده می‌کند.`,
    affordability,
    offer,
  ];
}

function getCategoryCons(product: Product, categoryAverage: number) {
  const budgetTradeoff = product.price > categoryAverage * 1.2
    ? "قیمت آن از میانگین این دسته بالاتر است؛ اگر بودجه اولویت دارد، گزینه‌های ارزان‌تر را هم بررسی کنید."
    : "قیمت نهایی هنوز باید با بودجه و گزینه‌های مشابه بازار سنجیده شود.";

  return [
    budgetTradeoff,
    "جزئیات فنی کامل در توضیحات فعلی نیامده؛ پیش از خرید، موارد مهم مثل نسخه یا سازگاری را بررسی کنید.",
  ];
}

function getAlternative(product: Product, allProducts: Product[]) {
  const candidates = allProducts.filter((item) => item.id !== product.id);
  if (candidates.length === 0) return null;

  const alternative = candidates.sort((a, b) => {
    const categoryDifference = Number(b.category === product.category) - Number(a.category === product.category);
    if (categoryDifference !== 0) return categoryDifference;
    const budgetDifference = Math.abs(a.price - product.price) - Math.abs(b.price - product.price);
    if (budgetDifference !== 0) return budgetDifference;
    return b.discount - a.discount;
  })[0];
  const sameCategory = alternative.category === product.category;
  const comparison = sameCategory
    ? `${alternative.name} هم در دستهٔ ${product.category} است و با قیمت ${alternative.price.toLocaleString("fa-IR")} تومان می‌تواند مقایسهٔ مستقیمی باشد.`
    : `${alternative.name} با قیمت ${alternative.price.toLocaleString("fa-IR")} تومان، نزدیک‌ترین گزینهٔ موجود از نظر بودجه در دسته‌ای دیگر است.`;

  return { product: alternative, comparison };
}

// Keep this pure function as the single swap boundary for a future async n8n/LLM request.
export function analyzeProduct(product: Product, allProducts: Product[]): ProductAnalysis {
  const categoryAverage = getCategoryAverage(product, allProducts);
  const relativePrice = clamp((categoryAverage - product.price) / Math.max(categoryAverage, 1), -0.5, 0.7);
  const discountValue = clamp(product.discount / 30, 0, 1.2);
  const categoryBias = categoryValueBias[product.category] ?? 0;
  const valueScore = Math.round(clamp(6.7 + relativePrice * 1.2 + discountValue * 1.1 + categoryBias, 6.5, 9.8) * 10) / 10;
  const verdictBadge = valueScore >= 9
    ? "ارزش خرید استثنایی"
    : valueScore >= 8
      ? "انتخاب هوشمندانه"
      : product.price >= categoryAverage * 1.4
        ? "گزینه پرچم‌دار"
        : "انتخاب قابل بررسی";
  const dailyMatch = Math.round(clamp(valueScore * 9 + (product.stock > 0 ? 4 : -20), 45, 98));
  const professionalMatch = Math.round(clamp(70 + (product.category === "لپ‌تاپ" || product.category === "دوربین" ? 12 : 0) + product.discount / 4, 48, 96));
  const valueMatch = Math.round(clamp(62 + product.discount * 1.2 + relativePrice * 18, 45, 98));

  return {
    valueScore,
    verdictBadge,
    summary: `${product.name} با قیمت ${product.price.toLocaleString("fa-IR")} تومان در دستهٔ ${product.category} قرار می‌گیرد. ${product.discount > 0 ? `تخفیف ${product.discount.toLocaleString("fa-IR")}٪` : "قیمت فعلی"} و موجودی فروشگاه، دو نکتهٔ اصلی برای تصمیم‌گیری هستند.`,
    pros: getCategoryPros(product, categoryAverage),
    cons: getCategoryCons(product, categoryAverage),
    personas: [
      {
        id: "everyday",
        label: "استفاده روزمره",
        matchPercent: dailyMatch,
        verdict: product.stock > 0
          ? `برای استفاده روزمره گزینه‌ای در دسترس است؛ قیمت ${product.price.toLocaleString("fa-IR")} تومان را با نیاز اصلی‌تان بسنجید.`
          : "در حال حاضر موجود نیست؛ اگر برای استفاده روزمره نیاز فوری دارید، گزینه‌های مشابه را ببینید.",
      },
      {
        id: "professional",
        label: "حرفه‌ای و سخت‌پسند",
        matchPercent: professionalMatch,
        verdict: `در دستهٔ ${product.category} قرار دارد؛ پیش از انتخاب حرفه‌ای، جزئیات فنی موردنیازتان را با فروشنده تطبیق دهید.`,
      },
      {
        id: "value",
        label: "اقتصادی و ارزش خرید",
        matchPercent: valueMatch,
        verdict: product.discount > 0
          ? `تخفیف ${product.discount.toLocaleString("fa-IR")}٪ به پیشنهاد کمک می‌کند؛ قیمت نهایی را با بودجه‌تان مقایسه کنید.`
          : "برای سنجش ارزش خرید، قیمت آن را با گزینه‌های هم‌دسته و بودجه‌تان مقایسه کنید.",
      },
    ],
    smartAlternative: getAlternative(product, allProducts),
  };
}
