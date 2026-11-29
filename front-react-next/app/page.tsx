'use client';

// FEED DE ANÚNCIOS (página inicial, pública): qualquer pessoa pode navegar,
// com filtros por raridade e pelos atributos Fly / Ride / Neon / Mega Neon.

import { useEffect, useState, type FormEvent } from "react";
import { api, mensagemDeErro } from "./lib/api";
import { RARIDADES, type PaginaDeAnuncios } from "./lib/tipos";
import { estiloBotao, estiloBotaoSecundario, estiloInput } from "./lib/visual";
import { useAuth } from "./components/AuthProvider";
import CartaoAnuncio from "./components/CartaoAnuncio";
import Alerta from "./components/Alerta";

export default function Feed() {
  const { usuario } = useAuth();

  // um "estado" para cada filtro
  const [raridade, setRaridade] = useState("");
  const [fly, setFly] = useState(false);
  const [ride, setRide] = useState(false);
  const [neon, setNeon] = useState(false);
  const [megaNeon, setMegaNeon] = useState(false);
  const [desejos, setDesejos] = useState(false);
  const [buscaDigitada, setBuscaDigitada] = useState("");
  const [busca, setBusca] = useState("");
  const [pagina, setPagina] = useState(1);

  const [dados, setDados] = useState<PaginaDeAnuncios | null>(null);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  // sempre que um filtro muda, voltamos para a página 1
  function filtrar(alteracao: () => void) {
    alteracao();
    setPagina(1);
  }

  useEffect(() => {
    let cancelado = false;

    const params = new URLSearchParams();
    if (raridade) params.set("raridade", raridade);
    if (fly) params.set("fly", "true");
    if (ride) params.set("ride", "true");
    if (neon) params.set("neon", "true");
    if (megaNeon) params.set("mega_neon", "true");
    if (busca) params.set("busca", busca);
    if (desejos && usuario) params.set("desejos", "true");
    params.set("pagina", String(pagina));

    setCarregando(true);
    api<PaginaDeAnuncios>("/anuncios?" + params.toString())
      .then((d) => { if (!cancelado) { setDados(d); setErro(""); } })
      .catch((e) => { if (!cancelado) setErro(mensagemDeErro(e)); })
      .finally(() => { if (!cancelado) setCarregando(false); });

    // se o filtro mudar antes da resposta chegar, ignoramos a resposta antiga
    return () => { cancelado = true; };
  }, [raridade, fly, ride, neon, megaNeon, desejos, busca, pagina, usuario]);

  const aoBuscar = (e: FormEvent) => {
    e.preventDefault();
    filtrar(() => setBusca(buscaDigitada.trim()));
  };

  const limpar = () => {
    setRaridade(""); setFly(false); setRide(false); setNeon(false);
    setMegaNeon(false); setDesejos(false); setBuscaDigitada(""); setBusca(""); setPagina(1);
  };

  const caixa = "flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2";

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <h1 className="mb-1 text-4xl font-bold tracking-tight text-gray-900">Anúncios de trocas</h1>
      <p className="mb-6 text-gray-600">
        Encontre o pet que você procura e envie uma proposta de troca. O contato (Roblox)
        só é liberado quando o dono aceita a proposta.
      </p>

      {/* FILTROS */}
      <section className="mb-6 flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <form onSubmit={aoBuscar} className="flex flex-col gap-2 sm:flex-row">
          <input type="search" value={buscaDigitada} onChange={(e) => setBuscaDigitada(e.target.value)}
            placeholder="Buscar por pet ou título (ex.: Shadow Dragon)" className={estiloInput} />
          <button type="submit" className={estiloBotao}>Buscar</button>
        </form>

        <div className="flex flex-wrap items-center gap-3">
          <select value={raridade} onChange={(e) => filtrar(() => setRaridade(e.target.value))}
            aria-label="Raridade" className={estiloInput + " sm:max-w-48"}>
            <option value="">Todas as raridades</option>
            {RARIDADES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>

          <label className={caixa}>
            <input type="checkbox" checked={fly} onChange={(e) => filtrar(() => setFly(e.target.checked))} /> Fly
          </label>
          <label className={caixa}>
            <input type="checkbox" checked={ride} onChange={(e) => filtrar(() => setRide(e.target.checked))} /> Ride
          </label>
          <label className={caixa}>
            <input type="checkbox" checked={neon} onChange={(e) => filtrar(() => setNeon(e.target.checked))} /> Neon
          </label>
          <label className={caixa}>
            <input type="checkbox" checked={megaNeon} onChange={(e) => filtrar(() => setMegaNeon(e.target.checked))} /> Mega Neon
          </label>

          {usuario && (
            <label className={caixa}>
              <input type="checkbox" checked={desejos} onChange={(e) => filtrar(() => setDesejos(e.target.checked))} />
              Só pets da minha lista de desejos
            </label>
          )}

          <button type="button" onClick={limpar} className={estiloBotaoSecundario}>Limpar filtros</button>
        </div>
      </section>

      <Alerta tipo="erro" texto={erro} />

      {carregando && !dados && <p className="text-gray-600">Carregando anúncios...</p>}

      {dados && dados.itens.length === 0 && !erro && (
        <p className="text-gray-600">Nenhum anúncio encontrado com esses filtros.</p>
      )}

      {dados && dados.itens.length > 0 && (
        <>
          <p className="mb-3 text-sm text-gray-600">{dados.total} anúncio(s) encontrado(s)</p>
          <div className={"grid gap-4 sm:grid-cols-2 lg:grid-cols-3 " + (carregando ? "opacity-60" : "")}>
            {dados.itens.map((a) => <CartaoAnuncio key={a.id} anuncio={a} />)}
          </div>

          {dados.paginas > 1 && (
            <div className="mt-6 flex items-center justify-center gap-4">
              <button className={estiloBotaoSecundario} disabled={pagina <= 1}
                onClick={() => setPagina(pagina - 1)}>← Anterior</button>
              <span className="text-gray-700">Página {dados.pagina} de {dados.paginas}</span>
              <button className={estiloBotaoSecundario} disabled={pagina >= dados.paginas}
                onClick={() => setPagina(pagina + 1)}>Próxima →</button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
