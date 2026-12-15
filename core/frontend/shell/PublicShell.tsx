import { publicPath } from '../../urls';
import ProjectFooter from './ProjectFooter';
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
        <ProjectFooter
          name={name}
          year={<CopyrightYear initialYear={new Date().getFullYear()} />}
          projectId="finalityledger"
          notesPath="/notes/building-a-blockchain-settlement-simulator-with-nextjs"
          about={{ label: "About the model", href: publicPath("/methodology") }}
          privacyHref={publicPath("/methodology#privacy")}
          projectLinks={[
            { label: "Simulator", href: publicPath("/simulator") },
          ]}
          sourceHref="https://github.com/aileensuarez/finalityledger"
        />
      </footer>

    </>
  );
}
