"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { publicPath } from "../../urls";
import NavLinks, { type NavItem } from "./NavLinks";

// Native disclosure keeps navigation usable before hydration and without JavaScript.
export default function ResponsiveNavigation({ links }: { links: NavItem[] }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  const current = links.find(link => pathname === link.path || pathname === publicPath(link.path))?.path;

  useEffect(() => { if (menu.current) menu.current.open = false; }, [pathname]);
  useEffect(() => {
    const details = menu.current;
    if (!details) return;
    const media = window.matchMedia("(max-width: 800px)");
    const outside = (event: PointerEvent) => {
      if (!event.composedPath().includes(details)) details.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && details.open) {
        event.preventDefault();
        details.open = false;
        details.querySelector("summary")?.focus();
      }
    };
    const resize = () => { if (!media.matches) details.open = false; };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    media.addEventListener("change", resize);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      media.removeEventListener("change", resize);
    };
  }, []);

  return (
    <>
      <div className="nav-links desktop-navigation"><NavLinks links={links} current={current} /></div>
      <details className="mobile-navigation" ref={menu}>
        <summary aria-label="Navigation menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          Menu
        </summary>
        <div className="mobile-navigation-links" onClick={event => {
          if ((event.target as Element).closest("a") && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && menu.current) {
            menu.current.open = false;
            menu.current.querySelector("summary")?.focus({ preventScroll: true });
          }
        }}><NavLinks links={links} current={current} /></div>
      </details>
    </>
  );
}
