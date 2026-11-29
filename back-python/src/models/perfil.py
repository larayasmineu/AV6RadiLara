from config import *


class Perfil(db.Model):
    __tablename__ = 'perfil'

    id = db.Column(db.Integer, primary_key=True)
    bio = db.Column(db.Text, nullable=True)
    avatar_url = db.Column(db.String(500), nullable=True)
    # média das avaliações recebidas (None = ainda sem avaliações)
    nota_media = db.Column(db.Float, nullable=True)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuario.id'),
                           nullable=False, unique=True)

    usuario = db.relationship('Usuario', back_populates='perfil')

    def json(self):
        return {
            "id": self.id,
            "bio": self.bio,
            "avatar_url": self.avatar_url,
            "nota_media": self.nota_media,
            "usuario_id": self.usuario_id,
        }
