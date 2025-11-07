// screens/WhoAreYou.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import TituloGrande from '../../components/TituloGrande';

const WhoAreYou = () => {
  const navigate = useNavigate();

  const handleAlunoSelect = (alunoId) => {
    // Aqui você pode salvar o aluno selecionado no estado global/contexto
    navigate('/aluno/main');
  };

  const handleProfessorClick = () => {
    navigate('/login');
  };

  return (
    <div>
      <TituloGrande>Quem é você?</TituloGrande>
      <ul>
        <li onClick={() => handleAlunoSelect(1)}>Aluno 1</li>
        <li onClick={() => handleAlunoSelect(2)}>Aluno 2</li>
        <li onClick={() => handleAlunoSelect(3)}>Aluno 3</li>
      </ul>
      <button onClick={handleProfessorClick}>Sou professor</button>
    </div>
  );
};

export default WhoAreYou;
