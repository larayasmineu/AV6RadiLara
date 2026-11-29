import re
from sqlalchemy import or_, func
from sqlalchemy.exc import IntegrityError

from config import *
from models.usuario import Usuario
from models.perfil import Perfil
from models.pet_usuario import PetUsuario
from models.lista_desejos import ListaDesejos
from models.anuncio import Anuncio
from models.avaliacao import Avaliacao
from services.erros import ErroNegocio, NaoEncontrado, Conflito
from services.validacao import texto

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
NOME_RE = re.compile(r"^[A-Za-z0-9_]{3,30}$")


def criar_usuario(data):
    nome_usuario = texto(data, 'nome_usuario', 'Nome de usuário', minimo=3, maximo=30)
    if not NOME_RE.match(nome_usuario):
        raise ErroNegocio("Nome de usuário: use 3 a 30 letras, números ou _")

    email = texto(data, 'email', 'E-mail', maximo=200).lower()
    if not EMAIL_RE.match(email):
        raise ErroNegocio("E-mail inválido")

    nick_roblox = texto(data, 'nick_roblox', 'Nick do Roblox', maximo=50)

    senha = data.get('senha')
    if not isinstance(senha, str) or len(senha) < 6:
        raise ErroNegocio("A senha deve ter ao menos 6 caracteres")
    senha_bytes = senha.encode('utf-8')
    if len(senha_bytes) > 72:
        # limite do algoritmo bcrypt
        raise ErroNegocio("A senha deve ter no máximo 72 bytes")

    # nome de usuário e e-mail são únicos (sem diferenciar maiúsculas)
    if Usuario.query.filter(func.lower(Usuario.nome_usuario) == nome_usuario.lower()).first():
        raise Conflito("Este nome de usuário já está em uso")
    if Usuario.query.filter(func.lower(Usuario.email) == email).first():
        raise Conflito("Este e-mail já está cadastrado")

    # a senha vai cifrada
    senha_hash = bcrypt.hashpw(senha_bytes, bcrypt.gensalt()).decode('utf-8')

    usuario = Usuario(nome_usuario=nome_usuario, email=email,
                      senha_hash=senha_hash, nick_roblox=nick_roblox)
    # todo usuário nasce com um perfil vazio
    usuario.perfil = Perfil()

    try:
        db.session.add(usuario)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        raise Conflito("Nome de usuário ou e-mail já cadastrado")
    return usuario


def gerar_token(login, senha):
    # o "login" pode ser o e-mail OU o nome de usuário
    login = (login or "").strip().lower()
    usuario = Usuario.query.filter(
        or_(func.lower(Usuario.email) == login,
            func.lower(Usuario.nome_usuario) == login)
    ).first()

    if usuario and isinstance(senha, str):
        try:
            confere = bcrypt.checkpw(senha.encode('utf-8'),
                                     usuario.senha_hash.encode('utf-8'))
        except ValueError:
            confere = False
        if confere:
            token = create_access_token(identity=str(usuario.id))
            return token, usuario
    return None


def obter_usuario(usuario_id):
    usuario = db.session.get(Usuario, usuario_id)
    if usuario is None:
        raise NaoEncontrado("Usuário não encontrado")
    return usuario


def atualizar_perfil(usuario_id, data):
    usuario = obter_usuario(usuario_id)
    if usuario.perfil is None:
        usuario.perfil = Perfil()

    if 'bio' in data:
        usuario.perfil.bio = texto(data, 'bio', 'Bio', obrigatorio=False, maximo=500)
    if 'avatar_url' in data:
        avatar = texto(data, 'avatar_url', 'URL do avatar', obrigatorio=False, maximo=500)
        if avatar and not avatar.lower().startswith(("http://", "https://")):
            raise ErroNegocio("A URL do avatar deve começar com http:// ou https://")
        usuario.perfil.avatar_url = avatar
    if 'nick_roblox' in data:
        usuario.nick_roblox = texto(data, 'nick_roblox', 'Nick do Roblox', maximo=50)

    db.session.commit()
    return usuario


def perfil_publico(usuario_id):
    """Tudo o que qualquer visitante pode ver de um jogador.
    (Não inclui e-mail nem o nick do Roblox: o contato só sai após aceite.)"""
    usuario = obter_usuario(usuario_id)

    inventario = (PetUsuario.query
                  .filter_by(usuario_id=usuario.id, removido=False)
                  .order_by(PetUsuario.id).all())
    desejos = (ListaDesejos.query.filter_by(usuario_id=usuario.id)
               .order_by(ListaDesejos.id).all())
    anuncios = (Anuncio.query.filter_by(usuario_id=usuario.id, status="Ativo")
                .order_by(Anuncio.data_criacao.desc()).all())
    avaliacoes = (Avaliacao.query.filter_by(avaliado_id=usuario.id)
                  .order_by(Avaliacao.data_avaliacao.desc()).limit(20).all())
    total_avaliacoes = Avaliacao.query.filter_by(avaliado_id=usuario.id).count()

    dados = usuario.json()
    dados["bio"] = usuario.perfil.bio if usuario.perfil else None
    dados["total_avaliacoes"] = total_avaliacoes
    dados["inventario"] = [i.json() for i in inventario]
    dados["lista_desejos"] = [d.json() for d in desejos]
    dados["anuncios_ativos"] = [a.json() for a in anuncios]
    dados["avaliacoes"] = [a.json() for a in avaliacoes]
    return dados
