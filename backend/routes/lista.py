from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel
from sqlalchemy import func

from database.models import ListaAtividades, Atividade
from database.schemas import ListaAtividadeCreate, ListaAtividadeRead
from dependencies import get_db, get_professor_logado

router = APIRouter(
    prefix="/listas",
    tags=["Listas de atividade"]
)

class AtividadeIdRequest(BaseModel):
    atividade_id: int

@router.get("/", response_model=List[ListaAtividadeRead], summary="Lista todas as listas, até de outros professores")
def listar_listas(db: Session = Depends(get_db)):
    return db.query(ListaAtividades).all()


@router.post("/", response_model=ListaAtividadeRead, summary="Cria uma nova lista")
def criar_lista(
    lista: ListaAtividadeCreate,
    db: Session = Depends(get_db),
    professor = Depends(get_professor_logado)
):
    
    def buscar_atividades(ids: List[int]):
        atividades = db.query(Atividade).filter(Atividade.id.in_(ids)).all()
        if len(atividades) != len(ids):
            raise HTTPException(status_code=404, detail="Uma ou mais atividades não encontradas.")
        return atividades

    lista_existente = db.query(ListaAtividades).filter(
        func.lower(ListaAtividades.nome) == lista.nome.lower()
    ).first()

    if lista_existente:
        atividades = buscar_atividades(lista.atividades or [])
        atividades_a_adicionar = [a for a in atividades if a not in lista_existente.atividades]
        lista_existente.atividades.extend(atividades_a_adicionar)
        db.commit()
        db.refresh(lista_existente)
        return lista_existente

    nova_lista = ListaAtividades(
        nome=lista.nome,
        id_criador=professor.id
    )
    db.add(nova_lista)

    atividades = buscar_atividades(lista.atividades or [])
    nova_lista.atividades.extend(atividades)

    db.commit()
    db.refresh(nova_lista)
    return nova_lista


@router.delete("/{lista_id}", summary="Remove uma lista")
def deletar_lista(lista_id: int, db: Session = Depends(get_db)):
    lista = db.query(ListaAtividades).filter(ListaAtividades.id == lista_id).first()
    if not lista:
        raise HTTPException(status_code=404, detail="Lista não encontrada")
    db.delete(lista)
    db.commit()
    return {"message": "Lista deletada com sucesso"}


@router.post("/{lista_id}/atividades", summary="Adiciona uma atividade a uma lista")
def adicionar_atividade_na_lista(lista_id: int, atividade_req: AtividadeIdRequest, db: Session = Depends(get_db)):
    lista = db.query(ListaAtividades).filter(ListaAtividades.id == lista_id).first()
    atividade = db.query(Atividade).filter(Atividade.id == atividade_req.atividade_id).first()

    if not lista or not atividade:
        raise HTTPException(status_code=404, detail="Lista ou Atividade não encontrada")

    if atividade not in lista.atividades:
        lista.atividades.append(atividade)
        db.commit()

    return {"message": "Atividade adicionada à lista"}


@router.delete("/{lista_id}/atividades/{atividade_id}", summary="Remove uma atividade de uma lista")
def remover_atividade_da_lista(lista_id: int, atividade_id: int, db: Session = Depends(get_db)):
    lista = db.query(ListaAtividades).filter(ListaAtividades.id == lista_id).first()
    if not lista:
        raise HTTPException(status_code=404, detail="Lista não encontrada")

    atividade = db.query(Atividade).filter(Atividade.id == atividade_id).first()
    if not atividade:
        raise HTTPException(status_code=404, detail="Atividade não encontrada")

    if atividade not in lista.atividades:
        raise HTTPException(status_code=400, detail="Atividade não está associada a esta lista")

    lista.atividades.remove(atividade)
    db.commit()
    return {"message": "Atividade removida da lista com sucesso"}

@router.get("/{lista_id}", response_model=ListaAtividadeRead, summary="Busca uma lista pelo ID")
def buscar_lista_por_id(lista_id: int, db: Session = Depends(get_db)):
    lista = db.query(ListaAtividades).filter(ListaAtividades.id == lista_id).first()
    if not lista:
        raise HTTPException(status_code=404, detail="Lista não encontrada")
    return lista