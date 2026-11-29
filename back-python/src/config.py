from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import (
    JWTManager, jwt_required, create_access_token,
    get_jwt_identity, verify_jwt_in_request,
)
from flask_migrate import Migrate
from datetime import datetime, timedelta, timezone
import os

# biblioteca para cifrar a senha
import bcrypt

# carrega o arquivo .env (se existir) para as variáveis de ambiente.
# Na Vercel não há .env: as variáveis vêm do painel do projeto.
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

# CONFIGURAÇÕES
# -------------
# Tudo o que é "configuração" do sistema fica neste arquivo.
# Os demais arquivos fazem "from config import *" para usar app, db, jwt...

# Inicialização e configuração do aplicativo Flask
app = Flask(__name__)

# As chaves secretas vêm de variáveis de ambiente (veja .env.example).
# O valor padrão serve SOMENTE para estudar localmente.
app.config['SECRET_KEY'] = os.getenv("SECRET_KEY", "dev-chave-apenas-para-estudo")
app.config['JWT_SECRET_KEY'] = os.getenv("JWT_SECRET_KEY", "dev-chave-jwt-apenas-para-estudo")

# duração da token de login
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=int(os.getenv("JWT_HORAS", "12")))

app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# esta é a variável de ambiente que contém a conexão com o PostgreSQL
# (Neon, Supabase, Vercel Postgres...). DATABASE_URL também é aceita.
database_url = os.getenv("POSTGRES_URL_NON_POOLING") or os.getenv("DATABASE_URL")

if database_url:
    # os provedores entregam "postgres://" ou "postgresql://";
    # o SQLAlchemy precisa do "driver" explícito: postgresql+psycopg2://
    for prefixo in ("postgres://", "postgresql://"):
        if database_url.startswith(prefixo):
            database_url = "postgresql+psycopg2://" + database_url[len(prefixo):]
            break
    app.config["SQLALCHEMY_DATABASE_URI"] = database_url
    # testa a conexão antes de usar (conexões "dormentes" em ambiente serverless)
    app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {"pool_pre_ping": True}
else:
    # sem PostgreSQL configurado: usa um arquivo SQLite local
    caminho = os.path.dirname(os.path.abspath(__file__))
    arquivobd = os.path.join(caminho, 'database', 'adoptme.db')
    app.config['SQLALCHEMY_DATABASE_URI'] = "sqlite:///" + arquivobd

# aplicar CORS (quem pode chamar a API a partir do navegador)
origens = os.getenv("CORS_ORIGINS", "*")
CORS(app, origins=[o.strip() for o in origens.split(",")] if origens != "*" else "*")

# Inicialização da extensão SQLAlchemy
db = SQLAlchemy(app)

migrate = Migrate(app, db)

jwt = JWTManager(app)


def agora():
    # data/hora atual em UTC (usada como padrão das colunas de data)
    return datetime.now(timezone.utc)
