import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AtividadeList from '../../components/AtividadeList';
import ListaList from '../../components/ListaList';
import TituloGrande from '../../components/TituloGrande.jsx';
import BotaoVerde from '../../components/BotaoVerde.jsx';
import ModalCriarLista from '../../components/ModalCriarLista.jsx';
import api from '../../api.js'; 
import './CadastroAtividade.css'; 

const Cadastro = () => {
  const [atividadeSelecionada, setAtividadeSelecionada] = useState(null);
  const [atividadeFormData, setAtividadeFormData] = useState({
    frase: '',
    pergunta: '', 
    opcoes: ['', '', '', ''],
    resposta_correta: -1, 
  });
  const [refreshKey, setRefreshKey] = useState(0); 
  const [refreshListaKey, setRefreshListaKey] = useState(0); 
  
  const isEditing = atividadeSelecionada !== null;
  const [listaSelecionada, setListaSelecionada] = useState(null); 
  
  const [professorId, setProfessorId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
      const fetchPerfilProfessor = async () => {
          const token = localStorage.getItem('token');

          if (!token) {
              alert("Você não está logado. Redirecionando...");
              navigate('/login'); 
              return;
          }

          try {
              const response = await api.get('/professores/perfil/', {
                  headers: { Authorization: `Bearer ${token}` }
              });
              setProfessorId(response.data.id);

          } catch (error) {
              console.error("Erro ao buscar perfil:", error);
              if (error.response && error.response.status === 401) {
                  navigate('/login');
              }
          }
      };
      fetchPerfilProfessor();
    }, [navigate]);

  const handleAtividadeSelect = (atividade) => {
    setAtividadeSelecionada(atividade);
    setAtividadeFormData({
      frase: atividade.frase,
      pergunta: atividade.pergunta || '',
      opcoes: atividade.opcoes,
      resposta_correta: atividade.resposta_correta,
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAtividadeFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleOpcaoChange = (index, value) => {
    const novasOpcoes = [...atividadeFormData.opcoes];
    novasOpcoes[index] = value;
    setAtividadeFormData(prev => ({ ...prev, opcoes: novasOpcoes }));
  };

  const resetForm = () => {
    setAtividadeSelecionada(null);
    setAtividadeFormData({
      frase: '',
      pergunta: '',
      opcoes: ['', '', '', ''],
      resposta_correta: -1,
    });
  };

  const handleSave = async () => {
    if (atividadeFormData.resposta_correta < 0) {
      alert("Por favor, selecione a resposta correta.");
      return;
    }
    
    const dadosParaEnvio = {
      frase: atividadeFormData.frase,
      pergunta: atividadeFormData.pergunta,
      opcoes: atividadeFormData.opcoes,
      resposta_correta: atividadeFormData.resposta_correta,
    };
    
    try {
      if (isEditing) {
        await api.put(`/atividades/${atividadeSelecionada.id}`, dadosParaEnvio);
        alert(`Atividade atualizada com sucesso!`);
      } else {
        await api.post('/atividades/', dadosParaEnvio);
        alert('Atividade cadastrada com sucesso!');
      }
      resetForm();
      setRefreshKey(prev => prev + 1); 
    } catch (error) {
      console.error('Erro ao salvar atividade:', error);
      alert('Erro ao salvar. Verifique o console.');
    }
  };
  
  const handleDelete = async () => {
     if (!isEditing || !window.confirm(`Tem certeza que deseja deletar a atividade ID ${atividadeSelecionada.id}?`)) return;
    
    try {
        await api.delete(`/atividades/${atividadeSelecionada.id}`);
        alert('Atividade deletada com sucesso!');
        resetForm();
        setRefreshKey(prev => prev + 1); 
    } catch (error) {
        console.error('Erro ao deletar atividade:', error);
        alert('Erro ao deletar a atividade.');
    }
  };

  const handleDropAtividade = async (listaId, atividadeId) => {
      if (!listaSelecionada || listaSelecionada.id !== listaId) return;

      const atividadesAtuais = listaSelecionada.atividades || [];
      const jaExiste = atividadesAtuais.some(a => a.id === atividadeId);

      if (jaExiste) {
          alert("Atividade já está nesta lista.");
          return;
      }
      
      try {
          await api.post(`/listas/${listaId}/atividades`, { atividade_id: atividadeId });
          const response = await api.get(`/listas/${listaId}`);
          setListaSelecionada(response.data);
          alert(`Atividade adicionada à lista "${listaSelecionada.nome}"!`);
      } catch (error) {
          console.error('Erro ao adicionar atividade:', error);
          alert('Erro ao atualizar a lista.');
      }
  };

  const handleCreateLista = async (nomeLista) => {
      if (!professorId) {
          alert("Erro: Perfil do professor não carregado.");
          return;
      }
      
      const token = localStorage.getItem('token');
      if (!token) {
          alert("Sessão perdida. Faça login novamente.");
          return;
      }

      const dadosParaEnvio = {
          nome: nomeLista,
          id_criador: professorId, 
          atividades: [], 
      };

      try {
          await api.post('/listas/', dadosParaEnvio, {
              headers: { Authorization: `Bearer ${token}` }
          });
          
          alert(`Lista "${nomeLista}" criada com sucesso!`);
          setRefreshListaKey(prev => prev + 1); 
          setIsModalOpen(false);
          
      } catch (error) {
          console.error('Erro ao criar lista:', error);
          alert('Erro ao criar a lista.');
      }
  };

  const handleDeleteLista = async () => {
    if (!listaSelecionada) return;
    
    const token = localStorage.getItem('token');
    if (!token) {
        alert("Sessão perdida. Faça login novamente.");
        return;
    }

    try {
        await api.delete(`/listas/${listaSelecionada.id}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        alert('Lista apagada com sucesso!');
        setListaSelecionada(null);
        setRefreshListaKey(prev => prev + 1);
    } catch (error) {
        console.error('Erro ao apagar lista:', error);
        alert('Erro ao apagar a lista.');
    }
  };

  return (
    <main style={{ padding: '2rem' }}>
      <TituloGrande>ATIVIDADES & LISTAS</TituloGrande>
    
      <div className="cadastro-container">
    
        <div className="col box-bege">
          <div className="lista-box">
            <AtividadeList 
                refreshKey={refreshKey}
                onSelectAtividade={handleAtividadeSelect} 
                selectedId={atividadeSelecionada ? atividadeSelecionada.id : null}
            /> 
          </div>
          <div className="botoes-edicao" style={{ marginTop: 'auto' }}>
            <BotaoVerde className="botao-base" onClick={resetForm}>
                Cadastrar Nova Atividade
            </BotaoVerde>
          </div>
        </div>

        <div className="col box-bege descricao-col">
          <h3 style={{ flexShrink: 0 }}>
             {isEditing ? `Editando Atividade ID: ${atividadeSelecionada.id}` : 'Cadastro de Nova Atividade'}
          </h3>
          
          <label htmlFor="frase-input">Frase/Descrição:</label>
          <textarea
            id="frase-input"
            name="frase"
            rows={4}
            value={atividadeFormData.frase}
            onChange={handleChange}
          />
          
          <label htmlFor="pergunta-input">Pergunta (Opcional):</label>
          <input
            id="pergunta-input"
            type="text"
            name="pergunta"
            value={atividadeFormData.pergunta}
            onChange={handleChange}
          />
          
          <hr style={{ margin: '15px 0' }} />
          
          <h4>Opções de Resposta:</h4>
          <div className="opcoes">
            {atividadeFormData.opcoes.map((opcao, index) => (
              <div key={index} className="opcoes-row"> 
                <input 
                    type="radio" 
                    name="resposta_correta" 
                    checked={atividadeFormData.resposta_correta === index}
                    onChange={() => setAtividadeFormData(prev => ({...prev, resposta_correta: index}))}
                    className="radio-correto"
                />
                <label>Opção {index + 1}</label>
                <input
                    type="text"
                    value={opcao}
                    onChange={(e) => handleOpcaoChange(index, e.target.value)}
                />
              </div>
            ))}
          </div>
          
          <div className="botoes-edicao" style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid #ccc', flexShrink: 0 }}>
            <BotaoVerde className="botao-base" onClick={handleSave}>
              {isEditing ? 'Salvar Alterações' : 'Cadastrar Atividade'}
            </BotaoVerde>
            <BotaoVerde className="botao-base" onClick={resetForm} style={{ backgroundColor: '#ff9800' }}>
                {isEditing ? 'Cancelar' : 'Limpar'}
            </BotaoVerde>
            {isEditing && (
                <BotaoVerde className="botao-base" onClick={handleDelete} style={{ backgroundColor: 'red', marginLeft: 'auto' }}>
                    Deletar
                </BotaoVerde>
            )}
          </div>
        </div>
        
        <div className="col col-lista-detalhes-wrap">
          <ListaList 
              onSelectLista={setListaSelecionada}
              onDropAtividade={handleDropAtividade} 
              listaSelecionada={listaSelecionada}
              refreshKey={refreshListaKey} 
          />
          
          <div className="botoes-edicao" style={{ marginTop: '10px', flexShrink: 0, gap: '10px' }}>
             <BotaoVerde 
                className="botao-base" 
                onClick={() => setIsModalOpen(true)}
                style={{ backgroundColor: '#007bff', flex: 1 }}
            >
                Criar Nova Lista
            </BotaoVerde>
            
            {listaSelecionada && (
                <BotaoVerde 
                    className="botao-base" 
                    onClick={handleDeleteLista}
                    style={{ backgroundColor: 'red', flex: 1 }}
                >
                    Apagar Lista
                </BotaoVerde>
            )}
          </div>
        </div>
      </div>

      <ModalCriarLista 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onConfirm={handleCreateLista} 
      />

      <div style={{ marginTop: '2rem' }}>
        <Link to="/dashboard">
          <button>Voltar</button>
        </Link>
      </div>
    </main>
  );
};

export default Cadastro;