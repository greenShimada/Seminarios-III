// components/ListaList.jsx

import React, { useState, useEffect } from 'react';
import api from '../api.js';

// Adicione refreshKey como propriedade
const ListaList = ({ onSelectLista, onDropAtividade, listaSelecionada, refreshKey }) => { 
  const [listas, setListas] = useState([]);

  // Função para buscar e recarregar a lista
  const fetchListas = async () => {
    try {
      // Assumindo que a rota /listas já retorna o conteúdo das atividades
      const response = await api.get('/listas'); 
      setListas(response.data);
    } catch (error) {
      console.error('Erro ao buscar listas', error);
    }
  };

  useEffect(() => {
    // A busca é acionada na montagem e quando refreshKey muda
    fetchListas();
  }, [refreshKey]); // Dependência adicionada

  const handleClick = (lista) => {
    if (onSelectLista) onSelectLista(lista);
  };
  
  // Funções de Drag and Drop
  const handleDragOver = (e) => {
    e.preventDefault(); // Necessário para permitir o drop
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const atividadeId = e.dataTransfer.getData("atividadeId");
    
    if (atividadeId && listaSelecionada && onDropAtividade) {
      onDropAtividade(listaSelecionada.id, parseInt(atividadeId));
    }
  };

  return (
    // Estrutura flexível para lista e detalhes
    <div className="lista-list-container-geral"> 
      
      {/* Sub-Coluna 1: Lista de Listas (BOX MENOR) */}
      <div className="lista-coluna-menor">
        <h2>Listas</h2>
        <div className="lista-box">
          <ul className="lista-list">
            {listas.map((lista) => (
              <li
                key={lista.id}
                onClick={() => handleClick(lista)}
                className={lista.id === (listaSelecionada ? listaSelecionada.id : null) ? 'lista-item selected' : 'lista-item'}
              >
                {lista.nome}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Sub-Coluna 2: Detalhes da Lista (DROP TARGET) */}
      <div 
        className="lista-detalhes-coluna box-bege"
        onDragOver={handleDragOver} 
        onDrop={handleDrop}
      >
        <h3>
          Conteúdo da Lista: 
          <br/>
          **{listaSelecionada ? listaSelecionada.nome : 'Nenhum'}**
        </h3>
        
        <div className="lista-atividades-container">
          {listaSelecionada && listaSelecionada.atividades && listaSelecionada.atividades.length > 0 ? (
            <ul className="atividade-list">
              {listaSelecionada.atividades.map((atividade) => (
                <li key={atividade.id} className="atividade-item lista-item-detalhe">
                  {atividade.frase}
                </li>
              ))}
            </ul>
          ) : (
            <p className="placeholder-drop">
              {listaSelecionada 
                ? 'Arraste atividades da coluna da esquerda aqui para adicionar.' 
                : 'Selecione uma lista ao lado para ver/adicionar conteúdo.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ListaList;