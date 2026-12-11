import type { Metadata } from "next";
import ErrorPage from "../core/frontend/shell/ErrorPage";

export const metadata: Metadata = {
  title: "Access denied",
  robots: { index: false, follow: false },
};

// Shown when a page or action calls forbidden() from 'next/navigation'.
export default function Forbidden() {
  return (
    <ErrorPage
      code={403}
      title="Access denied"
      message="You don't have permission to see this page."
    />
  );
}
