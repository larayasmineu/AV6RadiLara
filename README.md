# 🐾 Adopt Me Trocas

Plataforma web de **anúncios e trocas de pets** do jogo *Adopt Me!* (Roblox). Os jogadores cadastram seu inventário e sua lista de desejos, publicam anúncios e negociam por **propostas de troca** estruturadas. O contato (nick do Roblox) só é liberado quando o dono do anúncio aceita a proposta, e depois da troca os dois podem se avaliar.

O projeto foi construído sobre a arquitetura do sistema base `av5-web` (Flask + Next.js): mesma organização de pastas, configuração central em `config.py`, autenticação JWT com bcrypt, formato de resposta `{"resultado": "ok", "detalhes": ...}` e o mesmo estilo de componentes (Tailwind, formulários com estado, proteção de páginas por token).

> A descrição completa do domínio, das entidades e das regras de negócio está em [`minimundo/minimundo.md`](minimundo/minimundo.md).

---

## 1. Arquitetura

Aplicação **desacoplada (cliente-servidor)**: o front-end e o back-end são projetos independentes que se comunicam por uma **API RESTful em JSON**.

```
┌────────────────────────┐   HTTP + JSON (JWT)   ┌─────────────────────────────┐   SQLAlchemy   ┌────────────┐
│ front-react-next       │ ────────────────────► │ back-python (Flask)         │ ─────────────► │ PostgreSQL │
│ Next.js + React + TS   │ ◄──────────────────── │ routes → services → models  │                │ (ou SQLite)│
│ Tailwind CSS           │                       │                             │                └────────────┘
└────────────────────────┘                       └─────────────────────────────┘
```

O back-end segue **3 camadas estritas**:

| Camada | Pasta | Responsabilidade |
|---|---|---|
| Models | `src/models/` | Entidades do banco (SQLAlchemy), restrições `CHECK`/`UNIQUE` e conversão para JSON |
| Services | `src/services/` | **Regras de negócio**: dono do pet, aceite/recusa de proposta, status do anúncio, média de avaliações |
| Routes | `src/routes/` | Endpoints HTTP: leem a requisição, chamam um serviço e devolvem JSON |

As rotas não contêm regra de negócio, e os serviços não conhecem HTTP: eles levantam erros (`ErroNegocio`, `NaoEncontrado`, `SemPermissao`, `Conflito`) que um único tratador converte em resposta JSON com o código HTTP certo (400, 404, 403, 409).

### Estrutura de pastas

```
adopt-me-trocas/
├── README.md
├── minimundo/
│   └── minimundo.md                 # descrição do domínio, entidades e regras de negócio
├── back-python/
│   ├── requirements.txt
│   ├── vercel.json                  # reescreve todas as rotas para a função Flask
│   ├── .env.example
│   ├── api/index.py                 # ponto de entrada na Vercel (exporta "app")
│   └── src/
│       ├── config.py                # app, db, JWT, CORS (tudo configurado aqui)
│       ├── app.py                   # importa models e rotas
│       ├── seed.py                  # dados de demonstração
│       ├── models/                  # usuario, perfil, pet, pet_usuario, anuncio,
│       │                            # lista_desejos, proposta_troca, avaliacao
│       ├── services/                # regras de negócio (um arquivo por assunto)
│       └── routes/                  # endpoints da API
└── front-react-next/
    ├── package.json, tsconfig.json, next.config.ts, postcss.config.mjs
    ├── vercel.json, .env.example
    └── app/
        ├── page.tsx                 # Feed de anúncios (com filtros)
        ├── form_login/  form_cadastro/
        ├── meu_perfil/              # Inventário, Lista de desejos, Meus anúncios, Dados
        ├── anuncios/[id]/           # Detalhes + modal de proposta de troca
        ├── propostas/               # Painel de recebidas e enviadas
        ├── perfil/[id]/             # Perfil público
        ├── components/              # Menu, cartões, modais, AuthProvider...
        └── lib/                     # api.ts (chamadas ao backend), tipos.ts, visual.ts
```

### Modelo de dados (8 entidades)

| Entidade | Principais campos | Relacionamentos |
|---|---|---|
| `Usuario` | nome_usuario, email, senha_hash, nick_roblox, data_cadastro | 1:1 Perfil; 1:N inventário, desejos, anúncios, propostas |
| `Perfil` | bio, avatar_url, nota_media | 1:1 Usuario |
| `Pet` (catálogo) | nome, raridade, categoria, imagem_url | 1:N PetUsuario, ListaDesejos |
| `PetUsuario` (inventário) | idade, is_neon, is_mega_neon, is_fly, is_ride | N:1 Pet e Usuario |
| `Anuncio` | titulo, descricao, status, data_criacao | N:1 PetUsuario e Usuario; 1:N PropostaTroca |
| `ListaDesejos` | prioridade, observacao | N:1 Pet e Usuario |
| `PropostaTroca` | mensagem_curta, status, data_proposta | N:1 Anuncio e Usuario (ofertante); **N:N PetUsuario** |
| `Avaliacao` | nota (1 a 5), comentario, data_avaliacao | N:1 Usuario (avaliador e avaliado) e PropostaTroca |

