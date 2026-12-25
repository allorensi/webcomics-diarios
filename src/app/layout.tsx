import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { ThemeScript } from "@/components/theme-script";
import { FavoritesProvider } from "@/lib/favorites";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: {
    default: "Webcomics Diarios · El kiosco de Alex",
    template: "%s · Webcomics Diarios",
  },
  description:
    "Edición diaria de webcomics con imagen, traducción al castellano y análisis. El kiosco de webcomics de Alex.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${playfair.variable} ${jakarta.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full font-sans">
        <FavoritesProvider>{children}</FavoritesProvider>
      </body>
    </html>
  );
}
