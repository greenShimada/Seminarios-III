from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

# IMPORTANTE: Adicionei 'Resultado' na importação abaixo
from database.models import Atividade, Resultado 
from database.schemas import AtividadeCreate, AtividadeRead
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
def atualizar_atividade(
    atividade_id: int, 
    atividade_update: AtividadeCreate, 
    db: Session = Depends(get_db)
):
    atividade_db = db.query(Atividade).filter(Atividade.id == atividade_id).first()
    
    if not atividade_db:
        raise HTTPException(status_code=404, detail="Atividade não encontrada")

    if atividade_update.resposta_correta < 0 or atividade_update.resposta_correta >= len(atividade_update.opcoes):
        raise HTTPException(status_code=400, detail="O índice da resposta correta está fora do limite das opções fornecidas.")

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
    
    db.query(Resultado).filter(Resultado.atividade_id == atividade_id).delete()
 
    db.delete(atividade)
    db.commit()
    return {"message": "Atividade deletada com sucesso"}