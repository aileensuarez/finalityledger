import Link from "next/link";
import type { ReactNode } from "react";
import NavLinks, { type NavItem } from "./NavLinks";

type Props = {
  name: string;
  links: NavItem[];
  footer?: ReactNode;
  children: ReactNode;
};

// Full-screen shell for tools and dashboards: sidebar, no footer. `footer` sits at the bottom of the sidebar.
export default function AppShell({ name, links, footer, children }: Props) {
  return (
    <div className="app">
      <aside className="side">
        <nav aria-label="App">
          <Link className="brand" href="/">
            {name}
          </Link>
          <NavLinks links={links} />
        </nav>
        {footer}
      </aside>
      <main className="work">{children}</main>
    </div>
  );
}
