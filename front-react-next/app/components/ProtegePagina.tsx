'use client';

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

// PROTEÇÃO DA PÁGINA: se ninguém estiver logado, manda para a tela de login
// (mesma ideia do projeto base, agora num componente reutilizável).
export default function ProtegePagina({ children }: { children: ReactNode }) {
  const { usuario, carregando } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!carregando && !usuario) router.replace("/form_login");
  }, [carregando, usuario, router]);

  if (carregando) return <p className="p-8 text-gray-600">Carregando...</p>;
  if (!usuario) return null;
  return <>{children}</>;
}
