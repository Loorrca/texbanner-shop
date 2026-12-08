"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Anonymous page-view beacon for the visitor statistics in /admin/visitors.
 * Sends the path (and, on the first page, where the visitor came from). No cookie, no storage.
 */
function send(body: object) {
  const data = JSON.stringify(body);
  try {
    if (navigator.sendBeacon?.("/api/v", new Blob([data], { type: "application/json" }))) return;
  } catch {}
  fetch("/api/v", { method: "POST", body: data, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
}

export function VisitTracker() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    const isFirst = first.current;
    first.current = false;
    send({
      t: "view",
      p: pathname.slice(0, 300),
      q: isFirst ? location.search.slice(0, 500) : "",
      r: isFirst ? document.referrer.slice(0, 500) : "",
    });
  }, [pathname]);

  useEffect(() => {
    // Tells the server when the visitor leaves, so the time spent on the last page is known.
    const onHide = () => document.visibilityState === "hidden" && send({ t: "leave" });
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, []);

  return null;
}
