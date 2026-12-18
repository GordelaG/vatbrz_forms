import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HtmlLangSync from "@/components/HtmlLangSync";
import { getDictionary } from "@/getDictionary";
import { assetPath, SITE_ORIGIN } from "@/lib/base-path";

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: "pt-br" }, { lang: "en" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const isEn = lang === "en";
  const dict = await getDictionary(lang);
  const ogImage = assetPath(isEn ? "/assets/og-en.png" : "/assets/og-pt-br.png");

  return {
    metadataBase: new URL(SITE_ORIGIN),
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: {
      languages: {
        "pt-BR": assetPath("/pt-br/"),
        en: assetPath("/en/"),
      },
    },
    openGraph: {
      type: "website",
      siteName: "VATBRZ",
      locale: isEn ? "en_US" : "pt_BR",
      title: dict.meta.title,
      description: dict.meta.description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: dict.meta.ogAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
      images: [ogImage],
    },
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!["pt-br", "en"].includes(lang)) notFound();

  return (
    <>
      <HtmlLangSync lang={lang} />
      {children}
    </>
  );
}
