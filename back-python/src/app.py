from config import *

# os models (para o SQLAlchemy conhecer todas as tabelas)
from models.usuario import Usuario
from models.perfil import Perfil
from models.pet import Pet
from models.pet_usuario import PetUsuario
from models.anuncio import Anuncio
from models.lista_desejos import ListaDesejos
from models.proposta_troca import PropostaTroca
from models.avaliacao import Avaliacao

# as rotas (cada import registra os endpoints no "app")
from routes.login import *
from routes.perfil import *
from routes.pet import *
from routes.inventario import *
from routes.lista_desejos import *
from routes.anuncio import *
from routes.proposta import *
from routes.avaliacao import *
from routes.utils import *

# cria as tabelas, caso não existam (necessário na primeira execução
# com SQLite local; com PostgreSQL também é seguro repetir)
# auxiliar_criar_bd()

# this is the app start
