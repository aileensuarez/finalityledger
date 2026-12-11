"use client";
import "../core/frontend/styles/base.css";
import "../core/frontend/styles/theme.css";
import ErrorPage from "../core/frontend/shell/ErrorPage";

// Last resort: replaces the whole page when the root layout itself fails, so it brings its own <html>.
export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  return (
    <html lang="en">
      <body>
        <ErrorPage
          code={500}
          title="Something went wrong"
          message="An unexpected error occurred. Please try again later."
        >
          {error.digest && <p>Reference: {error.digest}</p>}
        </ErrorPage>
      </body>
    </html>
  );
}
