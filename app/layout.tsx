import { Cormorant_Garamond, Manrope, Amiri } from "next/font/google";
import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { getSettings } from "@/lib/data";
import { getSiteUrl } from "@/lib/constants";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8f3ea",
  colorScheme: "light",
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title = settings.tagline;

  return {
    metadataBase: new URL(getSiteUrl()),
    applicationName: settings.tagline,
    title: {
      default: title,
      template: `%s · ${settings.tagline}`,
    },
    description:
      settings.site_description ||
      "Retrouvez les artistes et les chansons du club, et consultez les paroles directement depuis votre téléphone.",
    keywords: [
      "bibliothèque musicale",
      "club de chant",
      "paroles",
      "chanson arabe",
    ],
    authors: [{ name: settings.tagline }],
    creator: settings.tagline,
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: settings.tagline,
      title,
      description:
        settings.site_description ||
        "Les artistes et les chansons du club, à portée de main.",
      url: "/",
    },
    twitter: {
      card: "summary",
      title,
      description:
        settings.site_description ||
        "Les artistes et les chansons du club, à portée de main.",
    },
    robots: {
      index: true,
      follow: true,
    },
    icons: {
      icon: [{ url: "/icon.png", type: "image/png", sizes: "512x512" }],
      apple: "/branding/club-logo-192.png",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fr"
      className={`${cormorant.variable} ${manrope.variable} ${amiri.variable}`}
    >
      <body className="paper min-h-dvh antialiased">
        {children}
        <Toaster
          position="top-center"
          theme="light"
          toastOptions={{
            style: {
              background: "#fdfbf7",
              border: "1px solid rgba(16, 24, 39, 0.12)",
              color: "#101827",
              fontFamily: "var(--font-manrope), sans-serif",
              boxShadow: "0 24px 60px -32px rgba(8, 13, 24, 0.35)",
            },
          }}
        />
      </body>
    </html>
  );
}
