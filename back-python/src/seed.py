"""
SEED - popula o banco com dados de demonstração.

    cd src
    python seed.py            # cria as tabelas e popula (se o banco estiver vazio)
    python seed.py --reset    # APAGA tudo e popula de novo

Os usuários, inventários, anúncios, propostas e avaliações são criados
pelos próprios SERVIÇOS do sistema. Assim o seed passa pelas mesmas regras
de negócio da API (dono do pet, aceite, conclusão, média de avaliações).

Todos os usuários de demonstração usam a senha: senha123
"""
import sys

from config import *
from app import app  # importa também todos os models e rotas

from models.pet import Pet
from models.usuario import Usuario

import services.usuario as usuario_service
import services.inventario as inventario_service
import services.lista_desejos as desejos_service
import services.anuncio as anuncio_service
import services.proposta as proposta_service
import services.avaliacao as avaliacao_service

# ---------------------------------------------------------------
# CATÁLOGO DE PETS (nome, raridade)
# Raridades conforme o jogo: Comum, Incomum, Raro, Ultra-Raro, Lendário.
# ---------------------------------------------------------------
PETS = [
    # Comuns
    ("Cat", "Comum"), ("Dog", "Comum"), ("Buffalo", "Comum"), ("Otter", "Comum"),
    ("Chicken", "Comum"), ("Bandicoot", "Comum"), ("Ground Sloth", "Comum"),
    # Incomuns
    ("Blue Dog", "Incomum"), ("Pink Cat", "Incomum"), ("Chocolate Labrador", "Incomum"),
    ("Fennec Fox", "Incomum"), ("Capybara", "Incomum"), ("Black Panther", "Incomum"),
    # Raros
    ("Cow", "Raro"), ("Pig", "Raro"), ("Beaver", "Raro"), ("Elephant", "Raro"),
    ("Pterodactyl", "Raro"), ("Woolly Mammoth", "Raro"),
    # Ultra-Raros
    ("Crocodile", "Ultra-Raro"), ("Flamingo", "Ultra-Raro"), ("Albino Bat", "Ultra-Raro"),
    # Lendários
    ("Shadow Dragon", "Lendário"), ("Frost Dragon", "Lendário"), ("Bat Dragon", "Lendário"),
    ("Evil Unicorn", "Lendário"), ("Unicorn", "Lendário"), ("Owl", "Lendário"),
    ("Parrot", "Lendário"), ("Crow", "Lendário"), ("Giraffe", "Lendário"),
    ("Turtle", "Lendário"), ("Albino Monkey", "Lendário"), ("Arctic Reindeer", "Lendário"),
    ("Cerberus", "Lendário"), ("Dodo", "Lendário"),
]

# Ovos não têm "raridade" no jogo: a raridade abaixo é só uma aproximação
# (do ovo mais simples ao que dá apenas pets lendários) para ordenar o catálogo.
OVOS = [
    ("Cracked Egg", "Comum"), ("Pet Egg", "Incomum"),
    ("Royal Egg", "Raro"), ("Diamond Egg", "Lendário"),
]

SENHA = "senha123"

USUARIOS = [
    ("maria_pets", "maria@exemplo.com", "MariaPets_RBX", "Colecionadora de pets lendários."),
    ("joao_dragao", "joao@exemplo.com", "JoaoDragao77", "Só trabalho com dragões!"),
    ("luna_neon", "luna@exemplo.com", "LunaNeonStar", "Neons e mega neons, sempre."),
    ("pedro_mega", "pedro@exemplo.com", "PedroMegaTrader", "Troca justa ou nada."),
    ("ana_unicorn", "ana@exemplo.com", "AnaUnicornLover", "Apaixonada por unicórnios."),
    ("kaue_trader", "kaue@exemplo.com", "KaueTrades", "Trader desde 2019."),
]


def popular_catalogo():
    existentes = {p.nome for p in Pet.query.all()}
    for nome, raridade in PETS:
        if nome not in existentes:
            db.session.add(Pet(nome=nome, raridade=raridade, categoria="Pet"))
    for nome, raridade in OVOS:
        if nome not in existentes:
            db.session.add(Pet(nome=nome, raridade=raridade, categoria="Ovo"))
    db.session.commit()


