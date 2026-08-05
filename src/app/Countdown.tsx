"use client";

import { useEffect, useState } from "react";

const pad = (n: number) => Math.max(0, n).toString().padStart(2, "0");

/** Live HH:MM:SS countdown to the next weekly payout — a client island. */
export default function Countdown({ target }: { target: string }) {
  const end = new Date(target).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const diff = now === null ? 0 : Math.max(0, end - now);
  const hrs = Math.floor(diff / 3_600_000);
  const mins = Math.floor((diff % 3_600_000) / 60_000);
  const secs = Math.floor((diff % 60_000) / 1000);

  return (
    <span className="font-mono tabular-nums" suppressHydrationWarning>
      {pad(hrs)}
      <span className="text-white/40">:</span>
      {pad(mins)}
      <span className="text-white/40">:</span>
      {pad(secs)}
    </span>
  );
}
