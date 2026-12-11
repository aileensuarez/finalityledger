import type { Metadata } from "next";
import type { ReactNode } from "react";
import AppShell from "../../core/frontend/shell/AppShell";
import { navLinks } from "../nav";
import { appSession } from "../session";
import { site } from "../../core/site";

// App pages: sidebar shell, never indexed. Put logged-in and tool screens here.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { user, footer } = await appSession();
  return (
    <AppShell
      name={site.name}
      links={navLinks("app", user?.role)}
      footer={footer}
    >
      {children}
    </AppShell>
  );
}
