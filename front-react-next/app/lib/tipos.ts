// Tipos que descrevem o JSON devolvido pela API (o TypeScript exige isso)

export const RARIDADES = ["Comum", "Incomum", "Raro", "Ultra-Raro", "Lendário"] as const;
export type Raridade = (typeof RARIDADES)[number];

export const IDADES = [
  "Recém-nascido", "Júnior", "Pré-adolescente",
  "Adolescente", "Pós-adolescente", "Adulto",
] as const;

export const PRIORIDADES = ["Alta", "Média", "Baixa"] as const;

export type Pet = {
  id: number;
  nome: string;
  raridade: Raridade;
  categoria: string;
  imagem_url: string | null;
};

export type UsuarioPublico = {
  id: number;
  nome_usuario: string;
  data_cadastro: string;
  nota_media: number | null;
  avatar_url: string | null;
};

export type UsuarioLogado = UsuarioPublico & {
  email: string;
  nick_roblox: string;
  bio: string | null;
};

export type ItemInventario = {
  id: number;
  idade: string;
  is_neon: boolean;
  is_mega_neon: boolean;
  is_fly: boolean;
  is_ride: boolean;
  rotulo: string;
  pet: Pet;
  usuario_id: number;
};

export type StatusAnuncio = "Ativo" | "Negociando" | "Concluido" | "Cancelado";

export type Anuncio = {
  id: number;
  titulo: string;
  descricao: string | null;
  status: StatusAnuncio;
  data_criacao: string;
  pet_usuario: ItemInventario;
  anunciante: UsuarioPublico;
  qtd_propostas_pendentes: number;
};

export type PaginaDeAnuncios = {
  itens: Anuncio[];
  total: number;
  pagina: number;
  por_pagina: number;
  paginas: number;
};

export type Desejo = {
  id: number;
  prioridade: string;
  observacao: string | null;
  pet: Pet;
  usuario_id: number;
};

export type Proposta = {
  id: number;
  mensagem_curta: string | null;
  status: "Pendente" | "Aceita" | "Recusada";
  data_proposta: string;
  anuncio: {
    id: number;
    titulo: string;
    status: StatusAnuncio;
    pet_usuario: ItemInventario;
  };
  anunciante: UsuarioPublico;
  ofertante: UsuarioPublico;
  pets_oferecidos: ItemInventario[];
  contato: { anunciante_nick_roblox: string; ofertante_nick_roblox: string } | null;
  ja_avaliou: boolean;
  pode_avaliar: boolean;
};

export type Avaliacao = {
  id: number;
  nota: number;
  comentario: string | null;
  data_avaliacao: string;
  avaliador: UsuarioPublico;
  avaliado_id: number;
  proposta_id: number;
};

export type PerfilPublico = UsuarioPublico & {
  bio: string | null;
  total_avaliacoes: number;
  inventario: ItemInventario[];
  lista_desejos: Desejo[];
  anuncios_ativos: Anuncio[];
  avaliacoes: Avaliacao[];
};
