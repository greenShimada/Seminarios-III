from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database.models import Atividade
from database.schemas import AtividadeCreate, AtividadeRead, ListaAtividadeBase, ListaAtividadeCreate, ListaAtividadeRead
from dependencies import get_db

router = APIRouter(
    prefix="/atividades",
    tags=["Atividades"]
)

@router.post("/", summary="Cria uma atividade")
def criar_atividade(atividade: AtividadeCreate, db: Session = Depends(get_db)):
    if atividade.resposta_correta < 0 or atividade.resposta_correta >= len(atividade.opcoes):
        raise HTTPException(status_code=400, detail="Índice de resposta incorreto.")

    nova_atividade = Atividade(
        frase=atividade.frase,
        pergunta=atividade.pergunta,
        opcoes=atividade.opcoes,
        resposta_correta=atividade.resposta_correta
    )
    db.add(nova_atividade)
    db.commit()
    db.refresh(nova_atividade)
    return nova_atividade.id


@router.get("/", response_model=List[AtividadeRead], summary="Lista todas as atividades")
def listar_atividades(db: Session = Depends(get_db)):
    return db.query(Atividade).all()


@router.put("/{atividade_id}", response_model=AtividadeRead, summary="Atualiza uma atividade existente")
def atualizar_atividade(atividade_id: int, atividade_update: AtividadeCreate, db: Session = Depends(get_db)):

    atividade_db = db.query(Atividade).filter(Atividade.id == atividade_id).first()
    
    if not atividade_db:
        raise HTTPException(status_code=404, detail="Atividade não encontrada")

    if atividade_update.resposta_correta < 0 or atividade_update.resposta_correta >= len(atividade_update.opcoes):
        raise HTTPException(status_code=400, detail="sai da aba de network")

    atividade_db.frase = atividade_update.frase
    atividade_db.pergunta = atividade_update.pergunta
    atividade_db.opcoes = atividade_update.opcoes
    atividade_db.resposta_correta = atividade_update.resposta_correta

    db.commit()
    db.refresh(atividade_db)
    
    return atividade_db


@router.delete("/{atividade_id}", summary="Remove uma atividade")
def deletar_atividade(atividade_id: int, db: Session = Depends(get_db)):
    atividade = db.query(Atividade).filter(Atividade.id == atividade_id).first()
    if not atividade:
        raise HTTPException(status_code=404, detail="Atividade não encontrada")
    db.delete(atividade)
    db.commit()
    return {"message": "Atividade deletada com sucesso"}

@router.put("/{lista_id}", response_model=ListaAtividadeRead, summary="Atualiza as atividades de uma lista (Drag/Drop)")
def atualizar_atividades_lista(
    lista_id: int, 
    lista_update: ListaAtividadeCreate, 
    db: Session = Depends(get_db)
):
    lista_db = db.query(ListaAtividades).filter(ListaAtividades.id == lista_id).first()
    
    if not lista_db:
        raise HTTPException(status_code=404, detail="Lista de atividades não encontrada")
    
    lista_db.nome = lista_update.nome
    
    atividade_ids = lista_update.atividades
    atividades = db.query(Atividade).filter(Atividade.id.in_(atividade_ids)).all()
    
    if len(atividades) != len(atividade_ids):
        raise HTTPException(status_code=400, detail="Um ou mais IDs de atividade são inválidos.")
    
    lista_db.atividades = atividades
    
    db.commit()
    db.refresh(lista_db)
    
    return lista_db