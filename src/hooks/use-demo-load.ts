"use client";

import * as React from "react";

/**
 * Simulates the network round-trip a real API would cost, so skeleton states
 * are exercised in the demo instead of flashing past. Also keeps every
 * dashboard client-only, which avoids SSR/CSR drift on relative timestamps.
 */
export function useDemoLoad<T>(factory: () => T, delay = 620) {
  const [data, setData] = React.useState<T | null>(null);
  const ref = React.useRef(factory);
  ref.current = factory;

  React.useEffect(() => {
    let alive = true;
    const timer = setTimeout(() => {
      if (alive) setData(ref.current());
    }, delay);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [delay]);

  return { data, loading: data === null } as
    | { data: T; loading: false }
    | { data: null; loading: true };
}

/** Same idea for one-off async actions (submit, send, sync). */
export function usePending() {
  const [pending, setPending] = React.useState(false);

  const run = React.useCallback(async (ms = 900) => {
    setPending(true);
    await new Promise((resolve) => setTimeout(resolve, ms));
    setPending(false);
  }, []);

  return { pending, run, setPending };
}
