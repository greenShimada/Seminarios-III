// screens/Atividade.jsx
import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const Atividade = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const handleFinish = () => {
    navigate('/aluno/finalizada');
  };

  return (
    <div>
      <h1>Atividade {id}</h1>
      <p>Aqui você percorre as questões...</p>
      <button onClick={handleFinish}>Finalizar atividade</button>
    </div>
  );
};

export default Atividade;
