import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/components/cart";

export const metadata: Metadata = {
  title: "Carvo — car accessories that fit",
  description: "Shop verified-fit car accessories from trusted UAE sellers.",
  appleWebApp: { capable: true, title: "Carvo", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0b1220",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">
        <CartProvider>
          <div className="mx-auto min-h-dvh max-w-[480px] bg-ground shadow-[0_0_0_1px_#e5e7eb]">{children}</div>
        </CartProvider>
      </body>
    </html>
  );
}
