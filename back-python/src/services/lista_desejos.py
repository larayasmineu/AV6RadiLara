from sqlalchemy.exc import IntegrityError

from config import *
from models.pet import Pet
from models.lista_desejos import ListaDesejos, PRIORIDADES
from services.erros import NaoEncontrado, SemPermissao, Conflito
from services.validacao import texto, escolha, inteiro


def listar_desejos(usuario_id):
    return (ListaDesejos.query.filter_by(usuario_id=usuario_id)
            .order_by(ListaDesejos.id.desc()).all())


def criar_desejo(usuario_id, data):
    pet = db.session.get(Pet, inteiro(data.get('pet_id'), "pet_id")) if data.get('pet_id') is not None else None
    if pet is None:
        raise NaoEncontrado("Pet não encontrado no catálogo")

    prioridade = escolha(data.get('prioridade', "Média"), PRIORIDADES, "Prioridade")
    observacao = texto(data, 'observacao', 'Observação', obrigatorio=False, maximo=200)

    if ListaDesejos.query.filter_by(usuario_id=usuario_id, pet_id=pet.id).first():
        raise Conflito("Este pet já está na sua lista de desejos")

    desejo = ListaDesejos(usuario_id=usuario_id, pet_id=pet.id,
                          prioridade=prioridade, observacao=observacao)
    try:
        db.session.add(desejo)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        raise Conflito("Este pet já está na sua lista de desejos")
    return desejo


def _obter_do_usuario(desejo_id, usuario_id):
    desejo = db.session.get(ListaDesejos, desejo_id)
    if desejo is None:
        raise NaoEncontrado("Item da lista de desejos não encontrado")
    if desejo.usuario_id != usuario_id:
        raise SemPermissao("Este item não pertence à sua lista de desejos")
    return desejo


def atualizar_desejo(desejo_id, usuario_id, data):
    desejo = _obter_do_usuario(desejo_id, usuario_id)
    if 'prioridade' in data:
        desejo.prioridade = escolha(data['prioridade'], PRIORIDADES, "Prioridade")
    if 'observacao' in data:
        desejo.observacao = texto(data, 'observacao', 'Observação', obrigatorio=False, maximo=200)
    db.session.commit()
    return desejo


def remover_desejo(desejo_id, usuario_id):
    desejo = _obter_do_usuario(desejo_id, usuario_id)
    db.session.delete(desejo)
    db.session.commit()
