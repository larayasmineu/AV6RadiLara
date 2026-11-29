// Função única para falar com o backend Flask.
// - monta a URL a partir de NEXT_PUBLIC_API_URL (variável de ambiente)
// - envia a TOKEN (guardada no localStorage) no cabeçalho Authorization
// - transforma erros da API em exceções com a mensagem em português

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export class ErroApi extends Error {
  status: number;
  constructor(mensagem: string, status: number) {
    super(mensagem);
    this.status = status;
  }
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

type Opcoes = { metodo?: string; corpo?: unknown };

export async function api<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
  const headers: Record<string, string> = {};
  const temCorpo = opcoes.corpo !== undefined;
  if (temCorpo) headers["Content-Type"] = "application/json";

  const token = getToken();
  if (token) headers["Authorization"] = "Bearer " + token;

  let resposta: Response;
  try {
    resposta = await fetch(API + caminho, {
      method: opcoes.metodo ?? (temCorpo ? "POST" : "GET"),
      headers,
      body: temCorpo ? JSON.stringify(opcoes.corpo) : undefined,
      cache: "no-store",
    });
  } catch {
    // acontece, por exemplo, se o backend estiver desligado
    throw new ErroApi("Não foi possível conectar-se ao backend (" + API + ")", 0);
  }

  let dados: { resultado?: string; detalhes?: unknown } | null = null;
  try {
    dados = await resposta.json();
  } catch {
    dados = null;
  }

  if (!resposta.ok || dados?.resultado !== "ok") {
    // token vencida ou inválida: esquece o login
    if (resposta.status === 401 && token) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("auth-changed"));
    }
    const mensagem =
      typeof dados?.detalhes === "string" ? dados.detalhes : "Erro inesperado (código " + resposta.status + ")";
    throw new ErroApi(mensagem, resposta.status);
  }
  return dados.detalhes as T;
}

export function mensagemDeErro(e: unknown): string {
  return e instanceof Error ? e.message : "Algo deu errado!";
}

export function formatarData(iso: string): string {
  // a API manda UTC sem "Z" em alguns bancos: tratamos como UTC
  const d = new Date(iso.endsWith("Z") || iso.includes("+") ? iso : iso + "Z");
  return d.toLocaleDateString("pt-BR");
}
