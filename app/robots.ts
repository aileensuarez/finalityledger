import type { MetadataRoute } from "next";
import { absoluteUrl, publicPath } from "../core/urls";
import { site } from "../core/site";

export default function robots(): MetadataRoute.Robots {
  if (site.mode === "private")
    return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: [publicPath("/api/")] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
