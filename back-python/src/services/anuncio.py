from sqlalchemy import or_

from config import *
from models.pet import Pet, RARIDADES
from models.pet_usuario import PetUsuario, IDADES
from models.anuncio import Anuncio, STATUS_ANUNCIO
from models.lista_desejos import ListaDesejos
from models.proposta_troca import PropostaTroca
from services.erros import ErroNegocio, NaoEncontrado, SemPermissao, Conflito
from services.validacao import texto, inteiro, escolha

# anúncios "em aberto" = ainda prendem o pet do inventário
ABERTOS = ("Ativo", "Negociando")


def _como_booleano(valor):
    # filtros chegam na URL como texto: ?fly=true
    return str(valor).strip().lower() in ("1", "true", "sim", "on")


def obter_anuncio(anuncio_id):
    anuncio = db.session.get(Anuncio, anuncio_id)
    if anuncio is None:
        raise NaoEncontrado("Anúncio não encontrado")
    return anuncio


def _obter_do_dono(anuncio_id, usuario_id):
    anuncio = obter_anuncio(anuncio_id)
    if anuncio.usuario_id != usuario_id:
        raise SemPermissao("Apenas o dono do anúncio pode fazer isso")
    return anuncio


def criar_anuncio(usuario_id, data):
    # REGRA: o pet anunciado precisa pertencer ao inventário de quem anuncia
    item_id = inteiro(data.get('pet_usuario_id'), "pet_usuario_id") if data.get('pet_usuario_id') is not None else None
    item = db.session.get(PetUsuario, item_id) if item_id is not None else None
    if item is None or item.removido:
        raise NaoEncontrado("Pet do inventário não encontrado")
    if item.usuario_id != usuario_id:
        raise SemPermissao("Este pet não pertence ao seu inventário")

    # REGRA: o mesmo pet não pode estar em dois anúncios em aberto
    if Anuncio.query.filter(Anuncio.pet_usuario_id == item.id,
                            Anuncio.status.in_(ABERTOS)).first():
        raise Conflito("Este pet já está em um anúncio em aberto")

    titulo = texto(data, 'titulo', 'Título', obrigatorio=False, maximo=120) \
        or ("Trocando " + item.rotulo())
    descricao = texto(data, 'descricao', 'Descrição', obrigatorio=False, maximo=1000)

    anuncio = Anuncio(titulo=titulo, descricao=descricao, status="Ativo",
                      pet_usuario_id=item.id, usuario_id=usuario_id)
    try:
        db.session.add(anuncio)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise
    return anuncio


