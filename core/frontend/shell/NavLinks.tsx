import Link from "next/link";

export type NavItem = { path: string; label: string; icon?: string };

// Menu links. Icons are SVG files from each feature's folder, checked and read at build time.
export default function NavLinks({ links }: { links: NavItem[] }) {
  return links.map((link) => (
    <Link key={link.path} href={link.path}>
      {link.icon && (
        <span
          className="nav-icon"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: link.icon }}
        />
      )}
      {link.label}
    </Link>
  ));
}
