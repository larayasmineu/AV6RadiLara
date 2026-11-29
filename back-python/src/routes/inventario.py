from config import *
from routes.auxiliares import ok, corpo_json, usuario_atual
import services.inventario as inventario_service

'''
curl localhost:5000/inventario -H "Authorization: Bearer TOKEN"
curl http://localhost:5000/inventario -X POST -H "Authorization: Bearer TOKEN" -H "Content-Type:application/json" -d '{"pet_id":1,"idade":"Adulto","is_neon":true,"is_fly":true,"is_ride":true}'
'''


@app.route('/inventario', methods=['GET'])
@jwt_required()
def listar_meu_inventario():
    itens = inventario_service.listar_inventario(usuario_atual())
    return ok([i.json() for i in itens])


@app.route('/inventario', methods=['POST'])
@jwt_required()
def adicionar_ao_inventario():
    item = inventario_service.criar_item(usuario_atual(), corpo_json())
    return ok(item.json(), 201)


@app.route('/inventario/<int:item_id>', methods=['PUT'])
@jwt_required()
def editar_item_inventario(item_id):
    item = inventario_service.atualizar_item(item_id, usuario_atual(), corpo_json())
    return ok(item.json())


@app.route('/inventario/<int:item_id>', methods=['DELETE'])
@jwt_required()
def remover_item_inventario(item_id):
    inventario_service.remover_item(item_id, usuario_atual())
    return ok("Item removido do inventário")
