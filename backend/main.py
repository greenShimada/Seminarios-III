from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.database import engine, Base
from routes import professor, aluno, atividade, lista, resultado
# Importa o database.models para garantir que o SQLAlchemy conheça todos os modelos
from database import models 

app = FastAPI(
    title="API atividades APAE Seminarios III",
    description="GOD HELP ME",
    version="1.0.0"
)

origins = [
    "http://0.0.0.0:80",
    "http://localhost:80",
    "http://localhost",
    "http://localhost/"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



Base.metadata.create_all(bind=engine)

app.include_router(professor.router)
app.include_router(aluno.router)
app.include_router(atividade.router)
app.include_router(lista.router)
app.include_router(resultado.router)