import Image from "next/image";
import AtcReportForm from "@/components/AtcReportForm";
import FlightBackdrop from "@/components/FlightBackdrop";
import Icon from "@/components/Icon";
import { getDictionary } from "@/getDictionary";
import { assetPath } from "@/lib/base-path";
import { normalizeLang } from "@/lib/i18n";

export default async function FormsHomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLang(rawLang);
  const dict = await getDictionary(lang);
  const otherLang = lang === "pt-br" ? "en" : "pt-br";

  return (
    <div className="page-shell">
      <FlightBackdrop />

      <a
        href={assetPath(`/${otherLang}/`)}
        hrefLang={otherLang === "pt-br" ? "pt-BR" : "en"}
        className="lang-toggle"
        aria-label={dict.nav.switchLanguageAria}
        title={dict.nav.switchLanguageAria}
      >
        <Icon name="globe" size={16} />
        <span>{dict.nav.switchLanguageLabel}</span>
      </a>

      <main id="main-content" className="forms-main">
        <Image
          src={assetPath("/logos/vatbrz_logo.svg")}
          alt={dict.hero.logoAlt}
          width={210}
          height={70}
          priority
          className="brand-logo"
        />

        <header className="hero-header">
          <span className="hero-eyebrow">{dict.hero.eyebrow}</span>
          <h1 className="hero-title">
            {dict.hero.titlePrefix}{" "}
            <span className="hero-highlight">{dict.hero.titleEmphasis}</span>
          </h1>
          <p className="hero-description">{dict.hero.description}</p>
        </header>

        <AtcReportForm
          lang={lang}
          dict={dict.atcReport}
          pickers={dict.pickers}
        />

        <footer className="page-footer">
          {dict.footer.division}
          <br />
          {dict.footer.disclaimer}
        </footer>
      </main>
    </div>
  );
}
