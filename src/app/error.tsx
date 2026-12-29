"use client";

import type { ErrorInfo } from "next/error";

/** Shown when the app itself goes wrong. What the owner can put right is shown on the screen it's about. */
export default function ErrorPage({ retry }: ErrorInfo) {
  return (
    <>
      <h1>Something went wrong</h1>
      <p role="alert">
        This is a fault in the app, not in what you entered. Check whether your last change was
        saved before you enter it again.
      </p>
      <button type="button" className="button" onClick={retry}>
        Try again
      </button>
    </>
  );
}
