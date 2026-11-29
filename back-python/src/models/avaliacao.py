from config import *


class Avaliacao(db.Model):
    __tablename__ = 'avaliacao'

    id = db.Column(db.Integer, primary_key=True)
    nota = db.Column(db.Integer, nullable=False)
    comentario = db.Column(db.String(500), nullable=True)
    data_avaliacao = db.Column(db.DateTime, nullable=False, default=agora)

    avaliador_id = db.Column(db.Integer, db.ForeignKey('usuario.id'), nullable=False)
    avaliado_id = db.Column(db.Integer, db.ForeignKey('usuario.id'), nullable=False)
    proposta_id = db.Column(db.Integer, db.ForeignKey('proposta_troca.id'), nullable=False)

    avaliador = db.relationship('Usuario', foreign_keys=[avaliador_id])
    avaliado = db.relationship('Usuario', foreign_keys=[avaliado_id])

    __table_args__ = (
        db.CheckConstraint("nota BETWEEN 1 AND 5", name='ck_avaliacao_nota'),
        db.CheckConstraint("avaliador_id <> avaliado_id", name='ck_avaliacao_nao_auto'),
        # cada participante avalia o outro uma única vez por troca
        db.UniqueConstraint('proposta_id', 'avaliador_id', name='uq_avaliacao_proposta_avaliador'),
    )

    def json(self):
        return {
            "id": self.id,
            "nota": self.nota,
            "comentario": self.comentario,
            "data_avaliacao": self.data_avaliacao.isoformat(),
            "avaliador": self.avaliador.json(),
            "avaliado_id": self.avaliado_id,
            "proposta_id": self.proposta_id,
        }
