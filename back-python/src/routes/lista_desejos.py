from config import *
from routes.auxiliares import ok, corpo_json, usuario_atual
import services.lista_desejos as desejos_service

'''
curl http://localhost:5000/lista-desejos -X POST -H "Authorization: Bearer TOKEN" -H "Content-Type:application/json" -d '{"pet_id":3,"prioridade":"Alta","observacao":"Procuro Neon Fly Ride"}'
'''


@app.route('/lista-desejos', methods=['GET'])
@jwt_required()
def listar_minha_lista_desejos():
    return ok([d.json() for d in desejos_service.listar_desejos(usuario_atual())])


@app.route('/lista-desejos', methods=['POST'])
@jwt_required()
def adicionar_desejo():
    desejo = desejos_service.criar_desejo(usuario_atual(), corpo_json())
    return ok(desejo.json(), 201)


@app.route('/lista-desejos/<int:desejo_id>', methods=['PUT'])
@jwt_required()
def editar_desejo(desejo_id):
    desejo = desejos_service.atualizar_desejo(desejo_id, usuario_atual(), corpo_json())
    return ok(desejo.json())


@app.route('/lista-desejos/<int:desejo_id>', methods=['DELETE'])
@jwt_required()
def remover_desejo_da_lista(desejo_id):
    desejos_service.remover_desejo(desejo_id, usuario_atual())
    return ok("Item removido da lista de desejos")
