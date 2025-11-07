// screens/CadastroAluno.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

const CadastroAluno = () => {
  const navigate = useNavigate();

  return (
    <div>
      <h1>Gerenciar Alunos</h1>
      <p>Placeholder para adicionar, editar e remover alunos</p>
      <button onClick={() => navigate('/dashboard')}>Voltar para Dashboard</button>
    </div>
  );
};

export default CadastroAluno;
