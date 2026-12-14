import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { absoluteUrl } from "../core/urls";
import { site } from "../core/site";
import { Slot } from "../generated/slots";
import "../core/frontend/styles/base.css";
import "../core/frontend/styles/theme.css";

export const viewport: Viewport = { themeColor: "#0b111c" };

export const metadata: Metadata = {
  icons: { icon: { url: absoluteUrl("/icon.svg"), type: "image/svg+xml" } },
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  robots: site.mode === "private" ? { index: false, follow: false } : undefined,
};

// Root layout: <html> and styles only. Nav and footer live in the (public) and (app) layouts.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <Slot name="site.head" />
      </head>
      <body>{children}</body>
    </html>
  );
}
