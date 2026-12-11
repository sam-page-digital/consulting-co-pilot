"use client";

import { useState, useTransition } from "react";
import { resetDemo } from "@/lib/actions";

export function ResetButton() {
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  if (!confirm) return <button className="btn-ghost" onClick={() => setConfirm(true)}>Reset to starter data</button>;
  return (
    <span className="flex items-center gap-2 text-sm">
      Replace everything with the starter data?
      <button className="btn-dark btn-sm" disabled={pending} onClick={() => start(() => resetDemo())}>Reset</button>
      <button className="btn-quiet btn-sm" onClick={() => setConfirm(false)}>Cancel</button>
    </span>
  );
}
