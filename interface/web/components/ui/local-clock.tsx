"use client";

import { useEffect, useState } from "react";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function getTzAbbrev(d: Date) {
  try {
    const parts = new Intl.DateTimeFormat(undefined, {
      timeZoneName: "short",
    }).formatToParts(d);
    return parts.find((p) => p.type === "timeZoneName")?.value ?? "";
  } catch {
    return "";
  }
}

function formatDate(d: Date) {
  // e.g. "Mon, May 14"
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function LocalClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    // Reserve space to avoid layout shift
    return (
      <div className="hidden sm:flex flex-col items-end leading-none">
        <span className="font-mono text-sm tabular-nums text-[var(--text)]">
          --:--:--
        </span>
        <span className="font-mono text-[10px] text-[var(--text-faint)] mt-0.5">
          —
        </span>
      </div>
    );
  }

  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(
    now.getSeconds()
  )}`;
  const date = formatDate(now);
  const tz = getTzAbbrev(now);

  return (
    <div
      className="hidden sm:flex flex-col items-end leading-none"
      title={`${date} · ${tz}`}
    >
      <span className="font-mono text-sm tabular-nums text-[var(--text)]">
        {time}
      </span>
      <span className="font-mono text-[10px] text-[var(--text-faint)] mt-0.5">
        {date}
        {tz ? ` · ${tz}` : ""}
      </span>
    </div>
  );
}
