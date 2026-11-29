'use client';

// Guarda "quem está logado" para todas as páginas.
// A token fica no localStorage (como no projeto base); aqui carregamos
// os dados do usuário (/me) quando a página abre.

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "../lib/api";
import type { UsuarioLogado } from "../lib/tipos";

type ContextoAuth = {
  usuario: UsuarioLogado | null;
  carregando: boolean;
  entrar: (login: string, senha: string) => Promise<void>;
  sair: () => void;
  recarregar: () => Promise<void>;
};

const Contexto = createContext<ContextoAuth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(null);
  const [carregando, setCarregando] = useState(true);

  const recarregar = useCallback(async () => {
    // useEffect + localStorage: só existe depois que a página é desenhada no navegador
    if (!localStorage.getItem("token")) {
      setUsuario(null);
      setCarregando(false);
      return;
    }
    try {
      setUsuario(await api<UsuarioLogado>("/me"));
    } catch {
      setUsuario(null);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    recarregar();
    // a função api() dispara este evento quando a token vence
    const aoMudar = () => { recarregar(); };
    window.addEventListener("auth-changed", aoMudar);
    return () => window.removeEventListener("auth-changed", aoMudar);
  }, [recarregar]);

  const entrar = useCallback(async (login: string, senha: string) => {
    const dados = await api<{ token: string; usuario: UsuarioLogado }>("/login", {
      corpo: { login, senha },
    });
    localStorage.setItem("token", dados.token);
    setUsuario(dados.usuario);
  }, []);

  const sair = useCallback(() => {
    localStorage.removeItem("token");
    setUsuario(null);
  }, []);

  return (
    <Contexto.Provider value={{ usuario, carregando, entrar, sair, recarregar }}>
      {children}
    </Contexto.Provider>
  );
}

export function useAuth(): ContextoAuth {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("useAuth precisa estar dentro do AuthProvider");
  return ctx;
}
