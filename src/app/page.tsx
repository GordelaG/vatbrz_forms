import Image from "next/image";
import FlightBackdrop from "@/components/FlightBackdrop";
import GeoRedirect from "@/components/GeoRedirect";
import { assetPath } from "@/lib/base-path";
import { getDictionarySync } from "@/lib/i18n";

export default function RootRedirectPage() {
  const pt = getDictionarySync("pt-br");
  const en = getDictionarySync("en");
  const ptUrl = assetPath("/pt-br/");
  const enUrl = assetPath("/en/");

  return (
    <div className="page-shell">
      <FlightBackdrop />
      <main id="main-content" className="forms-main forms-main--centered">
        <Image
          src={assetPath("/logos/vatbrz_logo.svg")}
          alt={pt.hero.logoAlt}
          width={210}
          height={70}
          priority
          className="brand-logo"
        />

        <GeoRedirect
          eyebrow={pt.rootRedirect.eyebrow}
          title={`${pt.rootRedirect.title} / ${en.rootRedirect.title}`}
          description={pt.rootRedirect.description}
          ptLabel={pt.rootRedirect.languageLabel}
          enLabel={en.rootRedirect.languageLabel}
        />

        <noscript>
          <meta httpEquiv="refresh" content={`0;url=${ptUrl}`} />
          <div className="redirect-fallback redirect-fallback--visible">
            <span className="hero-eyebrow">{pt.rootRedirect.eyebrow}</span>
            <h1 className="redirect-title">
              {pt.rootRedirect.title} / {en.rootRedirect.title}
            </h1>
            <p className="hero-description">{pt.rootRedirect.description}</p>
            <div className="redirect-actions">
              <a className="redirect-btn redirect-btn--primary" href={ptUrl}>
                {pt.rootRedirect.languageLabel}
              </a>
              <a className="redirect-btn" href={enUrl}>
                {en.rootRedirect.languageLabel}
              </a>
            </div>
          </div>
        </noscript>
      </main>
    </div>
  );
}
