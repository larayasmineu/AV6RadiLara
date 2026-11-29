from config import *
from models.pet import Pet
from models.pet_usuario import PetUsuario, IDADES
from models.anuncio import Anuncio
from services.erros import ErroNegocio, NaoEncontrado, SemPermissao, Conflito
from services.validacao import booleano, escolha, inteiro


def _validar_atributos(pet, idade, is_neon, is_mega_neon, is_fly, is_ride):
    escolha(idade, IDADES, "Idade")
    if is_neon and is_mega_neon:
        raise ErroNegocio("Neon e Mega Neon são excludentes: marque apenas um")
    if pet.categoria == "Ovo" and (is_neon or is_mega_neon or is_fly or is_ride):
        raise ErroNegocio("Ovos não podem ser Neon, Mega Neon, Fly ou Ride")


def _em_anuncio_aberto(item_id):
    return Anuncio.query.filter(
        Anuncio.pet_usuario_id == item_id,
        Anuncio.status.in_(("Ativo", "Negociando"))).first() is not None


def obter_item_do_usuario(item_id, usuario_id):
    # REGRA: só o dono mexe no item do inventário
    item = db.session.get(PetUsuario, item_id)
    if item is None or item.removido:
        raise NaoEncontrado("Item do inventário não encontrado")
    if item.usuario_id != usuario_id:
        raise SemPermissao("Este pet não pertence ao seu inventário")
    return item


def listar_inventario(usuario_id):
    return (PetUsuario.query.filter_by(usuario_id=usuario_id, removido=False)
            .order_by(PetUsuario.id.desc()).all())


def criar_item(usuario_id, data):
    pet = db.session.get(Pet, inteiro(data.get('pet_id'), "pet_id")) if data.get('pet_id') is not None else None
    if pet is None:
        raise NaoEncontrado("Pet não encontrado no catálogo")

    ovo = pet.categoria == "Ovo"
    idade = "Recém-nascido" if ovo else data.get('idade', "Recém-nascido")
    is_neon = booleano(data, 'is_neon')
    is_mega_neon = booleano(data, 'is_mega_neon')
    is_fly = booleano(data, 'is_fly')
    is_ride = booleano(data, 'is_ride')
    _validar_atributos(pet, idade, is_neon, is_mega_neon, is_fly, is_ride)

    item = PetUsuario(pet_id=pet.id, usuario_id=usuario_id, idade=idade,
                      is_neon=is_neon, is_mega_neon=is_mega_neon,
                      is_fly=is_fly, is_ride=is_ride)
    try:
        db.session.add(item)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise
    return item


def atualizar_item(item_id, usuario_id, data):
    item = obter_item_do_usuario(item_id, usuario_id)
    if _em_anuncio_aberto(item.id):
        raise Conflito("Este pet está em um anúncio em aberto; cancele o anúncio antes de editar")

    idade = data.get('idade', item.idade)
    is_neon = booleano(data, 'is_neon', item.is_neon)
    is_mega_neon = booleano(data, 'is_mega_neon', item.is_mega_neon)
    is_fly = booleano(data, 'is_fly', item.is_fly)
    is_ride = booleano(data, 'is_ride', item.is_ride)
    _validar_atributos(item.pet, idade, is_neon, is_mega_neon, is_fly, is_ride)

    item.idade, item.is_neon, item.is_mega_neon = idade, is_neon, is_mega_neon
    item.is_fly, item.is_ride = is_fly, is_ride
    db.session.commit()
    return item


def remover_item(item_id, usuario_id):
    item = obter_item_do_usuario(item_id, usuario_id)
    if _em_anuncio_aberto(item.id):
        raise Conflito("Este pet está em um anúncio em aberto; cancele o anúncio antes de removê-lo")
    # remoção lógica: preserva o histórico de anúncios e propostas
    item.removido = True
    db.session.commit()
