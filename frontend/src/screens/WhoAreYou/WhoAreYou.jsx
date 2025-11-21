// screens/WhoAreYou.jsx

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TituloGrande from '../../components/TituloGrande';
import api from '../../api.js'; // Importe a instância da sua API

const WhoAreYou = () => {
  const navigate = useNavigate();
  const [alunos, setAlunos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Busca todos os alunos ao carregar a tela
  useEffect(() => {
    const fetchAlunos = async () => {
      try {
        // Rota: GET /alunos/ (Retorna todos os alunos)
        const response = await api.get('/alunos');
        setAlunos(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Erro ao buscar alunos:", err);
        setError("Não foi possível carregar a lista de alunos.");
        setLoading(false);
      }
    };

    fetchAlunos();
  }, []);

  // 2. Lógica de Login do Aluno
  const handleAlunoSelect = async (alunoId) => {
    try {
      setLoading(true);
      // Rota: POST /alunos/login/
      const response = await api.post('/alunos/login/', { 
        id_aluno: alunoId 
      });
      
      const { access_token } = response.data;
      
      // Salva o token no localStorage (O mesmo lugar que o professor usa)
      localStorage.setItem('token', access_token);
      localStorage.setItem('role', 'aluno'); // Opcional: Para diferenciar Professor/Aluno

      // Redireciona para a tela principal do aluno
      navigate('/aluno/main');

    } catch (err) {
      console.error("Erro no login do aluno:", err.response ? err.response.data : err.message);
      alert('Falha no login do aluno. Tente novamente.');
      setLoading(false);
    }
  };

  // 3. Redirecionamento para o login do Professor
  const handleProfessorClick = () => {
    navigate('/login');
  };
  
  // --- Renderização ---
  
  if (loading) {
    return <div style={{padding: '2rem'}}>Carregando alunos...</div>;
  }
  
  if (error) {
    return <div style={{padding: '2rem', color: 'red'}}>{error}</div>;
  }

  return (
    <div style={{padding: '2rem', textAlign: 'center'}}>
      <TituloGrande>Quem é você?</TituloGrande>
      
      <h3 style={{marginTop: '20px'}}>Sou Aluno:</h3>
      <ul style={{listStyle: 'none', padding: 0, maxWidth: '300px', margin: '20px auto'}}>
        {alunos.length > 0 ? (
          alunos.map(aluno => (
            <li 
              key={aluno.id} 
              onClick={() => handleAlunoSelect(aluno.id)}
              style={{
                padding: '10px',
                margin: '5px 0',
                border: '1px solid #ccc',
                borderRadius: '5px',
                cursor: 'pointer',
                backgroundColor: '#e0f7fa'
              }}
            >
              {aluno.nome} (ID: {aluno.id})
            </li>
          ))
        ) : (
          <p>Nenhum aluno cadastrado no sistema.</p>
        )}
      </ul>
      
      <div style={{marginTop: '40px'}}>
        <button 
          onClick={handleProfessorClick}
          style={{ padding: '10px 20px', fontSize: '16px' }}
        >
          Sou Professor
        </button>
      </div>
    </div>
  );
};

export default WhoAreYou;