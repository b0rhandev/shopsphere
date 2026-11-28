import type { Metadata } from "next";
import { StoreCollectionPage } from "../components/store/StoreCollectionPage";

export const metadata: Metadata = {
  title: "علاقه‌مندی‌های من",
  robots: { index: false, follow: true },
};

export default function FavoritesPage() {
  return <StoreCollectionPage favorites />;
}
