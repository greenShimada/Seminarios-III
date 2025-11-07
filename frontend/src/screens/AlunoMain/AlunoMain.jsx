// screens/AlunoMain.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

const AlunoMain = () => {
  const navigate = useNavigate();

  const handleAtividadeClick = (atividadeId) => {
    navigate(`/aluno/atividade/${atividadeId}`);
  };

  return (
    <div>
      <h1>Bem-vindo, aluno!</h1>
      <h2>Atividades disponíveis:</h2>
      <ul>
        <li onClick={() => handleAtividadeClick(1)}>Atividade 1</li>
        <li onClick={() => handleAtividadeClick(2)}>Atividade 2</li>
      </ul>
      <button 
        style={{ marginTop: '1rem' }} 
        onClick={() => navigate('/')}
      >
        Voltar
      </button>
    </div>
  );
};

export default AlunoMain;
