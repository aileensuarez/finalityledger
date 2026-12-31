import { absoluteUrl, publicPath } from "../../core/urls";
import { site } from "../../core/site";

// Next's metadata route cannot express Content-Signal.
export function GET() {
  const rules = site.mode === "private"
    ? ["User-Agent: *", "Disallow: /"]
    : [
        "User-Agent: *",
        "Allow: /",
        "Disallow: " + publicPath("/api/"),
        "Content-Signal: ai-train=yes, search=yes, ai-input=yes",
        "Sitemap: " + absoluteUrl("/sitemap.xml"),
      ];
  return new Response(rules.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
