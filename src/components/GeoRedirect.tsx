"use client";

import { useEffect, useState } from "react";
import { assetPath } from "@/lib/base-path";
import { detectVisitorLang } from "@/lib/geo-locale";

interface GeoRedirectProps {
  ptLabel: string;
  enLabel: string;
  eyebrow: string;
  title: string;
  description: string;
}

export default function GeoRedirect({
  ptLabel,
  enLabel,
  eyebrow,
  title,
  description,
}: GeoRedirectProps) {
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    let active = true;
    const revealTimer = setTimeout(() => {
      if (active) setShowFallback(true);
    }, 750);

    detectVisitorLang({ search: window.location.search }).then((lang) => {
      if (!active) return;
      const params = new URLSearchParams(window.location.search);
      params.delete("lang");
      const query = params.toString();
      const target = assetPath(lang === "en" ? "/en/" : "/pt-br/");
      const destination = `${target}${query ? `?${query}` : ""}${window.location.hash}`;
      window.location.replace(destination);
    });

    return () => {
      active = false;
      clearTimeout(revealTimer);
    };
  }, []);

  return (
    <div
      className={
        showFallback
          ? "redirect-fallback redirect-fallback--visible"
          : "redirect-fallback"
      }
      aria-live="polite"
    >
      <span className="hero-eyebrow">{eyebrow}</span>
      <h1 className="redirect-title">{title}</h1>
      <p className="hero-description">{description}</p>
      <div className="redirect-actions">
        <a
          className="redirect-btn redirect-btn--primary"
          href={assetPath("/pt-br/")}
        >
          {ptLabel}
        </a>
        <a className="redirect-btn" href={assetPath("/en/")}>
          {enLabel}
        </a>
      </div>
    </div>
  );
}
