import Link from "next/link";
import type { ReactNode } from "react";
import NavLinks, { type NavItem } from "./NavLinks";
type Props = {
  name: string;
  links: NavItem[];
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
};
export default function PublicShell({
  name,
  links,
  header,
  footer,
  children,
}: Props) {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="bar">
        <nav aria-label="Main">
          <Link className="brand" href="/">
            <span className="brand-icon" aria-hidden="true">
              F/
            </span>
            {name}
          </Link>
          <div className="nav-links">
            <NavLinks links={links} />
          </div>
          {header}
        </nav>
      </header>
      <main id="content" className="page">
        {children}
      </main>
      <footer className="bar foot">
        {footer}
        <p>FinalityLedger / An educational settlement atlas</p>
        <p>
          Built by <a href="https://aileensuarez.dev">Aileen Suarez</a> ·{" "}
          <a href="https://codigoai.dev">CodigoAi</a> ·{" "}
          <a href="https://github.com/aileensuarez/finalityledger">Source ↗</a>
        </p>
      </footer>

    </>
  );
}
