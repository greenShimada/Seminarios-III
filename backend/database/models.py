from sqlalchemy import Table, Column, Integer, ForeignKey, String, JSON, Text, Boolean, DateTime
from sqlalchemy.orm import relationship
from .database import Base
from datetime import datetime

# ----------------------------
# Tabelas de associação
# ----------------------------

# Atividade ↔ Lista (muitos-para-muitos)
atividade_lista_associacao = Table(
    "atividade_lista_associacao",
    Base.metadata,
    Column("atividade_id", Integer, ForeignKey("atividades.id")),
    Column("lista_id", Integer, ForeignKey("lista_atividades.id")),
)

# Aluno ↔ Lista (muitos-para-muitos)
aluno_lista_associacao = Table(
    "aluno_lista_associacao",
    Base.metadata,
    Column("aluno_id", Integer, ForeignKey("alunos.id"), primary_key=True),
    Column("lista_id", Integer, ForeignKey("lista_atividades.id"), primary_key=True)
)

# Usuário ↔ Aluno (muitos-para-muitos)
usuario_aluno_associacao = Table(
    "usuario_aluno_associacao",
    Base.metadata,
    Column("usuario_id", Integer, ForeignKey("usuarios.id"), primary_key=True),
    Column("aluno_id", Integer, ForeignKey("alunos.id"), primary_key=True)
)

# ----------------------------
# Modelos
# ----------------------------

class Atividade(Base):
    __tablename__ = "atividades"

    id = Column(Integer, primary_key=True, index=True)
    frase = Column(String(255), nullable=False)
    pergunta = Column(String(255), nullable=False)
    opcoes = Column(JSON, nullable=False)
    resposta_correta = Column(Integer, nullable=False)

    listas = relationship(
        "ListaAtividades",
        secondary=atividade_lista_associacao,
        back_populates="atividades"
    )

class ListaAtividades(Base):
    __tablename__ = "lista_atividades"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(255), nullable=False)
    id_criador = Column(Integer, ForeignKey("usuarios.id"), nullable=False)

    criador = relationship("Usuario", back_populates="listas_criadas")

    atividades = relationship(
        "Atividade",
        secondary=atividade_lista_associacao,
        back_populates="listas"
    )

    alunos = relationship(
        "Aluno",
        secondary=aluno_lista_associacao,
        back_populates="listas"
    )

class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)
    senha_hash = Column(String(255), nullable=False)

    listas_criadas = relationship("ListaAtividades", back_populates="criador")

    alunos = relationship(
        "Aluno",
        secondary=usuario_aluno_associacao,
        back_populates="usuarios"
    )

class Aluno(Base):
    __tablename__ = "alunos"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)
    idade = Column(Integer, nullable=True)
    observacoes = Column(Text, nullable=True)

    listas = relationship(
        "ListaAtividades",
        secondary=aluno_lista_associacao,
        back_populates="alunos"
    )

    usuarios = relationship(
        "Usuario",
        secondary=usuario_aluno_associacao,
        back_populates="alunos"
    )

    resultados = relationship("Resultado", back_populates="aluno", cascade="all, delete-orphan")

class Resultado(Base):
    __tablename__ = "resultados"

    id = Column(Integer, primary_key=True, index=True)
    aluno_id = Column(Integer, ForeignKey("alunos.id"))
    atividade_id = Column(Integer, ForeignKey("atividades.id"))
    acertou = Column(Boolean, nullable=False)
    resposta_dada = Column(Integer, nullable=True)
    data = Column(DateTime, default=datetime.utcnow)

    aluno = relationship("Aluno", back_populates="resultados")
    atividade = relationship("Atividade")
