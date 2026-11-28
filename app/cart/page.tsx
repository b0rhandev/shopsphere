import type { Metadata } from "next";
import { StoreCollectionPage } from "../components/store/StoreCollectionPage";

export const metadata: Metadata = {
  title: "سبد خرید",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return <StoreCollectionPage />;
}
