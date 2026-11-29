from config import *

PRIORIDADES = ("Alta", "Média", "Baixa")


class ListaDesejos(db.Model):
    """Wishlist: pets que o jogador procura."""
    __tablename__ = 'lista_desejos'

    id = db.Column(db.Integer, primary_key=True)
    prioridade = db.Column(db.String(10), nullable=False, default="Média")
    observacao = db.Column(db.String(200), nullable=True)
    pet_id = db.Column(db.Integer, db.ForeignKey('pet.id'), nullable=False)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuario.id'), nullable=False)

    pet = db.relationship('Pet')

    __table_args__ = (
        db.CheckConstraint("prioridade IN ('Alta','Média','Baixa')",
                           name='ck_lista_desejos_prioridade'),
        # o mesmo pet não entra duas vezes na wishlist da mesma pessoa
        db.UniqueConstraint('usuario_id', 'pet_id', name='uq_desejo_usuario_pet'),
    )

    def json(self):
        return {
            "id": self.id,
            "prioridade": self.prioridade,
            "observacao": self.observacao,
            "pet": self.pet.json(),
            "usuario_id": self.usuario_id,
        }
