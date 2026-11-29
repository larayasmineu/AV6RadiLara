'use client';

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { mensagemDeErro } from "../lib/api";
import { estiloBotao, estiloInput } from "../lib/visual";
import { useAuth } from "../components/AuthProvider";
import Alerta from "../components/Alerta";

export default function LoginPage() {
  // variáveis de estado
  const [login, setLogin] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const { usuario, carregando, entrar, sair } = useAuth();
  const router = useRouter();

  // código executado ao enviar o formulário
  const aoEntrar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      await entrar(login.trim(), senha);
      // encaminha para a "raiz" (feed de anúncios)
      router.replace("/");
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-sm flex-1 px-4 py-12">
      <h1 className="mb-4 text-center text-4xl font-bold tracking-tight text-gray-900">Entrar</h1>

      {carregando && <p className="text-center text-gray-600">Carregando...</p>}

      {/* se já houver login, mostra o "logout" */}
      {!carregando && usuario && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-gray-200 bg-white p-6 shadow-lg">
          <p>Você está logado como <strong>{usuario.nome_usuario}</strong>.</p>
          <Link href="/" className="text-blue-600 underline hover:text-blue-900">Ir para os anúncios</Link>
          <button onClick={sair} className="cursor-pointer text-blue-600 underline hover:text-blue-900">Sair</button>
        </div>
      )}

      {!carregando && !usuario && (
        <form onSubmit={aoEntrar}
          className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6 shadow-lg">
          <Alerta tipo="erro" texto={erro} />
          <input type="text" placeholder="E-mail ou nome de usuário" value={login}
            onChange={(e) => setLogin(e.target.value)} required autoComplete="username"
            className={estiloInput} />
          <input type="password" placeholder="Senha" value={senha}
            onChange={(e) => setSenha(e.target.value)} required autoComplete="current-password"
            className={estiloInput} />
          <button type="submit" disabled={enviando} className={estiloBotao + " py-3"}>
            {enviando ? "Entrando..." : "Entrar"}
          </button>
          <p className="text-center text-sm text-gray-600">
            Ainda não tem conta?{" "}
            <Link href="/form_cadastro" className="text-blue-600 underline">Cadastre-se</Link>
          </p>
        </form>
      )}
    </main>
  );
}
