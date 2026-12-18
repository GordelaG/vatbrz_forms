import { Ubuntu_Sans, Ubuntu_Sans_Mono } from "next/font/google";

const bodyFont = Ubuntu_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-body",
  display: "swap",
});

const monoFont = Ubuntu_Sans_Mono({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-mono-face",
  display: "swap",
});

export const fontVariables = `${bodyFont.variable} ${monoFont.variable}`;
