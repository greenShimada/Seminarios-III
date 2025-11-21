from sqlalchemy import text
from database.database import engine, Base
# Importe TODOS os seus modelos para garantir que o SQLAlchemy os reconheça na recriação
from database.models import Atividade, ListaAtividades, Professor, Aluno, Resultado

def reset_database():
    print("Iniciando reset do banco de dados...")
    
    # Abre uma conexão com o banco
    with engine.begin() as conn:
        # 1. Desativa a verificação de chave estrangeira
        print("Desativando verificação de chaves estrangeiras...")
        conn.execute(text("SET FOREIGN_KEY_CHECKS = 0;"))
        
        # 2. Dropa todas as tabelas
        print("Apagando todas as tabelas...")
        Base.metadata.drop_all(bind=conn)
        
        # 3. Recria todas as tabelas
        print("Recriando tabelas com o novo esquema...")
        Base.metadata.create_all(bind=conn)
        
        # 4. Ativa a verificação de chave estrangeira novamente
        print("Reativando verificação de chaves estrangeiras...")
        conn.execute(text("SET FOREIGN_KEY_CHECKS = 1;"))

    print("✅ Banco de dados resetado com sucesso!")

if __name__ == "__main__":
    reset_database()