from config import *

IDADES = ("Recém-nascido", "Júnior", "Pré-adolescente",
          "Adolescente", "Pós-adolescente", "Adulto")


class PetUsuario(db.Model):
    """Inventário (mochila) do jogador: um registro por pet que ele possui."""
    __tablename__ = 'pet_usuario'

    id = db.Column(db.Integer, primary_key=True)
    idade = db.Column(db.String(20), nullable=False, default="Recém-nascido")
    is_neon = db.Column(db.Boolean, nullable=False, default=False)
    is_mega_neon = db.Column(db.Boolean, nullable=False, default=False)
    is_fly = db.Column(db.Boolean, nullable=False, default=False)
    is_ride = db.Column(db.Boolean, nullable=False, default=False)
    # "remoção" lógica: o item some do inventário, mas o histórico
    # de anúncios/propostas que o citam continua íntegro
    removido = db.Column(db.Boolean, nullable=False, default=False)

    pet_id = db.Column(db.Integer, db.ForeignKey('pet.id'), nullable=False)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuario.id'), nullable=False)

    pet = db.relationship('Pet')
    usuario = db.relationship('Usuario')

    __table_args__ = (
        db.CheckConstraint(
            "idade IN ('Recém-nascido','Júnior','Pré-adolescente',"
            "'Adolescente','Pós-adolescente','Adulto')",
            name='ck_pet_usuario_idade'),
        # Neon e Mega Neon são estados excludentes
        db.CheckConstraint("NOT (is_neon AND is_mega_neon)",
                           name='ck_pet_usuario_neon_excludente'),
    )

    def rotulo(self):
        # ex.: "Mega Neon Fly Ride Shadow Dragon"
        partes = []
        if self.is_mega_neon:
            partes.append("Mega Neon")
        elif self.is_neon:
            partes.append("Neon")
        if self.is_fly:
            partes.append("Fly")
        if self.is_ride:
            partes.append("Ride")
        partes.append(self.pet.nome)
        return " ".join(partes)

    def json(self):
        return {
            "id": self.id,
            "idade": self.idade,
            "is_neon": self.is_neon,
            "is_mega_neon": self.is_mega_neon,
            "is_fly": self.is_fly,
            "is_ride": self.is_ride,
            "rotulo": self.rotulo(),
            "pet": self.pet.json(),
            "usuario_id": self.usuario_id,
        }
