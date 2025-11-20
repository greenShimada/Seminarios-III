from fastapi import FastAPI, Depends, HTTPException
# IMPORTANTE: selectinload para carregamento Eagerly (evitar dados ausentes)
from sqlalchemy.orm import Session, selectinload 
from sqlalchemy import func, text
from fastapi.middleware.cors import CORSMiddleware
from database.database import SessionLocal, engine, Base
from database.models import Atividade, ListaAtividades, Usuario, Aluno, Resultado
from database.schemas import *
from pydantic import BaseModel
from typing import List
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi import Depends
from auth_utils import *
from auth import *
import os 
from jose import jwt, JWTError 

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

# desativa a checagem de fk para que tudo pode ser apagado sem dar erro
# with engine.begin() as conn:
#     conn.execute(text("SET FOREIGN_KEY_CHECKS=0;"))
#     Base.metadata.drop_all(bind=conn)
#     conn.execute(text("SET FOREIGN_KEY_CHECKS=1;"))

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
    credentials_exception = HTTPException(status_code=401, detail="Token de usuário inválido")
    invalid_user_exception = HTTPException(status_code=401, detail="O usuario logado nao existe mais")

    try:
        payload = jwt.decode(token.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        nome = payload.get("sub")
        if nome is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    usuario = db.query(Usuario).filter(Usuario.nome == nome).first() # cada usuario tem q ser unico
    if usuario is None:
        raise invalid_user_exception
    return usuario

def get_aluno_logado(token: HTTPAuthorizationCredentials = Depends(bearer_scheme), db: Session = Depends(get_db)):
    from auth import SECRET_KEY, ALGORITHM
    credentials_exception = HTTPException(status_code=401, detail="Token de aluno inválido")
    invalid_aluno_exception = HTTPException(status_code=401, detail="O aluno logado nao existe mais")

    try:
        payload = jwt.decode(token.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        id_str = payload.get("sub") # Esperamos o ID do aluno aqui
        if id_str is None:
            raise credentials_exception
        
        # Converte o ID (string no token) para inteiro
        aluno_id = int(id_str)
    except (JWTError, ValueError):
        raise credentials_exception
    
    # Busca o aluno pelo ID
    aluno = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    
    if aluno is None:
        raise invalid_aluno_exception
            
    return aluno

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
@app.get("/listas/", response_model=List[ListaAtividadeRead], summary="Lista todas as listas, ate de outros professores", tags=["Listas"])
def listar_listas(db: Session = Depends(get_db)):
    return db.query(ListaAtividades).all()


@app.post("/listas/", response_model=ListaAtividadeRead, summary="Cria uma nova lista", tags=["Listas"])
def criar_lista(
    lista: ListaAtividadeCreate,
    db: Session = Depends(get_db),
    usuario = Depends(get_usuario_logado)
):

    lista_existente = db.query(ListaAtividades).filter(
        func.lower(ListaAtividades.nome) == lista.nome.lower()
    ).first()

    def buscar_atividades(ids: List[int]):
        atividades = db.query(Atividade).filter(Atividade.id.in_(ids)).all()
        if len(atividades) != len(ids):
            raise HTTPException(status_code=404, detail="Uma ou mais atividades não encontradas.")
        return atividades

    if lista_existente:
        atividades = buscar_atividades(lista.atividades or [])
        # Evita duplicatas adicionando atividades que ainda não estão na lista
        atividades_a_adicionar = [a for a in atividades if a not in lista_existente.atividades]
        lista_existente.atividades.extend(atividades_a_adicionar)
        db.commit()
        db.refresh(lista_existente)
        return lista_existente

    # Cria nova lista
    nova_lista = ListaAtividades(
        nome=lista.nome,
        id_criador=usuario.id
    )
    db.add(nova_lista)

    atividades = buscar_atividades(lista.atividades or [])
    nova_lista.atividades.extend(atividades)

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
    
class ListaIdRequest(BaseModel): 
    lista_id: int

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

@app.post("/usuarios/me/adicionar_aluno/{aluno_id}", summary="Coloca um aluno sob responsabilidade do usuario logado", tags=["Usuario"])
def adiciona_meu_aluno(aluno_id: int, usuario: Usuario = Depends(get_usuario_logado), db: Session = Depends(get_db)):
    aluno_db = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    if not aluno_db:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    usuario_db = db.query(Usuario).filter(Usuario.id == usuario.id).first()
    if not usuario_db:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    if aluno_db in usuario_db.alunos:
        return {"detail": "Essa pessoa ja era seu aluno"}
    
    usuario_db.alunos.append(aluno_db)
    
    db.commit()
    db.refresh(usuario_db)

    return {"detail": "Aluno adicionado ao usuário com sucesso"}

@app.delete("/usuarios/me/alunos/{aluno_id}", summary="Retira um aluno da responsabilidade do usuário logado", tags=["Usuario"])
def deleta_meu_aluno(aluno_id: int, usuario: Usuario = Depends(get_usuario_logado), db: Session = Depends(get_db)):
    aluno_db = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    if not aluno_db:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    
    if aluno_db not in usuario.alunos:
        raise HTTPException(status_code=404, detail="Aluno não está sob responsabilidade deste usuário")
    
    usuario.alunos.remove(aluno_db)
    db.commit()
    db.refresh(usuario)
    
    return {"detail": f"Aluno {aluno_id} retirado da responsabilidade do usuário."}


class LoginRequest(BaseModel):
    nome: str
    senha: str

@app.post("/login/", summary="Faz login (Professor/Usuário) e retorna o token de acesso", tags=["Usuario"])
def login(dados: LoginRequest, db: Session = Depends(get_db)):
    usuario = db.query(Usuario).filter(Usuario.nome == dados.nome).first()
    if not usuario:
        raise HTTPException(status_code=401, detail="Nome não existe!")

    if not verificar_senha(dados.senha, usuario.senha_hash):
        raise HTTPException(status_code=401, detail="Credenciais inválidas")

    token = criar_token({"sub": usuario.nome})
    return {"access_token": token, "token_type": "bearer"}


@app.get("/perfil/", response_model=UsuarioRead, summary="Retorna professor logado", tags=["Usuario"]) 
def perfil(usuario: Usuario = Depends(get_usuario_logado)):
    return usuario


@app.get("/usuarios/", response_model=List[UsuarioRead], summary="Lista todos os professores", tags=["Usuario"])
def listar_usuarios(db: Session = Depends(get_db)):
    return db.query(Usuario).options(selectinload(Usuario.alunos)).all()


@app.delete("/usuarios/{usuario_id}", summary="Deleta um professor pelo ID", tags=["Usuario"])
def deletar_usuario(usuario_id: int, db: Session = Depends(get_db)):
    usuario = db.query(Usuario).filter(Usuario.id == usuario_id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    db.delete(usuario)
    db.commit()
    return {"message": f"Professor {usuario.nome} deletado com sucesso"}
# endregion

# region Aluno
class AlunoLoginRequest(BaseModel):
    id_aluno: int #rontend envia apenas o ID 

@app.post("/aluno/login/", summary="Faz login do aluno usando so o id e retorna o token", tags=["Aluno"])
def aluno_login(dados: AlunoLoginRequest, db: Session = Depends(get_db)):
    aluno = db.query(Aluno).filter(Aluno.id == dados.id_aluno).first()
    
    if not aluno:
        raise HTTPException(status_code=401, detail="Aluno não encontrado.")

    token = criar_token({"sub": str(aluno.id)})
    return {"access_token": token, "token_type": "bearer"}

@app.get("/aluno/perfil/", response_model=AlunoRead, summary="Retorna aluno logado e seus professores/listas", tags=["Aluno"]) 
def aluno_perfil(aluno: Aluno = Depends(get_aluno_logado)):
    return aluno

@app.get("/aluno/me/listas/", response_model=List[ListaAtividadeRead], summary="Lista as listas de atividades que o aluno logado tem acesso", tags=["Aluno"])
def listar_listas_do_aluno(aluno: Aluno = Depends(get_aluno_logado)):
    return aluno.listas


@app.post("/alunos/", response_model=AlunoRead, summary="Cria um novo aluno", tags=["Alunos"])
def criar_aluno(aluno: AlunoCreate, db: Session = Depends(get_db)):
    
    novo_aluno = Aluno(
        nome=aluno.nome,
        idade=aluno.idade,
        observacoes=aluno.observacoes
    )

    if aluno.usuarios: 
        usuarios = db.query(Usuario).filter(Usuario.id.in_(aluno.usuarios)).all()
        if not usuarios:
            raise HTTPException(status_code=404, detail="Usuários não encontrados")
        novo_aluno.usuarios.extend(usuarios)

    if aluno.listas:
        listas = db.query(ListaAtividades).filter(ListaAtividades.id.in_(aluno.listas)).all()
        novo_aluno.listas.extend(listas)

    db.add(novo_aluno)
    db.commit()
    db.refresh(novo_aluno)
    return novo_aluno

@app.post("/alunos/{aluno_id}/listas", summary="Adiciona uma lista de atividades a um aluno", tags=["Alunos"])
def adicionar_lista_ao_aluno(aluno_id: int, lista_req: ListaIdRequest, db: Session = Depends(get_db), usuario = Depends(get_usuario_logado)):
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


@app.delete("/alunos/{aluno_id}/listas/{lista_id}", summary="Remove uma lista de atividades de um aluno", tags=["Alunos"])
def remover_lista_do_aluno(aluno_id: int, lista_id: int, db: Session = Depends(get_db), usuario = Depends(get_usuario_logado)):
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


@app.get("/alunos/", response_model=List[AlunoRead], summary="Lista todos os alunos (inclui professores)", tags=["Alunos"])
def listar_alunos(db: Session = Depends(get_db)):
    return db.query(Aluno).options(selectinload(Aluno.usuarios)).all()


@app.get("/alunos/{aluno_id}", response_model=AlunoRead, summary="Busca um aluno pelo ID (inclui professores)", tags=["Alunos"])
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

    novo_resultado = Resultado(**resultado.model_dump()) 
    db.add(novo_resultado)
    db.commit()
    db.refresh(novo_resultado)
    return novo_resultado


@app.get("/resultados/{aluno_id}", response_model=List[ResultadoRead], summary="Lista os resultados/atividades concluídas de um aluno", tags=["Resultados"])
def listar_resultados(aluno_id: int, db: Session = Depends(get_db)):
    return db.query(Resultado).filter(Resultado.aluno_id == aluno_id).all()


@app.delete("/alunos/{aluno_id}/resultados", summary="Deleta todos os resultados de um aluno (reseta o progresso)", tags=["Resultados"])
def deletar_resultados_aluno(aluno_id: int, db: Session = Depends(get_db)):
    aluno = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    if not aluno:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    
    resultados_a_deletar = db.query(Resultado).filter(Resultado.aluno_id == aluno_id).all()
    
    for resultado in resultados_a_deletar:
        db.delete(resultado)
    
    db.commit()
    return {"message": f"Todos os resultados (progresso) do aluno {aluno_id} foram resetados com sucesso."}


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