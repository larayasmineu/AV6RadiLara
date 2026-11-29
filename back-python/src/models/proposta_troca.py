from config import *

STATUS_PROPOSTA = ("Pendente", "Aceita", "Recusada")

# tabela de associação N:N: quais pets do inventário foram oferecidos na proposta
proposta_pet_usuario = db.Table(
    'proposta_pet_usuario',
    db.Column('proposta_id', db.Integer, db.ForeignKey('proposta_troca.id'), primary_key=True),
    db.Column('pet_usuario_id', db.Integer, db.ForeignKey('pet_usuario.id'), primary_key=True),
)


class PropostaTroca(db.Model):
    __tablename__ = 'proposta_troca'

    id = db.Column(db.Integer, primary_key=True)
    mensagem_curta = db.Column(db.String(280), nullable=True)
    status = db.Column(db.String(20), nullable=False, default="Pendente")
    data_proposta = db.Column(db.DateTime, nullable=False, default=agora)

    anuncio_id = db.Column(db.Integer, db.ForeignKey('anuncio.id'), nullable=False)
    ofertante_id = db.Column(db.Integer, db.ForeignKey('usuario.id'), nullable=False)

    anuncio = db.relationship('Anuncio', back_populates='propostas')
    ofertante = db.relationship('Usuario')
    pets_oferecidos = db.relationship('PetUsuario', secondary=proposta_pet_usuario)

    __table_args__ = (
        db.CheckConstraint("status IN ('Pendente','Aceita','Recusada')",
                           name='ck_proposta_status'),
        # cada pessoa tem no máximo UMA proposta pendente por anúncio
        db.Index('uq_proposta_pendente', 'anuncio_id', 'ofertante_id', unique=True,
                 postgresql_where=db.text("status = 'Pendente'"),
                 sqlite_where=db.text("status = 'Pendente'")),
    )

    def json(self, visualizador_id=None):
        """visualizador_id: quem está pedindo. O contato só é liberado
        para as DUAS pontas da troca, e somente depois do aceite."""
        anunciante = self.anuncio.anunciante
        dados = {
            "id": self.id,
            "mensagem_curta": self.mensagem_curta,
            "status": self.status,
            "data_proposta": self.data_proposta.isoformat(),
            "anuncio": self.anuncio.json_resumido(),
            "anunciante": anunciante.json(),
            "ofertante": self.ofertante.json(),
            "pets_oferecidos": [p.json() for p in self.pets_oferecidos],
            "contato": None,
        }
        eh_parte = visualizador_id in (self.ofertante_id, anunciante.id)
        if self.status == "Aceita" and eh_parte:
            dados["contato"] = {
                "anunciante_nick_roblox": anunciante.nick_roblox,
                "ofertante_nick_roblox": self.ofertante.nick_roblox,
            }
        return dados
