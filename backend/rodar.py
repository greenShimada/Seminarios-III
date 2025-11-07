import requests

BASE_URL = "http://localhost:8000"

# ---------------------------
# 1. Criar usuário
# ---------------------------
usuario_data = {
    "nome": "TesteUsuario",
    "senha": "123456"
}

res = requests.post(f"{BASE_URL}/usuarios/", json=usuario_data)
if res.status_code == 400:
    print("Usuário já existe, pulando criação.")
else:
    res.raise_for_status()
    print("Usuário criado:", res.json())

# ---------------------------
# 2. Login
# ---------------------------
login_data = {
    "nome": usuario_data["nome"],
    "senha": usuario_data["senha"]
}

res = requests.post(f"{BASE_URL}/login/", json=login_data)
res.raise_for_status()
token = res.json()["access_token"]
print("\nToken recebido:", token)

# Pausa para você colocar o token no Swagger
input("Cole o token no Swagger e pressione Enter para continuar...\n")

headers = {"Authorization": f"Bearer {token}"}

# ---------------------------
# 3. Criar 4 atividades
# ---------------------------
atividades = [
    {
        "frase": "Frase 1",
        "pergunta": "Pergunta 1?",
        "opcoes": ["A", "B", "C"],
        "resposta_correta": 0
    },
    {
        "frase": "Frase 2",
        "pergunta": "Pergunta 2?",
        "opcoes": ["A", "B", "C"],
        "resposta_correta": 1
    },
    {
        "frase": "Frase 3",
        "pergunta": "Pergunta 3?",
        "opcoes": ["A", "B", "C"],
        "resposta_correta": 2
    },
    {
        "frase": "Frase 4",
        "pergunta": "Pergunta 4?",
        "opcoes": ["A", "B", "C"],
        "resposta_correta": 0
    }
]

atividade_ids = []
for a in atividades:
    res = requests.post(f"{BASE_URL}/atividades/", json=a, headers=headers)
    res.raise_for_status()
    atividade_id = res.json()
    atividade_ids.append(atividade_id)
    print(f"Atividade criada: {atividade_id}")



# ---------------------------
# 4. Criar 2 listas (sem atividades ainda)
# ---------------------------
listas = ["Lista 1", "Lista 2"]
lista_ids = []

for nome in listas:
    res = requests.post(f"{BASE_URL}/listas/", json={"nome": nome, "id_criador": 1}, headers=headers)
    res.raise_for_status()

# ---------------------------
# 5. Adicionar atividades existentes nas listas
# ---------------------------
# Por exemplo, adicionando duas atividades na primeira lista, duas na segunda
for idx, lista_id in enumerate(lista_ids):
    # Pegamos as duas atividades correspondentes para cada lista
    atividades_para_lista = atividade_ids[idx*2 : idx*2 + 2]

    for atividade_id in atividades_para_lista:
        res = requests.post(
            f"{BASE_URL}/listas/{lista_id}/atividades",
            json={"atividade_id": atividade_id},
            headers=headers
        )
        res.raise_for_status()
        print(f"Atividade {atividade_id} adicionada à lista {lista_id}")
