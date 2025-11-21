from __future__ import annotations
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class AtividadeBase(BaseModel):
    frase: str
    pergunta: str
    opcoes: List[str]
    resposta_correta: int

class AtividadeCreate(AtividadeBase):
    pass

class AtividadeRead(AtividadeBase):
    id: int
    class Config:
        orm_mode = True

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

class ProfessorBase(BaseModel):
    nome: str

class ProfessorCreate(ProfessorBase):
    senha: str
    alunos: Optional[List[int]] = [] 

class ProfessorRef(ProfessorBase):
    id: int
    class Config:
        orm_mode = True

class ProfessorRead(ProfessorBase):
    id: int
    alunos: Optional[List["AlunoRef"]] = [] 
    class Config:
        orm_mode = True

class AlunoLoginRequest(BaseModel):
    id_aluno: int
    
class AlunoBase(BaseModel):
    nome: str
    idade: Optional[int] = None
    observacoes: Optional[str] = None

class AlunoCreate(AlunoBase):
    listas: Optional[List[int]] = []
    professores: Optional[List[int]] = [] 

class AlunoRef(AlunoBase):
    id: int
    listas: Optional[List[ListaAtividadeRead]] = [] 
    class Config:
        orm_mode = True

class AlunoRead(AlunoBase):
    id: int
    listas: Optional[List[ListaAtividadeRead]] = [] 
    professores: Optional[List[ProfessorRef]] = [] 
    class Config:
        orm_mode = True

class LoginRequest(BaseModel):
    nome: str
    senha: str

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
    aluno: Optional[AlunoRef] = None 
    atividade: Optional[AtividadeRead] = None
    class Config:
        orm_mode = True

ProfessorRead.model_rebuild()
AlunoRef.model_rebuild() 
AlunoRead.model_rebuild()
ResultadoRead.model_rebuild()