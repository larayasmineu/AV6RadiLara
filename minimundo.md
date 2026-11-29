# Minimundo: Adopt Me Trocas

## Descrição do minimundo

O sistema é um catálogo de anúncios e trocas voltado para jogadores de **Adopt Me!** (Roblox). Cada jogador cria uma conta informando seu **nick do Roblox**, que serve como contato externo para concluir a troca dentro do jogo.

Dentro da plataforma, o jogador gerencia seu **inventário** pessoal (os pets que possui, com idade e atributos como Neon, Mega Neon, Fly e Ride) e sua **lista de desejos** (os pets que procura). Ele pode publicar **anúncios** oferecendo pets do seu inventário e navegar pelos anúncios e perfis de outros jogadores, filtrando por raridade e pelos atributos Fly, Ride, Neon e Mega Neon.

Como não há chat em tempo real, a negociação acontece por **Propostas de Troca**: um jogador interessado seleciona um ou mais pets do próprio inventário e envia uma oferta formal a um anúncio, podendo incluir uma breve observação. Quando o dono do anúncio **aceita** a proposta, os dados de contato (nick do Roblox) são liberados para ambos, que concluem a troca no jogo. Depois que o dono marca a troca como **concluída**, os dois podem se **avaliar mutuamente**, e a nota média de cada um aparece no perfil.

### Principais recursos

- Cadastro e login com e-mail ou nome de usuário (autenticação por token JWT)
- Inventário pessoal e lista de desejos (wishlist)
- Feed público de anúncios com filtros (raridade, Fly, Ride, Neon, Mega Neon, busca, lista de desejos)
- Propostas de troca estruturadas (um ou mais pets por proposta)
- Liberação de contato somente após o aceite
- Avaliação mútua e cálculo da nota média
- Perfis públicos (inventário, lista de desejos, anúncios e avaliações)

## Descrição das entidades

### Usuario
- identificador único
- nome de usuário (único)
- e-mail (único)
- hash da senha (bcrypt; a senha nunca é guardada em texto puro)
- nick do Roblox (contato, liberado só após aceite de uma proposta)
- data de cadastro
- RELACIONAMENTO 1:1: um **Perfil**
- RELACIONAMENTO 1:N: inventário (**PetUsuario**), lista de desejos (**ListaDesejos**), **Anuncios**, **PropostasTroca** enviadas e **Avaliacoes** feitas e recebidas

### Perfil
- identificador único
- bio
- URL do avatar
- nota média (média das avaliações recebidas; vazia enquanto não houver avaliações)
- usuário dono do perfil (único)

### Pet (catálogo base do jogo)
- identificador único
- nome (único; exemplos: Shadow Dragon, Frost Dragon, Bat Dragon, Owl, Cow, Turtle, Unicorn, Dog, Cat)
- raridade: Comum, Incomum, Raro, Ultra-Raro ou Lendário
- categoria: Pet ou Ovo
- URL da imagem (opcional)

### PetUsuario (inventário / mochila)
- identificador único
- idade: Recém-nascido, Júnior, Pré-adolescente, Adolescente, Pós-adolescente ou Adulto
- indicadores: Neon, Mega Neon, Fly e Ride
- indicador de remoção lógica
- o pet do catálogo e o usuário dono

### Anuncio
- identificador único
- título e descrição
- status: Ativo, Negociando, Concluido ou Cancelado
- data de criação
- o pet do inventário que está sendo oferecido e o usuário anunciante
- RELACIONAMENTO 1:N: **PropostasTroca** recebidas

### ListaDesejos (wishlist)
- identificador único
- prioridade: Alta, Média ou Baixa
- observação
- o pet do catálogo procurado e o usuário dono da lista

### PropostaTroca
- identificador único
- mensagem curta (até 280 caracteres)
- status: Pendente, Aceita ou Recusada
- data da proposta
- o anúncio de destino e o usuário ofertante
- RELACIONAMENTO N:N: os **PetUsuario** oferecidos na troca (tabela de associação `proposta_pet_usuario`)

### Avaliacao
- identificador único
- nota (1 a 5) e comentário
- data da avaliação
- o avaliador, o avaliado e a proposta (troca) a que se refere

## Regras de negócio

