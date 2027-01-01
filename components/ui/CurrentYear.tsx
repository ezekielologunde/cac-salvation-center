"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * The visitor's current year, for copyright lines. A prerendered page carries
 * the year it was built in, and React leaves suppressed mismatches as they are,
 * so the changing key replaces the span once the page has hydrated.
 */
export function CurrentYear() {
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false);
  return (
    <span key={inBrowser ? "browser" : "server"} suppressHydrationWarning>
      {new Date().getFullYear()}
    </span>
  );
}
