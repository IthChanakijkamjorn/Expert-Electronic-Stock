"use client";

import { useState } from "react";
import { publishBrandLogos } from "@/app/(app)/products/website-actions";
import { toast } from "./Toast";

type Labels = { button: string; busy: string; done: string; failed: string };

export function PublishLogosButton({ labels }: { labels: Labels }) {
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    const r = await publishBrandLogos();
    const bad = r.error ?? (r.failed.length ? r.failed.join(", ") : "");
    toast(bad ? "failed" : "done", bad ? `${labels.failed}: ${bad}` : `${labels.done} (${r.published})`);
    setBusy(false);
  }

  return (
    <button type="button" className="btn-ghost" disabled={busy} onClick={run}>
      🖼 {busy ? labels.busy : labels.button}
    </button>
  );
}
