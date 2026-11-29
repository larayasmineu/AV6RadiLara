'use client';

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, mensagemDeErro } from "../lib/api";
import { estiloBotao, estiloInput } from "../lib/visual";
import { useAuth } from "../components/AuthProvider";
import Alerta from "../components/Alerta";

export default function CadastroPage() {
  const [nomeUsuario, setNomeUsuario] = useState("");
  const [email, setEmail] = useState("");
  const [nickRoblox, setNickRoblox] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const { entrar } = useAuth();
  const router = useRouter();

  const aoCadastrar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErro("");

    if (senha !== confirmacao) {
      setErro("A confirmação da senha não confere");
      return;
    }

    setEnviando(true);
    try {
      await api("/registrar", {
        corpo: {
          nome_usuario: nomeUsuario.trim(),
          email: email.trim(),
          nick_roblox: nickRoblox.trim(),
          senha,
        },
      });
      // cadastro feito: já entra no sistema
      await entrar(email.trim(), senha);
      router.replace("/meu_perfil");
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-12">
      <h1 className="mb-4 text-center text-4xl font-bold tracking-tight text-gray-900">Criar conta</h1>

      <form onSubmit={aoCadastrar}
        className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6 shadow-lg">
        <Alerta tipo="erro" texto={erro} />

        <input type="text" placeholder="Nome de usuário (3 a 30 letras, números ou _)" value={nomeUsuario}
          onChange={(e) => setNomeUsuario(e.target.value)} required minLength={3} maxLength={30}
          pattern="[A-Za-z0-9_]+" autoComplete="username" className={estiloInput} />
        <input type="email" placeholder="E-mail" value={email}
          onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className={estiloInput} />
        <div>
          <input type="text" placeholder="Seu nick no Roblox" value={nickRoblox}
            onChange={(e) => setNickRoblox(e.target.value)} required maxLength={50} className={estiloInput} />
          <p className="mt-1 text-sm text-gray-500">
            É o seu contato para combinar a troca no jogo. Ele só é mostrado à outra pessoa
            depois que uma proposta for aceita.
          </p>
        </div>
        <input type="password" placeholder="Senha (mínimo 6 caracteres)" value={senha}
          onChange={(e) => setSenha(e.target.value)} required minLength={6} autoComplete="new-password"
          className={estiloInput} />
        <input type="password" placeholder="Confirme a senha" value={confirmacao}
          onChange={(e) => setConfirmacao(e.target.value)} required autoComplete="new-password"
          className={estiloInput} />

        <button type="submit" disabled={enviando} className={estiloBotao + " py-3"}>
          {enviando ? "Cadastrando..." : "Cadastrar"}
        </button>
        <p className="text-center text-sm text-gray-600">
          Já tem conta? <Link href="/form_login" className="text-blue-600 underline">Entrar</Link>
        </p>
      </form>
    </main>
  );
}
