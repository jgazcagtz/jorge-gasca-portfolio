"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";

type MobileNavLink = {
  href: string;
  label: string;
};

export function MobileNav({
  label,
  navigationLabel,
  links,
}: {
  label: string;
  navigationLabel: string;
  links: MobileNavLink[];
}) {
  const panelId = useId();
  const rootRef = useRef<HTMLDetailsElement>(null);
  const buttonRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!rootRef.current?.open || event.key !== "Escape") return;
      rootRef.current.open = false;
      buttonRef.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return;
      if (rootRef.current) rootRef.current.open = false;
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return (
    <details className="mobileNav" ref={rootRef}>
      <summary
        role="button"
        ref={buttonRef}
        aria-controls={panelId}
      >
        <span>{label}</span>
        <span aria-hidden="true">+</span>
      </summary>
      <nav id={panelId} aria-label={navigationLabel}>
        {links.map((link, index) => (
          <Link key={link.href} href={link.href} onClick={() => { if (rootRef.current) rootRef.current.open = false; }}>
            <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            {link.label}
          </Link>
        ))}
      </nav>
    </details>
  );
}
