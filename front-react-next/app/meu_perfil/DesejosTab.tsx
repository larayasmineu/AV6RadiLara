'use client';

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, mensagemDeErro } from "../lib/api";
import { PRIORIDADES, type Desejo, type Pet } from "../lib/tipos";
import { estiloBotao, estiloBotaoPerigo, estiloInput } from "../lib/visual";
import Alerta from "../components/Alerta";
import SeletorDePet from "../components/SeletorDePet";
import PetAvatar from "../components/PetAvatar";

export default function DesejosTab() {
  const [desejos, setDesejos] = useState<Desejo[]>([]);
  const [catalogo, setCatalogo] = useState<Pet[]>([]);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [carregando, setCarregando] = useState(true);

  const [petId, setPetId] = useState("");
  const [prioridade, setPrioridade] = useState("Média");
  const [observacao, setObservacao] = useState("");
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setDesejos(await api<Desejo[]>("/lista-desejos"));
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

  const adicionar = async (e: FormEvent) => {
    e.preventDefault();
    setErro(""); setSucesso("");
    setSalvando(true);
    try {
      await api("/lista-desejos", {
        corpo: { pet_id: Number(petId), prioridade, observacao: observacao.trim() || null },
      });
      setSucesso("Pet adicionado à lista de desejos!");
      setPetId(""); setObservacao(""); setPrioridade("Média");
      await carregar();
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setSalvando(false);
    }
  };

  const mudarPrioridade = async (desejo: Desejo, nova: string) => {
    setErro("");
    try {
      await api("/lista-desejos/" + desejo.id, { metodo: "PUT", corpo: { prioridade: nova } });
      await carregar();
    } catch (err) {
      setErro(mensagemDeErro(err));
    }
  };

  const remover = async (desejo: Desejo) => {
    setErro(""); setSucesso("");
    try {
      await api("/lista-desejos/" + desejo.id, { metodo: "DELETE" });
      await carregar();
    } catch (err) {
      setErro(mensagemDeErro(err));
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Alerta tipo="erro" texto={erro} />
      <Alerta tipo="ok" texto={sucesso} />

      <form onSubmit={adicionar} className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900">Adicionar à lista de desejos</h2>
        <div>
          <label htmlFor="pet-desejo" className="mb-1 block font-medium">Pet que você procura</label>
          <SeletorDePet id="pet-desejo" pets={catalogo} valor={petId} aoMudar={setPetId}
            excluirIds={desejos.map((d) => d.pet.id)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="prioridade" className="mb-1 block font-medium">Prioridade</label>
            <select id="prioridade" value={prioridade} onChange={(e) => setPrioridade(e.target.value)} className={estiloInput}>
              {PRIORIDADES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="obs" className="mb-1 block font-medium">Observação (opcional)</label>
            <input id="obs" value={observacao} onChange={(e) => setObservacao(e.target.value)} maxLength={200}
              placeholder="Ex.: aceito Neon, preciso Fly Ride" className={estiloInput} />
          </div>
        </div>
        <button type="submit" disabled={salvando || !petId} className={estiloBotao + " self-start"}>
          {salvando ? "Salvando..." : "Adicionar"}
        </button>
      </form>

      <section>
        <h2 className="mb-3 text-xl font-bold text-gray-900">Meus desejos ({desejos.length})</h2>
        {carregando && <p className="text-gray-600">Carregando...</p>}
        {!carregando && desejos.length === 0 && (
          <p className="text-gray-600">Sua lista está vazia. No feed, você pode filtrar anúncios pelos pets que procura.</p>
        )}
        <ul className="flex flex-col gap-3">
          {desejos.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <PetAvatar pet={d.pet} tamanho="sm" />
              <div className="min-w-0 flex-1">
                <p className="font-bold text-gray-900">{d.pet.nome}</p>
                {d.observacao && <p className="text-sm text-gray-600">{d.observacao}</p>}
              </div>
              <select aria-label={"Prioridade de " + d.pet.nome} value={d.prioridade}
                onChange={(e) => mudarPrioridade(d, e.target.value)} className={estiloInput + " max-w-32"}>
                {PRIORIDADES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              <button onClick={() => remover(d)} className={estiloBotaoPerigo + " text-sm"}>Remover</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
