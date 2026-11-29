from config import *
from services.erros import ErroNegocio

# Funções pequenas que todas as rotas usam.


def ok(detalhes, codigo=200):
    # formato padrão de sucesso: {"resultado": "ok", "detalhes": ...}
    return jsonify({"resultado": "ok", "detalhes": detalhes}), codigo


def corpo_json():
    # silent=True: se o corpo não for JSON válido, devolve None
    # (em vez de estourar um erro em HTML)
    dados = request.get_json(silent=True)
    if not isinstance(dados, dict):
        raise ErroNegocio("O corpo da requisição deve ser um objeto JSON")
    return dados


def usuario_atual():
    # a token guarda o id do usuário (texto); convertemos para inteiro
    return int(get_jwt_identity())


def usuario_atual_opcional():
    # para rotas públicas que ficam "melhores" se houver login (ex.: filtro de desejos)
    try:
        verify_jwt_in_request(optional=True)
        identidade = get_jwt_identity()
        return int(identidade) if identidade else None
    except Exception:
        return None
