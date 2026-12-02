
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { headers } from "next/headers";
import { Suspense } from "react";
import { ScreenProvider } from "@/src/context/ScreenContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE = {
  name: "SNAKE GAME",
  title: "Snake Game | El clásico juego de la serpiente",
  description:
    "Disfrutá del clásico juego de la serpiente. Movete, recolectá puntos, evitá chocar y superá tu propio récord.",
  url: "https://snake-game-flame-beta.vercel.app/",
  locale: "es_AR",
  image: "/icon.svg",
};

export const metadata = {
  metadataBase: new URL(SITE.url),

  title: {
    default: SITE.title,
    template: `%s | ${SITE.name}`,
  },

  description: SITE.description,

  applicationName: SITE.name,

  keywords: [
    "Snake Game",
    "Juego de la serpiente",
    "Juego clásico",
    "Juego online",
    "Videojuego",
    "Arcade",
    "Juego de navegador",
  ],

  authors: [{ name: "Bonafo" }],
  creator: "Bonafo",
  publisher: SITE.name,

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    locale: SITE.locale,
    url: SITE.url,
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    images: [
      {
        url: SITE.image,
        alt: "Logo del portfolio",
      },
    ],
  },

  twitter: {
    card: "summary",
    title: SITE.title,
    description: SITE.description,
    images: [SITE.image],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

async function DeviceProvider({ children }) {
  const headersList = await headers();
  const isMobile = headersList.get("x-is-mobile") === "true";

  return (
    <ScreenProvider isMobile={isMobile}>
      {children}
    </ScreenProvider>
  );
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}>
          <DeviceProvider>{children}</DeviceProvider>
        </Suspense>
      </body>
    </html>
  );
}
