import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import PWARegister from "@/components/PWARegister";
import InstallPrompt from "@/components/InstallPrompt";
import LiquidBackdrop from "@/components/LiquidBackdrop";
import "./globals.css";

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PWA Blox | Panel de Administración",
  description:
    "Panel administrativo PWA para gestionar el catálogo de Page Blox. Pedidos, productos y métricas en tiempo real.",
  applicationName: "PWA Blox Admin",
  manifest: "/admin/manifest.json",
  appleWebApp: {
    capable: true,
    title: "PWA Blox Admin",
    statusBarStyle: "black-translucent",
    startupImage: "/admin/icons/apple-touch-icon.png",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/admin/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/admin/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/admin/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/admin/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#060609",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <head>
        <link rel="icon" href="/admin/icons/favicon-32x32.png" sizes="32x32" type="image/png" />
        <link rel="apple-touch-icon" href="/admin/icons/apple-touch-icon.png" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="PWA Blox Admin" />
        <meta name="application-name" content="PWA Blox Admin" />
        <meta name="theme-color" content="#060609" />
        <meta name="msapplication-TileColor" content="#060609" />
        <meta name="msapplication-tap-highlight" content="no" />
      </head>
      <body className="relative min-h-screen">
        <LiquidBackdrop />
        <div className="relative z-10 min-h-screen">{children}</div>
        <PWARegister />
        <InstallPrompt />
      </body>
    </html>
  );
}