> Diferenças em relação ao enunciado: o campo `discord` foi removido (o nick do Roblox é o único contato); `PetUsuario` ganhou o campo `removido` (remoção lógica, para não quebrar o histórico de trocas).

Algumas regras estão **também no banco**: `CHECK` para raridade, idade, status e nota, `Neon` e `Mega Neon` excludentes, índice único parcial (um pet não pode estar em dois anúncios em aberto) e índice único parcial (uma proposta pendente por jogador em cada anúncio).

---

## 2. Fluxo de uma troca

1. **Maria** publica um anúncio com um pet do inventário dela → anúncio `Ativo`.
2. **João** abre o anúncio e envia uma proposta com um ou mais pets do inventário dele → proposta `Pendente`.
3. Maria **aceita** → proposta `Aceita`, anúncio `Negociando`, as outras propostas pendentes viram `Recusada` e o **contato (nick do Roblox) é liberado para os dois**.
4. Os dois fazem a troca no jogo. Maria clica em **Concluir troca** → anúncio `Concluido` e os pets trocam de inventário. (Se não der certo, ela pode **reabrir** o anúncio: o aceite é desfeito.)
5. Os dois **se avaliam** (1 a 5). A nota média do perfil de cada um é recalculada.

---

## 3. Como rodar localmente

### Pré-requisitos

- Python 3.10 ou superior
- Node.js 20 ou superior (e npm)
- PostgreSQL (opcional: sem ele, o back-end usa um arquivo SQLite local, ótimo para estudar)

### 3.1 Back-end (Flask)

```bash
cd back-python

# 1) ambiente virtual e dependências
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# 2) configuração (opcional para SQLite local)
cp .env.example .env               # edite POSTGRES_URL_NON_POOLING se quiser usar PostgreSQL

# 3) entre na pasta src, crie as tabelas e popule com dados de demonstração
cd src
python seed.py                     # cria as tabelas + catálogo de pets + demonstração
# python seed.py --reset           # APAGA tudo e recria do zero

# 4) rode a API
flask run                          # http://localhost:5000
```

Se a porta 5000 estiver ocupada (no macOS ela costuma ser usada pelo AirPlay), use `flask run --port 5001` e ajuste `NEXT_PUBLIC_API_URL` no front-end.

Teste rápido: abra <http://localhost:5000/pets> (catálogo) ou <http://localhost:5000/anuncios> (feed).

Para só **criar as tabelas, sem os dados de demonstração**, acesse a rota <http://localhost:5000/criar_banco>.

#### Usuários de demonstração

Todos usam a senha **`senha123`**:

| Usuário | E-mail |
|---|---|
| maria_pets | maria@exemplo.com |
| joao_dragao | joao@exemplo.com |
| luna_neon | luna@exemplo.com |
| pedro_mega | pedro@exemplo.com |
| ana_unicorn | ana@exemplo.com |
| kaue_trader | kaue@exemplo.com |

O seed cria, usando os próprios serviços (portanto respeitando as regras de negócio): 6 usuários com inventário e lista de desejos, 9 anúncios (ativos, em negociação, concluído e cancelado), propostas pendentes, aceita e recusada, e uma troca concluída com avaliações mútuas. Dicas de teste: entre como `maria_pets` e veja as propostas **recebidas** no `Shadow Dragon`; entre como `kaue_trader` para ver um **contato liberado** (troca em negociação com `pedro_mega`).

### 3.2 Front-end (Next.js)

```bash
cd front-react-next
cp .env.example .env.local         # NEXT_PUBLIC_API_URL=http://localhost:5000
npm install
npm run dev                        # http://localhost:3000
```

Depois de alterar `.env.local`, reinicie o `npm run dev`.

---

## 4. API (resumo dos endpoints)

