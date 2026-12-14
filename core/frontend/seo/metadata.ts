import type { Metadata } from "next";
import { absoluteUrl } from "../../urls";
import { site } from "../../site";

type PageInfo = {
  title?: string;
  description: string;
  path: string;
  indexable?: boolean;
};

// Title, description, canonical URL and robots for one public page.
export function pageMetadata({
  title,
  description,
  path,
  indexable = true,
}: PageInfo): Metadata {
  const hidden = site.mode === "private" || !indexable;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: absoluteUrl(path) },
    robots: hidden ? { index: false, follow: false } : { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      title: title ?? site.name,
      description,
      url: absoluteUrl(path),
      type: "website",
      images: [
        {
          url: absoluteUrl("/social.png"),
          width: 1200,
          height: 630,
          alt: "FinalityLedger — blockchain finality and settlement atlas",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: title ?? site.name,
      description,
      images: [absoluteUrl("/social.png")],
    },
  };
}

export const aileenPerson = {
  "@type": "Person",
  "@id": "https://aileensuarez.dev/#person",
  name: "Aileen Suarez",
  alternateName: "Ai Suarez",
  url: "https://aileensuarez.dev/",
  sameAs: [
    "https://www.linkedin.com/in/aileensuarez/",
    "https://github.com/aileensuarez",
  ],
};
