from sqlalchemy.exc import IntegrityError

from config import *
from models.pet_usuario import PetUsuario
from models.anuncio import Anuncio
from models.proposta_troca import PropostaTroca
from models.avaliacao import Avaliacao
from services.erros import ErroNegocio, NaoEncontrado, SemPermissao, Conflito
from services.validacao import texto, inteiro

MAX_PETS_POR_PROPOSTA = 10


def proposta_json(proposta, usuario_id):
    """JSON da proposta do ponto de vista de quem está olhando
    (contato liberado só para as partes, após o aceite)."""
    dados = proposta.json(usuario_id)
    partes = (proposta.ofertante_id, proposta.anuncio.usuario_id)
    ja_avaliou = Avaliacao.query.filter_by(
        proposta_id=proposta.id, avaliador_id=usuario_id).first() is not None
    dados["ja_avaliou"] = ja_avaliou
    dados["pode_avaliar"] = (usuario_id in partes
                             and proposta.status == "Aceita"
                             and proposta.anuncio.status == "Concluido"
                             and not ja_avaliou)
    return dados


def criar_proposta(usuario_id, anuncio_id, data):
    anuncio = db.session.get(Anuncio, anuncio_id)
    if anuncio is None:
        raise NaoEncontrado("Anúncio não encontrado")
    if anuncio.status != "Ativo":
        raise Conflito("Este anúncio não está recebendo propostas")
    if anuncio.usuario_id == usuario_id:
        raise ErroNegocio("Você não pode enviar proposta para o seu próprio anúncio")

    brutos = data.get('pet_usuario_ids')
    if not isinstance(brutos, list) or len(brutos) == 0:
        raise ErroNegocio("Selecione ao menos um pet do seu inventário para oferecer")
    ids = [inteiro(i, "pet_usuario_ids") for i in brutos]
    if len(set(ids)) != len(ids):
        raise ErroNegocio("Há pets repetidos na proposta")
    if len(ids) > MAX_PETS_POR_PROPOSTA:
        raise ErroNegocio("Máximo de " + str(MAX_PETS_POR_PROPOSTA) + " pets por proposta")

    # REGRA: todos os pets oferecidos precisam ser do ofertante
    itens = []
    for item_id in ids:
        item = db.session.get(PetUsuario, item_id)
        if item is None or item.removido:
            raise NaoEncontrado("Pet " + str(item_id) + " não encontrado")
        if item.usuario_id != usuario_id:
            raise SemPermissao("O pet " + str(item_id) + " não pertence ao seu inventário")
        itens.append(item)

    mensagem = texto(data, 'mensagem_curta', 'Mensagem', obrigatorio=False, maximo=280)

    if PropostaTroca.query.filter_by(anuncio_id=anuncio.id, ofertante_id=usuario_id,
                                     status="Pendente").first():
        raise Conflito("Você já tem uma proposta pendente neste anúncio")

    proposta = PropostaTroca(anuncio_id=anuncio.id, ofertante_id=usuario_id,
                             mensagem_curta=mensagem, status="Pendente")
    proposta.pets_oferecidos = itens
    try:
        db.session.add(proposta)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        raise Conflito("Você já tem uma proposta pendente neste anúncio")
    return proposta


def listar_recebidas(usuario_id):
    # propostas feitas nos anúncios do usuário
    return (PropostaTroca.query.join(Anuncio, PropostaTroca.anuncio_id == Anuncio.id)
            .filter(Anuncio.usuario_id == usuario_id)
            .order_by(PropostaTroca.data_proposta.desc(), PropostaTroca.id.desc()).all())


def listar_enviadas(usuario_id):
    return (PropostaTroca.query.filter_by(ofertante_id=usuario_id)
            .order_by(PropostaTroca.data_proposta.desc(), PropostaTroca.id.desc()).all())


def obter_proposta(proposta_id, usuario_id):
    proposta = db.session.get(PropostaTroca, proposta_id)
    if proposta is None:
        raise NaoEncontrado("Proposta não encontrada")
    if usuario_id not in (proposta.ofertante_id, proposta.anuncio.usuario_id):
        raise SemPermissao("Você não participa desta proposta")
    return proposta


def _obter_para_decidir(proposta_id, usuario_id):
    proposta = obter_proposta(proposta_id, usuario_id)
    # REGRA: só o dono do anúncio aceita ou recusa
    if proposta.anuncio.usuario_id != usuario_id:
        raise SemPermissao("Apenas o dono do anúncio pode aceitar ou recusar propostas")
    if proposta.status != "Pendente":
        raise Conflito("Esta proposta já foi respondida")
    return proposta


def aceitar_proposta(proposta_id, usuario_id):
    proposta = _obter_para_decidir(proposta_id, usuario_id)
    anuncio = proposta.anuncio
    if anuncio.status != "Ativo":
        raise Conflito("Este anúncio não está mais ativo")

    # confere de novo se os pets ainda pertencem a quem prometeu
    item = anuncio.pet_usuario
    if item.removido or item.usuario_id != anuncio.usuario_id:
        raise Conflito("O pet anunciado não está mais no seu inventário")
    for p in proposta.pets_oferecidos:
        if p.removido or p.usuario_id != proposta.ofertante_id:
            raise Conflito("Algum pet oferecido não está mais disponível; recuse esta proposta")

    # REGRA: aceitar -> proposta 'Aceita', anúncio 'Negociando' e as
    # demais propostas pendentes do anúncio são recusadas automaticamente
    proposta.status = "Aceita"
    anuncio.status = "Negociando"
    for outra in anuncio.propostas:
        if outra.id != proposta.id and outra.status == "Pendente":
            outra.status = "Recusada"
    db.session.commit()
    return proposta


def recusar_proposta(proposta_id, usuario_id):
    proposta = _obter_para_decidir(proposta_id, usuario_id)
    proposta.status = "Recusada"
    db.session.commit()
    return proposta
