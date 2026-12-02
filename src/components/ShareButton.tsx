"use client";

import { useState, useTransition } from "react";
import { createShare } from "@/app/(app)/products/file-actions";
import { toast } from "./Toast";

export function ShareButton({
  path,
  fileName,
  labels,
}: {
  path: string;
  fileName: string;
  labels: { share: string; days: string; hours: string; create: string; copy: string; copied: string; failed: string };
}) {
  const [open, setOpen] = useState(false);
  const [days, setDays] = useState(168);
  const [url, setUrl] = useState("");
  const [state, setState] = useState<"" | "copied" | "failed">("");
  const [pending, start] = useTransition();

  function create() {
    setState("");
    start(async () => {
      try {
        const token = await createShare(path, fileName, days);
        setUrl(`${window.location.origin}/s/${token}`);
        toast("done");
      } catch {
        setState("failed");
        toast("failed", labels.failed);
      }
    });
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="font-semibold text-navy underline">
        {labels.share}
      </button>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-2">
      <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="input w-auto py-1">
        {[1, 6, 24, 72, 168, 720, 2160].map((h) => (
          <option key={h} value={h}>{h < 24 ? `${h} ${labels.hours}` : `${h / 24} ${labels.days}`}</option>
        ))}
      </select>
      <button type="button" onClick={create} disabled={pending} className="btn-ghost py-1">
        {labels.create}
      </button>
      {url && (
        <>
          <input readOnly value={url} onFocus={(e) => e.target.select()} className="input w-56 py-1" />
          <button
            type="button"
            className="font-semibold text-navy underline"
            onClick={() =>
              navigator.clipboard.writeText(url).then(
                () => {
                  setState("copied");
                  toast("copied", labels.copied);
                },
                () => toast("failed"),
              )
            }
          >
            {state === "copied" ? labels.copied : labels.copy}
          </button>
        </>
      )}
      {state === "failed" && <span className="text-red-600">{labels.failed}</span>}
    </span>
  );
}
