from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from typing import Generator
import os

# Imports necessários para as dependências
from database.database import SessionLocal
from database.models import Professor, Aluno
from auth import SECRET_KEY, ALGORITHM # Presume-se que SECRET_KEY e ALGORITHM estão em auth.py

bearer_scheme = HTTPBearer()

def get_db() -> Generator[Session, None, None]:
    """Cria e fecha a sessão do banco de dados para cada requisição."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_professor_logado(
    token: HTTPAuthorizationCredentials = Depends(bearer_scheme), 
    db: Session = Depends(get_db)
) -> Professor:
    """Dependência para verificar e retornar o Professor logado a partir do token."""
    credentials_exception = HTTPException(status_code=401, detail="Token de professor inválido")
    invalid_user_exception = HTTPException(status_code=401, detail="O professor logado nao existe mais")

    try:
        payload = jwt.decode(token.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        nome = payload.get("sub")
        if nome is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    professor = db.query(Professor).filter(Professor.nome == nome).first()
    if professor is None:
        raise invalid_user_exception
    return professor

def get_aluno_logado(
    token: HTTPAuthorizationCredentials = Depends(bearer_scheme), 
    db: Session = Depends(get_db)
) -> Aluno:
    """Dependência para verificar e retornar o Aluno logado a partir do token."""
    credentials_exception = HTTPException(status_code=401, detail="Token de aluno inválido")
    invalid_aluno_exception = HTTPException(status_code=401, detail="O aluno logado nao existe mais")

    try:
        payload = jwt.decode(token.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        id_str = payload.get("sub")
        if id_str is None:
            raise credentials_exception
        aluno_id = int(id_str)
    except (JWTError, ValueError):
        raise credentials_exception
    
    aluno = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    
    if aluno is None:
        raise invalid_aluno_exception
            
    return aluno