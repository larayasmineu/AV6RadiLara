'use client';

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { api, formatarData, mensagemDeErro } from "../lib/api";
import type { Proposta } from "../lib/tipos";
import {
  COR_STATUS, estiloBotao, estiloBotaoPerigo, estiloBotaoSecundario, estiloInput,
} from "../lib/visual";
import Alerta from "./Alerta";
import CartaoPetMini from "./CartaoPetMini";

// Um cartão do painel de propostas. O MESMO componente serve para as
// recebidas (sou o dono do anúncio) e as enviadas (sou o ofertante).
export default function CartaoProposta({
  proposta, modo, aoAtualizar,
}: { proposta: Proposta; modo: "recebida" | "enviada"; aoAtualizar: () => void }) {

  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [nota, setNota] = useState("5");
  const [comentario, setComentario] = useState("");

  const recebida = modo === "recebida";
  const outraPessoa = recebida ? proposta.ofertante : proposta.anunciante;

  // executa uma ação (aceitar, recusar, concluir...) e recarrega o painel
  const executar = async (caminho: string, confirmacao?: string) => {
    if (confirmacao && !window.confirm(confirmacao)) return;
    setErro("");
    setOcupado(true);
    try {
      await api(caminho, { metodo: "POST" });
      aoAtualizar();
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setOcupado(false);
    }
  };

  const avaliar = async (e: FormEvent) => {
    e.preventDefault();
    setErro("");
    setOcupado(true);
    try {
      await api("/propostas/" + proposta.id + "/avaliacoes", {
        corpo: { nota: Number(nota), comentario: comentario.trim() || null },
      });
      aoAtualizar();
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setOcupado(false);
    }
  };

  // o contato liberado é o da OUTRA pessoa
  const nickDaOutraPessoa = proposta.contato
    ? (recebida ? proposta.contato.ofertante_nick_roblox : proposta.contato.anunciante_nick_roblox)
    : null;

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm text-gray-500">
            {recebida ? "Proposta de" : "Proposta para"}{" "}
            <Link href={"/perfil/" + outraPessoa.id} className="font-semibold text-blue-600 underline">
              {outraPessoa.nome_usuario}
            </Link>{" "}
            · {formatarData(proposta.data_proposta)}
          </p>
          <Link href={"/anuncios/" + proposta.anuncio.id} className="text-lg font-bold text-gray-900 hover:underline">
            {proposta.anuncio.titulo}
          </Link>
        </div>
        <span className={"rounded-full px-2.5 py-0.5 text-sm font-semibold " + COR_STATUS[proposta.status]}>
          {proposta.status}
        </span>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">
            {recebida ? "Seu pet anunciado" : "Pet que você quer"}
          </h3>
          <CartaoPetMini item={proposta.anuncio.pet_usuario} />
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">
            {recebida ? "Oferecido a você" : "Você oferece"}
          </h3>
          <ul className="flex flex-col gap-2">
            {proposta.pets_oferecidos.map((p) => (
              <li key={p.id}><CartaoPetMini item={p} /></li>
            ))}
          </ul>
        </div>
      </div>

      {proposta.mensagem_curta && (
        <blockquote className="rounded-lg bg-gray-50 p-3 text-gray-800">
          “{proposta.mensagem_curta}”
        </blockquote>
      )}

      {/* CONTATO: só aparece depois que a proposta foi aceita */}
      {proposta.contato && nickDaOutraPessoa && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-green-900">
          <p className="font-semibold">Contato liberado! 🎉</p>
          <p>
            Procure <strong>{outraPessoa.nome_usuario}</strong> no Roblox:{" "}
            <strong className="select-all">{nickDaOutraPessoa}</strong> e combinem a troca dentro do jogo.
          </p>
        </div>
      )}

      <Alerta tipo="erro" texto={erro} />

      {/* AÇÕES do dono do anúncio */}
      {recebida && proposta.status === "Pendente" && (
        <div className="flex flex-wrap gap-3">
          <button disabled={ocupado} className={estiloBotao}
            onClick={() => executar("/propostas/" + proposta.id + "/aceitar",
              "Aceitar esta proposta? As outras propostas pendentes deste anúncio serão recusadas.")}>
            Aceitar
          </button>
          <button disabled={ocupado} className={estiloBotaoPerigo}
            onClick={() => executar("/propostas/" + proposta.id + "/recusar")}>
            Recusar
          </button>
        </div>
      )}

      {recebida && proposta.status === "Aceita" && proposta.anuncio.status === "Negociando" && (
        <div className="flex flex-wrap items-center gap-3">
          <button disabled={ocupado} className={estiloBotao}
            onClick={() => executar("/anuncios/" + proposta.anuncio.id + "/concluir",
              "Confirma que a troca já foi feita no jogo? Os pets mudarão de inventário.")}>
            Concluir troca
          </button>
          <button disabled={ocupado} className={estiloBotaoSecundario}
            onClick={() => executar("/anuncios/" + proposta.anuncio.id + "/reabrir",
              "Reabrir o anúncio? O aceite será desfeito e o contato deixará de ser exibido.")}>
            Não deu certo: reabrir anúncio
          </button>
        </div>
      )}

      {!recebida && proposta.status === "Aceita" && proposta.anuncio.status === "Negociando" && (
        <p className="text-sm text-gray-600">
          Combinem a troca no jogo. Quando o dono do anúncio concluir, a avaliação será liberada.
        </p>
      )}

      {/* AVALIAÇÃO MÚTUA: liberada depois da troca concluída */}
      {proposta.pode_avaliar && (
        <form onSubmit={avaliar} className="flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="font-semibold text-amber-900">Avalie {outraPessoa.nome_usuario}</p>
          <div className="flex items-center gap-3">
            <label htmlFor={"nota-" + proposta.id} className="font-medium">Nota</label>
            <select id={"nota-" + proposta.id} value={nota} onChange={(e) => setNota(e.target.value)}
              className={estiloInput + " max-w-32"}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)} ({n})</option>)}
            </select>
          </div>
          <textarea value={comentario} onChange={(e) => setComentario(e.target.value)} maxLength={500}
            rows={2} placeholder="Comentário (opcional)" className={estiloInput} />
          <button type="submit" disabled={ocupado} className={estiloBotao + " self-start"}>Enviar avaliação</button>
        </form>
      )}
      {proposta.ja_avaliou && (
        <p className="text-sm text-gray-600">✔ Você já avaliou esta troca.</p>
      )}
    </article>
  );
}
