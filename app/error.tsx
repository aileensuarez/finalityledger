"use client";
import ErrorPage from "../core/frontend/shell/ErrorPage";

// Shown when something fails while rendering a page. Never print error.message: it can leak details.
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorPage
      code={500}
      title="Something went wrong"
      message="An unexpected error occurred. Please try again."
    >
      <p>
        <button type="button" onClick={reset}>
          Try again
        </button>
      </p>
      {error.digest && <p>Reference: {error.digest}</p>}
    </ErrorPage>
  );
}
