# Ponto de entrada para a Vercel (função serverless em Python).
# A Vercel procura a variável "app" (aplicação Flask) neste arquivo.
# Como o código fica em src/ e usa imports simples (from config import *),
# acrescentamos src/ ao caminho de busca do Python antes de importar.
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))

from app import app  # noqa: E402,F401
