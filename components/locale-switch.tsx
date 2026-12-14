"use client";

import { useEffect, useState } from "react";
import { SHARED_ANCHOR_IDS, type Locale } from "@/lib/site";

const sharedAnchors = new Set<string>(SHARED_ANCHOR_IDS);

/**
 * Keeps a meaningful section fragment when switching languages. The
 * server-rendered link stays route-only (correct without JavaScript); on the
 * client the current hash is appended only when it names a section that
 * exists with the same ID in both locales.
 */
export function LocaleSwitch({
  locale,
  label,
  href,
}: {
  locale: Locale;
  label: string;
  href: string;
}) {
  const [target, setTarget] = useState(href);

  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash;
      setTarget(hash.length > 1 && sharedAnchors.has(hash.slice(1)) && document.getElementById(hash.slice(1)) ? `${href}${hash}` : href);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [href]);

  return (
    <a
      className="localeSwitch"
      href={target}
      hrefLang={locale === "en" ? "es" : "en"}
      data-locale-switch
    >
      <span aria-hidden="true">{locale === "en" ? "ES" : "EN"}</span>
      <span className="srOnly">{label}</span>
    </a>
  );
}
