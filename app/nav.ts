import { pages } from "../generated/features";

// Menu links for one area: pages with a `nav` number, in that order.
export function navLinks(area: "public" | "app", role?: string) {
  return pages
    .filter(
      (p) =>
        p.area === area && p.nav !== undefined && (!p.role || p.role === role),
    )
    .sort((a, b) => a.nav! - b.nav! || a.path.localeCompare(b.path))
    .map(({ path, label, icon }) => ({ path, label, icon }));
}
