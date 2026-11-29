'use client';

// MEU PERFIL: inventário (mochila), lista de desejos, meus anúncios e meus dados.

import { useState } from "react";
import ProtegePagina from "../components/ProtegePagina";
import InventarioTab from "./InventarioTab";
import DesejosTab from "./DesejosTab";
import AnunciosTab from "./AnunciosTab";
import DadosTab from "./DadosTab";

const ABAS = [
  { id: "inventario", rotulo: "Inventário" },
  { id: "desejos", rotulo: "Lista de desejos" },
  { id: "anuncios", rotulo: "Meus anúncios" },
  { id: "dados", rotulo: "Meus dados" },
] as const;

type IdAba = (typeof ABAS)[number]["id"];

function Conteudo() {
  const [aba, setAba] = useState<IdAba>("inventario");

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
      <h1 className="mb-4 text-4xl font-bold tracking-tight text-gray-900">Meu perfil</h1>

      <div role="tablist" className="mb-6 flex flex-wrap gap-2 border-b border-gray-200">
        {ABAS.map((a) => (
          <button key={a.id} role="tab" aria-selected={aba === a.id} onClick={() => setAba(a.id)}
            className={"cursor-pointer rounded-t-lg px-4 py-2 font-semibold " +
              (aba === a.id
                ? "border border-b-0 border-gray-200 bg-white text-blue-700"
                : "text-gray-600 hover:text-gray-900")}>
            {a.rotulo}
          </button>
        ))}
      </div>

      {aba === "inventario" && <InventarioTab />}
      {aba === "desejos" && <DesejosTab />}
      {aba === "anuncios" && <AnunciosTab />}
      {aba === "dados" && <DadosTab />}
    </main>
  );
}

export default function MeuPerfil() {
  return <ProtegePagina><Conteudo /></ProtegePagina>;
}
