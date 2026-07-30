import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

import { Providers } from "./providers";

// UI/body face (docs/design-system.md "Typography Tokens"). font-display:
// swap is next/font's default, and Inter's fallback metrics are close
// enough to system-ui that a swap doesn't visibly reflow content.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Data face -- tabular quantities/units. Not consumed by the shell/auth
// screens themselves, but wiring it up here means every later screen that
// needs it (ingredient lines, spec cards) already has it available.
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cocktail Spec App",
  description: "Create, manage, and search cocktail specs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
