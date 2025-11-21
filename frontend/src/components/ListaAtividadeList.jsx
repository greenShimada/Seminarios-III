// components/ListaAtividadeList.jsx

import React, { useState, useEffect } from 'react';
import api from '../api.js';

// Lista as listas de atividades e permite o drag
const ListaAtividadeList = ({ refreshKey, onDragStart }) => { 
  const [listas, setListas] = useState([]);

  const fetchListas = async () => {
    try {
      // Rota: GET /listas/
      const response = await api.get('/listas'); 
      setListas(response.data);
    } catch (error) {
      console.error('Erro ao buscar listas', error);
    }
  };

  useEffect(() => {
    fetchListas();
  }, [refreshKey]); // Recarrega se a chave mudar (ex: se uma nova lista for criada)

  const handleDragStart = (e, listaId) => {
    e.dataTransfer.setData("listaId", listaId.toString());
    if (onDragStart) onDragStart(listaId);
  };

  return (
    <div className="lista-atividade-list-container"> 
        <h2>Listas de Atividades (Drag)</h2>
        <ul className="lista-list">
            {listas.map((lista) => (
              <li
                key={lista.id}
                className="lista-item drag-source"
                draggable
                onDragStart={(e) => handleDragStart(e, lista.id)}
              >
                {lista.nome} (ID: {lista.id})
              </li>
            ))}
        </ul>
    </div>
  );
};

export default ListaAtividadeList;