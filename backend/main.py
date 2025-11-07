from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, text
from fastapi.middleware.cors import CORSMiddleware
from database.database import SessionLocal, engine, Base
from database.models import Atividade, ListaAtividades, Usuario, Aluno, Resultado
from database.schemas import *
from pydantic import BaseModel
from typing import List
from fastapi.security import  HTTPBearer, HTTPAuthorizationCredentials
from fastapi import Depends
from auth_utils import *
from auth import *
import os 

app = FastAPI(
    title="API atividades APAE Seminarios III",
    description="Vai fazer algo mas ainda nao sei oq exatamente",
    version="1.0.0"
)

origins = [
    "http://localhost",
    "http://localhost:5173",
    "http://localhost:3306"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Desativa checagem de chaves estrangeiras, apaga e recria tudo
with engine.begin() as conn:
    conn.execute(text("SET FOREIGN_KEY_CHECKS=0;"))
    Base.metadata.drop_all(bind=conn)
    conn.execute(text("SET FOREIGN_KEY_CHECKS=1;"))

Base.metadata.create_all(bind=engine)

Base.metadata.create_all(bind=engine)

bearer_scheme = HTTPBearer()

# region FuncoesUtilitarias
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_usuario_logado(token: HTTPAuthorizationCredentials = Depends(bearer_scheme), db: Session = Depends(get_db)):
    from auth import SECRET_KEY, ALGORITHM
    credentials_exception = HTTPException(status_code=401, detail="Token inválido")
    try:
        payload = jwt.decode(token.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        nome = payload.get("sub")
        if nome is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    usuario = db.query(Usuario).filter(Usuario.nome == nome).first()
    if usuario is None:
        raise credentials_exception
    return usuario

# endregion

# region Atividades

@app.post("/atividades/", summary="Cria uma atividade", tags=["Atividades"])
def criar_atividade(atividade: AtividadeCreate, db: Session = Depends(get_db)):
    if atividade.resposta_correta < 0 or atividade.resposta_correta >= len(atividade.opcoes):
        raise HTTPException(status_code=400, detail="erro no front ctz")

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


@app.get("/atividades/", response_model=List[AtividadeRead], summary="Lista todas as atividades", tags=["Atividades"])
def listar_atividades(db: Session = Depends(get_db)):
    return db.query(Atividade).all()


@app.delete("/atividades/{atividade_id}", summary="Remove uma atividade", tags=["Atividades"])
def deletar_atividade(atividade_id: int, db: Session = Depends(get_db)):
    atividade = db.query(Atividade).filter(Atividade.id == atividade_id).first()
    if not atividade:
        raise HTTPException(status_code=404, detail="Atividade não encontrada")
    db.delete(atividade)
    db.commit()
    return {"message": "Atividade deletada com sucesso"}
# endregion


# region Listas
@app.get("/listas/", response_model=List[ListaAtividadeRead], summary="Lista todas as listas", tags=["Listas"])
def listar_listas(db: Session = Depends(get_db)):
    return db.query(ListaAtividades).all()


@app.post("/listas/", response_model=ListaAtividadeCreate, summary="Cria uma nova lista", tags=["Listas"])
def criar_lista(
    lista: ListaAtividadeCreate,
    db: Session = Depends(get_db),
    usuario = Depends(get_usuario_logado) 
    ):

    lista_existente = db.query(ListaAtividades).filter(
        func.lower(ListaAtividades.nome) == lista.nome.lower()
    ).first()

    if lista_existente:
        for atividade_data in lista.atividades or []:
            nova_atividade = Atividade(
                frase=atividade_data.frase,
                pergunta=atividade_data.pergunta,
                opcoes=atividade_data.opcoes,
                resposta_correta=atividade_data.resposta_correta
            )
            db.add(nova_atividade)
            lista_existente.atividades.append(nova_atividade)

        db.commit()
        db.refresh(lista_existente)
        return lista_existente

    nova_lista = ListaAtividades(
        nome=lista.nome,
        id_criador=usuario.id  
    )
    db.add(nova_lista)

    for atividade_data in lista.atividades or []:
        nova_atividade = Atividade(
            frase=atividade_data.frase,
            pergunta=atividade_data.pergunta,
            opcoes=atividade_data.opcoes,
            resposta_correta=atividade_data.resposta_correta
        )
        db.add(nova_atividade)
        nova_lista.atividades.append(nova_atividade)

    db.commit()
    db.refresh(nova_lista)
    return nova_lista


@app.delete("/listas/{lista_id}", summary="Remove uma lista", tags=["Listas"])
def deletar_lista(lista_id: int, db: Session = Depends(get_db)):
    lista = db.query(ListaAtividades).filter(ListaAtividades.id == lista_id).first()
    if not lista:
        raise HTTPException(status_code=404, detail="Lista não encontrada")
    db.delete(lista)
    db.commit()
    return {"message": "Lista deletada com sucesso"}
# endregion


# region ListaAtividade
class AtividadeIdRequest(BaseModel): #overkill mas padrao kk
    atividade_id: int

@app.post("/listas/{lista_id}/atividades", summary="Adiciona uma atividade a uma lista", tags=["AtividadeLista"])
def adicionar_atividade_na_lista(lista_id: int, atividade_req: AtividadeIdRequest, db: Session = Depends(get_db)):
    lista = db.query(ListaAtividades).filter(ListaAtividades.id == lista_id).first()
    atividade = db.query(Atividade).filter(Atividade.id == atividade_req.atividade_id).first()

    if not lista or not atividade:
        raise HTTPException(status_code=404, detail="Lista ou Atividade não encontrada")

    if atividade not in lista.atividades:
        lista.atividades.append(atividade)
        db.commit()

    return {"message": "Atividade adicionada à lista"}


@app.delete("/listas/{lista_id}/atividades/{atividade_id}", summary="Remove uma atividade de uma lista", tags=["AtividadeLista"])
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
# endregion

# region Usuario
@app.post("/usuarios/", summary="Cria um novo usuário", tags=["Usuario"])
def criar_usuario(usuario: UsuarioCreate, db: Session = Depends(get_db)):
    if db.query(Usuario).filter(Usuario.nome == usuario.nome).first():
        raise HTTPException(status_code=400, detail="Nome já cadastrado")

    novo_usuario = Usuario(
        nome=usuario.nome,
        senha_hash=gerar_hash(usuario.senha)
    )

    db.add(novo_usuario)
    db.commit()
    db.refresh(novo_usuario)
    return {"id": novo_usuario.id, "nome": novo_usuario.nome}


class LoginRequest(BaseModel):
    nome: str
    senha: str

@app.post("/login/", summary="Faz login e retorna o token de acesso", tags=["Usuario"])
def login(dados: LoginRequest, db: Session = Depends(get_db)):
    usuario = db.query(Usuario).filter(Usuario.nome == dados.nome).first()
    if not usuario:
        raise HTTPException(status_code=401, detail="Nome não existe!")

    if not verificar_senha(dados.senha, usuario.senha_hash):
        raise HTTPException(status_code=401, detail="Credenciais inválidas")

    token = criar_token({"sub": usuario.nome})
    return {"access_token": token, "token_type": "bearer"}



@app.get("/perfil/", summary="Retorna usuario logado", tags=["Usuario"])
def perfil(usuario: Usuario = Depends(get_usuario_logado)):
    return {"id": usuario.id, "nome": usuario.nome}



@app.get("/usuarios/", summary="Retorna todos os usuários", tags=["Usuario"])
def listar_usuarios(db: Session = Depends(get_db)):
    usuarios = db.query(Usuario).all()
    resultado = [{"id": u.id, "nome": u.nome} for u in usuarios]
    return resultado

@app.delete("/usuarios/{usuario_id}", summary="Deleta um usuário pelo ID", tags=["Usuario"])
def deletar_usuario(usuario_id: int, db: Session = Depends(get_db)):
    usuario = db.query(Usuario).filter(Usuario.id == usuario_id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    db.delete(usuario)
    db.commit()
    return {"message": f"Usuário {usuario.email} deletado com sucesso"}

# endregion

# region Aluno
@app.post("/alunos/", response_model=AlunoRead, summary="Cria um novo aluno", tags=["Alunos"])
def criar_aluno(aluno: AlunoCreate, db: Session = Depends(get_db)):
    # Cria o aluno
    novo_aluno = Aluno(
        nome=aluno.nome,
        idade=aluno.idade,
        observacoes=aluno.observacoes
    )

    # Associa múltiplos usuários
    if aluno.id_usuarios:
        usuarios = db.query(Usuario).filter(Usuario.id.in_(aluno.id_usuarios)).all()
        if not usuarios:
            raise HTTPException(status_code=404, detail="Usuários não encontrados")
        novo_aluno.usuarios.extend(usuarios)

    # Associa listas caso existam
    if aluno.listas:
        listas = db.query(ListaAtividades).filter(ListaAtividades.id.in_(aluno.listas)).all()
        novo_aluno.listas.extend(listas)

    db.add(novo_aluno)
    db.commit()
    db.refresh(novo_aluno)
    return novo_aluno



@app.get("/alunos/", response_model=List[AlunoRead], summary="Lista todos os alunos", tags=["Alunos"])
def listar_alunos(db: Session = Depends(get_db)):
    return db.query(Aluno).all()


@app.get("/alunos/{aluno_id}", response_model=AlunoRead, summary="Busca um aluno pelo ID", tags=["Alunos"])
def buscar_aluno(aluno_id: int, db: Session = Depends(get_db)):
    aluno = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    if not aluno:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    return aluno


@app.delete("/alunos/{aluno_id}", summary="Remove um aluno", tags=["Alunos"])
def deletar_aluno(aluno_id: int, db: Session = Depends(get_db)):
    aluno = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    if not aluno:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    db.delete(aluno)
    db.commit()
    return {"message": f"Aluno {aluno.nome} deletado com sucesso"}
# endregion

# region Resultado
@app.post("/resultados/", response_model=ResultadoRead, summary="Registra o resultado de uma atividade", tags=["Resultados"])
def registrar_resultado(resultado: ResultadoCreate, db: Session = Depends(get_db)):
    atividade = db.query(Atividade).filter(Atividade.id == resultado.atividade_id).first()
    aluno = db.query(Aluno).filter(Aluno.id == resultado.aluno_id).first()

    if not atividade or not aluno:
        raise HTTPException(status_code=404, detail="Atividade ou aluno não encontrado")

    novo_resultado = Resultado(**resultado.dict())
    db.add(novo_resultado)
    db.commit()
    db.refresh(novo_resultado)
    return novo_resultado


@app.get("/resultados/{aluno_id}", response_model=List[ResultadoRead], summary="Lista os resultados de um aluno", tags=["Resultados"])
def listar_resultados(aluno_id: int, db: Session = Depends(get_db)):
    return db.query(Resultado).filter(Resultado.aluno_id == aluno_id).all()


@app.get("/atividades/{atividade_id}/estatisticas", summary="Mostra estatísticas de acertos por atividade", tags=["Resultados"])
def estatisticas_atividade(atividade_id: int, db: Session = Depends(get_db)):
    total = db.query(Resultado).filter(Resultado.atividade_id == atividade_id).count()
    acertos = db.query(Resultado).filter(Resultado.atividade_id == atividade_id, Resultado.acertou == True).count()
    return {
        "atividade_id": atividade_id,
        "total_respostas": total,
        "acertos": acertos,
        "taxa_acerto": f"{(acertos / total * 100):.2f}%" if total > 0 else "0%"
    }
# endregion
