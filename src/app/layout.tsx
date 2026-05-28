import type { Metadata, Viewport } from "next";

import "@/app/globals.css";
import { AppHeader, BottomCartBar } from "@/components/app-shell";
import { CartProvider } from "@/context/cart-context";

export const metadata: Metadata = {
  title: "VegukGangs",
  description: "Telegram Mini App catalog for Uzbek traditional herbs and spices in South Korea."
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#10251d"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uz" className="dark">
      <head>
        <script src="https://telegram.org/js/telegram-web-app.js" defer />
      </head>
      <body>
        <CartProvider>
          <AppHeader />
          {children}
          <BottomCartBar />
        </CartProvider>
      </body>
    </html>
  );
}
