import type { Metadata } from "next";
import ErrorPage from "../core/frontend/shell/ErrorPage";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <ErrorPage
      code={404}
      title="Page not found"
      message="This page doesn't exist or has moved."
    />
  );
}
