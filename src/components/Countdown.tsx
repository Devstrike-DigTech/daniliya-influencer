"use client";

import { useEffect, useState } from "react";

/** Ticking HH : MM : SS countdown from an initial seconds value. */
export default function Countdown({
  seconds,
  className,
}: {
  seconds: number;
  className?: string;
}) {
  const [s, setS] = useState(seconds);

  useEffect(() => {
    const t = setInterval(() => setS((v) => (v > 0 ? v - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  const pad = (n: number) => String(n).padStart(2, "0");
  const hh = pad(Math.floor(s / 3600));
  const mm = pad(Math.floor((s % 3600) / 60));
  const ss = pad(s % 60);

  return (
    <span className={className} suppressHydrationWarning>
      {hh} : {mm} : {ss}
    </span>
  );
}
