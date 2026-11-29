import type { Raridade, StatusAnuncio } from "./tipos";

// classes completas (o Tailwind só gera CSS para textos que aparecem inteiros no código)
export const COR_RARIDADE: Record<Raridade, string> = {
  "Comum": "bg-gray-200 text-gray-800",
  "Incomum": "bg-green-100 text-green-800",
  "Raro": "bg-blue-100 text-blue-800",
  "Ultra-Raro": "bg-purple-100 text-purple-800",
  "Lendário": "bg-amber-100 text-amber-800",
};

export const COR_AVATAR: Record<Raridade, string> = {
  "Comum": "bg-gray-400",
  "Incomum": "bg-green-500",
  "Raro": "bg-blue-500",
  "Ultra-Raro": "bg-purple-500",
  "Lendário": "bg-amber-500",
};

export const COR_STATUS: Record<string, string> = {
  Ativo: "bg-green-100 text-green-800",
  Negociando: "bg-yellow-100 text-yellow-800",
  Concluido: "bg-blue-100 text-blue-800",
  Cancelado: "bg-gray-200 text-gray-700",
  Pendente: "bg-yellow-100 text-yellow-800",
  Aceita: "bg-green-100 text-green-800",
  Recusada: "bg-red-100 text-red-800",
};

export const ROTULO_STATUS: Record<StatusAnuncio, string> = {
  Ativo: "Ativo",
  Negociando: "Negociando",
  Concluido: "Concluído",
  Cancelado: "Cancelado",
};

export const estiloInput =
  "w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200";

export const estiloBotao =
  "cursor-pointer rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white transition hover:bg-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50";

export const estiloBotaoSecundario =
  "cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 font-semibold text-gray-700 transition hover:bg-gray-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50";

export const estiloBotaoPerigo =
  "cursor-pointer rounded-lg bg-red-600 px-4 py-2 font-semibold text-white transition hover:bg-red-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50";
