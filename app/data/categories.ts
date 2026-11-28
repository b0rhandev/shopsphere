import type { StaticImageData } from "next/image";
import { imageAssets } from "./images";
import type { Product } from "./products";

export interface StoreCategory {
  id: string;
  name: string;
  image: StaticImageData;
  imageAlt: string;
  description: string;
  aliases: string[];
}

export const categories: StoreCategory[] = [
  { id: "laptop", name: "لپ‌تاپ", image: imageAssets.categoryLaptop, imageAlt: "لپ‌تاپ", description: "قدرتی برای قدم بعدی", aliases: ["لپ تاپ", "لپتاب", "مک‌بوک", "مکبوک"] },
  { id: "mobile", name: "موبایل", image: imageAssets.mobile, imageAlt: "موبایل", description: "همیشه یک قدم جلوتر", aliases: ["گوشی", "آیفون", "تلفن همراه"] },
  { id: "headphones", name: "هدفون", image: imageAssets.headphones, imageAlt: "هدفون", description: "غرق در صدای دلخواهت", aliases: ["هدست"] },
  { id: "watch", name: "ساعت هوشمند", image: imageAssets.smartwatch, imageAlt: "ساعت هوشمند", description: "زمان را هوشمندانه بگذران", aliases: ["ساعت", "مچ‌بند", "مچ بند"] },
  { id: "audio", name: "هندزفری", image: imageAssets.earbudsCategory, imageAlt: "هندزفری", description: "موسیقی، همیشه همراه تو", aliases: ["ایرپاد", "ایرباد", "اسپیکر", "صوتی"] },
  { id: "gaming", name: "کنسول بازی", image: imageAssets.gamingConsole, imageAlt: "کنسول بازی", description: "بازی را جور دیگری تجربه کن", aliases: ["بازی", "گیمینگ"] },
  { id: "home", name: "لوازم خانگی", image: imageAssets.homeAppliances, imageAlt: "لوازم خانگی", description: "خانه‌ای راحت‌تر و هوشمندتر", aliases: ["خانه هوشمند"] },
  { id: "beauty", name: "زیبایی و سلامت", image: imageAssets.perfume, imageAlt: "زیبایی و سلامت", description: "برای حال خوب هر روزت", aliases: ["عطر", "سلامت"] },
];

export function normalizeCategoryText(value: string) {
  return value
    .toLocaleLowerCase("fa")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[\u200c\u0640\s]/g, "");
}

export function categoryMatchesProduct(categoryId: string, product: Product) {
  const category = categories.find((item) => item.id === categoryId);
  if (!category) {
    return normalizeCategoryText(product.category) === normalizeCategoryText(categoryId);
  }
  const productCategory = normalizeCategoryText(product.category);
  const searchableText = normalizeCategoryText(`${product.name} ${product.imageAlt}`);
  return [category.name, ...category.aliases].some((term) => {
    const normalizedTerm = normalizeCategoryText(term);
    return productCategory.includes(normalizedTerm) || searchableText.includes(normalizedTerm);
  });
}
