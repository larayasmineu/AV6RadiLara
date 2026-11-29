from config import *
from models.pet import Pet, RARIDADES, CATEGORIAS
from services.validacao import escolha


def listar_pets(raridade=None, categoria=None, busca=None):
    # catálogo base do jogo, com filtros opcionais
    q = Pet.query
    if raridade:
        q = q.filter(Pet.raridade == escolha(raridade, RARIDADES, "Raridade"))
    if categoria:
        q = q.filter(Pet.categoria == escolha(categoria, CATEGORIAS, "Categoria"))
    if busca:
        q = q.filter(Pet.nome.ilike("%" + busca.strip() + "%"))
    return q.order_by(Pet.nome).all()
