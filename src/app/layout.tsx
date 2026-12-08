import type { Metadata } from "next";
import {
  Caveat,
  Homemade_Apple,
  JetBrains_Mono,
  Kalam,
  Newsreader,
  Patrick_Hand,
  Plus_Jakarta_Sans,
  Reenie_Beanie,
  Shadows_Into_Light,
} from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const caveat = Caveat({ subsets: ["latin", "cyrillic"], weight: ["400", "600"], variable: "--font-caveat", display: "swap" });
const kalam = Kalam({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-kalam", display: "swap" });
const patrick = Patrick_Hand({ subsets: ["latin"], weight: "400", variable: "--font-patrick", display: "swap" });
const shadows = Shadows_Into_Light({ subsets: ["latin"], weight: "400", variable: "--font-shadows", display: "swap" });
const homemade = Homemade_Apple({ subsets: ["latin"], weight: "400", variable: "--font-homemade", display: "swap" });
const reenie = Reenie_Beanie({ subsets: ["latin"], weight: "400", variable: "--font-reenie", display: "swap" });

export const metadata: Metadata = {
  title: "ScriptSheet | Turn Typed Text into Handwritten Pages",
  description:
    "Write or paste notes, formulas, and tables, choose a paper style and handwriting font, and download print sheets or notebook photos.",
  icons: {
    icon: "/assets/logo.svg",
  },
};

const BOOT_SCRIPT = `(function(){try{if(localStorage.getItem('st-has-text'))document.documentElement.setAttribute('data-st-has-text','');var t=localStorage.getItem('scriptsheet-theme');if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={[
        newsreader.variable,
        jakarta.variable,
        jetbrains.variable,
        caveat.variable,
        kalam.variable,
        patrick.variable,
        shadows.variable,
        homemade.variable,
        reenie.variable,
      ].join(" ")}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
