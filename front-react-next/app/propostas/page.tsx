'use client';

// PAINEL DE PROPOSTAS: recebidas (nos meus anúncios) e enviadas (por mim).

import { useCallback, useEffect, useState } from "react";
import { api, mensagemDeErro } from "../lib/api";
import type { Proposta } from "../lib/tipos";
import ProtegePagina from "../components/ProtegePagina";
import CartaoProposta from "../components/CartaoProposta";
import Alerta from "../components/Alerta";

type Aba = "recebidas" | "enviadas";

function Painel() {
  const [aba, setAba] = useState<Aba>("recebidas");
  const [recebidas, setRecebidas] = useState<Proposta[]>([]);
  const [enviadas, setEnviadas] = useState<Proposta[]>([]);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    try {
      const [r, e] = await Promise.all([
        api<Proposta[]>("/propostas/recebidas"),
        api<Proposta[]>("/propostas/enviadas"),
      ]);
      setRecebidas(r);
      setEnviadas(e);
      setErro("");
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const lista = aba === "recebidas" ? recebidas : enviadas;
  const pendentesRecebidas = recebidas.filter((p) => p.status === "Pendente").length;

  const estiloAba = (ativa: boolean) =>
    "cursor-pointer rounded-t-lg px-4 py-2 font-semibold " +
    (ativa ? "bg-white text-blue-700 border border-b-0 border-gray-200" : "text-gray-600 hover:text-gray-900");

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
      <h1 className="mb-4 text-4xl font-bold tracking-tight text-gray-900">Propostas de troca</h1>

      <div role="tablist" className="mb-4 flex gap-2 border-b border-gray-200">
        <button role="tab" aria-selected={aba === "recebidas"} className={estiloAba(aba === "recebidas")}
          onClick={() => setAba("recebidas")}>
          Recebidas {pendentesRecebidas > 0 && (
            <span className="ml-1 rounded-full bg-red-600 px-2 text-xs text-white">{pendentesRecebidas}</span>
          )}
        </button>
        <button role="tab" aria-selected={aba === "enviadas"} className={estiloAba(aba === "enviadas")}
          onClick={() => setAba("enviadas")}>
          Enviadas
        </button>
      </div>

      <Alerta tipo="erro" texto={erro} />
      {carregando && <p className="text-gray-600">Carregando propostas...</p>}

      {!carregando && lista.length === 0 && !erro && (
        <p className="text-gray-600">
          {aba === "recebidas"
            ? "Você ainda não recebeu propostas nos seus anúncios."
            : "Você ainda não enviou propostas. Navegue pelos anúncios e proponha uma troca!"}
        </p>
      )}

      <div className="flex flex-col gap-4">
        {lista.map((p) => (
          <CartaoProposta key={p.id} proposta={p}
            modo={aba === "recebidas" ? "recebida" : "enviada"} aoAtualizar={carregar} />
        ))}
      </div>
    </main>
  );
}

export default function PaginaPropostas() {
  return <ProtegePagina><Painel /></ProtegePagina>;
}
