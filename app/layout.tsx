import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
import { ShopProvider } from "./context/ShopContext";
import { ChatProvider } from "./context/ChatContext";
import CartDrawer from "./components/store/CartDrawer";
import ChatWidget from "./components/chat/ChatWidget";
import WishlistDrawer from "./components/WishlistDrawer";
import { ThemeProvider } from "./context/ThemeContext";
import NextTopLoader from 'nextjs-toploader';
const vazirmatn = Vazirmatn({
  variable: "--font-vazirmatn",
  subsets: ["arabic", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://b0rhandev.github.io/shopsphere/"),
  title: {
    default: "ShopSphere | فروشگاه آنلاین هوشمند",
    template: "%s | ShopSphere",
  },
  description: "خرید آسان و مطمئن موبایل، لپ‌تاپ و محصولات دیجیتال با پیشنهادهای ویژه در فروشگاه آنلاین ShopSphere.",
  alternates: {
    canonical: "https://b0rhandev.github.io/shopsphere/",
  },
  openGraph: {
    title: "ShopSphere | فروشگاه آنلاین هوشمند",
    description: "محصولات دیجیتال و لوازم هوشمند را با قیمت مناسب و خریدی مطمئن از ShopSphere انتخاب کنید.",
    url: "https://b0rhandev.github.io/shopsphere/",
    siteName: "ShopSphere",
    locale: "fa_IR",
    type: "website",
    images: [
      {
        url: "https://b0rhandev.github.io/shopsphere/images/about-shopping.jpg",
        width: 1200,
        height: 630,
        alt: "خرید هوشمندانه از ShopSphere",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ShopSphere | فروشگاه آنلاین هوشمند",
    description: "خرید آسان و مطمئن محصولات دیجیتال و لوازم هوشمند.",
    images: ["https://b0rhandev.github.io/shopsphere/images/about-shopping.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <NextTopLoader
  color="#9333ea"
  height={3}
  showSpinner={false}
  zIndex={9999}
  shadow="0 0 10px #9333ea, 0 0 5px #9333ea"
/>
        <ThemeProvider>
          <ShopProvider>
            <ChatProvider>
              {children}
              <CartDrawer />
              <WishlistDrawer />
              <ChatWidget />
            </ChatProvider>
          </ShopProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
