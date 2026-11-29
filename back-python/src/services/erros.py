# Erros de regra de negócio.
# Os serviços "levantam" estes erros; um único tratador (routes/utils.py)
# converte cada um em resposta JSON com o código HTTP correto.
# Assim as rotas ficam limpas e os serviços não conhecem HTTP.

class ErroNegocio(Exception):
    codigo = 400          # dados inválidos / regra violada


class NaoEncontrado(ErroNegocio):
    codigo = 404


class SemPermissao(ErroNegocio):
    codigo = 403


class Conflito(ErroNegocio):
    codigo = 409          # ação incompatível com o estado atual do recurso
