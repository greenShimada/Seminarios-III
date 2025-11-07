// screens/AtividadeFinalizada.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

const AtividadeFinalizada = () => {
  const navigate = useNavigate();

  return (
    <div>
      <h1>Parabéns! Atividade finalizada.</h1>
      <button onClick={() => navigate('/aluno/main')}>Voltar para suas atividades</button>
    </div>
  );
};

export default AtividadeFinalizada;
