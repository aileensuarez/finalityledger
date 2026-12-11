import type { ReactNode } from "react";
import { Slot } from "../../generated/slots";
import PublicShell from "../../core/frontend/shell/PublicShell";
import { navLinks } from "../nav";
import { site } from "../../core/site";

// Public pages: shared nav and footer, indexable by default (see core/site.ts).
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <PublicShell
      name={site.name}
      links={navLinks("public")}
      header={<Slot name="site.header" />}
      footer={<Slot name="site.footer" />}
    >
      {children}
    </PublicShell>
  );
}
