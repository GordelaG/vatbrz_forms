import type { Metadata } from "next";
import Image from "next/image";
import FlightBackdrop from "@/components/FlightBackdrop";
import { assetPath, BASE_PATH } from "@/lib/base-path";
import { fontVariables } from "@/lib/fonts";
import { getDictionarySync } from "@/lib/i18n";
import "./globals.css";

const ptDict = getDictionarySync("pt-br");
const enDict = getDictionarySync("en");

export const metadata: Metadata = {
  title: ptDict.meta.notFoundTitle,
  description: `${ptDict.meta.notFoundDescription} / ${enDict.meta.notFoundDescription}`,
};

export default function GlobalNotFound() {
  const ptUrl = assetPath("/pt-br/");
  const enUrl = assetPath("/en/");
  const normalizeLocaleScript = `(function(){try{var base=${JSON.stringify(BASE_PATH)};var p=window.location.pathname;var rel=base&&p.indexOf(base)===0?p.slice(base.length):p;var m=rel.match(/^\\/(pt-br|en)(\\/.*)?$/i);if(m&&m[1]!==m[1].toLowerCase()){window.location.replace(base+'/'+m[1].toLowerCase()+(m[2]||'/')+window.location.search+window.location.hash)}}catch(e){}})();`;

  return (
    <html lang="pt-BR" className={fontVariables} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: normalizeLocaleScript }} />
        <div className="page-shell">
          <FlightBackdrop />
          <main id="main-content" className="forms-main forms-main--centered">
            <Image
              src={assetPath("/logos/vatbrz_logo.svg")}
              alt={ptDict.hero.logoAlt}
              width={210}
              height={70}
              priority
              className="brand-logo"
            />
            <div className="redirect-fallback redirect-fallback--visible">
              <span className="hero-eyebrow">{ptDict.notFound.eyebrow}</span>
              <h1 className="redirect-title">{ptDict.notFound.title}</h1>
              <p className="hero-description">
                {ptDict.notFound.description} / {enDict.notFound.description}
              </p>
              <div className="redirect-actions">
                <a className="redirect-btn redirect-btn--primary" href={ptUrl}>
                  {ptDict.notFound.homeLabel}
                </a>
                <a className="redirect-btn" href={enUrl}>
                  {enDict.notFound.homeLabel}
                </a>
              </div>
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
