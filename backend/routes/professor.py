from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, selectinload
from typing import List
from pydantic import BaseModel

from database.models import Professor, Aluno
from database.schemas import ProfessorCreate, ProfessorRead
from dependencies import get_db, get_professor_logado
from auth_utils import gerar_hash, verificar_senha # Presume-se que estas estão em auth_utils.py
from auth import criar_token # Presume-se que esta está em auth.py

router = APIRouter(
    prefix="/professores",
    tags=["Professor"]
)

class LoginRequest(BaseModel):
    nome: str
    senha: str

@router.post("/", summary="Cria um novo professor")
def criar_professor(professor: ProfessorCreate, db: Session = Depends(get_db)):
    if db.query(Professor).filter(Professor.nome == professor.nome).first():
        raise HTTPException(status_code=400, detail="Nome já cadastrado")

    novo_professor = Professor(
        nome=professor.nome,
        senha_hash=gerar_hash(professor.senha)
    )

    db.add(novo_professor)
    db.commit()
    db.refresh(novo_professor)
    return {"id": novo_professor.id, "nome": novo_professor.nome}

@router.post("/login/", summary="Faz login do Professor e retorna o token de acesso")
def login(dados: LoginRequest, db: Session = Depends(get_db)):
    professor = db.query(Professor).filter(Professor.nome == dados.nome).first()
    if not professor:
        raise HTTPException(status_code=401, detail="Nome não existe!")

    if not verificar_senha(dados.senha, professor.senha_hash):
        raise HTTPException(status_code=401, detail="Credenciais inválidas")

    token = criar_token({"sub": professor.nome})
    return {"access_token": token, "token_type": "bearer"}

@router.get("/perfil/", response_model=ProfessorRead, summary="Retorna professor logado") 
def perfil(professor: Professor = Depends(get_professor_logado)):
    return professor

# ... (outras rotas do professor) ...

@router.post("/me/adicionar_aluno/{aluno_id}", summary="Coloca um aluno sob responsabilidade do professor logado")
def adiciona_meu_aluno(aluno_id: int, professor: Professor = Depends(get_professor_logado), db: Session = Depends(get_db)):
    aluno_db = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    if not aluno_db:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    
    # Busca o professor com o relacionamento 'alunos' já carregado para evitar lazy loading
    professor_db = db.query(Professor).filter(Professor.id == professor.id).options(selectinload(Professor.alunos)).first()
    
    if aluno_db in professor_db.alunos:
        return {"detail": "Essa pessoa já era seu aluno"}
    
    professor_db.alunos.append(aluno_db)
    
    db.commit()
    db.refresh(professor_db)

    return {"detail": "Aluno adicionado ao professor com sucesso"}

@router.delete("/me/alunos/{aluno_id}", summary="Retira um aluno da responsabilidade do professor logado")
def deleta_meu_aluno(aluno_id: int, professor: Professor = Depends(get_professor_logado), db: Session = Depends(get_db)):
    aluno_db = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    if not aluno_db:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    
    # Recarregar professor com o relacionamento 'alunos' para manipular a lista
    professor_db = db.query(Professor).filter(Professor.id == professor.id).options(selectinload(Professor.alunos)).first()
    
    if aluno_db not in professor_db.alunos:
        raise HTTPException(status_code=404, detail="Aluno não está sob responsabilidade deste professor")
    
    professor_db.alunos.remove(aluno_db)
    db.commit()
    db.refresh(professor_db)
    
    return {"detail": f"Aluno {aluno_id} retirado da responsabilidade do professor."}

@router.get("/", response_model=List[ProfessorRead], summary="Lista todos os professores")
def listar_professores(db: Session = Depends(get_db)):
    return db.query(Professor).options(selectinload(Professor.alunos)).all()

@router.delete("/{professor_id}", summary="Deleta um professor pelo ID")
def deletar_professor(professor_id: int, db: Session = Depends(get_db)):
    professor = db.query(Professor).filter(Professor.id == professor_id).first()
    if not professor:
        raise HTTPException(status_code=404, detail="Professor não encontrado")

    db.delete(professor)
    db.commit()
    return {"message": f"Professor {professor.nome} deletado com sucesso"}