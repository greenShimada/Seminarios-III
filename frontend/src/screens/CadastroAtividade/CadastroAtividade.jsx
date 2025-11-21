// pages/CadastroAtividade/CadastroAtividade.jsx

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AtividadeList from '../../components/AtividadeList';
import ListaList from '../../components/ListaList';
import TituloGrande from '../../components/TituloGrande.jsx';
import BotaoVerde from '../../components/BotaoVerde.jsx';
import api from '../../api.js'; 
import './CadastroAtividade.css'; // Importa o CSS

const Cadastro = () => {
  const [atividadeSelecionada, setAtividadeSelecionada] = useState(null);
  const [atividadeFormData, setAtividadeFormData] = useState({
    frase: '',
    pergunta: '', 
    opcoes: ['', '', '', ''],
    resposta_correta: -1, 
  });
  const [refreshKey, setRefreshKey] = useState(0); 
  // NOVO: Chave para forçar a recarga de ListaList
  const [refreshListaKey, setRefreshListaKey] = useState(0); 
  const isEditing = atividadeSelecionada !== null;
  const [listaSelecionada, setListaSelecionada] = useState(null); // Estado da lista selecionada

  // --- Lógica de Manipulação de Atividade ---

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
        alert(`Atividade ID ${atividadeSelecionada.id} atualizada com sucesso!`);
      } else {
        await api.post('/atividades/', dadosParaEnvio);
        alert('Atividade cadastrada com sucesso!');
      }
      
      resetForm();
      setRefreshKey(prev => prev + 1); 
      
    } catch (error) {
      console.error('Erro ao salvar atividade:', error.response ? error.response.data : error.message);
      alert('Erro ao salvar a atividade. Verifique o console.');
    }
  };
  
  const handleDelete = async () => {
     if (!isEditing || !window.confirm(`Tem certeza que deseja deletar a atividade ID ${atividadeSelecionada.id}?`)) {
        return;
    }
    
    try {
        await api.delete(`/atividades/${atividadeSelecionada.id}`);
        alert('Atividade deletada com sucesso!');
        resetForm();
        setRefreshKey(prev => prev + 1); 
    } catch (error) {
        console.error('Erro ao deletar atividade:', error);
        alert('Erro ao deletar a atividade. Verifique o console.');
    }
  };

  // --- Lógica de Drag and Drop (Lista de Atividades) ---

  const handleDropAtividade = async (listaId, atividadeId) => {
      if (!listaSelecionada || listaSelecionada.id !== listaId) return;

      const atividadesAtuais = listaSelecionada.atividades || [];
      const jaExiste = atividadesAtuais.some(a => a.id === atividadeId);

      if (jaExiste) {
          alert("Atividade já está nesta lista.");
          return;
      }
      
      const dadosParaEnvio = {
          atividade_id: atividadeId,
      };

      try {
          await api.post(`/listas/${listaId}/atividades`, dadosParaEnvio);
          const response = await api.get(`/listas/${listaId}`);
          
          setListaSelecionada(response.data);
          alert(`Atividade adicionada à lista "${listaSelecionada.nome}"!`);

      } catch (error) {
          console.error('Erro ao adicionar atividade à lista:', error.response ? error.response.data : error.message);
          alert('Erro ao atualizar a lista. Verifique o console.');
      }
  };

  // --- NOVO: Lógica de Criação de Lista ---
  const handleCreateLista = async () => {
      const nomeLista = prompt("Digite o nome da nova lista de atividades:");
      
      if (!nomeLista || nomeLista.trim() === "") {
          alert("A lista precisa de um nome.");
          return;
      }
      
      // Assumindo id_criador: 1 como placeholder
      const dadosParaEnvio = {
          nome: nomeLista,
          id_criador: 1, 
          atividades: [], 
      };

      try {
          await api.post('/listas/', dadosParaEnvio);
          alert(`Lista "${nomeLista}" criada com sucesso!`);
          
          // Incrementa a chave para forçar ListaList a recarregar
          setRefreshListaKey(prev => prev + 1); 
          
      } catch (error) {
          console.error('Erro ao criar lista:', error.response ? error.response.data : error.message);
          alert('Erro ao criar a lista. Verifique se o ID do criador está correto.');
      }
  };


  return (
    <main style={{ padding: '2rem' }}>
      <TituloGrande>ATIVIDADES & LISTAS</TituloGrande>
    
      <div className="cadastro-container">
    
        {/* COLUNA 1: Lista de Atividades (Drag Source) */}
        <div className="col box-bege">
          <div className="lista-box">
            <AtividadeList 
                refreshKey={refreshKey}
                onSelectAtividade={handleAtividadeSelect} 
                selectedId={atividadeSelecionada ? atividadeSelecionada.id : null}
            /> 
          </div>
          
          <div className="botoes-edicao" style={{ marginTop: 'auto' }}>
            <BotaoVerde 
                className="botao-base" 
                onClick={resetForm} // Reseta o formulário para iniciar um novo
            >
                Cadastrar Nova Atividade
            </BotaoVerde>
          </div>
        </div>

        {/* COLUNA 2: Formulário de Edição/Cadastro e BOTÕES DE AÇÃO */}
        <div className="col box-bege descricao-col">
          <h3 style={{ flexShrink: 0 }}>
             {isEditing ? `Editando Atividade ID: ${atividadeSelecionada.id}` : 'Cadastro de Nova Atividade'}
          </h3>
          
          {/* CAMPOS DO FORMULÁRIO */}
          <label htmlFor="frase-input">Frase/Descrição:</label>
          <textarea
            id="frase-input"
            name="frase"
            placeholder="A frase principal da atividade..."
            rows={4}
            value={atividadeFormData.frase}
            onChange={handleChange}
          />
          
          <label htmlFor="pergunta-input">Pergunta (Opcional):</label>
          <input
            id="pergunta-input"
            type="text"
            name="pergunta"
            placeholder="Qual é a palavra?"
            value={atividadeFormData.pergunta}
            onChange={handleChange}
          />
          
          <hr style={{ margin: '15px 0' }} />
          
          <h4>Opções de Resposta:</h4>
          <div className="opcoes">
            {atividadeFormData.opcoes.map((opcao, index) => (
              <div key={index} className="opcoes-row"> 
                
                {/* Botão de Rádio para Correta */}
                <input 
                    type="radio" 
                    name="resposta_correta" 
                    checked={atividadeFormData.resposta_correta === index}
                    onChange={() => setAtividadeFormData(prev => ({...prev, resposta_correta: index}))}
                    className="radio-correto"
                    title="Marcar como Resposta Correta"
                />

                <label>
                    Opção {index + 1}
                </label>

                {/* Input de Texto da Opção */}
                <input
                    type="text"
                    value={opcao}
                    onChange={(e) => handleOpcaoChange(index, e.target.value)}
                    placeholder={`Insira o texto da Opção ${index + 1}`}
                />
              </div>
            ))}
          </div>
          
          {/* BOTÕES DE AÇÃO NA PARTE INFERIOR */}
          <div className="botoes-edicao" style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid #ccc', flexShrink: 0 }}>
            <BotaoVerde 
                className="botao-base" 
                onClick={handleSave}
            >
              {isEditing ? 'Salvar Alterações' : 'Cadastrar Atividade'}
            </BotaoVerde>
            
            <BotaoVerde 
                className="botao-base" 
                onClick={resetForm}
                style={{ backgroundColor: '#ff9800' }}
            >
                {isEditing ? 'Cancelar Edição' : 'Limpar Formulário'}
            </BotaoVerde>

            {isEditing && (
                <BotaoVerde 
                    className="botao-base" 
                    onClick={handleDelete}
                    style={{ backgroundColor: 'red', marginLeft: 'auto' }}
                >
                    Deletar
                </BotaoVerde>
            )}
          </div>
        </div>
        
        {/* COLUNA 3: Lista de Listas e Detalhes (DROP TARGET) */}
        <div className="col col-lista-detalhes-wrap">
          <ListaList 
              onSelectLista={setListaSelecionada}
              onDropAtividade={handleDropAtividade} 
              listaSelecionada={listaSelecionada}
              refreshKey={refreshListaKey} // PASSANDO A NOVA CHAVE
          />
          {/* NOVO: Botão para Criar Lista */}
          <div className="botoes-edicao" style={{ marginTop: '10px', flexShrink: 0 }}>
             <BotaoVerde 
                className="botao-base" 
                onClick={handleCreateLista}
                style={{ backgroundColor: '#007bff' }}
            >
                Criar Nova Lista
            </BotaoVerde>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '2rem' }}>
        <Link to="/dashboard">
          <button>Voltar</button>
        </Link>
      </div>
    </main>
  );
};

export default Cadastro;