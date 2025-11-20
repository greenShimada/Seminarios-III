# Usando pydantic para fazer a conexao enrte o frontend e o backend.
# Dessa forma caso um dado chegue com o tipo errado ja recebo o erro de unprocessable entity, sem precisar tratar
from __future__ import annotations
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

class UsuarioCreate(UsuarioBase):
    senha: str
    alunos: Optional[List[int]] = []

class UsuarioRef(UsuarioBase):
    id: int
    # Removido o campo 'alunos' para quebrar a recursão e ser um esquema "plano"
    # Se você quiser apenas IDs, deve retornar uma lista de IDs manualmente ou usar um campo anotado especial.
    # Para o ORM Mode, é mais simples remover o campo relacional.
    class Config:
        orm_mode = True

# Usuario completo, que usa a versão de referência do Aluno para evitar a recursão
class UsuarioRead(UsuarioBase):
    id: int
    alunos: Optional[List["AlunoRef"]] = []

    class Config:
        orm_mode = True
        
# endregion

# region Aluno
class AlunoLoginRequest(BaseModel):
    id_aluno: int
    
class AlunoBase(BaseModel):
    nome: str
    idade: Optional[int] = None
    observacoes: Optional[str] = None

class AlunoCreate(AlunoBase):
    listas: Optional[List[int]] = []
    usuarios: Optional[List[int]] = []

class AlunoRef(AlunoBase):
    id: int
    listas: Optional[List["ListaAtividadeRead"]] = []
    # Removido o campo 'usuarios' para quebrar a recursão e ser um esquema "plano"
    class Config:
        orm_mode = True

# Aluno completo, que usa a versão de referência do Usuario para evitar a recursão
class AlunoRead(AlunoBase):
    id: int
    listas: Optional[List["ListaAtividadeRead"]] = []
    usuarios: Optional[List["UsuarioRef"]] = []

    class Config:
        orm_mode = True

# endregion

# region Login
class LoginRequest(BaseModel):
    nome: str
    senha: str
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
    # Use AlunoRef para evitar a recursão infinita se Resultado for lido
    aluno: Optional["AlunoRef"] = None 
    atividade: Optional[AtividadeRead] = None

    class Config:
        orm_mode = True
# endregion

UsuarioRead.model_rebuild()
AlunoRead.model_rebuild()
ResultadoRead.model_rebuild()