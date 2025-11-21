from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from sqlalchemy import func

from database.models import Resultado, Atividade, Aluno
from database.schemas import ResultadoCreate, ResultadoRead
from dependencies import get_db

router = APIRouter(
    prefix="/resultados",
    tags=["Resultados"]
)

@router.post("/", response_model=ResultadoRead, summary="Registra o resultado de uma atividade")
def registrar_resultado(resultado: ResultadoCreate, db: Session = Depends(get_db)):
    atividade = db.query(Atividade).filter(Atividade.id == resultado.atividade_id).first()
    aluno = db.query(Aluno).filter(Aluno.id == resultado.aluno_id).first()

    if not atividade or not aluno:
        raise HTTPException(status_code=404, detail="Atividade ou aluno não encontrado")

    # Garante compatibilidade com Pydantic v2 (model_dump) ou v1 (dict())
    novo_resultado = Resultado(**resultado.model_dump()) 
    db.add(novo_resultado)
    db.commit()
    db.refresh(novo_resultado)
    return novo_resultado


@router.get("/{aluno_id}", response_model=List[ResultadoRead], summary="Lista os resultados/atividades concluídas de um aluno")
def listar_resultados(aluno_id: int, db: Session = Depends(get_db)):
    return db.query(Resultado).filter(Resultado.aluno_id == aluno_id).all()


@router.delete("/alunos/{aluno_id}", summary="Deleta todos os resultados de um aluno (reseta o progresso)")
def deletar_resultados_aluno(aluno_id: int, db: Session = Depends(get_db)):
    aluno = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    if not aluno:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    
    # Deleta todos os resultados diretamente
    db.query(Resultado).filter(Resultado.aluno_id == aluno_id).delete()
    
    db.commit()
    return {"message": f"Todos os resultados (progresso) do aluno {aluno_id} foram resetados com sucesso."}


@router.get("/atividades/{atividade_id}/estatisticas", summary="Mostra estatísticas de acertos por atividade")
def estatisticas_atividade(atividade_id: int, db: Session = Depends(get_db)):
    total = db.query(Resultado).filter(Resultado.atividade_id == atividade_id).count()
    acertos = db.query(Resultado).filter(Resultado.atividade_id == atividade_id, Resultado.acertou == True).count()
    return {
        "atividade_id": atividade_id,
        "total_respostas": total,
        "acertos": acertos,
        "taxa_acerto": f"{(acertos / total * 100):.2f}%" if total > 0 else "0%"
    }