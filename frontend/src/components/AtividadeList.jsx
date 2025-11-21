// components/AtividadeList.jsx

import React, { useState, useEffect } from 'react';
import api from '../api.js';

const AtividadeList = ({ onSelectAtividade, selectedId, refreshKey }) => { 
  const [atividades, setAtividades] = useState([]);

  const fetchAtividades = async () => {
    try {
      const response = await api.get('/atividades');
      setAtividades(response.data);
    } catch (error) {
      console.error('Erro ao buscar atividades', error);
    }
  };

  useEffect(() => {
    fetchAtividades();
  }, [refreshKey]);

  const handleClick = (atividade) => {
    if (onSelectAtividade) onSelectAtividade(atividade);
  };
  
  const handleDragStart = (e, atividadeId) => {
    e.dataTransfer.setData("atividadeId", atividadeId);
  };

  return (
    <div className="atividade-container">
      <h2>Atividades disponíveis (Arraste para a lista)</h2>
      <ul className="atividade-list">
        {atividades.map((atividade) => (
          <li
            key={atividade.id}
            onClick={() => handleClick(atividade)}
            
            draggable="true" 
            onDragStart={(e) => handleDragStart(e, atividade.id)}
            className={atividade.id === selectedId ? 'atividade-item selected' : 'atividade-item'}
          >
            {atividade.frase} 
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AtividadeList;