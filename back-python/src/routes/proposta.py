from config import *
from routes.auxiliares import ok, corpo_json, usuario_atual
import services.proposta as proposta_service

'''
ENVIAR PROPOSTA (precisa de token):
curl http://localhost:5000/anuncios/1/propostas -X POST -H "Authorization: Bearer TOKEN" -H "Content-Type:application/json" -d '{"pet_usuario_ids":[5,6],"mensagem_curta":"Topa essa troca?"}'
'''


@app.route('/anuncios/<int:anuncio_id>/propostas', methods=['POST'])
@jwt_required()
def enviar_proposta(anuncio_id):
    uid = usuario_atual()
    proposta = proposta_service.criar_proposta(uid, anuncio_id, corpo_json())
    return ok(proposta_service.proposta_json(proposta, uid), 201)


@app.route('/propostas/recebidas', methods=['GET'])
@jwt_required()
def listar_propostas_recebidas():
    uid = usuario_atual()
    propostas = proposta_service.listar_recebidas(uid)
    return ok([proposta_service.proposta_json(p, uid) for p in propostas])


@app.route('/propostas/enviadas', methods=['GET'])
@jwt_required()
def listar_propostas_enviadas():
    uid = usuario_atual()
    propostas = proposta_service.listar_enviadas(uid)
    return ok([proposta_service.proposta_json(p, uid) for p in propostas])


@app.route('/propostas/<int:proposta_id>', methods=['GET'])
@jwt_required()
def ver_proposta(proposta_id):
    uid = usuario_atual()
    return ok(proposta_service.proposta_json(
        proposta_service.obter_proposta(proposta_id, uid), uid))


@app.route('/propostas/<int:proposta_id>/aceitar', methods=['POST'])
@jwt_required()
def aceitar_proposta(proposta_id):
    uid = usuario_atual()
    proposta = proposta_service.aceitar_proposta(proposta_id, uid)
    return ok(proposta_service.proposta_json(proposta, uid))


@app.route('/propostas/<int:proposta_id>/recusar', methods=['POST'])
@jwt_required()
def recusar_proposta(proposta_id):
    uid = usuario_atual()
    proposta = proposta_service.recusar_proposta(proposta_id, uid)
    return ok(proposta_service.proposta_json(proposta, uid))
