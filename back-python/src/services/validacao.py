from services.erros import ErroNegocio


def texto(data, campo, rotulo=None, obrigatorio=True, minimo=1, maximo=200):
    """Lê um texto do dicionário 'data', aparando espaços e conferindo tamanho."""
    rotulo = rotulo or campo
    valor = data.get(campo)
    if valor is None or (isinstance(valor, str) and valor.strip() == ""):
        if obrigatorio:
            raise ErroNegocio(rotulo + " é obrigatório")
        return None
    if not isinstance(valor, str):
        raise ErroNegocio(rotulo + " deve ser um texto")
    valor = valor.strip()
    if len(valor) < minimo:
        raise ErroNegocio(rotulo + " deve ter ao menos " + str(minimo) + " caracteres")
    if len(valor) > maximo:
        raise ErroNegocio(rotulo + " deve ter no máximo " + str(maximo) + " caracteres")
    return valor


def booleano(data, campo, padrao=False):
    # aceita somente true/false de verdade (nada de "sim", 1, "false"...)
    valor = data.get(campo, padrao)
    if valor is None:
        return padrao
    if not isinstance(valor, bool):
        raise ErroNegocio(campo + " deve ser verdadeiro ou falso")
    return valor


def inteiro(valor, rotulo):
    # True/False e 3.7 NÃO são aceitos como inteiro
    if isinstance(valor, bool):
        raise ErroNegocio(rotulo + " deve ser um número inteiro")
    if isinstance(valor, float):
        if not valor.is_integer():
            raise ErroNegocio(rotulo + " deve ser um número inteiro")
        return int(valor)
    try:
        return int(valor)
    except (TypeError, ValueError):
        raise ErroNegocio(rotulo + " deve ser um número inteiro")


def escolha(valor, opcoes, rotulo):
    if valor not in opcoes:
        raise ErroNegocio(rotulo + " inválido. Use: " + ", ".join(opcoes))
    return valor
