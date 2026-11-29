from config import *
from routes.auxiliares import ok, corpo_json, usuario_atual, usuario_atual_opcional
import services.anuncio as anuncio_service

'''
FEED (público) com filtros:
curl "localhost:5000/anuncios?raridade=Lendário&fly=true&ride=true&neon=true&busca=dragon&pagina=1"

CRIAR (precisa de token):
curl http://localhost:5000/anuncios -X POST -H "Authorization: Bearer TOKEN" -H "Content-Type:application/json" -d '{"pet_usuario_id":1,"titulo":"Shadow Dragon NFR","descricao":"Procuro Frost Dragon"}'
'''


@app.route('/anuncios', methods=['GET'])
def listar_feed_anuncios():
    resultado = anuncio_service.listar_anuncios(
        request.args.to_dict(), usuario_atual_opcional())
    return ok(resultado)


@app.route('/anuncios/<int:anuncio_id>', methods=['GET'])
def ver_anuncio(anuncio_id):
    return ok(anuncio_service.obter_anuncio(anuncio_id).json())


@app.route('/anuncios', methods=['POST'])
@jwt_required()
def publicar_anuncio():
    anuncio = anuncio_service.criar_anuncio(usuario_atual(), corpo_json())
    return ok(anuncio.json(), 201)


@app.route('/anuncios/<int:anuncio_id>', methods=['PUT'])
@jwt_required()
def editar_anuncio(anuncio_id):
    anuncio = anuncio_service.atualizar_anuncio(anuncio_id, usuario_atual(), corpo_json())
    return ok(anuncio.json())


# anúncios do usuário logado (em qualquer status)
@app.route('/meus-anuncios', methods=['GET'])
@jwt_required()
def listar_meus_anuncios():
    anuncios = anuncio_service.listar_meus_anuncios(usuario_atual())
    return ok([a.json() for a in anuncios])


@app.route('/anuncios/<int:anuncio_id>/cancelar', methods=['POST'])
@jwt_required()
def cancelar_anuncio(anuncio_id):
    return ok(anuncio_service.cancelar_anuncio(anuncio_id, usuario_atual()).json())


@app.route('/anuncios/<int:anuncio_id>/reabrir', methods=['POST'])
@jwt_required()
def reabrir_anuncio(anuncio_id):
    return ok(anuncio_service.reabrir_anuncio(anuncio_id, usuario_atual()).json())


@app.route('/anuncios/<int:anuncio_id>/concluir', methods=['POST'])
@jwt_required()
def concluir_anuncio(anuncio_id):
    return ok(anuncio_service.concluir_anuncio(anuncio_id, usuario_atual()).json())
