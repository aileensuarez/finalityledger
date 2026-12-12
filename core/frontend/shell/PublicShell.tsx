import CopyrightYear from '../components/CopyrightYear';
import Link from "next/link";
import type { ReactNode } from "react";
import type { NavItem } from "./NavLinks";
import ResponsiveNavigation from "./ResponsiveNavigation";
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
          <ResponsiveNavigation links={links} />
          {header}
        </nav>
      </header>
      <main id="content" className="page">
        {children}
      </main>
      <footer className="bar foot">
        {footer}
        <p>© <CopyrightYear initialYear={new Date().getFullYear()} /> {name}</p>
        <p>
          Built by <a href="https://aileensuarez.dev">Aileen Suarez</a> ·{" "}
          <a href="https://codigoai.dev">CodigoAi</a> ·{" "}
          <a href="https://github.com/aileensuarez/finalityledger">Source ↗</a>
        </p>
        <p className="project-links"><a href="https://codigoai.dev/projects">All projects</a> · <a href="https://codigoai.dev/notes/finalityledger">Engineering Notes</a> · <a href="https://codigoai.dev/project-enquiry?project=finalityledger">Contact engineer</a></p>
      </footer>

    </>
  );
}
