// components/AlunoList.jsx

import React, { useState, useEffect } from 'react';
import api from '../api.js';

// Lista os alunos e é o target do drop
const AlunoList = ({ onSelectAluno, onDropLista, alunoSelecionado, refreshKey }) => { 
  const [alunos, setAlunos] = useState([]);

  const token = localStorage.getItem('token'); 
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };

  const fetchAlunos = async () => {
    try {
      // Rota: GET /alunos/ (lista todos)
      const response = await api.get('/alunos', { headers }); 
      
      // Filtra pelos alunos associados ao professor logado (ID 1, como placeholder)
      // IDEALMENTE: Você buscaria o ID do professor logado primeiro
      // Como o endpoint /alunos/ lista TODOS, vamos usar um filtro temporário (ou ajustar o endpoint)
      // No Dashboard.jsx, você já filtrava:
      // const meusAlunos = data.filter(aluno => aluno.usuarios?.some(u => u.id === usuario.id));
      
      // Assumindo que, se o token estiver ativo, o usuário é o professor logado
      // e que o backend deveria ter um endpoint para 'meus alunos'.
      // Por simplicidade, vou usar o endpoint /alunos/ e não farei o filtro aqui,
      // pois a rota `/alunos/` retorna todos e não sabemos o ID do professor.
      // É melhor usar todos os alunos para a demonstração do drop.
      setAlunos(response.data);
      
    } catch (error) {
      console.error('Erro ao buscar alunos', error);
    }
  };

  useEffect(() => {
    fetchAlunos();
  }, [refreshKey]); // Recarrega se a chave mudar

  const handleClick = (aluno) => {
    if (onSelectAluno) onSelectAluno(aluno);
  };
  
  const handleDragOver = (e) => {
    e.preventDefault(); // Permite o drop
  };

  const handleDrop = (e, alunoId) => {
    e.preventDefault();
    const listaId = e.dataTransfer.getData("listaId");
    
    if (listaId && onDropLista) {
      onDropLista(alunoId, parseInt(listaId));
    }
  };

  return (
    <div className="aluno-list-container-geral"> 
      
      <div className="aluno-coluna-menor">
        <h2>Seus Alunos (Drop Target)</h2>
        <div className="lista-box">
          <ul className="lista-list">
            {alunos.map((aluno) => (
              <li
                key={aluno.id}
                onClick={() => handleClick(aluno)}
                onDragOver={handleDragOver} // Adiciona DragOver aqui
                onDrop={(e) => handleDrop(e, aluno.id)} // Adiciona Drop aqui
                className={aluno.id === (alunoSelecionado ? alunoSelecionado.id : null) ? 'lista-item selected drop-target' : 'lista-item drop-target'}
              >
                {aluno.nome} (ID: {aluno.id})
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AlunoList;