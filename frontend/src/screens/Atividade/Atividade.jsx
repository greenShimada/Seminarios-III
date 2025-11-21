// screens/Atividade.jsx

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import TituloGrande from '../../components/TituloGrande';
import api from '../../api.js';

const Atividade = () => {
  // Captura os IDs da URL
  const { listaId, atividadeId } = useParams();
  const navigate = useNavigate();

  const [listaCompleta, setListaCompleta] = useState(null);
  const [atividadeAtual, setAtividadeAtual] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [opcaoSelecionada, setOpcaoSelecionada] = useState(null);
  const [alunoId, setAlunoId] = useState(null);

  const token = localStorage.getItem('token'); 
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
  
  // 1. Busca a lista completa ao carregar
  useEffect(() => {
    if (!token) {
        navigate('/');
        return;
    }

    // Nota: Para obter o alunoId para o registro, é necessário decodificar o token
    // ou buscar o perfil do aluno (GET /alunos/perfil/).
    // Assumindo um alunoId fixo (1) ou pegando do localStorage/token (Ajuste conforme seu `api.js`)
    setAlunoId(1); // MUDAR: Usar ID real do aluno logado

    const fetchLista = async () => {
      try {
        // Rota: GET /listas/{lista_id}
        const response = await api.get(`/listas/${listaId}`, { headers });
        setListaCompleta(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Erro ao buscar a lista:", err);
        setError("Não foi possível carregar a lista de atividades.");
        setLoading(false);
      }
    };

    fetchLista();
  }, [listaId, token, navigate]);

  // 2. Atualiza a atividade atual quando a lista carregar ou o ID mudar
  useEffect(() => {
    if (listaCompleta && listaCompleta.atividades) {
      const atividadesOrdenadas = listaCompleta.atividades.sort((a, b) => a.id - b.id);
      
      const atividadeEncontrada = atividadesOrdenadas.find(
        (a) => a.id === parseInt(atividadeId)
      );
      
      if (atividadeEncontrada) {
        setAtividadeAtual(atividadeEncontrada);
        setOpcaoSelecionada(null); // Reseta a seleção
      } else if (!loading) {
        // Se a atividade não for encontrada (e não estiver carregando), 
        // significa que o aluno terminou a lista ou a rota é inválida.
        handleFinishList(); 
      }
    }
  }, [listaCompleta, atividadeId, loading]);

  // Função para registrar o resultado e avançar
  const handleAvancar = async () => {
    if (opcaoSelecionada === null) {
      alert("Por favor, selecione uma opção antes de avançar.");
      return;
    }

    if (!atividadeAtual || !listaCompleta || !alunoId) {
      alert("Erro de dados. Tente novamente.");
      return;
    }

    const acertou = opcaoSelecionada === atividadeAtual.resposta_correta;

    // 1. Registra o Resultado
    const resultado = {
      aluno_id: alunoId,
      atividade_id: atividadeAtual.id,
      resposta_dada: opcaoSelecionada,
      acertou: acertou,
    };

    try {
      // Rota: POST /resultados/
      await api.post('/resultados/', resultado, { headers });
    } catch (err) {
      console.error("Erro ao registrar resultado:", err);
      alert("Erro ao salvar seu progresso. Continuando...");
    }

    // 2. Define a Próxima Atividade
    const atividadesOrdenadas = listaCompleta.atividades.sort((a, b) => a.id - b.id);
    const currentIndex = atividadesOrdenadas.findIndex(a => a.id === atividadeAtual.id);
    const nextActivity = atividadesOrdenadas[currentIndex + 1];

    if (nextActivity) {
      // 3. Redireciona para a próxima atividade na mesma lista
      navigate(`/aluno/atividade/${listaId}/${nextActivity.id}`);
    } else {
      // 4. Se não há próxima, a lista terminou
      handleFinishList();
    }
  };

  const handleFinishList = () => {
      // Lógica de finalização
      navigate('/aluno/finalizada', { state: { listaId: listaId } });
      // Ou, se quiser voltar direto para a lista principal:
      // navigate('/aluno/main');
  };

  // --- Renderização ---

  if (loading) {
    return <div style={{ padding: '2rem' }}>Carregando atividade...</div>;
  }

  if (error) {
    return <div style={{ padding: '2rem', color: 'red' }}>Erro: {error}</div>;
  }

  if (!atividadeAtual) {
    // Isso deve ser capturado pelo handleFinishList, mas é um fallback seguro
    return <div style={{ padding: '2rem' }}>Lista finalizada ou atividade não encontrada.</div>;
  }
  
  const totalAtividades = listaCompleta.atividades.length;
  const currentIndex = listaCompleta.atividades.sort((a, b) => a.id - b.id).findIndex(a => a.id === atividadeAtual.id);

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
      <TituloGrande>{listaCompleta.nome}</TituloGrande>
      <h3 style={{ color: '#4CAF50' }}>Atividade {currentIndex + 1} de {totalAtividades}</h3>
      
      <div style={{ border: '2px solid #ddd', padding: '30px', borderRadius: '10px', marginTop: '20px', backgroundColor: '#f9f9f9' }}>
        
        {/* Frase ou Contexto */}
        <p style={{ fontSize: '1.5em', marginBottom: '30px', fontWeight: 'bold' }}>
          {atividadeAtual.frase}
        </p>
        
        {/* Pergunta */}
        <h2 style={{ color: '#3f51b5', marginBottom: '20px' }}>
          {atividadeAtual.pergunta}
        </h2>

        {/* Opções */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {atividadeAtual.opcoes.map((opcao, index) => (
            <button
              key={index}
              onClick={() => setOpcaoSelecionada(index)}
              style={{
                padding: '15px',
                fontSize: '1em',
                borderRadius: '8px',
                border: opcaoSelecionada === index ? '3px solid #FF9800' : '1px solid #ccc',
                backgroundColor: opcaoSelecionada === index ? '#ffe0b2' : 'white',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              {opcao}
            </button>
          ))}
        </div>
      </div>

      {/* Botão de Avançar */}
      <button 
        onClick={handleAvancar}
        disabled={opcaoSelecionada === null}
        style={{
          marginTop: '40px',
          padding: '15px 40px',
          fontSize: '1.3em',
          backgroundColor: opcaoSelecionada !== null ? '#4CAF50' : '#aaa',
          color: 'white',
          border: 'none',
          borderRadius: '10px',
          cursor: opcaoSelecionada !== null ? 'pointer' : 'default',
          transition: 'background-color 0.3s'
        }}
      >
        {currentIndex + 1 < totalAtividades ? 'Avançar para a Próxima' : 'Finalizar Lista'}
      </button>

      <button 
        onClick={() => navigate('/aluno/main')}
        style={{
          marginTop: '40px',
          padding: '10px 20px',
          marginLeft: '20px',
          backgroundColor: '#ef5350',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer'
        }}
      >
        Sair da Lista
      </button>

    </div>
  );
};

export default Atividade;