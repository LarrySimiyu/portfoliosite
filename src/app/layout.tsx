import type { Metadata } from "next";
import { Fraunces, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import { CursorDot } from "@/components/cursorDot";
import { siteContent } from "@/content/siteContent";
import { CursorProvider } from "@/providers/cursorProvider";
import { ProjectDetailProvider } from "@/providers/projectDetailProvider";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["italic"],
  axes: ["opsz", "SOFT", "WONK"],
  variable: "--font-fraunces",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: `${siteContent.name.first} ${siteContent.name.last}`,
  description: siteContent.bio,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} ${fraunces.variable} ${jetBrainsMono.variable}`}
    >
      <body className="bg-paper font-sans text-ink antialiased">
        <noscript>
          <style>{`[data-scramble="pending"] { opacity: 1 !important; }`}</style>
        </noscript>
        <CursorProvider>
          <ProjectDetailProvider>{children}</ProjectDetailProvider>
          <CursorDot />
        </CursorProvider>
      </body>
    </html>
  );
}
