"use client";

import { useSyncExternalStore } from "react";

const format = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/New_York",
});

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 1000);
  return () => clearInterval(id);
}

// The page is prerendered, so the server has no useful time to show.
export default function Clock() {
  const time = useSyncExternalStore(
    subscribe,
    () => format.format(Date.now()),
    () => "--:--",
  );
  return <>{time} NY</>;
}
