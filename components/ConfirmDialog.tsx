"use client";
import { useEffect } from "react";

export type ConfirmState = { title: string; body?: string; ok: string; danger?: boolean; run: () => void } | null;

export default function ConfirmDialog({ state, onClose }: { state: ConfirmState; onClose: () => void }) {
  useEffect(() => {
    if (!state) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [state, onClose]);

  if (!state) return null;
  return (
    <div role="alertdialog" aria-modal="true" aria-labelledby="cd-title" onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center">
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
        <h3 id="cd-title" className="font-display text-lg font-bold text-plum-deep">{state.title}</h3>
        {state.body && <p className="mt-1.5 text-sm leading-relaxed text-muted">{state.body}</p>}
        <div className="mt-5 flex gap-2">
          <button autoFocus={!!state.danger} onClick={onClose} className="h-11 flex-1 rounded-xl border border-line text-sm font-medium active:scale-95">
            ยกเลิก
          </button>
          <button
            autoFocus={!state.danger}
            onClick={() => { onClose(); state.run(); }}
            className={`h-11 flex-1 rounded-xl text-sm font-medium text-white active:scale-95 ${state.danger ? "bg-red-600" : "bg-plum"}`}
          >
            {state.ok}
          </button>
        </div>
      </div>
    </div>
  );
}
