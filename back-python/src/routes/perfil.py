from config import *
from routes.auxiliares import ok, corpo_json, usuario_atual
import services.usuario as usuario_service

'''
curl localhost:5000/perfil/1                      (público)
curl http://localhost:5000/perfil -X PUT -H "Authorization: Bearer TOKEN" -H "Content-Type:application/json" -d '{"bio":"Colecionador de neons","avatar_url":"https://..."}'
'''


# perfil público de qualquer jogador (inventário, wishlist, anúncios, avaliações)
@app.route('/perfil/<int:usuario_id>', methods=['GET'])
def ver_perfil_publico(usuario_id):
    return ok(usuario_service.perfil_publico(usuario_id))


# editar o próprio perfil
@app.route('/perfil', methods=['PUT'])
@jwt_required()
def editar_meu_perfil():
    usuario = usuario_service.atualizar_perfil(usuario_atual(), corpo_json())
    return ok(usuario.json_privado())
