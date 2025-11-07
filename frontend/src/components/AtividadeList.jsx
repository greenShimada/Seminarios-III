import React, { useState, useEffect } from 'react';
import api from '../api.js';
import Subtitulo from './Subtitulo.jsx';

const AtividadeList = ({ onSelectAtividade }) => { // recebe uma função para disparar ao clicar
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
  }, []);

  const handleClick = (atividade) => {
    console.log('Atividade selecionada:', atividade); // evento qualquer
    if (onSelectAtividade) onSelectAtividade(atividade);
  };

  return (
    <div className="atividade-container">
      <h2>Atividades disponiveis</h2>
      <ul className="atividade-list" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {atividades.map((atividade) => (
          <li
            key={atividade.id}
            onClick={() => handleClick(atividade)}
            style={{
              padding: '8px',
              borderRadius: '6px',
              backgroundColor: '#f5f0d6', // bege suave
              marginBottom: '6px',
              cursor: 'pointer',
              fontWeight: '500',
            }}
          >
            {atividade.frase} 
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AtividadeList;
