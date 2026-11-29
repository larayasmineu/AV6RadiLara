from werkzeug.exceptions import HTTPException

from config import *
from services.erros import ErroNegocio
# os models precisam ser importados aqui para o create_all() conhecer as tabelas
from models.usuario import Usuario
from models.perfil import Perfil
from models.pet import Pet
from models.pet_usuario import PetUsuario
from models.anuncio import Anuncio
from models.lista_desejos import ListaDesejos
from models.proposta_troca import PropostaTroca
from models.avaliacao import Avaliacao


# ---------- tratamento centralizado de erros (sempre em JSON) ----------

@app.errorhandler(ErroNegocio)
def tratar_erro_negocio(erro):
    # qualquer ErroNegocio levantado pelos serviços vira resposta com o código certo
    return jsonify({"resultado": "erro", "detalhes": str(erro)}), erro.codigo


@app.errorhandler(HTTPException)
def tratar_erro_http(erro):
    # 404, 405... em JSON, para o front-end tratar da mesma forma
    return jsonify({"resultado": "erro", "detalhes": erro.description}), erro.code


@app.errorhandler(Exception)
def tratar_erro_inesperado(erro):
    db.session.rollback()
    app.logger.exception(erro)
    return jsonify({"resultado": "erro", "detalhes": "Erro interno no servidor"}), 500


# ---------- mensagens do JWT (todas devolvem 401) ----------

@jwt.unauthorized_loader
def jwt_sem_token(motivo):
    return jsonify({"resultado": "erro",
                    "detalhes": "Está faltando a TOKEN de autorização no cabeçalho"}), 401


@jwt.invalid_token_loader
def jwt_token_invalida(motivo):
    return jsonify({"resultado": "erro", "detalhes": "TOKEN inválida"}), 401


@jwt.expired_token_loader
def jwt_token_expirada(cabecalho, dados):
    return jsonify({"resultado": "erro",
                    "detalhes": "TOKEN expirada: faça login novamente"}), 401


# ---------- rotas de apoio ----------

# rota padrão
@app.route('/')
def index():
    return "Backend do Adopt Me Trocas operante :-)"


def auxiliar_criar_bd():
    # é necessário "entrar" em um contexto
    with app.app_context():
        # cria as tabelas que ainda NÃO existem; as que já existem
        # são mantidas com os dados
        db.create_all()


# uma rota para criar as tabelas, caso necessário
# (o seed com dados de demonstração é rodado por linha de comando: python seed.py)
@app.route("/criar_banco", methods=['GET'])
def criar_banco():
    auxiliar_criar_bd()
    return jsonify({"resultado": "ok",
                    "detalhes": "Banco de dados criado com sucesso!"})
