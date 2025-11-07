# Usando pydantic para fazer a conexao enrte o frontend e o backend.
# Dessa forma caso um dado chegue com o tipo errado ja recebo o erro de unprocessable entity, sem precisar tratar

from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime

# region Atividade
class AtividadeBase(BaseModel):
    frase: str
    pergunta: str
    opcoes: List[str]
    resposta_correta: int

# para criar eu nao preciso do ID
class AtividadeCreate(AtividadeBase):
    pass

class AtividadeRead(AtividadeBase):
    id: int
    class Config:
        orm_mode = True

# endregion

# region ListaAtividade
class ListaAtividadeBase(BaseModel):
    nome: str

class ListaAtividadeCreate(ListaAtividadeBase):
    id_criador: int
    atividades: Optional[List[int]] = []

class ListaAtividadeRead(ListaAtividadeBase):
    id: int
    id_criador: int
    atividades: Optional[List[AtividadeRead]] = []
    class Config:
        orm_mode = True

# endregion

# region Usuario
class UsuarioBase(BaseModel):
    nome: str

class UsuarioCreate(BaseModel):
    nome: str
    senha: str

class UsuarioRead(UsuarioBase):
    id: int
    alunos: Optional[List["AlunoRead"]] = []

    class Config:
        orm_mode = True
# endregion

# region Login
class LoginRequest(BaseModel):
    nome: str
    senha: str
# endregion

# region Aluno
class AlunoBase(BaseModel):
    nome: str
    idade: Optional[int] = None
    observacoes: Optional[str] = None

class AlunoCreate(AlunoBase):
    listas: Optional[List[int]] = []
    id_usuarios: List[int] = []  # múltiplos usuários

class AlunoRead(AlunoBase):
    id: int
    listas: Optional[List["ListaAtividadeRead"]] = []
    usuarios: Optional[List[UsuarioRead]] = []  # múltiplos usuários

    class Config:
        orm_mode = True
# endregion

# region Resultado
class ResultadoBase(BaseModel):
    aluno_id: int
    atividade_id: int
    resposta_dada: Optional[int] = None
    acertou: bool

class ResultadoCreate(ResultadoBase):
    pass

class ResultadoRead(ResultadoBase):
    id: int
    data: datetime
    aluno: Optional[AlunoRead] = None
    atividade: Optional[AtividadeRead] = None

    class Config:
        orm_mode = True
# endregion