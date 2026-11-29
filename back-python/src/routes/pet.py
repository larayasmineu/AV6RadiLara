from config import *
from routes.auxiliares import ok
import services.pet as pet_service

'''
curl "localhost:5000/pets?raridade=Lendário&busca=dragon"      (público)
'''


# catálogo base de pets do jogo
@app.route('/pets', methods=['GET'])
def listar_catalogo_pets():
    pets = pet_service.listar_pets(
        raridade=request.args.get('raridade'),
        categoria=request.args.get('categoria'),
        busca=request.args.get('busca'))
    return ok([p.json() for p in pets])
