from config import *
from routes.auxiliares import ok, corpo_json, usuario_atual
import services.avaliacao as avaliacao_service

'''
AVALIAR (depois da troca concluída):
curl http://localhost:5000/propostas/1/avaliacoes -X POST -H "Authorization: Bearer TOKEN" -H "Content-Type:application/json" -d '{"nota":5,"comentario":"Troca rápida e segura!"}'
'''


@app.route('/propostas/<int:proposta_id>/avaliacoes', methods=['POST'])
@jwt_required()
def avaliar_troca(proposta_id):
    avaliacao = avaliacao_service.criar_avaliacao(usuario_atual(), proposta_id, corpo_json())
    return ok(avaliacao.json(), 201)


# avaliações recebidas por um jogador (público)
@app.route('/usuarios/<int:usuario_id>/avaliacoes', methods=['GET'])
def listar_avaliacoes_recebidas(usuario_id):
    avaliacoes = avaliacao_service.listar_avaliacoes_do_usuario(usuario_id)
    return ok([a.json() for a in avaliacoes])
