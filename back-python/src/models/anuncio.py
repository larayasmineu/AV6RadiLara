from config import *

STATUS_ANUNCIO = ("Ativo", "Negociando", "Concluido", "Cancelado")


class Anuncio(db.Model):
    __tablename__ = 'anuncio'

    id = db.Column(db.Integer, primary_key=True)
    titulo = db.Column(db.String(120), nullable=False)
    descricao = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(20), nullable=False, default="Ativo")
    data_criacao = db.Column(db.DateTime, nullable=False, default=agora)

    pet_usuario_id = db.Column(db.Integer, db.ForeignKey('pet_usuario.id'), nullable=False)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuario.id'), nullable=False)

    pet_usuario = db.relationship('PetUsuario')
    anunciante = db.relationship('Usuario')
    propostas = db.relationship('PropostaTroca', back_populates='anuncio')

    __table_args__ = (
        db.CheckConstraint(
            "status IN ('Ativo','Negociando','Concluido','Cancelado')",
            name='ck_anuncio_status'),
        # um mesmo pet do inventário não pode estar em dois anúncios em aberto
        db.Index('uq_anuncio_pet_em_aberto', 'pet_usuario_id', unique=True,
                 postgresql_where=db.text("status IN ('Ativo','Negociando')"),
                 sqlite_where=db.text("status IN ('Ativo','Negociando')")),
    )

    def json(self):
        pendentes = sum(1 for p in self.propostas if p.status == "Pendente")
        return {
            "id": self.id,
            "titulo": self.titulo,
            "descricao": self.descricao,
            "status": self.status,
            "data_criacao": self.data_criacao.isoformat(),
            "pet_usuario": self.pet_usuario.json(),
            "anunciante": self.anunciante.json(),
            "qtd_propostas_pendentes": pendentes,
        }

    # versão resumida, usada dentro de propostas
    def json_resumido(self):
        return {
            "id": self.id,
            "titulo": self.titulo,
            "status": self.status,
            "pet_usuario": self.pet_usuario.json(),
        }
