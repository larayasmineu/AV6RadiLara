'use client';

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

export default function Menu() {
  const { usuario, carregando, sair } = useAuth();
  const router = useRouter();

  const aoSair = () => {
    sair();
    router.replace("/");
  };

  return (
    <nav className="bg-blue-600 p-4 text-white shadow">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <Link href="/" className="text-lg font-bold">🐾 Adopt Me Trocas</Link>

        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <li><Link href="/" className="hover:underline">Anúncios</Link></li>

          {/* links que dependem de login só aparecem para quem está logado */}
          {usuario && (
            <>
              <li><Link href="/meu_perfil" className="hover:underline">Meu perfil</Link></li>
              <li><Link href="/propostas" className="hover:underline">Propostas</Link></li>
            </>
          )}

          {!carregando && !usuario && (
            <>
              <li><Link href="/form_login" className="hover:underline">Entrar</Link></li>
              <li>
                <Link href="/form_cadastro"
                  className="rounded-lg bg-white px-3 py-1.5 font-semibold text-blue-700 hover:bg-blue-50">
                  Cadastrar
                </Link>
              </li>
            </>
          )}

          {usuario && (
            <li className="flex items-center gap-3">
              <span className="text-blue-100">Olá, {usuario.nome_usuario}</span>
              <button onClick={aoSair} className="cursor-pointer underline hover:text-blue-100">Sair</button>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
}