### Inventário e lista de desejos
- **RN001:** o inventário só pode ser alterado pelo seu dono.
- **RN002:** Neon e Mega Neon são excludentes: um mesmo pet não pode ter os dois (inserir esta regra no banco de dados: `CHECK (NOT (is_neon AND is_mega_neon))`).
- **RN003:** pets da categoria Ovo não possuem idade nem poções (Neon, Mega Neon, Fly, Ride).
- **RN004:** a remoção de um item do inventário é lógica, para preservar o histórico de anúncios e propostas que o citam. Um pet que está em anúncio em aberto não pode ser removido nem editado.
- **RN005:** o mesmo pet não pode aparecer duas vezes na lista de desejos do mesmo usuário.

### Anúncios
- **RN006:** o pet anunciado precisa pertencer ao inventário de quem anuncia.
- **RN007:** um pet não pode estar em dois anúncios em aberto (status Ativo ou Negociando) ao mesmo tempo (inserir esta regra no banco de dados: índice único parcial).
- **RN008:** o feed público mostra, por padrão, apenas anúncios Ativos.
- **RN009:** apenas anúncios Ativos podem ser editados ou cancelados. O cancelamento recusa as propostas pendentes.

### Propostas de troca
- **RN010:** só se envia proposta a anúncios Ativos de outro jogador.
- **RN011:** a proposta deve oferecer ao menos um pet, e todos os pets oferecidos devem pertencer ao ofertante.
- **RN012:** cada jogador pode ter no máximo uma proposta Pendente por anúncio (índice único parcial).
- **RN013:** apenas o dono do anúncio aceita ou recusa propostas, e só as Pendentes.
- **RN014:** ao **aceitar** uma proposta, ela passa a Aceita, o anúncio passa a Negociando e as demais propostas pendentes do mesmo anúncio são recusadas automaticamente.
- **RN015:** os **dados de contato** (nick do Roblox) só são liberados depois do aceite e somente para as duas partes da troca.
- **RN016:** se a negociação não der certo, o dono pode **reabrir** o anúncio: o aceite é desfeito, o anúncio volta a Ativo e o contato deixa de ser exibido.

### Conclusão da troca
- **RN017:** o dono do anúncio **conclui** a troca (anúncio Negociando) depois de realizá-la no jogo. O anúncio passa a Concluido e os pets trocam de inventário: o pet anunciado vai para o ofertante e os pets oferecidos vão para o anunciante.
- **RN018:** ao concluir, qualquer outro anúncio em aberto dos pets que trocaram de dono é cancelado, e as propostas pendentes que ofereciam esses pets são recusadas.

### Avaliações
- **RN019:** a avaliação só é liberada depois que o anúncio estiver Concluido, e apenas para as duas partes da troca.
- **RN020:** a nota é um inteiro de 1 a 5 (inserir esta regra no banco de dados: `CHECK (nota BETWEEN 1 AND 5)`).
- **RN021:** cada participante avalia o outro uma única vez por troca (restrição única `proposta + avaliador`), e ninguém avalia a si mesmo.
- **RN022:** a nota média do perfil é recalculada a cada nova avaliação (média de todas as notas recebidas, com 2 casas decimais).

### Usuários e privacidade
- **RN023:** o nome de usuário e o e-mail são únicos no sistema (sem diferenciar maiúsculas de minúsculas).
- **RN024:** a senha é guardada cifrada (bcrypt). O login aceita e-mail ou nome de usuário e devolve um token JWT.
- **RN025:** ao exibir dados públicos de um usuário, são exibidos apenas nome de usuário, data de cadastro, nota e avatar. E-mail, hash da senha e nick do Roblox nunca aparecem em listagens públicas.
- **RN026:** a navegação pelos anúncios, perfis e catálogo é pública (sem login). Inventário, lista de desejos, anúncios, propostas e avaliações exigem login.
- **RN027:** o catálogo de raridades e atributos do banco é protegido por restrições `CHECK` (raridade, categoria, idade, prioridade e status).

## Exemplos de dados

| Usuário | Nick Roblox | Pet no inventário |
|---|---|---|
| maria_pets | MariaPets_RBX | Shadow Dragon Fly Ride (Adulto) |
| joao_dragao | JoaoDragao77 | Frost Dragon Fly Ride (Adulto) |
| luna_neon | LunaNeonStar | Mega Neon Unicorn Fly Ride (Adulto) |

Proposta de exemplo: *joao_dragao* oferece Neon Bat Dragon + Ride Crocodile pelo Shadow Dragon Fly Ride de *maria_pets*, com a mensagem "Bat Dragon neon + Crocodile, o que acha?".