def popular_demonstracao():
    pets = {p.nome: p.id for p in Pet.query.all()}

    # ---- usuários (a senha é cifrada pelo serviço) ----
    u = {}
    for nome, email, nick, bio in USUARIOS:
        usuario = usuario_service.criar_usuario({
            "nome_usuario": nome, "email": email,
            "senha": SENHA, "nick_roblox": nick})
        usuario_service.atualizar_perfil(usuario.id, {"bio": bio})
        u[nome.split("_")[0]] = usuario.id          # maria, joao, luna...

    # ---- inventários ----
    def item(dono, pet, idade="Adulto", neon=False, mega=False, fly=False, ride=False):
        return inventario_service.criar_item(u[dono], {
            "pet_id": pets[pet], "idade": idade, "is_neon": neon,
            "is_mega_neon": mega, "is_fly": fly, "is_ride": ride}).id

    maria_shadow = item("maria", "Shadow Dragon", fly=True, ride=True)
    maria_owl = item("maria", "Owl", neon=True, fly=True, ride=True)
    maria_cat = item("maria", "Cat")
    item("maria", "Dog", idade="Pré-adolescente")

    joao_frost = item("joao", "Frost Dragon", fly=True, ride=True)
    joao_bat = item("joao", "Bat Dragon", neon=True)
    item("joao", "Turtle", fly=True)
    joao_croc = item("joao", "Crocodile", ride=True)
    joao_cow = item("joao", "Cow", neon=True)

    luna_unicorn = item("luna", "Unicorn", mega=True, fly=True, ride=True)
    luna_evil = item("luna", "Evil Unicorn", neon=True, fly=True, ride=True)
    luna_parrot = item("luna", "Parrot", fly=True)
    luna_flamingo = item("luna", "Flamingo")

    pedro_giraffe = item("pedro", "Giraffe", neon=True, fly=True, ride=True)
    pedro_crow = item("pedro", "Crow", fly=True, ride=True)
    pedro_monkey = item("pedro", "Albino Monkey")
    pedro_elephant = item("pedro", "Elephant", fly=True)
    item("pedro", "Pig", idade="Adolescente")

    ana_unicorn = item("ana", "Unicorn", fly=True, ride=True)
    ana_owl = item("ana", "Owl")
    item("ana", "Capybara")
    item("ana", "Blue Dog", idade="Júnior")

    kaue_shadow = item("kaue", "Shadow Dragon", neon=True, fly=True, ride=True)
    kaue_bat = item("kaue", "Bat Dragon", fly=True, ride=True)
    kaue_turtle = item("kaue", "Turtle", neon=True)
    inventario_service.criar_item(u["kaue"], {"pet_id": pets["Cracked Egg"]})

    # ---- lista de desejos ----
    def desejo(dono, pet, prioridade, obs=None):
        desejos_service.criar_desejo(u[dono], {
            "pet_id": pets[pet], "prioridade": prioridade, "observacao": obs})

    desejo("maria", "Frost Dragon", "Alta", "Procuro Fly Ride")
    desejo("maria", "Unicorn", "Média")
    desejo("joao", "Shadow Dragon", "Alta", "Aceito neon")
    desejo("joao", "Giraffe", "Baixa")
    desejo("luna", "Owl", "Alta", "Qualquer versão")
    desejo("luna", "Bat Dragon", "Média")
    desejo("pedro", "Shadow Dragon", "Alta")
    desejo("ana", "Frost Dragon", "Alta", "Troco meu Unicorn")
    desejo("kaue", "Unicorn", "Média", "Mega neon se possível")

    # ---- anúncios ----
    def anuncio(dono, item_id, titulo, descricao=None):
        return anuncio_service.criar_anuncio(u[dono], {
            "pet_usuario_id": item_id, "titulo": titulo, "descricao": descricao})

    a_shadow = anuncio("maria", maria_shadow, "Shadow Dragon Fly Ride",
                       "Procuro Frost Dragon ou oferta de dois lendários.")
    a_frost = anuncio("joao", joao_frost, "Frost Dragon FR",
                      "Aceito Unicorn ou Shadow Dragon.")
    a_unicorn = anuncio("luna", luna_unicorn, "Mega Neon Unicorn FR",
                        "Só ofertas muito boas, por favor.")
    a_giraffe = anuncio("pedro", pedro_giraffe, "Neon Giraffe Fly Ride")
    a_owl = anuncio("ana", ana_owl, "Owl adulta", "Quero ofertas com 2 pets.")
    a_bat = anuncio("kaue", kaue_bat, "Bat Dragon Fly Ride")
    a_cow = anuncio("joao", joao_cow, "Neon Cow", "Raridade baixa, mas muito querida!")
    a_evil = anuncio("luna", luna_evil, "Neon Evil Unicorn FR")
    a_crow = anuncio("pedro", pedro_crow, "Crow Fly Ride")

    # um anúncio cancelado, só para exemplificar o status
    anuncio_service.cancelar_anuncio(a_evil.id, u["luna"])

    # ---- propostas ----
    def proposta(ofertante, anuncio_obj, itens, msg):
        return proposta_service.criar_proposta(u[ofertante], anuncio_obj.id, {
            "pet_usuario_ids": itens, "mensagem_curta": msg})

    # troca já CONCLUÍDA (luna <-> ana) + avaliações mútuas
    p_owl = proposta("luna", a_owl, [luna_parrot, luna_flamingo],
                     "Parrot Fly + Flamingo pela sua Owl, topa?")
    proposta_service.aceitar_proposta(p_owl.id, u["ana"])
    anuncio_service.concluir_anuncio(a_owl.id, u["ana"])
    avaliacao_service.criar_avaliacao(u["luna"], p_owl.id, {
        "nota": 5, "comentario": "Troca rápida e super honesta!"})
    avaliacao_service.criar_avaliacao(u["ana"], p_owl.id, {
        "nota": 4, "comentario": "Tudo certo, só demorou um pouco para responder."})

    # troca em NEGOCIAÇÃO (kaue -> pedro): contatos já liberados
    p_giraffe = proposta("kaue", a_giraffe, [kaue_shadow], "Shadow Dragon neon pela sua Giraffe!")
    proposta_service.aceitar_proposta(p_giraffe.id, u["pedro"])

    # propostas PENDENTES (para o painel de recebidas/enviadas)
    proposta("joao", a_shadow, [joao_bat, joao_croc], "Bat Dragon neon + Crocodile, o que acha?")
    proposta("pedro", a_shadow, [pedro_monkey, pedro_elephant], "Dois pets pelo seu Shadow Dragon.")
    proposta("ana", a_frost, [ana_unicorn], "Meu Unicorn FR pelo seu Frost Dragon?")
    proposta("kaue", a_unicorn, [kaue_turtle], "Turtle neon e mais o que você pedir!")
    proposta("luna", a_bat, [luna_evil], "Neon Evil Unicorn FR pelo seu Bat Dragon.")
    proposta("maria", a_crow, [maria_cat, maria_owl], "Cat + Owl neon pelo seu Crow.")

    # uma proposta RECUSADA
    p_recusada = proposta("joao", a_crow, [joao_cow], "Neon Cow pelo Crow?")
    proposta_service.recusar_proposta(p_recusada.id, u["pedro"])


def executar(reset=False):
    with app.app_context():
        if reset:
            db.drop_all()
        db.create_all()
        popular_catalogo()
        print("Catálogo de pets: %d registros." % Pet.query.count())

        if Usuario.query.count() > 0:
            print("O banco já tem usuários: demonstração NÃO recriada. "
                  "Use 'python seed.py --reset' para recomeçar do zero.")
            return
        popular_demonstracao()
        print("Dados de demonstração criados!")
        print("Usuários: " + ", ".join(n for n, *_ in USUARIOS))
        print("Senha de todos: " + SENHA)


if __name__ == "__main__":
    executar(reset="--reset" in sys.argv)