def listar_anuncios(filtros, usuario_logado_id=None):
    """filtros: dicionário vindo da URL (raridade, idade, fly, ride, neon,
    mega_neon, busca, status, usuario_id, desejos, pagina, por_pagina)."""
    q = (Anuncio.query
         .join(PetUsuario, Anuncio.pet_usuario_id == PetUsuario.id)
         .join(Pet, PetUsuario.pet_id == Pet.id))

    # por padrão, o feed mostra somente anúncios ativos
    status = filtros.get('status') or "Ativo"
    if status != "todos":
        q = q.filter(Anuncio.status == escolha(status, STATUS_ANUNCIO, "Status"))

    if filtros.get('raridade'):
        q = q.filter(Pet.raridade == escolha(filtros['raridade'], RARIDADES, "Raridade"))
    if filtros.get('idade'):
        q = q.filter(PetUsuario.idade == escolha(filtros['idade'], IDADES, "Idade"))
    if filtros.get('fly') and _como_booleano(filtros['fly']):
        q = q.filter(PetUsuario.is_fly.is_(True))
    if filtros.get('ride') and _como_booleano(filtros['ride']):
        q = q.filter(PetUsuario.is_ride.is_(True))
    if filtros.get('neon') and _como_booleano(filtros['neon']):
        q = q.filter(PetUsuario.is_neon.is_(True))
    if filtros.get('mega_neon') and _como_booleano(filtros['mega_neon']):
        q = q.filter(PetUsuario.is_mega_neon.is_(True))
    if filtros.get('busca'):
        termo = "%" + filtros['busca'].strip() + "%"
        q = q.filter(or_(Anuncio.titulo.ilike(termo), Pet.nome.ilike(termo)))
    if filtros.get('usuario_id'):
        q = q.filter(Anuncio.usuario_id == inteiro(filtros['usuario_id'], "usuario_id"))

    # filtro "anúncios de pets que eu procuro" (usa a lista de desejos)
    if filtros.get('desejos') and _como_booleano(filtros['desejos']):
        if usuario_logado_id is None:
            raise SemPermissao("Faça login para filtrar pela sua lista de desejos")
        desejados = (db.session.query(ListaDesejos.pet_id)
                     .filter(ListaDesejos.usuario_id == usuario_logado_id))
        q = q.filter(Pet.id.in_(desejados))

    pagina = max(inteiro(filtros.get('pagina') or 1, "pagina"), 1)
    por_pagina = min(max(inteiro(filtros.get('por_pagina') or 12, "por_pagina"), 1), 50)

    total = q.count()
    itens = (q.order_by(Anuncio.data_criacao.desc(), Anuncio.id.desc())
             .offset((pagina - 1) * por_pagina).limit(por_pagina).all())
    return {
        "itens": [a.json() for a in itens],
        "total": total,
        "pagina": pagina,
        "por_pagina": por_pagina,
        "paginas": max((total + por_pagina - 1) // por_pagina, 1),
    }


def listar_meus_anuncios(usuario_id):
    return (Anuncio.query.filter_by(usuario_id=usuario_id)
            .order_by(Anuncio.data_criacao.desc(), Anuncio.id.desc()).all())


def atualizar_anuncio(anuncio_id, usuario_id, data):
    anuncio = _obter_do_dono(anuncio_id, usuario_id)
    if anuncio.status != "Ativo":
        raise Conflito("Só é possível editar anúncios ativos")
    if 'titulo' in data:
        anuncio.titulo = texto(data, 'titulo', 'Título', maximo=120)
    if 'descricao' in data:
        anuncio.descricao = texto(data, 'descricao', 'Descrição', obrigatorio=False, maximo=1000)
    db.session.commit()
    return anuncio


def _encerrar(anuncio):
    # cancela o anúncio e recusa tudo o que ainda estava em andamento nele
    anuncio.status = "Cancelado"
    for p in anuncio.propostas:
        if p.status in ("Pendente", "Aceita"):
            p.status = "Recusada"


def cancelar_anuncio(anuncio_id, usuario_id):
    anuncio = _obter_do_dono(anuncio_id, usuario_id)
    if anuncio.status != "Ativo":
        raise Conflito("Só é possível cancelar anúncios ativos "
                       "(se já está negociando, reabra o anúncio primeiro)")
    _encerrar(anuncio)
    db.session.commit()
    return anuncio


def reabrir_anuncio(anuncio_id, usuario_id):
    """A negociação não deu certo: volta o anúncio para 'Ativo' e
    desfaz o aceite (o contato deixa de ser exibido)."""
    anuncio = _obter_do_dono(anuncio_id, usuario_id)
    if anuncio.status != "Negociando":
        raise Conflito("Só é possível reabrir anúncios em negociação")
    for p in anuncio.propostas:
        if p.status == "Aceita":
            p.status = "Recusada"
    anuncio.status = "Ativo"
    db.session.commit()
    return anuncio


def concluir_anuncio(anuncio_id, usuario_id):
    """A troca foi feita no jogo. Conclui o anúncio, passa os pets de um
    inventário para o outro e libera a avaliação mútua."""
    anuncio = _obter_do_dono(anuncio_id, usuario_id)
    if anuncio.status != "Negociando":
        raise Conflito("Só é possível concluir anúncios em negociação (com proposta aceita)")

    proposta = next((p for p in anuncio.propostas if p.status == "Aceita"), None)
    if proposta is None:
        raise Conflito("Não há proposta aceita neste anúncio")

    item_anuncio = anuncio.pet_usuario
    oferecidos = list(proposta.pets_oferecidos)

    # confere se todo mundo ainda é dono do que prometeu
    if item_anuncio.removido or item_anuncio.usuario_id != anuncio.usuario_id:
        raise Conflito("O pet anunciado não está mais no seu inventário")
    for p in oferecidos:
        if p.removido or p.usuario_id != proposta.ofertante_id:
            raise Conflito("Algum pet oferecido não está mais no inventário do ofertante")

    # troca de donos
    item_anuncio.usuario_id = proposta.ofertante_id
    for p in oferecidos:
        p.usuario_id = anuncio.usuario_id
    anuncio.status = "Concluido"

    # limpeza: os pets que trocaram de dono não podem continuar
    # anunciados nem oferecidos em outras negociações
    ids = [item_anuncio.id] + [p.id for p in oferecidos]
    db.session.flush()
    outros = Anuncio.query.filter(Anuncio.id != anuncio.id,
                                  Anuncio.pet_usuario_id.in_(ids),
                                  Anuncio.status.in_(ABERTOS)).all()
    for outro in outros:
        _encerrar(outro)
    pendentes = PropostaTroca.query.filter(
        PropostaTroca.status == "Pendente",
        PropostaTroca.id != proposta.id,
        PropostaTroca.pets_oferecidos.any(PetUsuario.id.in_(ids))).all()
    for p in pendentes:
        p.status = "Recusada"

    db.session.commit()
    return anuncio
