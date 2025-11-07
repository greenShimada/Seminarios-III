from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"])
BLIMITE_TAMANHO_SENHA = 72 #bcrypt tem um limite de 72 bytes, ou seja, 72 caractere

def gerar_hash(senha: str) -> str:
    senha_truncada = senha[:BLIMITE_TAMANHO_SENHA]
    return pwd_context.hash(senha_truncada)

def verificar_senha(senha: str, hash_senha: str) -> bool:
    senha_truncada = senha[:BLIMITE_TAMANHO_SENHA]
    return pwd_context.verify(senha_truncada, hash_senha)
