// screens/AlunoMain.jsx

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api.js'; 
import TituloGrande from '../../components/TituloGrande';

const AlunoMain = () => {
  const navigate = useNavigate();
  const [listas, setListas] = useState([]);
  const [listaSelecionada, setListaSelecionada] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = localStorage.getItem('token'); 
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };

  // 1. Busca as listas de atividades atribuídas ao aluno
  useEffect(() => {
    if (!token) {
      navigate('/'); 
      return;
    }

    const fetchListas = async () => {
      try {
        // Rota: GET /alunos/me/listas/
        const response = await api.get('/alunos/me/listas/', { headers });
        const fetchedListas = response.data;
        setListas(fetchedListas);
        setLoading(false);

      } catch (err) {
        console.error("Erro ao buscar listas do aluno:", err.response ? err.response.data : err.message);
        setError("Não foi possível carregar suas listas de atividades.");
        setLoading(false);
      }
    };

    fetchListas();
  }, [token, navigate]);

  // Lógica para selecionar uma lista
  const handleListaClick = (lista) => {
    setListaSelecionada(lista);
  };

  // Lógica para iniciar a lista selecionada
  const handleComecarLista = () => {
    if (listaSelecionada) {
      const atividades = listaSelecionada.atividades;
      
      if (atividades && atividades.length > 0) {
        const primeiraAtividadeId = atividades[0].id;
        
        navigate(`/aluno/atividade/${listaSelecionada.id}/${primeiraAtividadeId}`);
      } else {
        alert(`A lista "${listaSelecionada.nome}" está vazia. Não é possível começar.`);
      }
    } else {
      alert("Por favor, selecione uma lista para começar.");
    }
  };


  // Lógica para deslogar (voltar para WhoAreYou)
  const handleVoltar = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role'); 
    navigate('/');
  };

  // --- Renderização de Status ---

  if (loading) {
    return <div style={{padding: '2rem'}}>Carregando atividades...</div>;
  }

  if (error) {
    return <div style={{padding: '2rem', color: 'red'}}>Erro: {error}</div>;
  }
  
  // --- Renderização Principal ---

  return (
    <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
      <TituloGrande>ÁREA DO ALUNO</TituloGrande>
      <h1>Bem-vindo!</h1>
      
      <h2 style={{marginTop: '20px', borderBottom: '2px solid #ccc', paddingBottom: '10px'}}>Listas de Atividades Disponíveis:</h2>
      
      {listas.length > 0 ? (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {listas.map(lista => (
            <li 
              key={lista.id} 
              onClick={() => handleListaClick(lista)}
              style={{
                padding: '15px',
                margin: '10px 0',
                borderRadius: '8px',
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                transition: 'background-color 0.3s',
                // Destaque para a lista selecionada
                backgroundColor: lista.id === (listaSelecionada ? listaSelecionada.id : null) ? '#ffcc80' : '#e3f2fd', 
                border: lista.id === (listaSelecionada ? listaSelecionada.id : null) ? '2px solid #ff9800' : '1px solid #ccc', 
              }}
              onMouseOver={e => e.currentTarget.style.backgroundColor = lista.id === (listaSelecionada ? listaSelecionada.id : null) ? '#ffb74d' : '#bbdefb'}
              onMouseOut={e => e.currentTarget.style.backgroundColor = lista.id === (listaSelecionada ? listaSelecionada.id : null) ? '#ffcc80' : '#e3f2fd'}
            >
              <strong>{lista.nome}</strong>
              <p style={{ margin: '5px 0 0 0', fontSize: '0.9em', color: '#666' }}>
                Total de Atividades: {lista.atividades.length}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p style={{ fontSize: '1.2em', color: '#666' }}>
          Seu professor ainda não atribuiu nenhuma lista.
        </p>
      )}

      {/* Botão COMEÇAR - Habilitado se uma lista estiver selecionada */}
      <button 
        style={{ 
          marginTop: '3rem', 
          padding: '15px 30px', 
          backgroundColor: listaSelecionada ? '#4caf50' : '#aaa', 
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: listaSelecionada ? 'pointer' : 'default',
          fontSize: '1.2em',
          fontWeight: 'bold',
          transition: 'background-color 0.3s'
        }} 
        onClick={handleComecarLista}
        disabled={!listaSelecionada}
      >
        {listaSelecionada ? `COMEÇAR: ${listaSelecionada.nome}` : 'Selecione uma Lista'}
      </button>

      {/* Botão Sair */}
      <button 
        style={{ 
          marginTop: '2rem', 
          padding: '10px 20px', 
          backgroundColor: '#ef5350', 
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          marginLeft: '20px'
        }} 
        onClick={handleVoltar}
      >
        Sair / Voltar
      </button>
    </div>
  );
};

export default AlunoMain;