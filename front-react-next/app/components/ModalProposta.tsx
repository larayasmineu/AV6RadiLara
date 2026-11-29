'use client';

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { api, mensagemDeErro } from "../lib/api";
import type { Anuncio, ItemInventario } from "../lib/tipos";
import { estiloBotao, estiloBotaoSecundario, estiloInput } from "../lib/visual";
import Modal from "./Modal";
import Alerta from "./Alerta";
import CartaoPetMini from "./CartaoPetMini";

// Modal para enviar uma PROPOSTA DE TROCA: escolhe um ou mais pets do
// próprio inventário e escreve uma observação curta.
export default function ModalProposta({
  anuncio, aberto, aoFechar, aoEnviada,
}: { anuncio: Anuncio; aberto: boolean; aoFechar: () => void; aoEnviada: () => void }) {

  const [inventario, setInventario] = useState<ItemInventario[]>([]);
  const [selecionados, setSelecionados] = useState<number[]>([]);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [enviando, setEnviando] = useState(false);

  // ao abrir, busca o inventário de quem está logado
  useEffect(() => {
    if (!aberto) return;
    setErro("");
    setSelecionados([]);
    setMensagem("");
    setCarregando(true);
    api<ItemInventario[]>("/inventario")
      .then(setInventario)
      .catch((e) => setErro(mensagemDeErro(e)))
      .finally(() => setCarregando(false));
  }, [aberto]);

  const alternar = (id: number) =>
    setSelecionados((atual) => atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id]);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setErro("");
    if (selecionados.length === 0) {
      setErro("Selecione ao menos um pet para oferecer");
      return;
    }
    setEnviando(true);
    try {
      await api("/anuncios/" + anuncio.id + "/propostas", {
        corpo: { pet_usuario_ids: selecionados, mensagem_curta: mensagem.trim() || null },
      });
      aoEnviada();
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal titulo="Propor troca" aberto={aberto} aoFechar={aoFechar}>
      <p className="mb-4 text-gray-700">
        Você quer: <strong>{anuncio.pet_usuario.rotulo}</strong>
      </p>

      <form onSubmit={enviar} className="flex flex-col gap-4">
        <Alerta tipo="erro" texto={erro} />

        <fieldset>
          <legend className="mb-2 font-semibold text-gray-900">O que você oferece (do seu inventário)</legend>

          {carregando && <p className="text-gray-600">Carregando seu inventário...</p>}

          {!carregando && inventario.length === 0 && !erro && (
            <p className="text-gray-600">
              Seu inventário está vazio.{" "}
              <Link href="/meu_perfil" className="text-blue-600 underline">Cadastre seus pets</Link> para poder propor trocas.
            </p>
          )}

          <ul className="flex max-h-72 flex-col gap-2 overflow-y-auto">
            {inventario.map((item) => (
              <li key={item.id}>
                <label className={"flex cursor-pointer items-center gap-3 rounded-lg border p-2 " +
                  (selecionados.includes(item.id) ? "border-blue-500 bg-blue-50" : "border-gray-200")}>
                  <input type="checkbox" checked={selecionados.includes(item.id)}
                    onChange={() => alternar(item.id)} />
                  <CartaoPetMini item={item} />
                </label>
              </li>
            ))}
          </ul>
        </fieldset>

        <div>
          <label htmlFor="mensagem" className="mb-1 block font-semibold text-gray-900">
            Observação (opcional)
          </label>
          <textarea id="mensagem" value={mensagem} onChange={(e) => setMensagem(e.target.value)}
            maxLength={280} rows={3} placeholder="Ex.: Topa essa troca? Posso completar com mais um pet."
            className={estiloInput} />
          <p className="text-right text-xs text-gray-500">{mensagem.length}/280</p>
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={aoFechar} className={estiloBotaoSecundario}>Cancelar</button>
          <button type="submit" disabled={enviando || selecionados.length === 0} className={estiloBotao}>
            {enviando ? "Enviando..." : "Enviar proposta"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
