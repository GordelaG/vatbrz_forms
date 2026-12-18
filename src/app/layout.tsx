import type { Metadata } from "next";
import { assetPath, BASE_PATH, SITE_ORIGIN } from "@/lib/base-path";
import { fontVariables } from "@/lib/fonts";
import { getDictionarySync } from "@/lib/i18n";
import "./globals.css";

const defaultDict = getDictionarySync("pt-br");
const defaultOgImage = assetPath("/assets/og-pt-br.png");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: defaultDict.meta.title,
  description: defaultDict.meta.description,
  openGraph: {
    type: "website",
    siteName: "VATBRZ",
    locale: "pt_BR",
    title: defaultDict.meta.title,
    description: defaultDict.meta.description,
    images: [
      {
        url: defaultOgImage,
        width: 1200,
        height: 630,
        alt: defaultDict.meta.ogAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultDict.meta.title,
    description: defaultDict.meta.description,
    images: [defaultOgImage],
  },
};

const bootScript = `(function(){try{var base=${JSON.stringify(BASE_PATH)};var p=window.location.pathname;var rel=base&&p.indexOf(base)===0?p.slice(base.length):p;if(rel==='/en'||rel.indexOf('/en/')===0){document.documentElement.lang='en'}}catch(e){}})()`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={fontVariables} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        {children}
      </body>
    </html>
  );
}
