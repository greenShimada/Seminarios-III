from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, selectinload
from typing import List
from pydantic import BaseModel
from sqlalchemy import func

from database.models import Aluno, Professor, ListaAtividades
from database.schemas import AlunoCreate, AlunoRead, ListaAtividadeRead
from dependencies import get_db, get_aluno_logado
from auth import criar_token # Presume-se que esta está em auth.py

router = APIRouter(
    prefix="/alunos",
    tags=["Aluno"]
)

class AlunoLoginRequest(BaseModel):
    id_aluno: int

class ListaIdRequest(BaseModel): 
    lista_id: int

@router.get("/perfil/", response_model=AlunoRead, summary="Retorna aluno logado e seus professores/listas") 
def aluno_perfil(aluno: Aluno = Depends(get_aluno_logado)):
    # O objeto 'aluno' já está carregado, o retorno Pydantic cuida do resto
    return aluno

@router.get("/me/listas/", response_model=List[ListaAtividadeRead], summary="Lista as listas de atividades que o aluno logado tem acesso")
def listar_listas_do_aluno(aluno: Aluno = Depends(get_aluno_logado)):
    return aluno.listas

@router.get("/", response_model=List[AlunoRead], summary="Lista todos os alunos (inclui professores)")
def listar_alunos(db: Session = Depends(get_db)):
    return db.query(Aluno).options(selectinload(Aluno.professores)).all()

@router.get("/{aluno_id}", response_model=AlunoRead, summary="Busca um aluno pelo ID (inclui professores)")
def buscar_aluno(aluno_id: int, db: Session = Depends(get_db)):
    aluno = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    if not aluno:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    return aluno

@router.post("/", response_model=AlunoRead, summary="Cria um novo aluno")
def criar_aluno(aluno: AlunoCreate, db: Session = Depends(get_db)):
    
    novo_aluno = Aluno(
        nome=aluno.nome,
        idade=aluno.idade,
        observacoes=aluno.observacoes
    )

    if aluno.professores: 
        professores = db.query(Professor).filter(Professor.id.in_(aluno.professores)).all()
        if not professores:
            raise HTTPException(status_code=404, detail="Professores não encontrados")
        novo_aluno.professores.extend(professores)

    if aluno.listas:
        listas = db.query(ListaAtividades).filter(ListaAtividades.id.in_(aluno.listas)).all()
        novo_aluno.listas.extend(listas)

    db.add(novo_aluno)
    db.commit()
    db.refresh(novo_aluno)
    return novo_aluno

@router.post("/login/", summary="Faz login do aluno usando so o id e retorna o token")
def aluno_login(dados: AlunoLoginRequest, db: Session = Depends(get_db)):
    aluno = db.query(Aluno).filter(Aluno.id == dados.id_aluno).first()
    
    if not aluno:
        raise HTTPException(status_code=401, detail="Aluno não encontrado.")

    token = criar_token({"sub": str(aluno.id)})
    return {"access_token": token, "token_type": "bearer"}

@router.post("/{aluno_id}/listas", summary="Adiciona uma lista de atividades a um aluno")
def adicionar_lista_ao_aluno(aluno_id: int, lista_req: ListaIdRequest, db: Session = Depends(get_db)):
    aluno = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    if not aluno:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")

    lista = db.query(ListaAtividades).filter(ListaAtividades.id == lista_req.lista_id).first()
    if not lista:
        raise HTTPException(status_code=404, detail="Lista de Atividades não encontrada")

    if lista in aluno.listas:
        return {"message": f"Lista {lista.nome} já está associada ao aluno {aluno.nome}"}
    
    aluno.listas.append(lista)
    db.commit()
    db.refresh(aluno)
    
    return {"message": f"Lista {lista.nome} adicionada ao aluno {aluno.nome} com sucesso!"}


@router.delete("/{aluno_id}", summary="Remove um aluno")
def deletar_aluno(aluno_id: int, db: Session = Depends(get_db)):
    aluno = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    if not aluno:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    db.delete(aluno)
    db.commit()
    return {"message": f"Aluno {aluno.nome} deletado com sucesso"}

@router.delete("/{aluno_id}/listas/{lista_id}", summary="Remove uma lista de atividades de um aluno")
def remover_lista_do_aluno(aluno_id: int, lista_id: int, db: Session = Depends(get_db)):
    aluno = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    if not aluno:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")

    lista = db.query(ListaAtividades).filter(ListaAtividades.id == lista_id).first()
    if not lista:
        raise HTTPException(status_code=404, detail="Lista de Atividades não encontrada")

    if lista not in aluno.listas:
        raise HTTPException(status_code=404, detail="Lista não está associada a este aluno.")
    
    aluno.listas.remove(lista)
    db.commit()
    db.refresh(aluno)
    
    return {"message": f"Lista {lista.nome} removida do aluno {aluno.nome} com sucesso."}