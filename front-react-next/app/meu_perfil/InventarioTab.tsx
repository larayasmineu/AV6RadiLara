'use client';

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { api, mensagemDeErro } from "../lib/api";
import { IDADES, type Anuncio, type ItemInventario, type Pet } from "../lib/tipos";
import { estiloBotao, estiloBotaoPerigo, estiloBotaoSecundario, estiloInput } from "../lib/visual";
import Alerta from "../components/Alerta";
import Modal from "../components/Modal";
import SeletorDePet from "../components/SeletorDePet";
import PetAvatar from "../components/PetAvatar";
import BadgesPet from "../components/BadgesPet";

export default function InventarioTab() {
  const [itens, setItens] = useState<ItemInventario[]>([]);
  const [catalogo, setCatalogo] = useState<Pet[]>([]);
  const [emAnuncio, setEmAnuncio] = useState<Set<number>>(new Set());
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [carregando, setCarregando] = useState(true);

  // formulário de novo item
  const [petId, setPetId] = useState("");
  const [idade, setIdade] = useState("Adulto");
  const [neon, setNeon] = useState(false);
  const [megaNeon, setMegaNeon] = useState(false);
  const [fly, setFly] = useState(false);
  const [ride, setRide] = useState(false);
  const [salvando, setSalvando] = useState(false);

  // modal "Anunciar"
  const [anunciando, setAnunciando] = useState<ItemInventario | null>(null);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");

  const carregar = useCallback(async () => {
    try {
      const [inv, anuncios] = await Promise.all([
        api<ItemInventario[]>("/inventario"),
        api<Anuncio[]>("/meus-anuncios"),
      ]);
      setItens(inv);
      // pets que já estão presos a um anúncio em aberto
      setEmAnuncio(new Set(
        anuncios.filter((a) => a.status === "Ativo" || a.status === "Negociando")
          .map((a) => a.pet_usuario.id)));
      setErro("");
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
    api<Pet[]>("/pets").then(setCatalogo).catch((e) => setErro(mensagemDeErro(e)));
  }, [carregar]);

  const petEscolhido = catalogo.find((p) => String(p.id) === petId);
  const ehOvo = petEscolhido?.categoria === "Ovo";

  // Neon e Mega Neon são excludentes: marcar um desmarca o outro
  const marcarNeon = (v: boolean) => { setNeon(v); if (v) setMegaNeon(false); };
  const marcarMega = (v: boolean) => { setMegaNeon(v); if (v) setNeon(false); };

  const adicionar = async (e: FormEvent) => {
    e.preventDefault();
    setErro(""); setSucesso("");
    setSalvando(true);
    try {
      await api("/inventario", {
        corpo: {
          pet_id: Number(petId),
          idade: ehOvo ? "Recém-nascido" : idade,
          is_neon: !ehOvo && neon,
          is_mega_neon: !ehOvo && megaNeon,
          is_fly: !ehOvo && fly,
          is_ride: !ehOvo && ride,
        },
      });
      setSucesso("Pet adicionado ao inventário!");
      setPetId(""); setNeon(false); setMegaNeon(false); setFly(false); setRide(false);
      await carregar();
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setSalvando(false);
    }
  };

  const remover = async (item: ItemInventario) => {
    if (!window.confirm("Remover " + item.rotulo + " do inventário?")) return;
    setErro(""); setSucesso("");
    try {
      await api("/inventario/" + item.id, { metodo: "DELETE" });
      await carregar();
    } catch (err) {
      setErro(mensagemDeErro(err));
    }
  };

  const abrirAnuncio = (item: ItemInventario) => {
    setAnunciando(item);
    setTitulo("");
    setDescricao("");
    setErro("");
  };

  const publicar = async (e: FormEvent) => {
    e.preventDefault();
    if (!anunciando) return;
    setSalvando(true);
    try {
      const anuncio = await api<Anuncio>("/anuncios", {
        corpo: {
          pet_usuario_id: anunciando.id,
          titulo: titulo.trim() || null,
          descricao: descricao.trim() || null,
        },
      });
      setAnunciando(null);
      setSucesso("Anúncio publicado! (id " + anuncio.id + ")");
      await carregar();
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setSalvando(false);
    }
  };

  const caixa = "flex cursor-pointer items-center gap-2";

  return (
    <div className="flex flex-col gap-6">
      <Alerta tipo="erro" texto={erro} />
      <Alerta tipo="ok" texto={sucesso} />

      {/* FORMULÁRIO: cadastrar pet no inventário */}
      <form onSubmit={adicionar} className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900">Adicionar pet ao inventário</h2>

        <div>
          <label htmlFor="pet" className="mb-1 block font-medium">Pet</label>
          <SeletorDePet id="pet" pets={catalogo} valor={petId} aoMudar={setPetId} />
        </div>

        {!ehOvo && (
          <>
            <div>
              <label htmlFor="idade" className="mb-1 block font-medium">Idade</label>
              <select id="idade" value={idade} onChange={(e) => setIdade(e.target.value)} className={estiloInput}>
                {IDADES.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <label className={caixa}><input type="checkbox" checked={neon} onChange={(e) => marcarNeon(e.target.checked)} /> Neon</label>
              <label className={caixa}><input type="checkbox" checked={megaNeon} onChange={(e) => marcarMega(e.target.checked)} /> Mega Neon</label>
              <label className={caixa}><input type="checkbox" checked={fly} onChange={(e) => setFly(e.target.checked)} /> Fly</label>
              <label className={caixa}><input type="checkbox" checked={ride} onChange={(e) => setRide(e.target.checked)} /> Ride</label>
            </div>
          </>
        )}
        {ehOvo && <p className="text-sm text-gray-600">Ovos não têm idade nem poções.</p>}

        <button type="submit" disabled={salvando || !petId} className={estiloBotao + " self-start"}>
          {salvando ? "Salvando..." : "Adicionar"}
        </button>
      </form>

      {/* LISTA DO INVENTÁRIO */}
      <section>
        <h2 className="mb-3 text-xl font-bold text-gray-900">Meu inventário ({itens.length})</h2>
        {carregando && <p className="text-gray-600">Carregando...</p>}
        {!carregando && itens.length === 0 && (
          <p className="text-gray-600">Seu inventário está vazio. Adicione seu primeiro pet acima.</p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          {itens.map((item) => {
            const preso = emAnuncio.has(item.id);
            return (
              <article key={item.id} className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <PetAvatar pet={item.pet} />
                  <div className="min-w-0">
                    <p className="truncate font-bold text-gray-900">{item.rotulo}</p>
                    <BadgesPet item={item} />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {preso
                    ? <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">Em anúncio</span>
                    : <button onClick={() => abrirAnuncio(item)} className={estiloBotao + " text-sm"}>Anunciar</button>}
                  <button onClick={() => remover(item)} disabled={preso}
                    className={estiloBotaoPerigo + " text-sm"}>Remover</button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* MODAL: publicar anúncio */}
      <Modal titulo="Publicar anúncio" aberto={anunciando !== null} aoFechar={() => setAnunciando(null)}>
        {anunciando && (
          <form onSubmit={publicar} className="flex flex-col gap-4">
            <p className="text-gray-700">Pet anunciado: <strong>{anunciando.rotulo}</strong></p>
            <div>
              <label htmlFor="titulo" className="mb-1 block font-medium">Título (opcional)</label>
              <input id="titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={120}
                placeholder={"Trocando " + anunciando.rotulo} className={estiloInput} />
            </div>
            <div>
              <label htmlFor="descricao" className="mb-1 block font-medium">Descrição (opcional)</label>
              <textarea id="descricao" value={descricao} onChange={(e) => setDescricao(e.target.value)}
                maxLength={1000} rows={4} placeholder="O que você procura em troca?" className={estiloInput} />
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setAnunciando(null)} className={estiloBotaoSecundario}>Cancelar</button>
              <button type="submit" disabled={salvando} className={estiloBotao}>
                {salvando ? "Publicando..." : "Publicar"}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <p className="text-sm text-gray-500">
        Veja seus anúncios na aba “Meus anúncios” ou no <Link href="/" className="underline">feed</Link>.
      </p>
    </div>
  );
}
