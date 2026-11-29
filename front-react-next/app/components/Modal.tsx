'use client';

import { useEffect, type ReactNode } from "react";

export default function Modal({
  titulo, aberto, aoFechar, children,
}: { titulo: string; aberto: boolean; aoFechar: () => void; children: ReactNode }) {

  // fecha com a tecla Esc
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => { if (e.key === "Escape") aoFechar(); };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberto, aoFechar]);

  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onClick={aoFechar}>
      <div role="dialog" aria-modal="true" aria-label={titulo}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-2xl font-bold text-gray-900">{titulo}</h2>
          <button onClick={aoFechar} aria-label="Fechar"
            className="cursor-pointer text-2xl leading-none text-gray-500 hover:text-gray-800">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
