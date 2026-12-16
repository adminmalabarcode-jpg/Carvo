import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/components/cart";
import { Splash } from "@/components/splash";
import { BRAND } from "@/lib/brand";
import { ThemeSync } from "@/components/theme";
import { themeScript, THEME_COLORS } from "@/lib/theme";

// iPhone launch screens (generated in public/splash), shown while the installed app opens.
const SPLASH: [number, number, number][] = [
  [440, 956, 3], [430, 932, 3], [428, 926, 3], [402, 874, 3], [393, 852, 3],
  [390, 844, 3], [375, 812, 3], [414, 896, 3], [414, 896, 2], [375, 667, 2],
];

export const metadata: Metadata = {
  title: `${BRAND.name} — ${BRAND.tagline}`,
  description: "Shop verified-fit car accessories from trusted UAE sellers.",
  applicationName: BRAND.name,
  icons: {
    icon: [{ url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" }, { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    title: BRAND.name,
    statusBarStyle: "black-translucent",
    startupImage: SPLASH.map(([w, h, d]) => ({
      url: `/splash/${w}x${h}@${d}x.png`,
      media: `(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${d}) and (orientation: portrait)`,
    })),
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Sora:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">
        <CartProvider>
          {/* dark strip behind the phone's status bar (time, battery) so page content never sits under it */}
          <div aria-hidden="true" className="safe-top-strip fixed inset-x-0 top-0 z-40" />
          <div className="app-frame safe-top mx-auto min-h-dvh max-w-[480px] shadow-[0_0_0_1px_var(--c-line)]">{children}</div>
        </CartProvider>
        <Splash />
        <ThemeSync />
      </body>
    </html>
  );
}
