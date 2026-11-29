from sqlalchemy import func
from sqlalchemy.exc import IntegrityError

from config import *
from models.perfil import Perfil
from models.proposta_troca import PropostaTroca
from models.avaliacao import Avaliacao
from services.erros import ErroNegocio, NaoEncontrado, SemPermissao, Conflito
from services.validacao import texto, inteiro


def recalcular_media(usuario_id):
    # nota_media do perfil = média de TODAS as notas recebidas (2 casas)
    media = (db.session.query(func.avg(Avaliacao.nota))
             .filter(Avaliacao.avaliado_id == usuario_id).scalar())
    perfil = Perfil.query.filter_by(usuario_id=usuario_id).first()
    if perfil is None:
        perfil = Perfil(usuario_id=usuario_id)
        db.session.add(perfil)
    perfil.nota_media = round(float(media), 2) if media is not None else None


def criar_avaliacao(usuario_id, proposta_id, data):
    proposta = db.session.get(PropostaTroca, proposta_id)
    if proposta is None:
        raise NaoEncontrado("Proposta não encontrada")

    anunciante_id = proposta.anuncio.usuario_id
    if usuario_id not in (proposta.ofertante_id, anunciante_id):
        raise SemPermissao("Você não participou desta troca")

    # REGRA: avaliação só depois da troca concluída
    if proposta.status != "Aceita" or proposta.anuncio.status != "Concluido":
        raise Conflito("A avaliação só é liberada depois que a troca for concluída")

    # quem avalia é uma ponta; o avaliado é a outra
    avaliado_id = anunciante_id if usuario_id == proposta.ofertante_id else proposta.ofertante_id

    nota = inteiro(data.get('nota'), "Nota") if data.get('nota') is not None else None
    if nota is None or not (1 <= nota <= 5):
        raise ErroNegocio("A nota deve ser um número inteiro de 1 a 5")
    comentario = texto(data, 'comentario', 'Comentário', obrigatorio=False, maximo=500)

    if Avaliacao.query.filter_by(proposta_id=proposta.id, avaliador_id=usuario_id).first():
        raise Conflito("Você já avaliou esta troca")

    avaliacao = Avaliacao(nota=nota, comentario=comentario, avaliador_id=usuario_id,
                          avaliado_id=avaliado_id, proposta_id=proposta.id)
    try:
        db.session.add(avaliacao)
        db.session.flush()            # grava para a média já considerar esta nota
        recalcular_media(avaliado_id)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        raise Conflito("Você já avaliou esta troca")
    except Exception:
        db.session.rollback()
        raise
    return avaliacao


def listar_avaliacoes_do_usuario(usuario_id):
    return (Avaliacao.query.filter_by(avaliado_id=usuario_id)
            .order_by(Avaliacao.data_avaliacao.desc(), Avaliacao.id.desc()).all())
