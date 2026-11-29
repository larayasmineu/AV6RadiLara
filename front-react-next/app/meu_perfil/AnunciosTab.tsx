'use client';

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, formatarData, mensagemDeErro } from "../lib/api";
import type { Anuncio } from "../lib/tipos";
import { COR_STATUS, ROTULO_STATUS, estiloBotao, estiloBotaoPerigo, estiloBotaoSecundario } from "../lib/visual";
import Alerta from "../components/Alerta";
import CartaoPetMini from "../components/CartaoPetMini";

export default function AnunciosTab() {
  const [anuncios, setAnuncios] = useState<Anuncio[]>([]);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    try {
      setAnuncios(await api<Anuncio[]>("/meus-anuncios"));
      setErro("");
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const acao = async (anuncio: Anuncio, caminho: string, confirmacao: string) => {
    if (!window.confirm(confirmacao)) return;
    setErro("");
    try {
      await api("/anuncios/" + anuncio.id + "/" + caminho, { metodo: "POST" });
      await carregar();
    } catch (e) {
      setErro(mensagemDeErro(e));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Alerta tipo="erro" texto={erro} />
      {carregando && <p className="text-gray-600">Carregando...</p>}
      {!carregando && anuncios.length === 0 && (
        <p className="text-gray-600">Você ainda não publicou anúncios. Use o botão “Anunciar” no seu inventário.</p>
      )}

      {anuncios.map((a) => (
        <article key={a.id} className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <header className="flex flex-wrap items-start justify-between gap-2">
            <Link href={"/anuncios/" + a.id} className="text-lg font-bold text-gray-900 hover:underline">{a.titulo}</Link>
            <span className={"rounded-full px-2.5 py-0.5 text-sm font-semibold " + COR_STATUS[a.status]}>
              {ROTULO_STATUS[a.status]}
            </span>
          </header>
          <CartaoPetMini item={a.pet_usuario} />
          <p className="text-sm text-gray-500">
            Publicado em {formatarData(a.data_criacao)} · {a.qtd_propostas_pendentes} proposta(s) pendente(s)
          </p>

          <div className="flex flex-wrap gap-2">
            {a.status === "Ativo" && (
              <>
                <Link href="/propostas" className={estiloBotao + " text-sm"}>Ver propostas</Link>
                <button className={estiloBotaoPerigo + " text-sm"}
                  onClick={() => acao(a, "cancelar", "Cancelar este anúncio? As propostas pendentes serão recusadas.")}>
                  Cancelar anúncio
                </button>
              </>
            )}
            {a.status === "Negociando" && (
              <>
                <Link href="/propostas" className={estiloBotao + " text-sm"}>Ver contato e concluir</Link>
                <button className={estiloBotaoSecundario + " text-sm"}
                  onClick={() => acao(a, "reabrir", "Reabrir o anúncio? O aceite será desfeito.")}>
                  Reabrir anúncio
                </button>
              </>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
