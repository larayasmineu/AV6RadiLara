from config import *


class Usuario(db.Model):
    __tablename__ = 'usuario'

    id = db.Column(db.Integer, primary_key=True)
    nome_usuario = db.Column(db.String(30), nullable=False, unique=True)
    email = db.Column(db.String(200), nullable=False, unique=True)
    # armazenada em formato cifrado (bcrypt), nunca em texto puro
    senha_hash = db.Column(db.String(200), nullable=False)
    # nome do jogador no Roblox: é o dado de CONTATO (liberado só após aceite da troca)
    nick_roblox = db.Column(db.String(50), nullable=False)
    data_cadastro = db.Column(db.DateTime, nullable=False, default=agora)

    # 1:1 com Perfil
    perfil = db.relationship('Perfil', back_populates='usuario',
                             uselist=False, cascade='all, delete-orphan')

    # dados PÚBLICOS: não trazem e-mail, hash de senha nem o nick do Roblox
    def json(self):
        return {
            "id": self.id,
            "nome_usuario": self.nome_usuario,
            "data_cadastro": self.data_cadastro.isoformat(),
            "nota_media": self.perfil.nota_media if self.perfil else None,
            "avatar_url": self.perfil.avatar_url if self.perfil else None,
        }

    # dados do PRÓPRIO usuário logado (rota /me)
    def json_privado(self):
        dados = self.json()
        dados["email"] = self.email
        dados["nick_roblox"] = self.nick_roblox
        dados["bio"] = self.perfil.bio if self.perfil else None
        return dados
