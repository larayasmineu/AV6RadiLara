'use client';

// PERFIL PÚBLICO de um jogador: nota, inventário, wishlist, anúncios e avaliações.
// O e-mail e o nick do Roblox NÃO aparecem aqui (contato só após aceite).

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api, formatarData, mensagemDeErro } from "../../lib/api";
import type { PerfilPublico } from "../../lib/tipos";
import CartaoAnuncio from "../../components/CartaoAnuncio";
import CartaoPetMini from "../../components/CartaoPetMini";
import Estrelas from "../../components/Estrelas";
import Alerta from "../../components/Alerta";

export default function PerfilDoJogador() {
  const { id } = useParams<{ id: string }>();
  const [perfil, setPerfil] = useState<PerfilPublico | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api<PerfilPublico>("/perfil/" + id)
      .then(setPerfil)
      .catch((e) => setErro(mensagemDeErro(e)));
  }, [id]);

  if (erro) {
    return (
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        <Alerta tipo="erro" texto={erro} />
      </main>
    );
  }
  if (!perfil) return <p className="p-8 text-gray-600">Carregando perfil...</p>;

  const secao = "rounded-xl border border-gray-200 bg-white p-5 shadow-sm";
  const titulo = "mb-3 text-xl font-bold text-gray-900";

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8">
      <header className={secao + " flex flex-col gap-2"}>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">{perfil.nome_usuario}</h1>
        <p><Estrelas nota={perfil.nota_media} total={perfil.total_avaliacoes} /></p>
        {perfil.bio && <p className="text-gray-800">{perfil.bio}</p>}
        <p className="text-sm text-gray-500">Membro desde {formatarData(perfil.data_cadastro)}</p>
      </header>

      <section className={secao}>
        <h2 className={titulo}>Anúncios ativos</h2>
        {perfil.anuncios_ativos.length === 0
          ? <p className="text-gray-600">Nenhum anúncio ativo no momento.</p>
          : <div className="grid gap-4 sm:grid-cols-2">
              {perfil.anuncios_ativos.map((a) => <CartaoAnuncio key={a.id} anuncio={a} />)}
            </div>}
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className={secao}>
          <h2 className={titulo}>Inventário ({perfil.inventario.length})</h2>
          {perfil.inventario.length === 0
            ? <p className="text-gray-600">Inventário vazio.</p>
            : <ul className="flex flex-col gap-3">
                {perfil.inventario.map((i) => <li key={i.id}><CartaoPetMini item={i} /></li>)}
              </ul>}
        </section>

        <section className={secao}>
          <h2 className={titulo}>Lista de desejos ({perfil.lista_desejos.length})</h2>
          {perfil.lista_desejos.length === 0
            ? <p className="text-gray-600">Nenhum pet procurado.</p>
            : <ul className="flex flex-col gap-2">
                {perfil.lista_desejos.map((d) => (
                  <li key={d.id} className="flex flex-wrap items-baseline gap-2">
                    <strong>{d.pet.nome}</strong>
                    <span className="text-sm text-gray-500">prioridade {d.prioridade.toLowerCase()}</span>
                    {d.observacao && <span className="text-sm text-gray-700">· {d.observacao}</span>}
                  </li>
                ))}
              </ul>}
        </section>
      </div>

      <section className={secao}>
        <h2 className={titulo}>Avaliações recebidas</h2>
        {perfil.avaliacoes.length === 0
          ? <p className="text-gray-600">Ainda sem avaliações.</p>
          : <ul className="flex flex-col gap-3">
              {perfil.avaliacoes.map((a) => (
                <li key={a.id} className="border-b border-gray-100 pb-3 last:border-0">
                  <p>
                    <span className="font-semibold text-amber-600">{"★".repeat(a.nota)}</span>{" "}
                    <Link href={"/perfil/" + a.avaliador.id} className="font-semibold text-blue-600 underline">
                      {a.avaliador.nome_usuario}
                    </Link>{" "}
                    <span className="text-sm text-gray-500">· {formatarData(a.data_avaliacao)}</span>
                  </p>
                  {a.comentario && <p className="text-gray-800">{a.comentario}</p>}
                </li>
              ))}
            </ul>}
      </section>
    </main>
  );
}
