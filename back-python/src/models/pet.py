from config import *

RARIDADES = ("Comum", "Incomum", "Raro", "Ultra-Raro", "Lendário")
CATEGORIAS = ("Pet", "Ovo")


class Pet(db.Model):
    """Catálogo base do jogo (não pertence a nenhum jogador)."""
    __tablename__ = 'pet'

    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(80), nullable=False, unique=True)
    raridade = db.Column(db.String(20), nullable=False)
    categoria = db.Column(db.String(20), nullable=False, default="Pet")
    imagem_url = db.Column(db.String(500), nullable=True)

    # regras também no banco de dados (CHECK)
    __table_args__ = (
        db.CheckConstraint(
            "raridade IN ('Comum','Incomum','Raro','Ultra-Raro','Lendário')",
            name='ck_pet_raridade'),
        db.CheckConstraint(
            "categoria IN ('Pet','Ovo')", name='ck_pet_categoria'),
    )

    def json(self):
        return {
            "id": self.id,
            "nome": self.nome,
            "raridade": self.raridade,
            "categoria": self.categoria,
            "imagem_url": self.imagem_url,
        }
