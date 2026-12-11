import type { Metadata } from "next";
import ErrorPage from "../core/frontend/shell/ErrorPage";

export const metadata: Metadata = {
  title: "Sign in required",
  robots: { index: false, follow: false },
};

// Shown when a page or action calls unauthorized() from 'next/navigation'.
export default function Unauthorized() {
  return (
    <ErrorPage
      code={401}
      title="Sign in required"
      message="You need to sign in to see this page."
    />
  );
}
