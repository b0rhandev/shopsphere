import type { Metadata } from "next";
import ProductCatalog from "../components/store/ProductCatalog";

export const metadata: Metadata = {
  title: "فروشگاه محصولات",
  description: "محصولات ShopSphere را جستجو و بر اساس دسته‌بندی، قیمت و تخفیف فیلتر کنید.",
  alternates: { canonical: "products/" },
  openGraph: {
    title: "محصولات ShopSphere",
    description: "جستجو و فیلتر محصولات فروشگاه ShopSphere.",
    url: "products/",
  },
};

export default function ProductsPage() {
  return <ProductCatalog />;
}
