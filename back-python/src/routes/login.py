from config import *
from routes.auxiliares import ok, corpo_json, usuario_atual
import services.usuario as usuario_service
from services.erros import ErroNegocio

'''
-----------------
CADASTRO E LOGIN
-----------------
'''

'''
TESTE DE ROTA - cadastro (público)

curl http://localhost:5000/registrar -X POST -H "Content-Type:application/json" -d '{"nome_usuario":"luna_neon","email":"luna@exemplo.com","senha":"senha123","nick_roblox":"LunaNeon2024"}'

TESTE DE ROTA - login (o campo "login" aceita e-mail OU nome de usuário)

curl http://localhost:5000/login -X POST -H "Content-Type:application/json" -d '{"login":"luna_neon","senha":"senha123"}'
'''


@app.route('/registrar', methods=['POST'])
def registrar_usuario():
    usuario = usuario_service.criar_usuario(corpo_json())
    return ok(usuario.json_privado(), 201)


# rota para fornecer uma JWT
@app.route('/login', methods=['POST'])
def login():
    dados = corpo_json()
    if not dados.get('login') or not dados.get('senha'):
        raise ErroNegocio("Login e senha são obrigatórios")

    resultado = usuario_service.gerar_token(dados['login'], dados['senha'])
    if resultado is None:
        return jsonify({"resultado": "erro", "detalhes": "Login ou senha inválidos"}), 401

    token, usuario = resultado
    return ok({"token": token, "usuario": usuario.json_privado()})


# dados do usuário logado (inclui e-mail e nick do Roblox)
@app.route('/me', methods=['GET'])
@jwt_required()
def meus_dados():
    return ok(usuario_service.obter_usuario(usuario_atual()).json_privado())