Formato: sucesso `{"resultado": "ok", "detalhes": ...}`; erro `{"resultado": "erro", "detalhes": "mensagem"}`. Rotas protegidas exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/registrar` | público | Cria conta (nome_usuario, email, senha, nick_roblox) |
| POST | `/login` | público | `login` (e-mail ou usuário) + `senha` → token JWT |
| GET | `/me` | login | Dados do usuário logado |
| GET | `/perfil/<id>` | público | Perfil público (inventário, desejos, anúncios, avaliações) |
| PUT | `/perfil` | login | Edita bio, avatar e nick do Roblox |
| GET | `/pets` | público | Catálogo (`?raridade=&categoria=&busca=`) |
| GET, POST | `/inventario` | login | Lista e adiciona pets ao inventário |
| PUT, DELETE | `/inventario/<id>` | login | Edita e remove item do inventário |
| GET, POST | `/lista-desejos` | login | Lista e adiciona à wishlist |
| PUT, DELETE | `/lista-desejos/<id>` | login | Edita (prioridade, observação) e remove |
| GET | `/anuncios` | público | Feed: `?raridade=&fly=&ride=&neon=&mega_neon=&idade=&busca=&desejos=&status=&pagina=` |
| GET | `/anuncios/<id>` | público | Detalhes do anúncio |
| POST, PUT | `/anuncios`, `/anuncios/<id>` | login | Publica e edita (apenas dono) |
| GET | `/meus-anuncios` | login | Anúncios do usuário, em qualquer status |
| POST | `/anuncios/<id>/cancelar` · `/reabrir` · `/concluir` | login (dono) | Muda o status do anúncio |
| POST | `/anuncios/<id>/propostas` | login | Envia proposta (`pet_usuario_ids`, `mensagem_curta`) |
| GET | `/propostas/recebidas` · `/propostas/enviadas` | login | Painel de propostas |
| GET | `/propostas/<id>` | login (partes) | Detalhe da proposta |
| POST | `/propostas/<id>/aceitar` · `/recusar` | login (dono do anúncio) | Responde a proposta |
| POST | `/propostas/<id>/avaliacoes` | login (partes) | Avalia a outra parte (após troca concluída) |
| GET | `/usuarios/<id>/avaliacoes` | público | Avaliações recebidas |
| GET | `/criar_banco` | público | Cria as tabelas que ainda não existem |

Exemplos com `curl` estão nos comentários de cada arquivo em `src/routes/`.

---

## 5. Deploy na Vercel

O projeto são **dois projetos Vercel** a partir do mesmo repositório (um para a API Python, outro para o Next.js), do mesmo jeito que o sistema base usava variáveis de ambiente para ligar o front ao back.

### 5.1 Banco de dados

Crie um PostgreSQL gerenciado (Neon, Supabase ou Vercel Postgres) e copie a string de conexão. **O SQLite não funciona na Vercel** (o sistema de arquivos é somente leitura).

### 5.2 Back-end (projeto 1)

1. *Add New → Project*, importe o repositório e defina **Root Directory = `back-python`**.
2. Em *Environment Variables*, cadastre:
   - `POSTGRES_URL_NON_POOLING`: string de conexão do PostgreSQL;
   - `SECRET_KEY` e `JWT_SECRET_KEY`: valores longos e aleatórios;
   - `CORS_ORIGINS`: a URL do front-end (ex.: `https://meu-front.vercel.app`; várias URLs separadas por vírgula).
3. Faça o deploy. O `vercel.json` encaminha todas as rotas para `api/index.py`, que expõe o `app` do Flask.
4. **Crie as tabelas** acessando `https://SEU-BACK.vercel.app/criar_banco` uma vez.
5. **Rode o seed** a partir da sua máquina, apontando para o mesmo banco:
   ```bash
   cd back-python
   # coloque a mesma POSTGRES_URL_NON_POOLING no arquivo .env
   cd src && python seed.py
   ```

### 5.3 Front-end (projeto 2)

1. Importe o mesmo repositório de novo, com **Root Directory = `front-react-next`** (a Vercel detecta o Next.js).
2. Cadastre `NEXT_PUBLIC_API_URL` com a URL do back-end (ex.: `https://SEU-BACK.vercel.app`, sem barra no final).
3. Faça o deploy e, se ainda não tiver feito, atualize `CORS_ORIGINS` do back-end com a URL final do front.

> **Atenção:** a configuração da Vercel não pôde ser testada neste ambiente (sem acesso à internet). Se algo falhar no primeiro deploy, confira o *Root Directory*, as variáveis de ambiente e os logs da função em *Deployments → Functions*.

---

## 6. Limitações e próximos passos

- Não há verificação de e-mail nem recuperação de senha.
- O token JWT fica no `localStorage` (como no projeto base) e dura 12 horas (`JWT_HORAS`).
- O catálogo de pets do seed é uma amostra; novos pets podem ser inseridos direto na tabela `pet` (inclusive com `imagem_url`). Nos ovos, a "raridade" é só uma aproximação para ordenar o catálogo, pois o jogo não define raridade para ovos.
- Não há migrações versionadas: o `Flask-Migrate` está configurado (como no projeto base), mas as tabelas são criadas com `db.create_all()`.
- Ideias: upload de imagens dos pets, notificações de propostas, retirada de proposta pelo ofertante, testes automatizados.
