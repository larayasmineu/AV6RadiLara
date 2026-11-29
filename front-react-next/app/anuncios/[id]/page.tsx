'use client';

// DETALHES DO ANÚNCIO (público). Quem está logado, e não é o dono,
// pode enviar uma proposta de troca pelo modal.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api, formatarData, mensagemDeErro } from "../../lib/api";
import type { Anuncio } from "../../lib/tipos";
import { COR_STATUS, ROTULO_STATUS, estiloBotao } from "../../lib/visual";
import { useAuth } from "../../components/AuthProvider";
import PetAvatar from "../../components/PetAvatar";
import BadgesPet from "../../components/BadgesPet";
import Estrelas from "../../components/Estrelas";
import Alerta from "../../components/Alerta";
import ModalProposta from "../../components/ModalProposta";

export default function DetalheAnuncio() {
  const { id } = useParams<{ id: string }>();
  const { usuario } = useAuth();

  const [anuncio, setAnuncio] = useState<Anuncio | null>(null);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [modalAberto, setModalAberto] = useState(false);

  const carregar = useCallback(() => {
    api<Anuncio>("/anuncios/" + id)
      .then((a) => { setAnuncio(a); setErro(""); })
      .catch((e) => setErro(mensagemDeErro(e)));
  }, [id]);

  useEffect(() => { carregar(); }, [carregar]);

  const aoEnviarProposta = () => {
    setModalAberto(false);
    setSucesso("Proposta enviada! Acompanhe a resposta no painel de propostas.");
    carregar();
  };

  if (erro && !anuncio) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        <Alerta tipo="erro" texto={erro} />
        <Link href="/" className="mt-4 inline-block text-blue-600 underline">← Voltar aos anúncios</Link>
      </main>
    );
  }
  if (!anuncio) return <p className="p-8 text-gray-600">Carregando anúncio...</p>;

  const item = anuncio.pet_usuario;
  const souDono = usuario?.id === anuncio.anunciante.id;

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      <Link href="/" className="text-blue-600 underline">← Voltar aos anúncios</Link>

      <article className="mt-4 flex flex-col gap-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <header className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <PetAvatar pet={item.pet} tamanho="lg" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">{anuncio.titulo}</h1>
              <span className={"rounded-full px-2.5 py-0.5 text-sm font-semibold " + COR_STATUS[anuncio.status]}>
                {ROTULO_STATUS[anuncio.status]}
              </span>
            </div>
            <p className="mt-1 text-lg text-gray-700">{item.rotulo}</p>
            <div className="mt-2"><BadgesPet item={item} /></div>
          </div>
        </header>

        {anuncio.descricao && (
          <p className="whitespace-pre-line text-gray-800">{anuncio.descricao}</p>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4 text-sm text-gray-600">
          <span>
            Anunciado por{" "}
            <Link href={"/perfil/" + anuncio.anunciante.id} className="font-semibold text-blue-600 underline">
              {anuncio.anunciante.nome_usuario}
            </Link>{" "}
            · <Estrelas nota={anuncio.anunciante.nota_media} />
          </span>
          <span>Publicado em {formatarData(anuncio.data_criacao)}</span>
        </footer>
      </article>

      <div className="mt-6 flex flex-col gap-3">
        <Alerta tipo="ok" texto={sucesso} />
        {sucesso && <Link href="/propostas" className="text-blue-600 underline">Ver minhas propostas</Link>}

        {/* quem pode fazer o quê */}
        {!usuario && anuncio.status === "Ativo" && (
          <p className="text-gray-700">
            <Link href="/form_login" className="font-semibold text-blue-600 underline">Entre</Link> ou{" "}
            <Link href="/form_cadastro" className="font-semibold text-blue-600 underline">cadastre-se</Link>{" "}
            para propor uma troca.
          </p>
        )}

        {usuario && souDono && (
          <p className="text-gray-700">
            Este é o seu anúncio.{" "}
            <Link href="/propostas" className="font-semibold text-blue-600 underline">Ver propostas recebidas</Link>
          </p>
        )}

        {usuario && !souDono && anuncio.status === "Ativo" && (
          <button onClick={() => setModalAberto(true)} className={estiloBotao + " self-start py-3"}>
            Propor troca
          </button>
        )}

        {anuncio.status !== "Ativo" && (
          <p className="text-gray-600">Este anúncio não está recebendo novas propostas.</p>
        )}
      </div>

      {usuario && !souDono && (
        <ModalProposta anuncio={anuncio} aberto={modalAberto}
          aoFechar={() => setModalAberto(false)} aoEnviada={aoEnviarProposta} />
      )}
    </main>
  );
}
